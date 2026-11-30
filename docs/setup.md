# Installation & Setup Guide

This guide walks you through setting up and running the **GLTF/GLB 3D Asset Pipeline & DevOps Optimizer** both locally and via Docker.

---

## 1. Prerequisites

- **Python 3.10+** (tested on Python 3.11 - 3.14)
- **Node.js v18+** & **npm v9+**
- **Git**

Verify your environment:
```bash
python --version
node -v
npm -v
```

---

## 2. Local Setup (Without Docker)

### 2.1 Backend Setup
1. Open a terminal in the project root.
2. Navigate to `backend`:
   ```bash
   cd backend
   ```
3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Install glTF-Transform CLI:
   ```bash
   npm install -g @gltf-transform/cli
   ```
5. Generate the demonstration 3D models:
   ```bash
   cd ..
   python sample-assets/generate_sample.py
   python sample-assets/generate_building.py
   cd backend
   ```
6. Start the FastAPI backend server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The backend API is now running at `http://localhost:8000` with Swagger documentation at `http://localhost:8000/docs`.

### 2.2 Frontend Setup
1. Open a second terminal window and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install frontend npm dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 3. Docker Setup

To run the complete system in isolated production containers using Docker Compose:

1. Ensure Docker Desktop is running.
2. In the project root, run:
   ```bash
   docker compose up --build
   ```
3. Once containers initialize:
   - **Frontend UI**: `http://localhost:5173`
   - **Backend API**: `http://localhost:8000`
   - **Interactive API Docs**: `http://localhost:8000/docs`

---

## 4. Running Backend Tests

Run the complete pipeline verification suite with pytest:
```bash
cd backend
python -m pytest ../tests/backend/test_pipeline.py -v
```
All 5 automated tests verify:
1. Size formatting and reduction calculations
2. Path traversal security and extension validation
3. GLTF/GLB binary and structural specification checks
4. Real geometric vertex and triangle extraction
5. Full API end-to-end lifecycle (Upload -> Validate -> Analyze -> Optimize with Draco -> Generate Report -> Download)
