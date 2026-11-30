# Sample 3D Assets for Testing and Demonstration

This directory contains standards-compliant binary glTF (`.glb`) 3D models and automated Python generators for testing the optimization pipeline.

## Files Included

1. **`building.glb`**:
   - Complex architectural model featuring a foundation, multiple floors, 32 windows, front facade columns, entrance steps, and a multi-tiered roof.
   - Vertices: **1,296**
   - Triangles: **648**
   - Size: **~46.6 KB**
   - Demonstrates up to **91.9% size reduction** when processed with Google Draco geometry compression!

2. **`cube.glb`**:
   - Standards-compliant unit cube with 24 vertices (separate face normals), 12 triangles, UV coordinates, and PBR metallic roughness material.
   - Size: **~2.0 KB**

3. **`generate_building.py`**:
   - Python script that algorithmically generates `building.glb` without requiring external 3D modeling software like Blender.
   - Run: `python generate_building.py`

4. **`generate_sample.py`**:
   - Python script that generates `cube.glb`.
   - Run: `python generate_sample.py`
