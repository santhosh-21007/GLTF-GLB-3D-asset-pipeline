from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends, Query
from fastapi.responses import HTMLResponse, FileResponse
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.models.asset import Asset
from app.services.report_generator import ReportGenerator

router = APIRouter(prefix="/api/assets", tags=["Reports"])


@router.get("/{asset_id}/report")
def get_report(
    asset_id: str,
    format: str = Query("json", description="'json' or 'html'"),
    db: Session = Depends(get_db)
):
    """Retrieve optimization report in JSON or HTML representation."""
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    report_data = ReportGenerator.generate_report_data(asset.to_dict())

    if format.lower() == "html":
        html_content = ReportGenerator._generate_html_template(report_data)
        return HTMLResponse(content=html_content)

    return report_data


@router.get("/{asset_id}/report/download")
def download_report(asset_id: str, db: Session = Depends(get_db)):
    """Download HTML report file."""
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    if not asset.report_file_path or not Path(asset.report_file_path).exists():
        # Generate on the fly
        report_path = ReportGenerator.save_report_files(asset.to_dict(), "reports")
        asset.report_file_path = report_path.replace("\\", "/")
        db.commit()

    return FileResponse(
        path=asset.report_file_path,
        filename=f"Report_{Path(asset.original_filename).stem}.html",
        media_type="text/html"
    )
