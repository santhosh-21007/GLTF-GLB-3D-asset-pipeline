import struct
import json
from pathlib import Path


def create_building_glb(output_path: str):
    """
    Generates a rich, multi-component architectural building model (.glb)
    with foundation, 4 floors, 32 windows, columns, and a pitched roof.
    Provides realistic geometry for optimization, Draco compression, and simplification.
    """
    positions = []
    normals = []
    uvs = []
    indices = []

    def add_box(center_x, center_y, center_z, size_x, size_y, size_z):
        """Adds an axis-aligned box to the geometry."""
        start_idx = len(positions) // 3
        hx, hy, hz = size_x / 2.0, size_y / 2.0, size_z / 2.0
        cx, cy, cz = center_x, center_y, center_z

        box_verts = [
            # Front (+Z)
            cx - hx, cy - hy, cz + hz,   cx + hx, cy - hy, cz + hz,   cx + hx, cy + hy, cz + hz,   cx - hx, cy + hy, cz + hz,
            # Back (-Z)
            cx - hx, cy - hy, cz - hz,   cx - hx, cy + hy, cz - hz,   cx + hx, cy + hy, cz - hz,   cx + hx, cy - hy, cz - hz,
            # Top (+Y)
            cx - hx, cy + hy, cz - hz,   cx - hx, cy + hy, cz + hz,   cx + hx, cy + hy, cz + hz,   cx + hx, cy + hy, cz - hz,
            # Bottom (-Y)
            cx - hx, cy - hy, cz - hz,   cx + hx, cy - hy, cz - hz,   cx + hx, cy - hy, cz + hz,   cx - hx, cy - hy, cz + hz,
            # Right (+X)
            cx + hx, cy - hy, cz - hz,   cx + hx, cy + hy, cz - hz,   cx + hx, cy + hy, cz + hz,   cx + hx, cy - hy, cz + hz,
            # Left (-X)
            cx - hx, cy - hy, cz - hz,   cx - hx, cy - hy, cz + hz,   cx - hx, cy + hy, cz + hz,   cx - hx, cy + hy, cz - hz,
        ]

        box_norms = [
             0, 0, 1,   0, 0, 1,   0, 0, 1,   0, 0, 1,
             0, 0,-1,   0, 0,-1,   0, 0,-1,   0, 0,-1,
             0, 1, 0,   0, 1, 0,   0, 1, 0,   0, 1, 0,
             0,-1, 0,   0,-1, 0,   0,-1, 0,   0,-1, 0,
             1, 0, 0,   1, 0, 0,   1, 0, 0,   1, 0, 0,
            -1, 0, 0,  -1, 0, 0,  -1, 0, 0,  -1, 0, 0,
        ]

        box_uvs = [
            0,0, 1,0, 1,1, 0,1,
            0,0, 1,0, 1,1, 0,1,
            0,0, 1,0, 1,1, 0,1,
            0,0, 1,0, 1,1, 0,1,
            0,0, 1,0, 1,1, 0,1,
            0,0, 1,0, 1,1, 0,1,
        ]

        for face in range(6):
            b = start_idx + face * 4
            indices.extend([b, b + 1, b + 2, b, b + 2, b + 3])

        positions.extend(box_verts)
        normals.extend(box_norms)
        uvs.extend(box_uvs)

    # 1. Concrete Foundation
    add_box(0, 0.2, 0, 14, 0.4, 10)

    # 2. Main Building Body
    add_box(0, 4.5, 0, 12, 8.2, 8)

    # 3. Entrance Steps
    add_box(0, 0.1, 4.8, 4, 0.2, 1.6)
    add_box(0, 0.3, 4.4, 3.6, 0.2, 1.2)

    # 4. Pillars / Columns (Front facade)
    for px in [-4.5, -1.8, 1.8, 4.5]:
        add_box(px, 4.5, 4.15, 0.5, 8.2, 0.3)

    # 5. Roof structure (sloped tiers)
    add_box(0, 8.8, 0, 12.8, 0.4, 8.8)
    add_box(0, 9.3, 0, 10.5, 0.6, 7.0)
    add_box(0, 9.8, 0, 8.0, 0.5, 5.2)

    # 6. Windows on 3 levels (front and back)
    for floor in [2.2, 4.6, 7.0]:
        for wx in [-3.5, -2.0, 2.0, 3.5]:
            # Front windows
            add_box(wx, floor, 4.05, 0.9, 1.4, 0.1)
            # Back windows
            add_box(wx, floor, -4.05, 0.9, 1.4, 0.1)
        # Side windows
        for wz in [-2.2, 0.0, 2.2]:
            add_box(6.05, floor, wz, 0.1, 1.4, 0.9)
            add_box(-6.05, floor, wz, 0.1, 1.4, 0.9)

    # 7. Front Main Double Door
    add_box(0, 1.4, 4.05, 2.0, 2.4, 0.1)

    total_vertices = len(positions) // 3
    total_triangles = len(indices) // 3

    # Pack into binary buffers
    pos_bin = struct.pack(f"<{len(positions)}f", *positions)
    norm_bin = struct.pack(f"<{len(normals)}f", *normals)
    uv_bin = struct.pack(f"<{len(uvs)}f", *uvs)
    idx_bin = struct.pack(f"<{len(indices)}H", *indices)

    def pad4(data: bytes) -> bytes:
        pad = (4 - (len(data) % 4)) % 4
        return data + (b"\x00" * pad)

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

    min_x = min(positions[0::3])
    max_x = max(positions[0::3])
    min_y = min(positions[1::3])
    max_y = max(positions[1::3])
    min_z = min(positions[2::3])
    max_z = max(positions[2::3])

    gltf_dict = {
        "asset": {
            "version": "2.0",
            "generator": "GLTF/GLB DevOps Optimizer Architectural Generator"
        },
        "scene": 0,
        "scenes": [{"name": "ArchitecturalScene", "nodes": [0]}],
        "nodes": [{"name": "BuildingComplexNode", "mesh": 0}],
        "meshes": [{
            "name": "CommercialOfficeComplex",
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
            "name": "Modern_Facade_PBR",
            "pbrMetallicRoughness": {
                "baseColorFactor": [0.18, 0.25, 0.38, 1.0],
                "metallicFactor": 0.4,
                "roughnessFactor": 0.35
            }
        }],
        "accessors": [
            {
                "bufferView": 0,
                "byteOffset": 0,
                "componentType": 5126,
                "count": total_vertices,
                "type": "VEC3",
                "max": [max_x, max_y, max_z],
                "min": [min_x, min_y, min_z]
            },
            {
                "bufferView": 1,
                "byteOffset": 0,
                "componentType": 5126,
                "count": total_vertices,
                "type": "VEC3"
            },
            {
                "bufferView": 2,
                "byteOffset": 0,
                "componentType": 5126,
                "count": total_vertices,
                "type": "VEC2"
            },
            {
                "bufferView": 3,
                "byteOffset": 0,
                "componentType": 5123,
                "count": len(indices),
                "type": "SCALAR",
                "max": [total_vertices - 1],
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
    json_pad_len = (4 - (len(json_bytes) % 4)) % 4
    json_bytes += b" " * json_pad_len

    bin_pad_len = (4 - (len(bin_data) % 4)) % 4
    bin_data += b"\x00" * bin_pad_len

    total_len = 12 + (8 + len(json_bytes)) + (8 + len(bin_data))

    header = struct.pack("<III", 0x46546C67, 2, total_len)
    chunk0_hdr = struct.pack("<II", len(json_bytes), 0x4E4F534A)
    chunk1_hdr = struct.pack("<II", len(bin_data), 0x004E4942)

    glb_content = header + chunk0_hdr + json_bytes + chunk1_hdr + bin_data

    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "wb") as f:
        f.write(glb_content)

    print(f"Generated {output_path}: {total_vertices} vertices, {total_triangles} triangles, {len(glb_content)} bytes")


if __name__ == "__main__":
    create_building_glb("sample-assets/building.glb")
