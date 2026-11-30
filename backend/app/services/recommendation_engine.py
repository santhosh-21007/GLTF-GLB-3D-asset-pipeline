"""
Smart Optimization Recommendation Engine for GLTF/GLB Assets.

NOTE: This is a deterministic, rule-based algorithmic recommendation engine
and does NOT employ machine learning or artificial intelligence.
All recommendations and health scores are computed directly from real physical
and topological metrics of the parsed 3D model.
"""

from typing import Dict, Any, List, Optional
from app.utils.size_utils import format_bytes
from app.services.recommendation_rules import (
    FILE_SIZE_WARNING_BYTES,
    FILE_SIZE_HIGH_BYTES,
    FILE_SIZE_MODERATE_BYTES,
    TRIANGLE_COUNT_WARNING,
    TRIANGLE_COUNT_HIGH,
    TRIANGLE_COUNT_MOBILE_WARNING,
    TRIANGLE_COUNT_MOBILE_HIGH,
    TRIANGLE_COUNT_VR_WARNING,
    TRIANGLE_COUNT_VR_HIGH,
    TEXTURE_RES_WARNING,
    TEXTURE_RES_HIGH,
    TEXTURE_COUNT_WARNING,
    MATERIAL_COUNT_WARNING,
    PRIORITY_HIGH,
    PRIORITY_MEDIUM,
    PRIORITY_LOW,
    PRIORITY_SORT_ORDER,
    PRESET_WEB,
    PRESET_MOBILE,
    PRESET_VR,
    PRESET_HIGH_QUALITY,
    PRESET_MAX_COMPRESSION,
    PRESET_CUSTOM,
    ALL_PRESETS,
    PRESET_CONFIGS,
)


