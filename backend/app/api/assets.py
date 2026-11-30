from pathlib import Path
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.asset import Asset
from app.utils.file_utils import safe_delete_file

router = APIRouter(prefix="/api/assets", tags=["Assets"])


@router.get("")
def list_assets(db: Session = Depends(get_db)):
    """Retrieve all uploaded 3D assets sorted by newest first."""
    assets = db.query(Asset).order_by(Asset.upload_date.desc()).all()
    return [asset.to_dict() for asset in assets]


@router.get("/{asset_id}")
def get_asset(asset_id: str, db: Session = Depends(get_db)):
    """Get single asset by ID."""
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return asset.to_dict()


@router.delete("/{asset_id}")
def delete_asset(asset_id: str, db: Session = Depends(get_db)):
    """Delete asset record and associated files."""
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    # Safely delete disk files
    safe_delete_file(asset.original_file_path)
    safe_delete_file(asset.optimized_file_path)
    safe_delete_file(asset.report_file_path)

    db.delete(asset)
    db.commit()

    return {"message": "Asset successfully deleted", "id": asset_id}


@router.get("/{asset_id}/download")
def download_asset(
    asset_id: str,
    target: str = Query("optimized", description="'original' or 'optimized'"),
    db: Session = Depends(get_db)
):
    """Download the optimized (default) or original 3D file."""
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    if target == "original":
        file_path = Path(asset.original_file_path)
        download_name = asset.original_filename
    else:
        if not asset.optimized_file_path or not Path(asset.optimized_file_path).exists():
            # Fallback to original if not yet optimized
            file_path = Path(asset.original_file_path)
            download_name = f"unoptimized_{asset.original_filename}"
        else:
            file_path = Path(asset.optimized_file_path)
            download_name = f"optimized_{asset.original_filename}"

    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Requested file not found on server")

    media_type = "model/gltf-binary" if asset.file_format == "glb" else "model/gltf+json"

    return FileResponse(
        path=str(file_path),
        filename=download_name,
        media_type=media_type
    )


@router.get("/{asset_id}/file")
def get_asset_file(
    asset_id: str,
    version: str = Query("original", description="'original' or 'optimized'"),
    db: Session = Depends(get_db)
):
    """Serve 3D model file for Three.js viewer rendering."""
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    if version == "optimized" and asset.optimized_file_path and Path(asset.optimized_file_path).exists():
        file_path = Path(asset.optimized_file_path)
    else:
        file_path = Path(asset.original_file_path)

    if not file_path.exists():
        raise HTTPException(status_code=404, detail="3D model file does not exist")

    media_type = "model/gltf-binary" if asset.file_format == "glb" else "model/gltf+json"
    return FileResponse(path=str(file_path), media_type=media_type)
