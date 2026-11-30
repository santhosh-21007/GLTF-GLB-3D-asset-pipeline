import json
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.database import init_db, get_db
from app.models.asset import Asset
from app.models.user import User
from app.api.upload import router as upload_router
from app.api.assets import router as assets_router
from app.api.analysis import router as analysis_router
from app.api.optimization import router as optimization_router
from app.api.reports import router as reports_router
from app.api.recommendations import router as recommendations_router
from app.api.auth import router as auth_router
from app.utils.file_utils import ensure_dir
from app.utils.size_utils import format_bytes


# Initialize database tables and directories on module load
ensure_dir("uploads")
ensure_dir("optimized")
ensure_dir("reports")
init_db()

@asynccontextmanager
async def lifespan(app: FastAPI):
    ensure_dir("uploads")
    ensure_dir("optimized")
    ensure_dir("reports")
    init_db()
    yield


app = FastAPI(
    title="GLTF/GLB 3D Asset Pipeline & DevOps Optimizer API",
    description="Automated 3D Asset Inspection, Validation, Optimization, Compression, and Deployment Pipeline",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Configuration
cors_origins_env = os.getenv("CORS_ORIGINS", "*")
origins = [origin.strip() for origin in cors_origins_env.split(",") if origin.strip()]
if not origins:
    origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth_router)
app.include_router(upload_router)
app.include_router(assets_router)
app.include_router(analysis_router)
app.include_router(optimization_router)
app.include_router(reports_router)
app.include_router(recommendations_router)

# Mount Static Directories for direct file viewing if needed
if os.path.exists("uploads"):
    app.mount("/static/uploads", StaticFiles(directory="uploads"), name="uploads")
if os.path.exists("optimized"):
    app.mount("/static/optimized", StaticFiles(directory="optimized"), name="optimized")
if os.path.exists("reports"):
    app.mount("/static/reports", StaticFiles(directory="reports"), name="reports")


@app.get("/")
def root():
    return {
        "service": "GLTF/GLB 3D Asset Pipeline & DevOps Optimizer API",
        "status": "online",
        "version": "1.0.0",
        "docs_url": "/docs"
    }


@app.get("/health")
@app.get("/api/health")
def health_check():
    return {"status": "healthy", "service": "GLTF/GLB DevOps Optimizer API"}


@app.get("/api/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    """
    Returns aggregated dashboard metrics calculated from database:
    - Total Assets
    - Processed Assets
    - Optimized Assets
    - Storage Saved (in bytes and formatted)
    - Average reduction %
    """
    total_assets = db.query(Asset).count()
    processed_assets = db.query(Asset).filter(
        Asset.processing_status.in_(["VALIDATED", "ANALYZED", "OPTIMIZING", "OPTIMIZED"])
    ).count()
    optimized_assets = db.query(Asset).filter(Asset.processing_status == "OPTIMIZED").all()
    optimized_count = len(optimized_assets)

    total_orig_size_opt = sum(a.original_file_size or 0 for a in optimized_assets)
    total_opt_size = sum(a.optimized_file_size or 0 for a in optimized_assets)
    storage_saved_bytes = max(0, total_orig_size_opt - total_opt_size)

    avg_reduction = 0.0
    if optimized_count > 0:
        reductions = [a.optimization_percentage for a in optimized_assets if a.optimization_percentage is not None]
        if reductions:
            avg_reduction = sum(reductions) / len(reductions)

    total_vertices = db.query(func.sum(Asset.vertex_count)).scalar() or 0
    total_polygons = db.query(func.sum(Asset.polygon_count)).scalar() or 0

    return {
        "total_assets": total_assets,
        "processed_assets": processed_assets,
        "optimized_assets": optimized_count,
        "storage_saved_bytes": storage_saved_bytes,
        "storage_saved_formatted": format_bytes(storage_saved_bytes),
        "average_reduction_percentage": round(avg_reduction, 2),
        "total_vertices_processed": total_vertices,
        "total_polygons_processed": total_polygons,
    }


@app.get("/api/pipeline/{asset_id}")
def get_pipeline_status(asset_id: str, db: Session = Depends(get_db)):
    """Fetch DevOps pipeline execution status and timestamps for an asset."""
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    stages = {}
    if asset.pipeline_stages:
        try:
            stages = json.loads(asset.pipeline_stages)
        except Exception:
            pass

    return {
        "asset_id": asset.id,
        "filename": asset.original_filename,
        "status": asset.processing_status,
        "stages": stages
    }
