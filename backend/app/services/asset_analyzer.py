import base64
import io
import json
import struct
from pathlib import Path
from typing import Dict, Any, Optional, List, Set
from PIL import Image
from app.utils.file_utils import get_file_size


class AssetAnalyzer:
    """Extracts real 3D geometry, material, texture, animation, and resource properties from GLTF/GLB files."""

    def __init__(self, file_path: str):
        self.file_path = Path(file_path)
        self.is_glb = self.file_path.suffix.lower() == ".glb"

    def analyze(self) -> Dict[str, Any]:
        """Inspect and parse asset to compute exact counts and metadata."""
        file_size = get_file_size(str(self.file_path))
        gltf_json = self._extract_json()

        if not gltf_json:
            return {
                "filename": self.file_path.name,
                "file_type": "glb" if self.is_glb else "gltf",
                "file_size": file_size,
                "vertex_count": 0,
                "polygon_count": 0,
                "triangle_count": 0,
                "mesh_count": 0,
                "material_count": 0,
                "texture_count": 0,
                "image_count": 0,
                "animation_count": 0,
                "node_count": 0,
                "scene_count": 0,
                "cameras_count": 0,
                "extensions_used": [],
                "extensions_required": [],
                "maximum_texture_resolution": 0,
                "large_texture_count": 0,
                "texture_resolutions": [],
                "unused_resource_count": 0,
                "unused_material_count": 0,
                "unused_texture_count": 0,
                "unused_node_count": 0,
                "is_compressed": False,
                "is_draco_compressed": False,
                "is_meshopt_compressed": False,
                "error": "Failed to parse glTF JSON descriptor",
            }

        meshes = gltf_json.get("meshes", [])
        accessors = gltf_json.get("accessors", [])
        buffer_views = gltf_json.get("bufferViews", [])
        materials = gltf_json.get("materials", [])
        textures = gltf_json.get("textures", [])
        images = gltf_json.get("images", [])
        animations = gltf_json.get("animations", [])
        nodes = gltf_json.get("nodes", [])
        scenes = gltf_json.get("scenes", [])
        cameras = gltf_json.get("cameras", [])
        extensions_used = gltf_json.get("extensionsUsed", [])
        extensions_required = gltf_json.get("extensionsRequired", [])

        # 1. Calculate geometric properties
        vertex_count = 0
        triangle_count = 0
        primitive_count = 0
        used_materials: Set[int] = set()

        for mesh in meshes:
            for prim in mesh.get("primitives", []):
                primitive_count += 1
                mat_idx = prim.get("material")
                if mat_idx is not None:
                    used_materials.add(mat_idx)

                attrs = prim.get("attributes", {})
                pos_idx = attrs.get("POSITION")
                prim_vertices = 0

                if pos_idx is not None and pos_idx < len(accessors):
                    prim_vertices = accessors[pos_idx].get("count", 0)
                    vertex_count += prim_vertices

                indices_idx = prim.get("indices")
                mode = prim.get("mode", 4)  # Default: 4 = TRIANGLES

                if indices_idx is not None and indices_idx < len(accessors):
                    idx_count = accessors[indices_idx].get("count", 0)
                    if mode == 4:  # TRIANGLES
                        triangle_count += idx_count // 3
                    elif mode in (5, 6):  # TRIANGLE_STRIP / TRIANGLE_FAN
                        triangle_count += max(0, idx_count - 2)
                    elif mode in (0, 1, 2, 3):  # POINTS or LINES
                        triangle_count += 0
                    else:
                        triangle_count += idx_count // 3
                else:
                    # Non-indexed primitives
                    if mode == 4:
                        triangle_count += prim_vertices // 3
                    elif mode in (5, 6):
                        triangle_count += max(0, prim_vertices - 2)
                    else:
                        triangle_count += prim_vertices // 3

        polygon_count = triangle_count

        # 2. Extract texture resolutions & inspect image dimensions
        texture_resolutions = self._extract_texture_dimensions(images, buffer_views)
        maximum_texture_resolution = 0
        if texture_resolutions:
            maximum_texture_resolution = max(
                max(t.get("width", 0), t.get("height", 0)) for t in texture_resolutions
            )
        large_texture_count = sum(
            1 for t in texture_resolutions if max(t.get("width", 0), t.get("height", 0)) > 2048
        )

        # 3. Detect unreferenced / unused resources
        # Unused materials
        unused_material_count = max(0, len(materials) - len(used_materials))

        # Unused textures
        used_textures: Set[int] = set()
        for mat in materials:
            pbr = mat.get("pbrMetallicRoughness", {})
            if "baseColorTexture" in pbr:
                used_textures.add(pbr["baseColorTexture"].get("index"))
            if "metallicRoughnessTexture" in pbr:
                used_textures.add(pbr["metallicRoughnessTexture"].get("index"))
            for key in ["normalTexture", "occlusionTexture", "emissiveTexture"]:
                if key in mat and isinstance(mat[key], dict):
                    used_textures.add(mat[key].get("index"))
        used_textures.discard(None)
        unused_texture_count = max(0, len(textures) - len(used_textures))

        # Unused nodes
        used_nodes: Set[int] = set()
        def _traverse_node(n_idx: int):
            if n_idx in used_nodes or n_idx >= len(nodes):
                return
            used_nodes.add(n_idx)
            for child in nodes[n_idx].get("children", []):
                _traverse_node(child)

        for scene in scenes:
            for n_idx in scene.get("nodes", []):
                _traverse_node(n_idx)
        if not scenes and nodes:
            used_nodes = set(range(len(nodes)))
        unused_node_count = max(0, len(nodes) - len(used_nodes))

        unused_resource_count = unused_material_count + unused_texture_count + unused_node_count

        # 4. Compression detection
        all_extensions = set(extensions_used) | set(extensions_required)
        is_draco = "KHR_draco_mesh_compression" in all_extensions
        is_meshopt = "EXT_meshopt_compression" in all_extensions
        is_compressed = is_draco or is_meshopt

        return {
            "filename": self.file_path.name,
            "file_type": "glb" if self.is_glb else "gltf",
            "file_size": file_size,
            "vertex_count": vertex_count,
            "polygon_count": polygon_count,
            "triangle_count": triangle_count,
            "mesh_count": len(meshes),
            "primitive_count": primitive_count,
            "material_count": len(materials),
            "texture_count": len(textures),
            "image_count": len(images),
            "animation_count": len(animations),
            "node_count": len(nodes),
            "scene_count": len(scenes),
            "cameras_count": len(cameras),
            "extensions_used": extensions_used,
            "extensions_required": extensions_required,
            "generator": gltf_json.get("asset", {}).get("generator", "Unknown"),
            "gltf_version": gltf_json.get("asset", {}).get("version", "2.0"),
            "maximum_texture_resolution": maximum_texture_resolution,
            "large_texture_count": large_texture_count,
            "texture_resolutions": texture_resolutions,
            "unused_resource_count": unused_resource_count,
            "unused_material_count": unused_material_count,
            "unused_texture_count": unused_texture_count,
            "unused_node_count": unused_node_count,
            "is_compressed": is_compressed,
            "is_draco_compressed": is_draco,
            "is_meshopt_compressed": is_meshopt,
        }

    def _extract_texture_dimensions(self, images: List[Dict[str, Any]], buffer_views: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Extracts pixel width and height for all embedded or linked images."""
        resolutions: List[Dict[str, Any]] = []
        if not images:
            return resolutions

        bin_chunk = None
        if self.is_glb:
            bin_chunk = self._extract_bin_chunk()

        for idx, img in enumerate(images):
            w, h = 0, 0
            name = img.get("name", f"texture_{idx}")
            bv_idx = img.get("bufferView")
            uri = img.get("uri")

            try:
                if bv_idx is not None and bin_chunk is not None and bv_idx < len(buffer_views):
                    bv = buffer_views[bv_idx]
                    offset = bv.get("byteOffset", 0)
                    length = bv.get("byteLength", 0)
                    if offset + length <= len(bin_chunk):
                        img_bytes = bin_chunk[offset : offset + length]
                        with Image.open(io.BytesIO(img_bytes)) as pil_img:
                            w, h = pil_img.size
                elif uri:
                    if uri.startswith("data:"):
                        # Data URI
                        _, b64_data = uri.split(",", 1)
                        img_bytes = base64.b64decode(b64_data)
                        with Image.open(io.BytesIO(img_bytes)) as pil_img:
                            w, h = pil_img.size
                    else:
                        img_path = self.file_path.parent / uri
                        if img_path.exists():
                            with Image.open(img_path) as pil_img:
                                w, h = pil_img.size
            except Exception:
                pass

            resolutions.append({
                "index": idx,
                "name": name,
                "width": w,
                "height": h
            })

        return resolutions

    def _extract_bin_chunk(self) -> Optional[bytes]:
        """Extracts Chunk 1 (binary buffer) from GLB file container."""
        if not self.is_glb or not self.file_path.exists():
            return None
        try:
            with open(self.file_path, "rb") as f:
                header = f.read(12)
                if len(header) < 12:
                    return None
                magic, _, _ = struct.unpack("<III", header)
                if magic != 0x46546C67:
                    return None

                # Chunk 0 (JSON)
                chunk_header = f.read(8)
                if len(chunk_header) < 8:
                    return None
                chunk_len, _ = struct.unpack("<II", chunk_header)
                f.seek(12 + 8 + chunk_len)

                # Chunk 1 (BIN)
                bin_header = f.read(8)
                if len(bin_header) < 8:
                    return None
                bin_len, bin_type = struct.unpack("<II", bin_header)
                if bin_type != 0x004E4942:  # 'BIN\0'
                    return None
                return f.read(bin_len)
        except Exception:
            return None

    def _extract_json(self) -> Optional[Dict[str, Any]]:
        """Extract glTF JSON dictionary from GLB binary or GLTF text."""
        try:
            if self.is_glb:
                with open(self.file_path, "rb") as f:
                    header = f.read(12)
                    if len(header) < 12:
                        return None
                    magic, version, length = struct.unpack("<III", header)
                    if magic != 0x46546C67:
                        return None

                    chunk_header = f.read(8)
                    if len(chunk_header) < 8:
                        return None
                    chunk_len, chunk_type = struct.unpack("<II", chunk_header)
                    if chunk_type != 0x4E4F534A:
                        return None

                    json_data = f.read(chunk_len)
                    return json.loads(json_data.decode("utf-8"))
            else:
                with open(self.file_path, "r", encoding="utf-8") as f:
                    return json.load(f)
        except Exception:
            return None
