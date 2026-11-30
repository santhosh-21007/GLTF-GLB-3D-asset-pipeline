# GLTF/GLB 3D Asset Pipeline & DevOps Optimizer

[![CI Pipeline](https://github.com/organization/gltf-devops-optimizer/actions/workflows/ci.yml/badge.svg)](https://github.com/organization/gltf-devops-optimizer/actions/workflows/ci.yml)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg?logo=react&logoColor=black)](https://reactjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-0.160+-black.svg?logo=three.js&logoColor=white)](https://threejs.org/)
[![glTF-Transform](https://img.shields.io/badge/glTF--Transform-4.4+-ff69b4.svg)](https://gltf-transform.dev/)

An automated web engineering platform and continuous delivery pipeline for 3D assets (`.gltf` and `.glb`). It allows engineering teams to upload 3D models, validate structural integrity, analyze geometric complexity, compress geometry using Google Draco & Meshopt, inspect models in an interactive Three.js 3D viewer, compare before-and-after metrics, generate audit reports, and prepare optimized assets for automated deployment.

---

## 1. Problem Statement

3D models utilized in Virtual Reality (VR), Augmented Reality (AR), Web 3D applications, Gaming, and Digital Twins often suffer from:
- Excessive file sizes resulting in sluggish downloads and high CDN costs.
- High polygon and vertex density overwhelming client GPU fill rates.
- Unused scene nodes, unreferenced materials, and duplicate accessors.
- Broken texture references and non-standard buffer layouts.
- Performance degradation and low frame rates (<90 FPS in VR headsets causing motion sickness).

Traditionally, developers must manually inspect and optimize models using multiple disconnected desktop utilities. This manual workflow is slow, inconsistent, and difficult to integrate into continuous integration (CI/CD) environments.

---

## 2. The Solution

The **GLTF/GLB 3D Asset Pipeline & DevOps Optimizer** unifies 3D inspection, validation, optimization, and deployment into a streamlined web platform and automated DevOps workflow:
1. **Streaming Drag & Drop Ingestion**: Safely accepts `.glb` and `.gltf` files with format and size guards.
2. **Deterministic Specification Validation**: Inspects 12-byte binary headers, JSON chunk integrity, accessor bounds, and reference links.
3. **Deep Geometry Extraction**: Calculates exact vertex counts, triangles, materials, textures, and animation channels directly from binary accessors.
4. **Real-Time 3D WebGL Viewer**: Interactive Three.js viewport featuring OrbitControls, camera reset, wireframe toggles, turntable auto-rotation, and Draco decompression.
5. **Real 3D Optimization Engine**: Chains vertex welding, accessor deduplication, node pruning, polygon simplification, and Google Draco / Meshopt compression via `glTF-Transform`.
6. **Side-by-Side Comparison**: Computes verified bandwidth savings:
   $$\text{Size Reduction \%} = \frac{\text{Original Size} - \text{Optimized Size}}{\text{Original Size}} \times 100$$
7. **Production Report Generation**: Exports audit summaries in JSON and printable HTML.
8. **DevOps Telemetry**: Visualizes an 8-stage automated deployment pipeline with execution timestamps.

---

## 3. Key Features

- **Real Processing Only**: Zero mock data or placeholder buttons. Optimization and compression run real binary transformations on disk.
- **Smart Optimization Recommendation Engine**: Deterministic rule-based optimization engine evaluating real geometric density, texture dimensions, unused resources, and compression state to produce prioritized remediation suggestions.
- **Asset Health Scoring (0–100)**: Quantitative scoring of 3D asset health with categorization into *Good (80-100)*, *Needs Optimization (50-79)*, and *Poor (<50)*.
- **Optimization Presets**: Instant configuration presets tailored for `Web`, `Mobile`, `VR`, `High Quality`, `Maximum Compression`, and `Custom`.
- **Google Draco Compression**: High-density geometric compression achieving up to 90%+ file size reduction.
- **Meshopt Compression**: Optimized for ultra-fast GPU streaming and decoder throughput.
- **Preserved Originals**: Original assets remain completely untouched in `uploads/`; optimized files are generated in `optimized/`.
- **Automated CI/CD**: Includes GitHub Actions workflow (`.github/workflows/ci.yml`) and Docker Compose configuration.

---

## 4. System Architecture

```
                       +-----------------------------------+
                       |        React 18 + Vite SPA        |
                       | (Three.js Viewer, Dashboard, UI)  |
                       +-----------------------------------+
                                         |
                                         | HTTP / JSON / Binary
                                         v
                       +-----------------------------------+
                       |       FastAPI Backend Server      |
                       +-----------------------------------+
                               /           |           \
                              /            |            \
                             v             v             v
                    +------------+  +------------+  +-------------+
                    | Validator  |  |  Analyzer  |  |  Optimizer  |
                    +------------+  +------------+  +-------------+
                                                          |
                                                          v
                                                    +-------------+
                                                    |glTF-Transform|
                                                    |Draco/Meshopt|
                                                    +-------------+
                                                          |
                                                          v
                                                    +-------------+
                                                    | SQLite / DB |
                                                    +-------------+
```

---

## 5. Technology Stack

- **Frontend**: React 18, Vite, Three.js, OrbitControls, Lucide Icons, Axios, Canvas Confetti.
- **Backend**: Python 3.11+, FastAPI, Uvicorn, SQLAlchemy, Pydantic v2, Python-Multipart.
- **3D Optimization**: `@gltf-transform/cli`, Google Draco 1.5, Meshopt.
- **Database**: SQLite (architected with SQLAlchemy ORM for drop-in MySQL compatibility).
- **Containerization**: Docker, Docker Compose, Nginx.
- **CI/CD**: GitHub Actions.

---

## 6. Project Folder Structure

```text
GLTFGLB 3D Asset Pipeline & DevOps Optimizer/
├── frontend/
│   ├── public/
│   │   └── sample-assets/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── UploadPanel.jsx
│   │   │   ├── AssetTable.jsx
│   │   │   ├── AssetDetails.jsx
│   │   │   ├── ModelViewer.jsx
│   │   │   ├── HealthScore.jsx
│   │   │   ├── RecommendationCard.jsx
│   │   │   ├── RecommendationPanel.jsx
│   │   │   ├── OptimizationPanel.jsx
│   │   │   ├── ComparisonPanel.jsx
│   │   │   ├── ReportPanel.jsx
│   │   │   ├── ProcessingStatus.jsx
│   │   │   └── StatCard.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── AssetsPage.jsx
│   │   │   ├── AssetDetailsPage.jsx
│   │   │   ├── ReportsPage.jsx
│   │   │   └── PipelinePage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── recommendationService.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   └── nginx.conf
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── upload.py
│   │   │   ├── analysis.py
│   │   │   ├── recommendations.py
│   │   │   ├── optimization.py
│   │   │   ├── reports.py
│   │   │   └── assets.py
│   │   ├── services/
│   │   │   ├── asset_analyzer.py
│   │   │   ├── recommendation_engine.py
│   │   │   ├── recommendation_rules.py
│   │   │   ├── asset_optimizer.py
│   │   │   ├── validator.py
│   │   │   ├── compressor.py
│   │   │   └── report_generator.py
│   │   ├── models/
│   │   │   └── asset.py
│   │   ├── database/
│   │   │   └── database.py
│   │   ├── utils/
│   │   │   ├── file_utils.py
│   │   │   └── size_utils.py
│   │   └── main.py
│   ├── uploads/
│   ├── optimized/
│   ├── reports/
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env
│
├── tests/
│   ├── backend/
│   │   ├── test_pipeline.py
│   │   └── test_recommendations.py
│   └── frontend/
│
├── sample-assets/
│   ├── building.glb
│   ├── cube.glb
│   ├── generate_building.py
│   ├── generate_sample.py
│   └── README.md
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── docs/
│   ├── architecture.md
│   ├── api.md
│   └── setup.md
│
├── .gitignore
├── README.md
└── docker-compose.yml
```

---

## 7. Quickstart Guide

### Prerequisites
- Python 3.10+
- Node.js 18+ & npm
- Git

### Running Backend
```bash
cd backend
pip install -r requirements.txt
npm install -g @gltf-transform/cli
uvicorn app.main:app --reload --port 8000
```
API Documentation will be accessible at `http://localhost:8000/docs`.

### Running Frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 8. Docker Deployment

Run both backend and frontend in containerized environments:
```bash
docker compose up --build
```
- Frontend UI: `http://localhost:5173`
- Backend API: `http://localhost:8000`

---

## 9. Automated Testing

Run the full test suite with pytest:
```bash
cd backend
$env:PYTHONPATH="backend"; python -m pytest ../tests/backend -v
```

Output:
```text
tests/backend/test_auth.py::test_auth_flow PASSED
tests/backend/test_pipeline.py::test_size_utils PASSED
tests/backend/test_pipeline.py::test_file_utils PASSED
tests/backend/test_pipeline.py::test_validator_on_real_asset PASSED
tests/backend/test_pipeline.py::test_analyzer_on_real_asset PASSED
tests/backend/test_pipeline.py::test_api_workflow PASSED
tests/backend/test_recommendations.py::test_recommendation_on_small_asset PASSED
tests/backend/test_recommendations.py::test_recommendation_on_large_file_size PASSED
tests/backend/test_recommendations.py::test_recommendation_on_high_triangle_count PASSED
tests/backend/test_recommendations.py::test_recommendation_on_large_textures PASSED
tests/backend/test_recommendations.py::test_recommendation_on_high_material_count PASSED
tests/backend/test_recommendations.py::test_recommendation_on_unused_resources PASSED
tests/backend/test_recommendations.py::test_recommendation_priority_sorting PASSED
tests/backend/test_recommendations.py::test_recommendation_health_score_bounds PASSED
tests/backend/test_recommendations.py::test_recommendation_endpoint_400_when_not_analyzed PASSED
tests/backend/test_recommendations.py::test_recommendation_endpoint_404_missing_asset PASSED
tests/backend/test_recommendations.py::test_recommendation_endpoint_full_flow PASSED
17 passed in 8.57s
```

---

## 10. Smart Optimization Recommendation Engine

The **Smart Optimization Recommendation Engine** is an automated, deterministic rule-based analysis system designed to identify 3D asset bottlenecks and provide remediation suggestions for web, mobile, and XR runtimes.

### 10.1 Algorithmic Design & Principles
- **Zero Mock Data**: Recommendations are calculated exclusively from real binary asset analysis (vertex count, triangle count, image dimensions extracted via Pillow, material bindings, unused node graphs, and Draco/Meshopt extension headers).
- **Non-AI / Rule-Based Determinism**: Built on industry-standard 3D performance thresholds (Khronos Group guidelines, glTF specifications, mobile GPU rasterization budgets).
- **Target Deployment Presets**:
  - `Web`: 60 FPS in browsers; Draco compression, 1024px max textures, 60% polygon simplification.
  - `Mobile`: Battery & RAM friendly; aggressive vertex deduplication, 1024px textures, 50% polygon simplification.
  - `VR`: Strict 90 FPS; Meshopt GPU streaming, max 2048px textures, preserved high-fidelity geometry.
  - `High Quality`: Visual preservation; Meshopt compression, no lossy simplification, textures up to 2048px.
  - `Maximum Compression`: Minimal bandwidth; Draco compression, 512px textures, 40% polygon simplification.
  - `Custom`: User-tuned parameters.

### 10.2 Asset Health Score Formula
The Asset Health Score (0–100) measures asset optimization readiness:

$$\text{Health Score} = \max\left(0, \min\left(100, 100 - \sum \text{Penalties}\right)\right)$$

Deduction penalties include:
| Metric | Threshold | Penalty | Priority |
| :--- | :--- | :--- | :--- |
| **File Size** | > 100 MB | -30 pts | High (`#EF4444`) |
| **File Size** | > 50 MB | -15 pts | Medium (`#F59E0B`) |
| **Triangle Count** | > 250,000 | -25 pts | High (`#EF4444`) |
| **Triangle Count** | > 100,000 | -15 pts | Medium (`#F59E0B`) |
| **Texture Dimension** | $\ge 4096\text{ px}$ | -20 pts | High (`#EF4444`) |
| **Texture Dimension** | $\ge 2048\text{ px}$ (in Mobile/Web) | -10 pts | Medium (`#F59E0B`) |
| **Large Texture Count** | $\ge 3\text{ textures} \ge 2048\text{ px}$ | -10 pts | Medium (`#F59E0B`) |
| **Excessive Materials** | > 20 draw calls | -10 pts | Medium (`#F59E0B`) |
| **Unused Resources** | Unused textures/nodes/materials | -5 pts | Low (`#00D9FF`) |
| **Geometry Compression**| Uncompressed (`!draco && !meshopt`) | -20 pts | High (`#EF4444`) |

**Health Status Classification**:
- **80 – 100**: `Good` (Green `#22C55E`) — Asset is production-ready.
- **50 – 79**: `Needs Optimization` (Amber `#F59E0B`) — Noticeable runtime overhead.
- **0 – 49**: `Poor` (Red `#EF4444`) — Severe bottlenecks affecting frame rates or download speeds.

### 10.3 Recommendation Structure
Each recommendation provides actionable engineering fields:
1. **Title**: Concise identification of the issue.
2. **Problem Description**: Physical measurement and why it degrades performance.
3. **Recommended Action**: Exact remediation step (e.g. Draco compression, texture downsizing).
4. **Expected Benefit**: Anticipated improvement (e.g. "Reduces file size by up to 70–85%").
5. **Priority**: `high`, `medium`, `low`, or `completed`.
6. **Supported Action**: Mapped directly to optimizer controls with one-click execution.

### 10.4 API Endpoints
```http
GET  /api/assets/{asset_id}/recommendations?preset=Web
POST /api/assets/{asset_id}/recommendations?preset=Mobile
```

**Example JSON Response**:
```json
{
  "asset_id": 1,
  "asset_name": "building.glb",
  "health_score": 55,
  "health_status": "Needs Optimization",
  "selected_preset": "Web",
  "recommended_preset": "Web",
  "summary": "Asset has 2 optimization opportunity(ies) identified for Web preset.",
  "metrics": {
    "file_size": 47718400,
    "file_size_formatted": "45.51 MB",
    "triangle_count": 185000,
    "material_count": 12,
    "texture_count": 4,
    "maximum_texture_resolution": 2048,
    "is_compressed": false,
    "has_unused_resources": true
  },
  "recommendations": [
    {
      "id": "rec_uncompressed_geometry",
      "priority": "high",
      "category": "compression",
      "title": "Uncompressed Geometry Detected",
      "description": "Model geometry has not been compressed with Draco or Meshopt.",
      "recommendation": "Enable Google Draco compression to reduce geometry buffer size.",
      "expected_benefit": "Reduces file size by up to 70-85% for network transfer.",
      "optimization_action": "compression",
      "action_parameters": { "type": "draco" },
      "supported": true
    },
    {
      "id": "rec_high_triangles_medium",
      "priority": "medium",
      "category": "geometry",
      "title": "Moderate Triangle Density (185,000 Triangles)",
      "description": "Asset exceeds the recommended 100,000 triangle threshold for Web preset.",
      "recommendation": "Apply polygon simplification with a ratio of 0.60 to decimate mesh.",
      "expected_benefit": "Decreases GPU vertex processing load and stabilizes frame rate.",
      "optimization_action": "geometry_optimization",
      "action_parameters": { "simplify": true, "simplify_ratio": 0.6 },
      "supported": true
    }
  ]
}
```

---

## 11. College Demonstration Walkthrough

For evaluating or demonstrating the complete workflow:
1. Open the web interface at `http://localhost:5173`.
2. Navigate to **Upload Asset**. Click **🏢 Architectural Building (building.glb)** or upload your own 3D model.
3. Observe **Validation**: All checks will verify format, readability, mesh data, and reference integrity.
4. Observe **Asset Analysis**: Real geometry counts extracted (1,296 vertices, 648 triangles).
5. Inspect the model in the **Interactive 3D Viewer**: Rotate with OrbitControls, toggle Wireframe, and turn on Turntable rotation.
6. Check **Smart Optimization Recommendations**: Inspect the Asset Health Score gauge, identified bottlenecks, and suggested presets (`Web`, `Mobile`, `VR`, `High Quality`, `Maximum Compression`).
7. Open the **Optimization Engine**, click **Auto-Fill Recommended Settings** or select the `Web` preset, and click **Optimize Asset**.
8. Watch the **DevOps Pipeline Flow** progress from `VALIDATE -> ANALYZE -> OPTIMIZE -> COMPRESS -> TEST -> PACKAGE -> DEPLOY`.
9. Review the **Comparison Panel**: Observe the file size reduction, preserved visuals, and before/after metrics.
10. Switch between **View Original Model** and **View Optimized Model** in the 3D viewer.
11. Click **Download HTML Report** to generate and open the printable audit report.
12. Click **Download Optimized GLB** to save the deployment-ready 3D asset.
13. Review the **DevOps CI/CD Pipeline** page and `.github/workflows/ci.yml`.

---

## 12. Future Enhancements

- KTX2 Basis Universal texture transcoder integration.
- Level-of-Detail (LOD) generator generating discrete distance hierarchies (`LOD0`, `LOD1`, `LOD2`).
- WebRTC streaming for multi-gigabyte point clouds and digital twin CAD models.
- AWS S3 / Cloudflare R2 direct pre-signed URL upload integration.
