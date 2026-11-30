import os
import pytest
from pathlib import Path
from fastapi.testclient import TestClient
from app.main import app
from app.utils.file_utils import sanitize_filename, is_allowed_file
from app.utils.size_utils import format_bytes, calculate_reduction_percentage
from app.services.validator import GLTFValidator
from app.services.asset_analyzer import AssetAnalyzer


client = TestClient(app)

SAMPLE_BUILDING = Path("../sample-assets/building.glb")
if not SAMPLE_BUILDING.exists():
    SAMPLE_BUILDING = Path("sample-assets/building.glb")


def test_size_utils():
    assert format_bytes(500) == "500 B"
    assert format_bytes(1024) == "1.00 KB"
    assert format_bytes(1024 * 1024 * 10) == "10.00 MB"
    assert calculate_reduction_percentage(100, 35) == 65.0
    assert calculate_reduction_percentage(0, 10) == 0.0


def test_file_utils():
    assert sanitize_filename("../../../malicious_file.glb") == "malicious_file.glb"
    assert sanitize_filename("my model (1).gltf") == "my_model__1_.gltf"
    assert is_allowed_file("model.glb") is True
    assert is_allowed_file("model.gltf") is True
    assert is_allowed_file("model.exe") is False
    assert is_allowed_file("model.obj") is False


def test_validator_on_real_asset():
    assert SAMPLE_BUILDING.exists(), "Sample building GLB must exist for test"
    validator = GLTFValidator(str(SAMPLE_BUILDING))
    result = validator.validate()
    assert result["valid"] is True
    assert result["checks"]["file_format"] is True
    assert result["checks"]["readability"] is True
    assert result["checks"]["structure"] is True
    assert result["checks"]["mesh_data"] is True
    assert len(result["errors"]) == 0


def test_analyzer_on_real_asset():
    analyzer = AssetAnalyzer(str(SAMPLE_BUILDING))
    stats = analyzer.analyze()
    assert stats["vertex_count"] > 0
    assert stats["triangle_count"] > 0
    assert stats["mesh_count"] >= 1
    assert stats["file_type"] == "glb"
    assert stats["file_size"] > 0


def test_api_workflow():
    # 1. Health check
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"

    # 2. Upload asset
    with open(SAMPLE_BUILDING, "rb") as f:
        upload_res = client.post(
            "/api/assets/upload",
            files={"file": ("building.glb", f, "model/gltf-binary")}
        )
    assert upload_res.status_code == 200
    asset_data = upload_res.json()
    asset_id = asset_data["id"]
    assert asset_id is not None
    assert asset_data["vertex_count"] == 1296
    assert asset_data["triangle_count"] == 648

    # 3. Retrieve assets list
    list_res = client.get("/api/assets")
    assert list_res.status_code == 200
    assets = list_res.json()
    assert any(a["id"] == asset_id for a in assets)

    # 4. Get single asset
    get_res = client.get(f"/api/assets/{asset_id}")
    assert get_res.status_code == 200
    assert get_res.json()["original_filename"] == "building.glb"

    # 5. Check dashboard stats
    stats_res = client.get("/api/dashboard/stats")
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["total_assets"] >= 1

    # 6. Check pipeline endpoint
    pipe_res = client.get(f"/api/pipeline/{asset_id}")
    assert pipe_res.status_code == 200
    assert pipe_res.json()["stages"]["source"]["status"] == "SUCCESS"

    # 7. Optimize asset
    opt_res = client.post(
        f"/api/assets/{asset_id}/optimize",
        json={
            "mesh_optimization": True,
            "remove_unused": True,
            "draco": True
        }
    )
    assert opt_res.status_code == 200
    opt_data = opt_res.json()
    assert opt_data["processing_status"] == "OPTIMIZED"
    assert opt_data["optimization_percentage"] > 50.0
    assert opt_data["optimized_file_size"] < opt_data["original_file_size"]

    # 8. Get report
    rep_res = client.get(f"/api/assets/{asset_id}/report")
    assert rep_res.status_code == 200
    rep_data = rep_res.json()
    assert rep_data["final_status"] == "OPTIMIZATION SUCCESSFUL"
    assert rep_data["optimization_results"]["size_reduction_percentage"] > 50.0

    # 9. Download optimized file
    dl_res = client.get(f"/api/assets/{asset_id}/download")
    assert dl_res.status_code == 200
    assert len(dl_res.content) == opt_data["optimized_file_size"]
