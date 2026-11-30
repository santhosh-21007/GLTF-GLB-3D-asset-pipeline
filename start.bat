@echo off
title GLTF/GLB 3D Asset Pipeline ^& DevOps Optimizer
echo ========================================================
echo Starting GLTF/GLB 3D Asset Pipeline ^& DevOps Optimizer
echo ========================================================
echo.
cd /d "%~dp0"

echo 1. Launching FastAPI Backend on http://127.0.0.1:8000...
start "DevOps Optimizer Backend (Port 8000)" cmd /k "set PYTHONPATH=backend&& python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

echo 2. Launching Vite Frontend on http://localhost:5173...
start "DevOps Optimizer Frontend (Port 5173)" cmd /k "cd frontend && npm run dev"

echo.
echo Services successfully launched!
echo - Web Application: http://localhost:5173
echo - Backend API Docs: http://localhost:8000/docs
echo.
pause
