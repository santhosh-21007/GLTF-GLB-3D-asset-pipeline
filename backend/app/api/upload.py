import json
import uuid
from datetime import datetime, timezone
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.asset import Asset
from app.services.validator import GLTFValidator
from app.services.asset_analyzer import AssetAnalyzer
from app.utils.file_utils import sanitize_filename, is_allowed_file, get_file_extension, ensure_dir

router = APIRouter(prefix="/api/assets", tags=["Upload"])

UPLOAD_DIR = Path("uploads")
MAX_FILE_SIZE_BYTES = 150 * 1024 * 1024  # 150 MB limit


@router.post("/upload")
async def upload_asset(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Upload a GLTF or GLB 3D asset.
    Validates file extension, saves file, verifies integrity, extracts initial 3D statistics,
    and initializes the DevOps pipeline status.
    """
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided.")

    if not is_allowed_file(file.filename):
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Only .glb and .gltf files are allowed. Got '{file.filename}'"
        )

    clean_filename = sanitize_filename(file.filename)
    ext = get_file_extension(clean_filename)
    asset_id = str(uuid.uuid4())
    ensure_dir(str(UPLOAD_DIR))

    saved_file_name = f"{asset_id}_{clean_filename}"
    file_path = UPLOAD_DIR / saved_file_name

    now_iso = datetime.now(timezone.utc).isoformat()

    # Initial pipeline stages
    pipeline_stages = {
        "source": {"status": "SUCCESS", "start_time": now_iso, "end_time": now_iso, "message": "Asset uploaded successfully"},
        "validate": {"status": "IN_PROGRESS", "start_time": now_iso, "end_time": None},
        "analyze": {"status": "PENDING", "start_time": None, "end_time": None},
        "optimize": {"status": "PENDING", "start_time": None, "end_time": None},
        "compress": {"status": "PENDING", "start_time": None, "end_time": None},
        "test": {"status": "PENDING", "start_time": None, "end_time": None},
        "package": {"status": "PENDING", "start_time": None, "end_time": None},
        "deploy": {"status": "PENDING", "start_time": None, "end_time": None},
    }

    try:
        # Save file to disk in chunks to handle large files safely
        size_counter = 0
        with open(file_path, "wb") as buffer:
            while chunk := await file.read(1024 * 1024):  # 1MB chunks
                size_counter += len(chunk)
                if size_counter > MAX_FILE_SIZE_BYTES:
                    buffer.close()
                    file_path.unlink(missing_ok=True)
                    raise HTTPException(
                        status_code=413,
                        detail="File exceeds maximum allowed upload size (150 MB)."
                    )
                buffer.write(chunk)

        # 1. Run Validation
        val_start = datetime.now(timezone.utc).isoformat()
        validator = GLTFValidator(str(file_path))
        validation_res = validator.validate()
        val_end = datetime.now(timezone.utc).isoformat()

        if validation_res["valid"]:
            pipeline_stages["validate"] = {
                "status": "SUCCESS",
                "start_time": val_start,
                "end_time": val_end,
                "message": "All structural and reference checks passed."
            }
        else:
            pipeline_stages["validate"] = {
                "status": "WARNING" if not validation_res["errors"] else "FAILED",
                "start_time": val_start,
                "end_time": val_end,
                "message": "; ".join(validation_res["errors"]) if validation_res["errors"] else "Validation warnings reported."
            }

        # 2. Run Initial Analysis
        an_start = datetime.now(timezone.utc).isoformat()
        pipeline_stages["analyze"]["status"] = "IN_PROGRESS"
        pipeline_stages["analyze"]["start_time"] = an_start

        analyzer = AssetAnalyzer(str(file_path))
        analysis_res = analyzer.analyze()
        an_end = datetime.now(timezone.utc).isoformat()

        pipeline_stages["analyze"] = {
            "status": "SUCCESS",
            "start_time": an_start,
            "end_time": an_end,
            "message": f"Extracted {analysis_res.get('vertex_count', 0)} vertices, {analysis_res.get('triangle_count', 0)} triangles."
        }

        # Create Database Record
        asset = Asset(
            id=asset_id,
            original_filename=file.filename,
            file_format=ext,
            original_file_size=size_counter,
            polygon_count=analysis_res.get("polygon_count", 0),
            vertex_count=analysis_res.get("vertex_count", 0),
            triangle_count=analysis_res.get("triangle_count", 0),
            mesh_count=analysis_res.get("mesh_count", 0),
            material_count=analysis_res.get("material_count", 0),
            texture_count=analysis_res.get("texture_count", 0),
            animation_count=analysis_res.get("animation_count", 0),
            node_count=analysis_res.get("node_count", 0),
            scene_count=analysis_res.get("scene_count", 0),
            processing_status="ANALYZED" if validation_res["valid"] else "FAILED",
            error_message="; ".join(validation_res["errors"]) if validation_res["errors"] else None,
            original_file_path=str(file_path).replace("\\", "/"),
            validation_details=json.dumps(validation_res),
            analysis_details=json.dumps(analysis_res),
            pipeline_stages=json.dumps(pipeline_stages),
        )

        db.add(asset)
        db.commit()
        db.refresh(asset)

        return asset.to_dict()

    except HTTPException:
        raise
    except Exception as e:
        if file_path.exists():
            file_path.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Failed to process upload: {str(e)}")