class RecommendationEngine:
    """
    Evaluates real 3D asset analysis metrics and produces prioritized,
    actionable optimization recommendations along with an Asset Health Score (0-100).
    """

    def __init__(self, analysis_data: Dict[str, Any], preset: str = PRESET_WEB):
        self.data = analysis_data or {}
        self.preset = preset if preset in ALL_PRESETS else PRESET_WEB

        # Extract real metrics with safe fallbacks
        self.file_size = int(self.data.get("file_size", 0) or 0)
        self.triangle_count = int(self.data.get("triangle_count", 0) or 0)
        self.vertex_count = int(self.data.get("vertex_count", 0) or 0)
        self.texture_count = int(self.data.get("texture_count", 0) or 0)
        self.material_count = int(self.data.get("material_count", 0) or 0)
        self.node_count = int(self.data.get("node_count", 0) or 0)
        self.mesh_count = int(self.data.get("mesh_count", 0) or 0)
        self.animation_count = int(self.data.get("animation_count", 0) or 0)
        self.file_type = str(self.data.get("file_type", "glb") or "glb").lower()

        self.max_texture_res = int(self.data.get("maximum_texture_resolution", 0) or 0)
        self.large_texture_count = int(self.data.get("large_texture_count", 0) or 0)
        self.unused_resource_count = int(self.data.get("unused_resource_count", 0) or 0)

        # Compression state
        extensions_used = self.data.get("extensions_used", []) or []
        extensions_req = self.data.get("extensions_required", []) or []
        all_exts = set(extensions_used) | set(extensions_req)
        self.is_compressed = bool(
            self.data.get("is_compressed", False)
            or "KHR_draco_mesh_compression" in all_exts
            or "EXT_meshopt_compression" in all_exts
        )

    def evaluate(self) -> Dict[str, Any]:
        """
        Runs recommendation rules and returns structured output including
        recommendations sorted by priority, health score, status, and summary.
        """
        recommendations: List[Dict[str, Any]] = []

        # Rule 1: Triangle / Polygon Count
        self._check_geometry(recommendations)

        # Rule 2: File Size
        self._check_file_size(recommendations)

        # Rule 3: Texture Resolution
        self._check_textures(recommendations)

        # Rule 4: Compression Status
        self._check_compression(recommendations)

        # Rule 5: Unused Resources
        self._check_unused_resources(recommendations)

        # Rule 6: Material Count & Draw Calls
        self._check_materials(recommendations)

        # Rule 7: File Container Format
        self._check_format(recommendations)

        # Sort recommendations: High (1) -> Medium (2) -> Low (3)
        recommendations.sort(key=lambda r: PRIORITY_SORT_ORDER.get(r["priority"], 99))

        # Calculate Asset Health Score
        health_score, health_status, summary = self._calculate_health_score(recommendations)

        # Determine recommended preset
        recommended_preset = self._determine_recommended_preset()

        return {
            "health_score": health_score,
            "health_status": health_status,
            "summary": summary,
            "selected_preset": self.preset,
            "recommended_preset": recommended_preset,
            "preset_config": PRESET_CONFIGS.get(self.preset, PRESET_CONFIGS[PRESET_WEB]),
            "total_recommendations": len(recommendations),
            "recommendations": recommendations,
            "metrics": {
                "file_size": self.file_size,
                "file_size_formatted": format_bytes(self.file_size),
                "triangle_count": self.triangle_count,
                "vertex_count": self.vertex_count,
                "material_count": self.material_count,
                "texture_count": self.texture_count,
                "maximum_texture_resolution": self.max_texture_res,
                "large_texture_count": self.large_texture_count,
                "unused_resource_count": self.unused_resource_count,
                "is_compressed": self.is_compressed,
                "file_type": self.file_type,
            }
        }

    def _check_geometry(self, recs: List[Dict[str, Any]]):
        tri_warn = TRIANGLE_COUNT_WARNING
        tri_high = TRIANGLE_COUNT_HIGH

        if self.preset == PRESET_MOBILE:
            tri_warn = TRIANGLE_COUNT_MOBILE_WARNING
            tri_high = TRIANGLE_COUNT_MOBILE_HIGH
        elif self.preset == PRESET_VR:
            tri_warn = TRIANGLE_COUNT_VR_WARNING
            tri_high = TRIANGLE_COUNT_VR_HIGH

        if self.triangle_count > tri_high:
            recs.append({
                "id": "high-polygon-count",
                "category": "geometry",
                "priority": PRIORITY_HIGH,
                "title": "High Polygon Count",
                "severity": "high",
                "description": f"This model contains {self.triangle_count:,} triangles, which severely strains realtime GPU vertex processing.",
                "recommendation": "Apply stronger mesh simplification (decimate 50% or more).",
                "expected_benefit": "Lower GPU usage, smoother frame rate, and faster rendering across all devices.",
                "action": "geometry_optimization",
                "supported": True,
                "suggested_params": {
                    "simplify": True,
                    "simplify_ratio": 0.50,
                    "mesh_optimization": True
                }
            })
        elif self.triangle_count > tri_warn:
            recs.append({
                "id": "high-polygon-count",
                "category": "geometry",
                "priority": PRIORITY_MEDIUM,
                "title": "Elevated Polygon Count",
                "severity": "warning",
                "description": f"This model contains {self.triangle_count:,} triangles, which may reduce performance on mobile or web renderers.",
                "recommendation": "Reduce geometry using mesh simplification.",
                "expected_benefit": "Lower GPU usage and faster rendering.",
                "action": "geometry_optimization",
                "supported": True,
                "suggested_params": {
                    "simplify": True,
                    "simplify_ratio": 0.75,
                    "mesh_optimization": True
                }
            })

    def _check_file_size(self, recs: List[Dict[str, Any]]):
        warn_bytes = FILE_SIZE_WARNING_BYTES
        high_bytes = FILE_SIZE_HIGH_BYTES
        if self.preset == PRESET_MOBILE:
            warn_bytes = 25 * 1024 * 1024
            high_bytes = 50 * 1024 * 1024

        if self.file_size > high_bytes:
            recs.append({
                "id": "large-file-size",
                "category": "file_size",
                "priority": PRIORITY_HIGH,
                "title": "Excessive File Size",
                "severity": "high",
                "description": f"Original file size is {format_bytes(self.file_size)}, causing severe download latency and high bandwidth costs.",
                "recommendation": "Use maximum compression and texture optimization.",
                "expected_benefit": "Up to 80-90% smaller payload, faster CDN distribution, and rapid initial loading.",
                "action": "compression",
                "supported": True,
                "suggested_params": {
                    "draco": True,
                    "mesh_optimization": True,
                    "remove_unused": True,
                    "texture_resize": True,
                    "max_texture_size": 1024
                }
            })
        elif self.file_size > warn_bytes:
            recs.append({
                "id": "large-file-size",
                "category": "file_size",
                "priority": PRIORITY_MEDIUM,
                "title": "Large File Size",
                "severity": "warning",
                "description": f"Original file size is {format_bytes(self.file_size)}, which is heavy for web or mobile streaming.",
                "recommendation": "Compress the asset and remove unnecessary data.",
                "expected_benefit": "Reduced storage and bandwidth usage, improving user retention.",
                "action": "compression",
                "supported": True,
                "suggested_params": {
                    "draco": True,
                    "mesh_optimization": True,
                    "remove_unused": True
                }
            })

    def _check_textures(self, recs: List[Dict[str, Any]]):
        if self.max_texture_res > TEXTURE_RES_HIGH:
            recs.append({
                "id": "large-textures",
                "category": "texture",
                "priority": PRIORITY_HIGH,
                "title": "Ultra-High Texture Resolution",
                "severity": "high",
                "description": f"Found textures exceeding 4096×4096 (maximum detected: {self.max_texture_res}px), causing severe VRAM consumption.",
                "recommendation": "Resize textures to 2048×2048 and compress them.",
                "expected_benefit": "Drastic drop in VRAM consumption, avoiding out-of-memory browser tab crashes on mobile devices.",
                "action": "texture_optimization",
                "supported": True,
                "suggested_params": {
                    "texture_resize": True,
                    "max_texture_size": 2048
                }
            })
        elif self.max_texture_res > TEXTURE_RES_WARNING:
            recs.append({
                "id": "large-textures",
                "category": "texture",
                "priority": PRIORITY_MEDIUM,
                "title": "Large Textures",
                "severity": "warning",
                "description": f"Textures larger than 2048×2048 detected ({self.large_texture_count} large maps, max: {self.max_texture_res}px).",
                "recommendation": "Resize textures to 1024×1024 or 2048×2048.",
                "expected_benefit": "Faster asset download, reduced texture decoding time, and lower memory footprint.",
                "action": "texture_optimization",
                "supported": True,
                "suggested_params": {
                    "texture_resize": True,
                    "max_texture_size": 1024
                }
            })

        if self.texture_count > TEXTURE_COUNT_WARNING:
            recs.append({
                "id": "too-many-textures",
                "category": "texture",
                "priority": PRIORITY_MEDIUM,
                "title": "High Texture Map Count",
                "severity": "warning",
                "description": f"Asset defines {self.texture_count} separate texture maps, requiring multiple WebGL sampler bindings.",
                "recommendation": "Review and combine texture channels (e.g. ORM: Occlusion/Roughness/Metallic packing).",
                "expected_benefit": "Fewer texture switches and reduced GPU memory overhead.",
                "action": "texture_optimization",
                "supported": False,  # Manual review recommended
                "suggested_params": {}
            })

    def _check_compression(self, recs: List[Dict[str, Any]]):
        if not self.is_compressed:
            prio = PRIORITY_HIGH if self.file_size > FILE_SIZE_MODERATE_BYTES else PRIORITY_MEDIUM
            recs.append({
                "id": "uncompressed-mesh",
                "category": "compression",
                "priority": prio,
                "title": "Uncompressed Geometry Buffers",
                "severity": "high" if prio == PRIORITY_HIGH else "warning",
                "description": "The asset geometry buffers are uncompressed. Neither Google Draco nor Meshopt compression is applied.",
                "recommendation": "Enable Meshopt or Draco compression.",
                "expected_benefit": "Significant 40% to 75% file size reduction with zero visual fidelity loss.",
                "action": "compression",
                "supported": True,
                "suggested_params": {
                    "draco": True,
                    "meshopt": False
                }
            })

    def _check_unused_resources(self, recs: List[Dict[str, Any]]):
        if self.unused_resource_count > 0:
            recs.append({
                "id": "unused-resources",
                "category": "cleanup",
                "priority": PRIORITY_MEDIUM if self.unused_resource_count > 5 else PRIORITY_LOW,
                "title": "Unused Resources Detected",
                "severity": "warning",
                "description": f"Detected {self.unused_resource_count} unreferenced properties (unused textures, materials, or orphan scene nodes).",
                "recommendation": "Remove unused textures, materials, nodes, or buffers.",
                "expected_benefit": "Cleans scene graph hierarchy and eliminates dead payload bytes.",
                "action": "remove_unused_resources",
                "supported": True,
                "suggested_params": {
                    "remove_unused": True
                }
            })

    def _check_materials(self, recs: List[Dict[str, Any]]):
        if self.material_count > MATERIAL_COUNT_WARNING:
            recs.append({
                "id": "high-material-count",
                "category": "material",
                "priority": PRIORITY_MEDIUM,
                "title": "High Material Count",
                "severity": "warning",
                "description": f"Asset contains {self.material_count} distinct materials, which can create excess WebGL draw calls.",
                "recommendation": "Merge similar materials where possible.",
                "expected_benefit": "Reduced draw calls and higher rendering throughput.",
                "action": "material_optimization",
                "supported": False,  # Manual review recommended
                "suggested_params": {}
            })

    def _check_format(self, recs: List[Dict[str, Any]]):
        if self.file_type == "gltf":
            recs.append({
                "id": "gltf-format-container",
                "category": "format",
                "priority": PRIORITY_LOW,
                "title": "Separate Multi-File glTF Container",
                "severity": "info",
                "description": "Asset is stored in multi-file .gltf format instead of binary .glb container.",
                "recommendation": "Consider exporting as GLB when a single portable file is preferred.",
                "expected_benefit": "Eliminates relative URI path errors and packages all buffers and textures into one single file.",
                "action": "format_export",
                "supported": True,
                "suggested_params": {}
            })

    def _calculate_health_score(self, recommendations: List[Dict[str, Any]]) -> (int, str, str):
        """
        Calculates an objective Asset Health Score from 0 to 100 based on physical metrics.
        Score meaning:
            80–100: Good
            60–79:  Needs Optimization
            0–59:   Poor
        """
        score = 100

        # File size deductions
        if self.file_size > FILE_SIZE_HIGH_BYTES:
            score -= 25
        elif self.file_size > FILE_SIZE_WARNING_BYTES:
            score -= 15
        elif self.file_size > FILE_SIZE_MODERATE_BYTES:
            score -= 5

        # Triangle count deductions
        if self.triangle_count > TRIANGLE_COUNT_HIGH:
            score -= 25
        elif self.triangle_count > TRIANGLE_COUNT_WARNING:
            score -= 15
        elif self.triangle_count > 50_000:
            score -= 5

        # Texture resolution deductions
        if self.max_texture_res > TEXTURE_RES_HIGH:
            score -= 20
        elif self.max_texture_res > TEXTURE_RES_WARNING:
            score -= 10

        # Texture count deductions
        if self.texture_count > 15:
            score -= 10
        elif self.texture_count > 10:
            score -= 5

        # Material count deductions
        if self.material_count > 15:
            score -= 10
        elif self.material_count > 10:
            score -= 5

        # Unused resources deductions
        if self.unused_resource_count > 5:
            score -= 10
        elif self.unused_resource_count > 0:
            score -= 5

        # Compression deduction
        if not self.is_compressed:
            score -= 15

        # Format deduction
        if self.file_type == "gltf":
            score -= 5

        # Clamp strictly between 0 and 100
        score = max(0, min(100, score))

        if score >= 80:
            status = "Good"
            summary = "Your asset is mostly optimized."
        elif score >= 60:
            status = "Needs Optimization"
            summary = "Your asset can be improved before deployment."
        else:
            status = "Poor"
            summary = "This asset requires optimization before web or VR deployment."

        return score, status, summary

    def _determine_recommended_preset(self) -> str:
        """Determines the most suitable optimization preset based on detected bottlenecks."""
        if self.file_size > FILE_SIZE_HIGH_BYTES or self.triangle_count > TRIANGLE_COUNT_HIGH:
            return PRESET_MAX_COMPRESSION
        if self.preset == PRESET_VR or (self.triangle_count > TRIANGLE_COUNT_VR_WARNING and self.file_size < 30 * 1024 * 1024):
            return PRESET_VR
        if self.preset == PRESET_MOBILE or self.max_texture_res > 2048:
            return PRESET_MOBILE
        if self.triangle_count < 20_000 and self.file_size < 10 * 1024 * 1024 and self.is_compressed:
            return PRESET_HIGH_QUALITY
        return PRESET_WEB
