import json
import pytest
from pathlib import Path
from fastapi.testclient import TestClient
from app.main import app
from app.database.database import get_db
from app.models.asset import Asset
from app.services.recommendation_rules import (
    PRESET_WEB,
    PRESET_MOBILE,
    PRESET_VR,
    PRESET_MAX_COMPRESSION,
    PRIORITY_HIGH,
    PRIORITY_MEDIUM,
    PRIORITY_LOW,
)
from app.services.recommendation_engine import RecommendationEngine

client = TestClient(app)

SAMPLE_BUILDING = Path("../sample-assets/building.glb")
if not SAMPLE_BUILDING.exists():
    SAMPLE_BUILDING = Path("sample-assets/building.glb")


# ------------------------------------------------------------------------------
# UNIT TESTS: RecommendationEngine
# ------------------------------------------------------------------------------

def test_1_small_optimized_asset():
    """Test case 1: Small optimized asset yields no high-priority recommendations."""
    small_asset = {
        "file_size": 250_000,
        "triangle_count": 800,
        "vertex_count": 450,
        "texture_count": 1,
        "maximum_texture_resolution": 512,
        "material_count": 1,
        "unused_resource_count": 0,
        "is_compressed": True,
        "file_type": "glb",
    }
    engine = RecommendationEngine(small_asset, preset=PRESET_WEB)
    result = engine.evaluate()

    high_prio_recs = [r for r in result["recommendations"] if r["priority"] == PRIORITY_HIGH]
    assert len(high_prio_recs) == 0, "Optimized asset should have 0 high-priority recommendations"
    assert result["health_score"] >= 80, "Health score should be >= 80 (Good)"
    assert result["health_status"] == "Good"


def test_2_large_file_size_recommendation():
    """Test case 2: Large file generates file-size recommendation with appropriate priority."""
    large_asset = {
        "file_size": 120 * 1024 * 1024,  # 120 MB
        "triangle_count": 5_000,
        "vertex_count": 3_000,
        "is_compressed": True,
        "file_type": "glb",
    }
    engine = RecommendationEngine(large_asset, preset=PRESET_WEB)
    result = engine.evaluate()

    file_recs = [r for r in result["recommendations"] if r["category"] == "file_size"]
    assert len(file_recs) >= 1
    assert file_recs[0]["priority"] == PRIORITY_HIGH
    assert "compression" in file_recs[0]["recommendation"].lower() or "maximum" in file_recs[0]["recommendation"].lower()


def test_3_high_triangle_count_recommendation():
    """Test case 3: High triangle count generates geometry simplification recommendation."""
    dense_asset = {
        "file_size": 10 * 1024 * 1024,
        "triangle_count": 350_000,
        "vertex_count": 280_000,
        "is_compressed": True,
        "file_type": "glb",
    }
    engine = RecommendationEngine(dense_asset, preset=PRESET_WEB)
    result = engine.evaluate()

    geom_recs = [r for r in result["recommendations"] if r["category"] == "geometry"]
    assert len(geom_recs) >= 1
    assert geom_recs[0]["priority"] == PRIORITY_HIGH
    assert geom_recs[0]["action"] == "geometry_optimization"
    assert geom_recs[0]["supported"] is True


def test_4_large_textures_recommendation():
    """Test case 4: Large textures trigger texture resizing and compression recommendations."""
    texture_heavy = {
        "file_size": 15 * 1024 * 1024,
        "triangle_count": 5_000,
        "maximum_texture_resolution": 4096,
        "large_texture_count": 3,
        "is_compressed": True,
        "file_type": "glb",
    }
    engine = RecommendationEngine(texture_heavy, preset=PRESET_WEB)
    result = engine.evaluate()

    tex_recs = [r for r in result["recommendations"] if r["category"] == "texture"]
    assert len(tex_recs) >= 1
    assert any("resize" in r["recommendation"].lower() for r in tex_recs)


def test_5_many_materials_recommendation():
    """Test case 5: Many materials generate draw-call reduction / material merge recommendations."""
    many_mats = {
        "file_size": 5 * 1024 * 1024,
        "triangle_count": 8_000,
        "material_count": 18,
        "is_compressed": True,
        "file_type": "glb",
    }
    engine = RecommendationEngine(many_mats, preset=PRESET_WEB)
    result = engine.evaluate()

    mat_recs = [r for r in result["recommendations"] if r["category"] == "material"]
    assert len(mat_recs) >= 1
    assert mat_recs[0]["action"] == "material_optimization"
    assert mat_recs[0]["supported"] is False  # Requires manual review


