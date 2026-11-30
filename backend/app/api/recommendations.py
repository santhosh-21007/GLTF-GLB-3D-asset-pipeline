import json
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.asset import Asset
from app.services.asset_analyzer import AssetAnalyzer
from app.services.recommendation_engine import RecommendationEngine
from app.services.recommendation_rules import ALL_PRESETS, PRESET_WEB

router = APIRouter(prefix="/api/assets", tags=["Recommendations"])


class RecommendationRequest(BaseModel):
    preset: Optional[str] = PRESET_WEB


@router.get("/{asset_id}/recommendations")
def get_asset_recommendations(
    asset_id: str,
    preset: str = Query(default=PRESET_WEB, description="Target optimization preset (Web, Mobile, VR, etc.)"),
    db: Session = Depends(get_db)
):
    """
    Generate deterministic, rule-based optimization recommendations and calculate
    the Asset Health Score (0-100) based on actual 3D analysis metrics.
    """
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    # Verify that asset has been analyzed
    if not asset.analysis_details:
        # Check if asset is analyzed or if file exists to perform analysis
        file_path = Path(asset.original_file_path)
        if file_path.exists() and asset.processing_status in ["ANALYZED", "OPTIMIZING", "OPTIMIZED"]:
            try:
                analyzer = AssetAnalyzer(str(file_path))
                analysis_res = analyzer.analyze()
                asset.analysis_details = json.dumps(analysis_res)
                db.commit()
            except Exception:
                raise HTTPException(
                    status_code=400,
                    detail="Asset has not been analyzed. Please run asset analysis first."
                )
        else:
            raise HTTPException(
                status_code=400,
                detail="Asset has not been analyzed. Please run asset analysis first."
            )

    try:
        analysis_data = json.loads(asset.analysis_details)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Recommendation generation failed: Invalid analysis data ({str(e)})")

    # Enrich analysis data with asset table metrics if missing
    if "file_size" not in analysis_data or not analysis_data["file_size"]:
        analysis_data["file_size"] = asset.original_file_size
    if "triangle_count" not in analysis_data or not analysis_data["triangle_count"]:
        analysis_data["triangle_count"] = asset.triangle_count
    if "vertex_count" not in analysis_data or not analysis_data["vertex_count"]:
        analysis_data["vertex_count"] = asset.vertex_count
    if "material_count" not in analysis_data:
        analysis_data["material_count"] = asset.material_count
    if "texture_count" not in analysis_data:
        analysis_data["texture_count"] = asset.texture_count
    if "node_count" not in analysis_data:
        analysis_data["node_count"] = asset.node_count
    if "file_type" not in analysis_data:
        analysis_data["file_type"] = asset.file_format

    try:
        active_preset = preset if preset in ALL_PRESETS else PRESET_WEB
        engine = RecommendationEngine(analysis_data, preset=active_preset)
        result = engine.evaluate()

        return {
            "asset_id": asset.id,
            "filename": asset.original_filename,
            "health_score": result["health_score"],
            "health_status": result["health_status"],
            "summary": result["summary"],
            "selected_preset": result["selected_preset"],
            "recommended_preset": result["recommended_preset"],
            "preset_config": result["preset_config"],
            "total_recommendations": result["total_recommendations"],
            "recommendations": result["recommendations"],
            "metrics": result["metrics"],
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Recommendation generation failed: {str(e)}"
        )


@router.post("/{asset_id}/recommendations")
def post_asset_recommendations(
    asset_id: str,
    payload: Optional[RecommendationRequest] = None,
    db: Session = Depends(get_db)
):
    """
    POST variant to generate recommendations with optional target preset configuration in request body.
    """
    preset = payload.preset if payload and payload.preset else PRESET_WEB
    return get_asset_recommendations(asset_id=asset_id, preset=preset, db=db)
