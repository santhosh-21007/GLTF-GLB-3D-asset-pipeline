# REST API Reference Manual

The GLTF/GLB 3D Asset Pipeline exposes an OpenAPI-compliant REST API on port `8000`.

## Base URL
```
http://localhost:8000/api
```

---

## Endpoints

### 1. Upload Asset
- **Method**: `POST`
- **Path**: `/api/assets/upload`
- **Content-Type**: `multipart/form-data`
- **Body**: `file` (.glb or .gltf, max 150MB)
- **Response**: `200 OK`
```json
{
  "id": "3a7a932e-13c5-4309-84b2-2972ba7e1d52",
  "original_filename": "building.glb",
  "file_format": "glb",
  "original_file_size": 46608,
  "vertex_count": 1296,
  "triangle_count": 648,
  "mesh_count": 1,
  "material_count": 1,
  "texture_count": 0,
  "processing_status": "ANALYZED",
  "validation_details": {
    "valid": true,
    "checks": {
      "file_format": true,
      "readability": true,
      "structure": true,
      "mesh_data": true,
      "materials_detected": true,
      "textures_detected": false,
      "no_broken_references": true
    }
  }
}
```

---

### 2. List All Assets
- **Method**: `GET`
- **Path**: `/api/assets`
- **Response**: `200 OK` (Array of Asset objects)

---

### 3. Get Asset by ID
- **Method**: `GET`
- **Path**: `/api/assets/{asset_id}`
- **Response**: `200 OK`

---

### 4. Optimize Asset
- **Method**: `POST`
- **Path**: `/api/assets/{asset_id}/optimize`
- **Content-Type**: `application/json`
- **Body**:
```json
{
  "mesh_optimization": true,
  "remove_unused": true,
  "simplify": false,
  "simplify_ratio": 0.75,
  "draco": true,
  "meshopt": false,
  "texture_resize": false,
  "max_texture_size": 1024
}
```
- **Response**: `200 OK`
```json
{
  "id": "3a7a932e-13c5-4309-84b2-2972ba7e1d52",
  "original_file_size": 46608,
  "optimized_file_size": 3768,
  "optimization_percentage": 91.92,
  "processing_time_seconds": 6.84,
  "processing_status": "OPTIMIZED"
}
```

---

### 5. Download 3D Asset
- **Method**: `GET`
- **Path**: `/api/assets/{asset_id}/download?target=optimized`
- **Response**: `200 OK` (Binary stream `model/gltf-binary` or `model/gltf+json`)

---

### 6. Serve 3D File for Three.js Viewer
- **Method**: `GET`
- **Path**: `/api/assets/{asset_id}/file?version=optimized`
- **Response**: `200 OK` (Binary stream)

---

### 7. Optimization Report
- **Method**: `GET`
- **Path**: `/api/assets/{asset_id}/report?format=json`
- **Response**: `200 OK`

- **Method**: `GET`
- **Path**: `/api/assets/{asset_id}/report/download`
- **Response**: `200 OK` (Downloadable HTML report)

---

### 8. Dashboard Statistics
- **Method**: `GET`
- **Path**: `/api/dashboard/stats`
- **Response**: `200 OK`
```json
{
  "total_assets": 12,
  "processed_assets": 12,
  "optimized_assets": 10,
  "storage_saved_bytes": 1458920,
  "storage_saved_formatted": "1.39 MB",
  "average_reduction_percentage": 78.45
}
```

---

### 9. DevOps Pipeline Status
- **Method**: `GET`
- **Path**: `/api/pipeline/{asset_id}`
- **Response**: `200 OK` (8-stage execution status and timestamps)
