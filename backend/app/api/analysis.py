import json
from datetime import datetime, timezone
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.asset import Asset
from app.services.validator import GLTFValidator
from app.services.asset_analyzer import AssetAnalyzer

router = APIRouter(prefix="/api/assets", tags=["Analysis"])


@router.post("/{asset_id}/analyze")
def analyze_asset(asset_id: str, db: Session = Depends(get_db)):
    """Re-analyze an uploaded asset and update database statistics."""
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    file_path = Path(asset.original_file_path)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Asset file missing on server")

    # Run validator
    validator = GLTFValidator(str(file_path))
    val_res = validator.validate()

    # Run analyzer
    analyzer = AssetAnalyzer(str(file_path))
    an_res = analyzer.analyze()

    # Update asset
    asset.polygon_count = an_res.get("polygon_count", 0)
    asset.vertex_count = an_res.get("vertex_count", 0)
    asset.triangle_count = an_res.get("triangle_count", 0)
    asset.mesh_count = an_res.get("mesh_count", 0)
    asset.material_count = an_res.get("material_count", 0)
    asset.texture_count = an_res.get("texture_count", 0)
    asset.animation_count = an_res.get("animation_count", 0)
    asset.node_count = an_res.get("node_count", 0)
    asset.scene_count = an_res.get("scene_count", 0)
    asset.validation_details = json.dumps(val_res)
    asset.analysis_details = json.dumps(an_res)

    # If already had pipeline stages, update analyze stage
    if asset.pipeline_stages:
        try:
            stages = json.loads(asset.pipeline_stages)
            now_iso = datetime.now(timezone.utc).isoformat()
            stages["analyze"] = {
                "status": "SUCCESS",
                "start_time": stages.get("analyze", {}).get("start_time") or now_iso,
                "end_time": now_iso,
                "message": f"Verified {an_res.get('vertex_count', 0)} vertices, {an_res.get('triangle_count', 0)} triangles."
            }
            asset.pipeline_stages = json.dumps(stages)
        except Exception:
            pass

    db.commit()
    db.refresh(asset)

    return {
        "asset": asset.to_dict(),
        "validation": val_res,
        "analysis": an_res
    }