def test_6_unused_resources_recommendation():
    """Test case 6: Unused resources trigger scene graph cleanup recommendation."""
    unclean_asset = {
        "file_size": 4 * 1024 * 1024,
        "triangle_count": 10_000,
        "unused_resource_count": 6,
        "is_compressed": True,
        "file_type": "glb",
    }
    engine = RecommendationEngine(unclean_asset, preset=PRESET_WEB)
    result = engine.evaluate()

    cleanup_recs = [r for r in result["recommendations"] if r["category"] == "cleanup"]
    assert len(cleanup_recs) >= 1
    assert cleanup_recs[0]["action"] == "remove_unused_resources"
    assert cleanup_recs[0]["supported"] is True


def test_7_multiple_problems_sorted_by_priority():
    """Test case 7: When multiple problems exist, recommendations are strictly sorted by priority."""
    multi_issue_asset = {
        "file_size": 110 * 1024 * 1024,  # High priority (file size > 100MB)
        "triangle_count": 300_000,       # High priority (triangles > 250k)
        "material_count": 14,             # Medium priority (materials > 10)
        "maximum_texture_resolution": 2560, # Medium priority (textures > 2048)
        "unused_resource_count": 2,      # Low priority (unused <= 5)
        "is_compressed": False,          # High/Medium priority
        "file_type": "gltf",             # Low priority format
    }
    engine = RecommendationEngine(multi_issue_asset, preset=PRESET_WEB)
    result = engine.evaluate()

    priorities = [r["priority"] for r in result["recommendations"]]
    prio_order = {"high": 1, "medium": 2, "low": 3}
    numerical_ranks = [prio_order[p] for p in priorities]
    assert numerical_ranks == sorted(numerical_ranks), "Recommendations must be sorted High -> Medium -> Low"


def test_8_health_score_range_and_boundaries():
    """Test case 8: Health score strictly remains bounded between 0 and 100 across all extremes."""
    # Extreme worst-case asset
    terrible_asset = {
        "file_size": 500 * 1024 * 1024,
        "triangle_count": 5_000_000,
        "maximum_texture_resolution": 8192,
        "texture_count": 50,
        "material_count": 60,
        "unused_resource_count": 40,
        "is_compressed": False,
        "file_type": "gltf",
    }
    engine_bad = RecommendationEngine(terrible_asset)
    res_bad = engine_bad.evaluate()
    assert 0 <= res_bad["health_score"] <= 100
    assert res_bad["health_status"] == "Poor"

    # Pristine asset
    perfect_asset = {
        "file_size": 100_000,
        "triangle_count": 500,
        "vertex_count": 250,
        "texture_count": 1,
        "maximum_texture_resolution": 256,
        "material_count": 1,
        "unused_resource_count": 0,
        "is_compressed": True,
        "file_type": "glb",
    }
    engine_good = RecommendationEngine(perfect_asset)
    res_good = engine_good.evaluate()
    assert res_good["health_score"] == 100
    assert res_good["health_status"] == "Good"


# ------------------------------------------------------------------------------
# API INTEGRATION TESTS
# ------------------------------------------------------------------------------

def test_9_asset_not_analyzed_error():
    """Test case 9: Asset that has not been analyzed returns HTTP 400 with descriptive error."""
    # Create an unanalyzed asset directly in DB
    from app.database.database import SessionLocal
    db = SessionLocal()
    unanalyzed = Asset(
        original_filename="unanalyzed_model.glb",
        file_format="glb",
        original_file_size=1000,
        processing_status="UPLOADED",
        original_file_path="uploads/non_existent_fake_path.glb",
        analysis_details=None,
    )
    db.add(unanalyzed)
    db.commit()
    db.refresh(unanalyzed)
    asset_id = unanalyzed.id
    db.close()

    res = client.get(f"/api/assets/{asset_id}/recommendations")
    assert res.status_code == 400
    assert "not been analyzed" in res.json()["detail"].lower()


def test_10_missing_asset_404_error():
    """Test case 10: Non-existent asset ID returns HTTP 404."""
    res = client.get("/api/assets/00000000-0000-0000-0000-000000000000/recommendations")
    assert res.status_code == 404
    assert "not found" in res.json()["detail"].lower()


def test_11_real_asset_recommendations_workflow():
    """Bonus integration: Upload real sample building asset and retrieve recommendations."""
    assert SAMPLE_BUILDING.exists(), "Sample building GLB must exist"
    with open(SAMPLE_BUILDING, "rb") as f:
        up = client.post(
            "/api/assets/upload",
            files={"file": ("rec_test_building.glb", f, "model/gltf-binary")}
        )
    assert up.status_code == 200
    aid = up.json()["id"]

    # Test GET
    rec_res = client.get(f"/api/assets/{aid}/recommendations?preset=Web")
    assert rec_res.status_code == 200
    data = rec_res.json()
    assert data["asset_id"] == aid
    assert 0 <= data["health_score"] <= 100
    assert "recommendations" in data
    assert "metrics" in data

    # Test POST with preset
    post_res = client.post(
        f"/api/assets/{aid}/recommendations",
        json={"preset": "Mobile"}
    )
    assert post_res.status_code == 200
    assert post_res.json()["selected_preset"] == "Mobile"
