"""
Recommendation Rules and Configurable Thresholds for GLTF/GLB Assets.

This module defines deterministic, rule-based thresholds for detecting potential
performance, size, and runtime bottlenecks in 3D assets.
NOTE: This is a purely rule-based algorithmic recommendation system (not machine learning/AI).
"""

from typing import Dict, Any

# ==============================================================================
# 1. FILE SIZE THRESHOLDS (in bytes)
# ==============================================================================
FILE_SIZE_WARNING_BYTES = 50 * 1024 * 1024   # 50 MB
FILE_SIZE_HIGH_BYTES = 100 * 1024 * 1024     # 100 MB
FILE_SIZE_MODERATE_BYTES = 20 * 1024 * 1024  # 20 MB

# ==============================================================================
# 2. GEOMETRY / TRIANGLE COUNT THRESHOLDS
# ==============================================================================
TRIANGLE_COUNT_WARNING = 100_000
TRIANGLE_COUNT_HIGH = 250_000

# Mobile/VR strict geometry limits
TRIANGLE_COUNT_MOBILE_WARNING = 50_000
TRIANGLE_COUNT_MOBILE_HIGH = 100_000

TRIANGLE_COUNT_VR_WARNING = 75_000
TRIANGLE_COUNT_VR_HIGH = 150_000

# ==============================================================================
# 3. TEXTURE RESOLUTION & COUNT THRESHOLDS
# ==============================================================================
TEXTURE_RES_WARNING = 2048
TEXTURE_RES_HIGH = 4096

TEXTURE_COUNT_WARNING = 10
TEXTURE_COUNT_HIGH = 20

# ==============================================================================
# 4. MATERIAL & SCENE GRAPH THRESHOLDS
# ==============================================================================
MATERIAL_COUNT_WARNING = 10
MATERIAL_COUNT_HIGH = 20

NODE_COUNT_WARNING = 150

# Unused resources threshold
UNUSED_RESOURCES_THRESHOLD = 0

# ==============================================================================
# 5. PRIORITY DEFINITIONS & THEME COLORS
# ==============================================================================
PRIORITY_HIGH = "high"
PRIORITY_MEDIUM = "medium"
PRIORITY_LOW = "low"

PRIORITY_SORT_ORDER = {
    PRIORITY_HIGH: 1,
    PRIORITY_MEDIUM: 2,
    PRIORITY_LOW: 3
}

PRIORITY_COLORS = {
    PRIORITY_HIGH: "#EF4444",
    PRIORITY_MEDIUM: "#F59E0B",
    PRIORITY_LOW: "#00D9FF",
    "completed": "#22C55E"
}

# ==============================================================================
# 6. OPTIMIZATION PRESETS & ASSOCIATED PARAMETERS
# ==============================================================================
PRESET_WEB = "Web"
PRESET_MOBILE = "Mobile"
PRESET_VR = "VR"
PRESET_HIGH_QUALITY = "High Quality"
PRESET_MAX_COMPRESSION = "Maximum Compression"
PRESET_CUSTOM = "Custom"

ALL_PRESETS = [
    PRESET_WEB,
    PRESET_MOBILE,
    PRESET_VR,
    PRESET_HIGH_QUALITY,
    PRESET_MAX_COMPRESSION,
    PRESET_CUSTOM
]

PRESET_CONFIGS: Dict[str, Dict[str, Any]] = {
    PRESET_WEB: {
        "name": PRESET_WEB,
        "description": "Balanced geometry simplification, texture scaling to 1024px, and Draco mesh compression for desktop and mobile web loading.",
        "params": {
            "mesh_optimization": True,
            "remove_unused": True,
            "simplify": True,
            "simplify_ratio": 0.80,
            "draco": True,
            "meshopt": False,
            "texture_resize": True,
            "max_texture_size": 1024
        }
    },
    PRESET_MOBILE: {
        "name": PRESET_MOBILE,
        "description": "Strong 50% polygon decimation and 512px texture resizing for mobile hardware, minimal memory overhead, and fast streaming.",
        "params": {
            "mesh_optimization": True,
            "remove_unused": True,
            "simplify": True,
            "simplify_ratio": 0.50,
            "draco": True,
            "meshopt": False,
            "texture_resize": True,
            "max_texture_size": 512
        }
    },
    PRESET_VR: {
        "name": PRESET_VR,
        "description": "High-fidelity Meshopt compression with 2048px textures and careful simplification to sustain solid 90+ FPS in VR/XR headsets.",
        "params": {
            "mesh_optimization": True,
            "remove_unused": True,
            "simplify": True,
            "simplify_ratio": 0.75,
            "draco": False,
            "meshopt": True,
            "texture_resize": True,
            "max_texture_size": 2048
        }
    },
    PRESET_HIGH_QUALITY: {
        "name": PRESET_HIGH_QUALITY,
        "description": "Lossless Meshopt quantization, vertex welding, and full texture preservation for premium showcase rendering.",
        "params": {
            "mesh_optimization": True,
            "remove_unused": True,
            "simplify": False,
            "simplify_ratio": 0.90,
            "draco": False,
            "meshopt": True,
            "texture_resize": False,
            "max_texture_size": 2048
        }
    },
    PRESET_MAX_COMPRESSION: {
        "name": PRESET_MAX_COMPRESSION,
        "description": "Maximum payload reduction combining 60% polygon reduction, 512px textures, pruning, and Google Draco mesh compression.",
        "params": {
            "mesh_optimization": True,
            "remove_unused": True,
            "simplify": True,
            "simplify_ratio": 0.40,
            "draco": True,
            "meshopt": False,
            "texture_resize": True,
            "max_texture_size": 512
        }
    },
    PRESET_CUSTOM: {
        "name": PRESET_CUSTOM,
        "description": "Custom user-selected parameters tailored to specific pipeline requirements.",
        "params": {
            "mesh_optimization": True,
            "remove_unused": True,
            "simplify": False,
            "simplify_ratio": 0.75,
            "draco": True,
            "meshopt": False,
            "texture_resize": False,
            "max_texture_size": 1024
        }
    }
}
