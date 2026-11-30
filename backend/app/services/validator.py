import json
import os
import struct
from pathlib import Path
from typing import Dict, Any, List, Tuple


class GLTFValidator:
    """Validates GLTF and GLB 3D files according to specification."""

    GLB_MAGIC = 0x46546C67  # 'glTF' in little-endian uint32
    SUPPORTED_VERSIONS = {2}

    def __init__(self, file_path: str):
        self.file_path = Path(file_path)
        self.is_glb = self.file_path.suffix.lower() == ".glb"
        self.is_gltf = self.file_path.suffix.lower() == ".gltf"

    def validate(self) -> Dict[str, Any]:
        """
        Runs comprehensive validation.
        Returns a dictionary with validation status, detailed checks, errors, and warnings.
        """
        checks = {
            "file_format": False,
            "readability": False,
            "structure": False,
            "mesh_data": False,
            "materials_detected": False,
            "textures_detected": False,
            "no_broken_references": False,
        }
        errors: List[str] = []
        warnings: List[str] = []
        details: Dict[str, Any] = {}

        # 1. Format check
        if not (self.is_glb or self.is_gltf):
            errors.append(f"Unsupported file extension '{self.file_path.suffix}'. Only .glb and .gltf files are allowed.")
            return self._build_result(False, checks, errors, warnings, details)
        checks["file_format"] = True

        # 2. Readability check
        if not self.file_path.exists():
            errors.append(f"File does not exist: {self.file_path.name}")
            return self._build_result(False, checks, errors, warnings, details)

        try:
            file_size = self.file_path.stat().st_size
            if file_size == 0:
                errors.append("File is empty (0 bytes).")
                return self._build_result(False, checks, errors, warnings, details)
            checks["readability"] = True
        except Exception as e:
            errors.append(f"Unable to read file: {str(e)}")
            return self._build_result(False, checks, errors, warnings, details)

        # 3. GLB / GLTF Structure validation
        gltf_json: Dict[str, Any] = {}
        if self.is_glb:
            valid_glb, glb_errs, gltf_json = self._validate_glb_binary(file_size)
            if not valid_glb:
                errors.extend(glb_errs)
                return self._build_result(False, checks, errors, warnings, details)
        else:
            valid_gltf, gltf_errs, gltf_json = self._validate_gltf_text()
            if not valid_gltf:
                errors.extend(gltf_errs)
                return self._build_result(False, checks, errors, warnings, details)

        checks["structure"] = True

        # 4. GLTF Spec validation (asset version)
        asset_info = gltf_json.get("asset", {})
        if not asset_info:
            warnings.append("Missing 'asset' metadata header in glTF root.")
        else:
            version = asset_info.get("version", "unknown")
            details["gltf_version"] = version
            details["generator"] = asset_info.get("generator", "Unknown")
            if not str(version).startswith("2."):
                warnings.append(f"glTF version is '{version}'. Version 2.0 is recommended for broad compatibility.")

        # 5. Mesh data check
        meshes = gltf_json.get("meshes", [])
        accessors = gltf_json.get("accessors", [])
        buffer_views = gltf_json.get("bufferViews", [])
        buffers = gltf_json.get("buffers", [])

        if not meshes:
            warnings.append("The 3D asset contains no mesh definitions.")
        else:
            mesh_valid, mesh_errs = self._validate_meshes(meshes, accessors, buffer_views, buffers)
            if not mesh_valid:
                errors.extend(mesh_errs)
            else:
                checks["mesh_data"] = True

        # 6. Materials & Textures check
        materials = gltf_json.get("materials", [])
        textures = gltf_json.get("textures", [])
        images = gltf_json.get("images", [])

        if materials:
            checks["materials_detected"] = True
            details["materials_count"] = len(materials)
        else:
            details["materials_count"] = 0

        if textures or images:
            checks["textures_detected"] = True
            details["textures_count"] = len(textures)
            details["images_count"] = len(images)
        else:
            details["textures_count"] = 0
            details["images_count"] = 0

        # 7. Broken References check
        ref_valid, ref_errs = self._validate_references(gltf_json)
        if not ref_valid:
            errors.extend(ref_errs)
        else:
            checks["no_broken_references"] = True

        is_valid = len(errors) == 0
        return self._build_result(is_valid, checks, errors, warnings, details)

    def _validate_glb_binary(self, file_size: int) -> Tuple[bool, List[str], Dict[str, Any]]:
        """Validate GLB binary container and extract JSON chunk."""
        errors: List[str] = []
        if file_size < 20:
            errors.append("GLB file too small to contain valid header and minimum chunk.")
            return False, errors, {}

        try:
            with open(self.file_path, "rb") as f:
                header = f.read(12)
                magic, version, length = struct.unpack("<III", header)

                if magic != self.GLB_MAGIC:
                    errors.append(f"Invalid GLB magic header: 0x{magic:08X} (expected 0x46546C67 'glTF').")
                    return False, errors, {}

                if version not in self.SUPPORTED_VERSIONS:
                    errors.append(f"Unsupported GLB version: {version}. Expected version 2.")
                    return False, errors, {}

                if length != file_size:
                    errors.append(f"GLB length mismatch in header: declared {length} bytes, actual file has {file_size} bytes.")
                    # Let's consider small padding tolerances or strict mismatch
                    if abs(length - file_size) > 4:
                        return False, errors, {}

                # Read Chunk 0 (JSON)
                chunk_header = f.read(8)
                if len(chunk_header) < 8:
                    errors.append("GLB file truncated before first chunk header.")
                    return False, errors, {}

                chunk_len, chunk_type = struct.unpack("<II", chunk_header)
                if chunk_type != 0x4E4F534A:  # 'JSON'
                    errors.append("First GLB chunk must be of type 0x4E4F534A ('JSON').")
                    return False, errors, {}

                json_bytes = f.read(chunk_len)
                if len(json_bytes) < chunk_len:
                    errors.append(f"GLB JSON chunk truncated. Expected {chunk_len} bytes, read {len(json_bytes)} bytes.")
                    return False, errors, {}

                try:
                    gltf_json = json.loads(json_bytes.decode("utf-8"))
                    return True, errors, gltf_json
                except json.JSONDecodeError as jde:
                    errors.append(f"Invalid JSON in GLB JSON chunk: {str(jde)}")
                    return False, errors, {}

        except Exception as e:
            errors.append(f"Failed to parse GLB binary structure: {str(e)}")
            return False, errors, {}

    def _validate_gltf_text(self) -> Tuple[bool, List[str], Dict[str, Any]]:
        """Validate GLTF JSON text format."""
        errors: List[str] = []
        try:
            with open(self.file_path, "r", encoding="utf-8") as f:
                gltf_json = json.load(f)
            if not isinstance(gltf_json, dict):
                errors.append("glTF root must be a valid JSON object/dictionary.")
                return False, errors, {}
            return True, errors, gltf_json
        except json.JSONDecodeError as jde:
            errors.append(f"Invalid glTF JSON syntax: {str(jde)}")
            return False, errors, {}
        except Exception as e:
            errors.append(f"Failed to read glTF file: {str(e)}")
            return False, errors, {}

    def _validate_meshes(self, meshes: List[Dict], accessors: List[Dict],
                         buffer_views: List[Dict], buffers: List[Dict]) -> Tuple[bool, List[str]]:
        """Validate primitives, attribute accessors, and buffer indexing."""
        errors: List[str] = []
        for m_idx, mesh in enumerate(meshes):
            primitives = mesh.get("primitives", [])
            if not primitives:
                errors.append(f"Mesh at index {m_idx} has no primitives.")
                continue

            for p_idx, prim in enumerate(primitives):
                attrs = prim.get("attributes", {})
                if not attrs:
                    errors.append(f"Mesh {m_idx} primitive {p_idx} has no attributes.")
                    continue

                pos_idx = attrs.get("POSITION")
                if pos_idx is None:
                    errors.append(f"Mesh {m_idx} primitive {p_idx} is missing required 'POSITION' attribute.")
                elif pos_idx >= len(accessors) or pos_idx < 0:
                    errors.append(f"Mesh {m_idx} primitive {p_idx} references out-of-bounds accessor index {pos_idx}.")

                indices_idx = prim.get("indices")
                if indices_idx is not None and (indices_idx >= len(accessors) or indices_idx < 0):
                    errors.append(f"Mesh {m_idx} primitive {p_idx} references out-of-bounds index accessor {indices_idx}.")

        return len(errors) == 0, errors

    def _validate_references(self, gltf_json: Dict[str, Any]) -> Tuple[bool, List[str]]:
        """Check for missing external resources or broken URIs."""
        errors: List[str] = []
        parent_dir = self.file_path.parent

        # Check external buffers
        buffers = gltf_json.get("buffers", [])
        for b_idx, buf in enumerate(buffers):
            uri = buf.get("uri")
            if uri:
                if uri.startswith("data:"):
                    continue  # Valid embedded data URI
                # External file
                ext_path = parent_dir / uri
                if not ext_path.exists():
                    errors.append(f"Missing external buffer reference: '{uri}' referenced by buffer {b_idx}.")

        # Check external images
        images = gltf_json.get("images", [])
        for i_idx, img in enumerate(images):
            uri = img.get("uri")
            buffer_view = img.get("bufferView")
            if uri:
                if uri.startswith("data:"):
                    continue
                ext_path = parent_dir / uri
                if not ext_path.exists():
                    errors.append(f"Missing external image reference: '{uri}' referenced by image {i_idx}.")
            elif buffer_view is None:
                errors.append(f"Image {i_idx} specifies neither 'uri' nor 'bufferView'.")

        return len(errors) == 0, errors

    def _build_result(self, is_valid: bool, checks: Dict[str, bool],
                      errors: List[str], warnings: List[str],
                      details: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "valid": is_valid,
            "checks": checks,
            "errors": errors,
            "warnings": warnings,
            "details": details,
            "filename": self.file_path.name,
            "format": "glb" if self.is_glb else "gltf"
        }
