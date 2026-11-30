import struct
import json
from pathlib import Path


def generate_cube_glb(output_path: str):
    """Generates a fully valid, standards-compliant binary GLB 3D cube model."""
    # 24 vertices for a unit cube (-0.5 to 0.5)
    # 6 faces, 4 vertices per face
    positions = [
        # Front face
        -0.5, -0.5,  0.5,   0.5, -0.5,  0.5,   0.5,  0.5,  0.5,  -0.5,  0.5,  0.5,
        # Back face
        -0.5, -0.5, -0.5,  -0.5,  0.5, -0.5,   0.5,  0.5, -0.5,   0.5, -0.5, -0.5,
        # Top face
        -0.5,  0.5, -0.5,  -0.5,  0.5,  0.5,   0.5,  0.5,  0.5,   0.5,  0.5, -0.5,
        # Bottom face
        -0.5, -0.5, -0.5,   0.5, -0.5, -0.5,   0.5, -0.5,  0.5,  -0.5, -0.5,  0.5,
        # Right face
         0.5, -0.5, -0.5,   0.5,  0.5, -0.5,   0.5,  0.5,  0.5,   0.5, -0.5,  0.5,
        # Left face
        -0.5, -0.5, -0.5,  -0.5, -0.5,  0.5,  -0.5,  0.5,  0.5,  -0.5,  0.5, -0.5
    ]

    normals = [
        # Front
         0.0,  0.0,  1.0,   0.0,  0.0,  1.0,   0.0,  0.0,  1.0,   0.0,  0.0,  1.0,
        # Back
         0.0,  0.0, -1.0,   0.0,  0.0, -1.0,   0.0,  0.0, -1.0,   0.0,  0.0, -1.0,
        # Top
         0.0,  1.0,  0.0,   0.0,  1.0,  0.0,   0.0,  1.0,  0.0,   0.0,  1.0,  0.0,
        # Bottom
         0.0, -1.0,  0.0,   0.0, -1.0,  0.0,   0.0, -1.0,  0.0,   0.0, -1.0,  0.0,
        # Right
         1.0,  0.0,  0.0,   1.0,  0.0,  0.0,   1.0,  0.0,  0.0,   1.0,  0.0,  0.0,
        # Left
        -1.0,  0.0,  0.0,  -1.0,  0.0,  0.0,  -1.0,  0.0,  0.0,  -1.0,  0.0,  0.0
    ]

    texcoords = [
        0.0, 0.0,  1.0, 0.0,  1.0, 1.0,  0.0, 1.0,
        0.0, 0.0,  1.0, 0.0,  1.0, 1.0,  0.0, 1.0,
        0.0, 0.0,  1.0, 0.0,  1.0, 1.0,  0.0, 1.0,
        0.0, 0.0,  1.0, 0.0,  1.0, 1.0,  0.0, 1.0,
        0.0, 0.0,  1.0, 0.0,  1.0, 1.0,  0.0, 1.0,
        0.0, 0.0,  1.0, 0.0,  1.0, 1.0,  0.0, 1.0,
    ]

    indices = [
         0,  1,  2,   0,  2,  3,  # Front
         4,  5,  6,   4,  6,  7,  # Back
         8,  9, 10,   8, 10, 11,  # Top
        12, 13, 14,  12, 14, 15,  # Bottom
        16, 17, 18,  16, 18, 19,  # Right
        20, 21, 22,  20, 22, 23   # Left
    ]

    pos_bin = struct.pack(f"<{len(positions)}f", *positions)
    norm_bin = struct.pack(f"<{len(normals)}f", *normals)
    uv_bin = struct.pack(f"<{len(texcoords)}f", *texcoords)
    idx_bin = struct.pack(f"<{len(indices)}H", *indices)

    # Align each bufferView to 4-byte boundaries
    def pad4(data: bytes) -> bytes:
        pad_len = (4 - (len(data) % 4)) % 4
        return data + (b"\x00" * pad_len)

    pos_pad = pad4(pos_bin)
    norm_pad = pad4(norm_bin)
    uv_pad = pad4(uv_bin)
    idx_pad = pad4(idx_bin)

    offset_pos = 0
    len_pos = len(pos_bin)

    offset_norm = offset_pos + len(pos_pad)
    len_norm = len(norm_bin)

    offset_uv = offset_norm + len(norm_pad)
    len_uv = len(uv_bin)

    offset_idx = offset_uv + len(uv_pad)
    len_idx = len(idx_bin)

    bin_data = pos_pad + norm_pad + uv_pad + idx_pad

    gltf_dict = {
        "asset": {
            "version": "2.0",
            "generator": "GLTF DevOps Optimizer Test Generator"
        },
        "scene": 0,
        "scenes": [{"name": "DefaultScene", "nodes": [0]}],
        "nodes": [{"name": "SampleCubeNode", "mesh": 0}],
        "meshes": [{
            "name": "CubeMesh",
            "primitives": [{
                "attributes": {
                    "POSITION": 0,
                    "NORMAL": 1,
                    "TEXCOORD_0": 2
                },
                "indices": 3,
                "material": 0,
                "mode": 4
            }]
        }],
        "materials": [{
            "name": "PBR_CyanMetal",
            "pbrMetallicRoughness": {
                "baseColorFactor": [0.2, 0.7, 1.0, 1.0],
                "metallicFactor": 0.8,
                "roughnessFactor": 0.2
            }
        }],
        "accessors": [
            {
                "bufferView": 0,
                "byteOffset": 0,
                "componentType": 5126,  # FLOAT
                "count": 24,
                "type": "VEC3",
                "max": [0.5, 0.5, 0.5],
                "min": [-0.5, -0.5, -0.5]
            },
            {
                "bufferView": 1,
                "byteOffset": 0,
                "componentType": 5126,  # FLOAT
                "count": 24,
                "type": "VEC3"
            },
            {
                "bufferView": 2,
                "byteOffset": 0,
                "componentType": 5126,  # FLOAT
                "count": 24,
                "type": "VEC2"
            },
            {
                "bufferView": 3,
                "byteOffset": 0,
                "componentType": 5123,  # UNSIGNED_SHORT
                "count": 36,
                "type": "SCALAR",
                "max": [23],
                "min": [0]
            }
        ],
        "bufferViews": [
            {"buffer": 0, "byteOffset": offset_pos, "byteLength": len_pos, "target": 34962},
            {"buffer": 0, "byteOffset": offset_norm, "byteLength": len_norm, "target": 34962},
            {"buffer": 0, "byteOffset": offset_uv, "byteLength": len_uv, "target": 34962},
            {"buffer": 0, "byteOffset": offset_idx, "byteLength": len_idx, "target": 34963}
        ],
        "buffers": [{"byteLength": len(bin_data)}]
    }

    json_bytes = json.dumps(gltf_dict, separators=(",", ":")).encode("utf-8")
    # JSON chunk must be padded with trailing spaces (0x20) to 4-byte boundary
    json_pad_len = (4 - (len(json_bytes) % 4)) % 4
    json_bytes += b" " * json_pad_len

    # BIN chunk must be padded with trailing null bytes (0x00) to 4-byte boundary
    bin_pad_len = (4 - (len(bin_data) % 4)) % 4
    bin_data += b"\x00" * bin_pad_len

    total_len = 12 + (8 + len(json_bytes)) + (8 + len(bin_data))

    header = struct.pack("<III", 0x46546C67, 2, total_len)
    chunk0_hdr = struct.pack("<II", len(json_bytes), 0x4E4F534A)  # 'JSON'
    chunk1_hdr = struct.pack("<II", len(bin_data), 0x004E4942)    # 'BIN\0'

    glb_content = header + chunk0_hdr + json_bytes + chunk1_hdr + bin_data

    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "wb") as f:
        f.write(glb_content)

    print(f"Generated valid GLB at {output_path} ({len(glb_content)} bytes)")


if __name__ == "__main__":
    generate_cube_glb("sample-assets/sample_building.glb")
    generate_cube_glb("sample-assets/cube.glb")
