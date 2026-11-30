# System Architecture & Technical Design

## 1. Overview
The **GLTF/GLB 3D Asset Pipeline & DevOps Optimizer** is a production-oriented developer platform designed to ingest, validate, analyze, optimize, compress, and prepare 3D models for automated continuous deployment to VR, AR, Web 3D, and Metaverse runtimes.

```
       +-------------------------------------------------------+
       |                  React + Vite Frontend                |
       |  (Three.js 3D Viewer, Dashboard, Comparison, Reports) |
       +-------------------------------------------------------+
                                  |
                                  | REST API (HTTP/JSON + Binary)
                                  v
       +-------------------------------------------------------+
       |                  FastAPI Backend Server               |
       +-------------------------------------------------------+
             |                    |                   |
             v                    v                   v
     +---------------+    +---------------+   +---------------+
     | GLTFValidator |    | AssetAnalyzer |   |AssetOptimizer |
     +---------------+    +---------------+   +---------------+
                                                      |
                                                      v
                                              +---------------+
                                              | glTF-Transform|
                                              | Draco/Meshopt |
                                              +---------------+
                                                      |
                                                      v
                                        +----------------------------+
                                        | SQLite DB / Storage Engine |
                                        +----------------------------+
```

## 2. Core Modules

### 2.1 Backend Architecture
- **FastAPI Core**: Asynchronous Python ASGI application providing REST endpoints, streaming uploads with 150MB limits, and CORS management.
- **SQLAlchemy ORM**: Configured for SQLite with thread-safe connection pooling, architected for drop-in MySQL compatibility.
- **Validation Engine (`validator.py`)**:
  - Validates 12-byte GLB binary headers (`0x46546C67` magic, version 2).
  - Checks JSON chunk structure and byte length offsets.
  - Verifies accessor bounds, bufferView alignments, and mesh primitive attribute integrity (`POSITION`, `NORMAL`, `TEXCOORD_0`).
  - Verifies internal/external image and buffer URIs to ensure no broken references.
- **Asset Analysis Engine (`asset_analyzer.py`)**:
  - Parses real geometric properties directly from glTF accessors.
  - Computes exact vertex counts, triangle counts, and polygon density.
  - Audits materials, textures, animations, skins, and scenes.
- **Optimization & Compression Engine (`asset_optimizer.py` & `compressor.py`)**:
  - Integrates `@gltf-transform/cli`.
  - Applies vertex welding and deduplication (`weld`, `dedup`).
  - Prunes unused scene nodes, materials, and textures (`prune`).
  - Simplifies mesh polygon count based on user-configured ratio.
  - Applies Google Draco geometry compression (`draco`) and Meshopt compression (`meshopt`).
  - Always preserves the original uploaded asset untouched.
- **DevOps Pipeline Telemetry**:
  - Tracks 8-stage deployment lifecycle:
    `SOURCE -> VALIDATE -> ANALYZE -> OPTIMIZE -> COMPRESS -> TEST -> PACKAGE -> DEPLOY`
  - Stores execution start/end timestamps and granular status codes.
- **Report Generator (`report_generator.py`)**:
  - Produces structured JSON audit logs and standalone, printable HTML reports.

### 2.2 Frontend Architecture
- **React 18 + Vite**: High performance SPA bundle.
- **Three.js WebGL Engine (`ModelViewer.jsx`)**:
  - Perspective camera with auto-fit framing (`THREE.Box3`).
  - OrbitControls for 360-degree rotation, pan, zoom, and camera reset.
  - Real-time wireframe toggle, turntable auto-rotation, and lighting presets.
  - Google Draco WebAssembly loader integration for rendering compressed models.
- **DevOps Dashboard**:
  - Live metric aggregation from the database (Total Assets, Processed, Optimized, Storage Saved).
- **Comparison Engine (`ComparisonPanel.jsx`)**:
  - Side-by-side or toggleable 3D view comparing original and optimized models.
  - Exact formula: `((Original Size - Optimized Size) / Original Size) * 100`.
