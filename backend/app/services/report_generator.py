import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, Any
from app.utils.size_utils import format_bytes, calculate_reduction_percentage


class ReportGenerator:
    """Generates detailed optimization reports in JSON and HTML formats."""

    @staticmethod
    def generate_report_data(asset_dict: Dict[str, Any]) -> Dict[str, Any]:
        """Compile comprehensive asset report data."""
        orig_size = asset_dict.get("original_file_size", 0)
        opt_size = asset_dict.get("optimized_file_size") or orig_size
        size_reduction = calculate_reduction_percentage(orig_size, opt_size)

        orig_verts = asset_dict.get("vertex_count", 0)
        opt_verts = asset_dict.get("opt_vertex_count") or orig_verts
        poly_reduction = calculate_reduction_percentage(orig_verts, opt_verts) if orig_verts > 0 else 0.0

        options = asset_dict.get("optimization_options") or {}
        compression_methods = []
        if options.get("draco"):
            compression_methods.append("Google Draco")
        if options.get("meshopt"):
            compression_methods.append("Meshopt")
        if options.get("mesh_optimization", True):
            compression_methods.append("Mesh Weld & Dedup")
        if options.get("simplify"):
            compression_methods.append(f"Polygon Simplification ({options.get('simplify_ratio', 0.75)})")
        if options.get("texture_resize"):
            compression_methods.append(f"Texture Resizing ({options.get('max_texture_size', 1024)}px)")

        compression_method_str = ", ".join(compression_methods) if compression_methods else "Standard glTF Optimization"

        report_data = {
            "report_id": f"REP-{asset_dict.get('id')[:8]}",
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "asset_information": {
                "id": asset_dict.get("id"),
                "filename": asset_dict.get("original_filename"),
                "format": str(asset_dict.get("file_format", "glb")).upper(),
                "upload_date": asset_dict.get("upload_date"),
                "status": asset_dict.get("processing_status"),
            },
            "original_statistics": {
                "file_size_bytes": orig_size,
                "file_size_formatted": format_bytes(orig_size),
                "meshes": asset_dict.get("mesh_count", 0),
                "vertices": orig_verts,
                "triangles": asset_dict.get("triangle_count", 0),
                "polygons": asset_dict.get("polygon_count", 0),
                "materials": asset_dict.get("material_count", 0),
                "textures": asset_dict.get("texture_count", 0),
                "animations": asset_dict.get("animation_count", 0),
                "nodes": asset_dict.get("node_count", 0),
            },
            "optimized_statistics": {
                "file_size_bytes": opt_size,
                "file_size_formatted": format_bytes(opt_size),
                "meshes": asset_dict.get("opt_mesh_count") if asset_dict.get("opt_mesh_count") is not None else asset_dict.get("mesh_count", 0),
                "vertices": opt_verts,
                "triangles": asset_dict.get("opt_triangle_count") if asset_dict.get("opt_triangle_count") is not None else asset_dict.get("triangle_count", 0),
                "polygons": asset_dict.get("opt_polygon_count") if asset_dict.get("opt_polygon_count") is not None else asset_dict.get("polygon_count", 0),
                "materials": asset_dict.get("opt_material_count") if asset_dict.get("opt_material_count") is not None else asset_dict.get("material_count", 0),
                "textures": asset_dict.get("opt_texture_count") if asset_dict.get("opt_texture_count") is not None else asset_dict.get("texture_count", 0),
            },
            "optimization_results": {
                "size_reduction_percentage": size_reduction,
                "bytes_saved": max(0, orig_size - opt_size),
                "bytes_saved_formatted": format_bytes(max(0, orig_size - opt_size)),
                "polygon_reduction_percentage": poly_reduction,
                "processing_time_seconds": asset_dict.get("processing_time_seconds", 0.0),
                "compression_method": compression_method_str,
                "validation_result": "VALID" if (asset_dict.get("validation_details") or {}).get("valid") else "PENDING",
            },
            "final_status": "OPTIMIZATION SUCCESSFUL" if asset_dict.get("processing_status") == "OPTIMIZED" else asset_dict.get("processing_status")
        }
        return report_data

    @classmethod
    def save_report_files(cls, asset_dict: Dict[str, Any], reports_dir: str) -> str:
        """Save JSON and HTML reports to reports directory. Returns relative path to html report."""
        report_data = cls.generate_report_data(asset_dict)
        rep_dir = Path(reports_dir)
        rep_dir.mkdir(parents=True, exist_ok=True)

        asset_id = asset_dict.get("id")
        json_path = rep_dir / f"report_{asset_id}.json"
        html_path = rep_dir / f"report_{asset_id}.html"

        with open(json_path, "w", encoding="utf-8") as f:
            json.dump(report_data, f, indent=2)

        html_content = cls._generate_html_template(report_data)
        with open(html_path, "w", encoding="utf-8") as f:
            f.write(html_content)

        return str(html_path)

    @staticmethod
    def _generate_html_template(data: Dict[str, Any]) -> str:
        info = data["asset_information"]
        orig = data["original_statistics"]
        opt = data["optimized_statistics"]
        res = data["optimization_results"]

        return f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>3D Asset Optimization Report - {info['filename']}</title>
    <style>
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            background-color: #0d1117;
            color: #c9d1d9;
            margin: 0;
            padding: 40px;
        }}
        .container {{
            max-width: 900px;
            margin: 0 auto;
            background: #161b22;
            border: 1px solid #30363d;
            border-radius: 12px;
            padding: 36px;
            box-shadow: 0 12px 32px rgba(0,0,0,0.5);
        }}
        .header {{
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #30363d;
            padding-bottom: 24px;
            margin-bottom: 28px;
        }}
        .header h1 {{
            margin: 0;
            color: #58a6ff;
            font-size: 24px;
        }}
        .badge {{
            background: #238636;
            color: #ffffff;
            padding: 6px 14px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 600;
            letter-spacing: 0.5px;
        }}
        .grid {{
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 28px;
        }}
        .card {{
            background: #0d1117;
            border: 1px solid #30363d;
            border-radius: 8px;
            padding: 20px;
        }}
        .card h3 {{
            margin-top: 0;
            color: #bc8cff;
            font-size: 16px;
            border-bottom: 1px solid #21262d;
            padding-bottom: 8px;
        }}
        .stat-row {{
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #1f242c;
            font-size: 14px;
        }}
        .stat-label {{
            color: #8b949e;
        }}
        .stat-value {{
            font-weight: 600;
            color: #f0f6fc;
        }}
        .highlight-box {{
            background: linear-gradient(135deg, rgba(56, 139, 253, 0.15), rgba(163, 113, 247, 0.15));
            border: 1px solid #388bfd;
            border-radius: 8px;
            padding: 20px;
            margin-bottom: 28px;
            display: flex;
            justify-content: space-around;
            text-align: center;
        }}
        .highlight-item h4 {{
            margin: 0 0 6px 0;
            color: #8b949e;
            font-size: 12px;
            text-transform: uppercase;
        }}
        .highlight-item .number {{
            font-size: 28px;
            font-weight: 700;
            color: #39d353;
        }}
        .footer {{
            text-align: center;
            font-size: 12px;
            color: #6e7681;
            margin-top: 36px;
            border-top: 1px solid #21262d;
            padding-top: 16px;
        }}
        @media print {{
            body {{ background: #fff; color: #000; padding: 20px; }}
            .container {{ background: #fff; border: 1px solid #ccc; box-shadow: none; }}
            .card {{ background: #fafafa; border: 1px solid #eee; }}
            .header h1 {{ color: #0066cc; }}
        }}
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div>
                <h1>GLTF/GLB 3D Asset Pipeline Report</h1>
                <p style="margin: 4px 0 0 0; color: #8b949e; font-size: 14px;">Report ID: {data['report_id']} | Generated: {data['generated_at']}</p>
            </div>
            <div class="badge">{data['final_status']}</div>
        </div>

        <div class="highlight-box">
            <div class="highlight-item">
                <h4>Size Reduction</h4>
                <div class="number">{res['size_reduction_percentage']}%</div>
            </div>
            <div class="highlight-item">
                <h4>Storage Saved</h4>
                <div class="number">{res['bytes_saved_formatted']}</div>
            </div>
            <div class="highlight-item">
                <h4>Processing Time</h4>
                <div class="number" style="color: #58a6ff;">{res['processing_time_seconds']}s</div>
            </div>
        </div>

        <div class="card" style="margin-bottom: 20px;">
            <h3>Asset Information</h3>
            <div class="stat-row"><span class="stat-label">Filename:</span><span class="stat-value">{info['filename']}</span></div>
            <div class="stat-row"><span class="stat-label">File Format:</span><span class="stat-value">{info['format']}</span></div>
            <div class="stat-row"><span class="stat-label">Upload Date:</span><span class="stat-value">{info['upload_date']}</span></div>
            <div class="stat-row"><span class="stat-label">Compression Method:</span><span class="stat-value">{res['compression_method']}</span></div>
            <div class="stat-row"><span class="stat-label">Validation Status:</span><span class="stat-value">{res['validation_result']}</span></div>
        </div>

        <div class="grid">
            <div class="card">
                <h3>Original Asset</h3>
                <div class="stat-row"><span class="stat-label">File Size:</span><span class="stat-value">{orig['file_size_formatted']}</span></div>
                <div class="stat-row"><span class="stat-label">Meshes:</span><span class="stat-value">{orig['meshes']}</span></div>
                <div class="stat-row"><span class="stat-label">Vertices:</span><span class="stat-value">{orig['vertices']:,}</span></div>
                <div class="stat-row"><span class="stat-label">Triangles:</span><span class="stat-value">{orig['triangles']:,}</span></div>
                <div class="stat-row"><span class="stat-label">Materials:</span><span class="stat-value">{orig['materials']}</span></div>
                <div class="stat-row"><span class="stat-label">Textures:</span><span class="stat-value">{orig['textures']}</span></div>
            </div>

            <div class="card">
                <h3>Optimized Asset</h3>
                <div class="stat-row"><span class="stat-label">File Size:</span><span class="stat-value" style="color: #39d353;">{opt['file_size_formatted']}</span></div>
                <div class="stat-row"><span class="stat-label">Meshes:</span><span class="stat-value">{opt['meshes']}</span></div>
                <div class="stat-row"><span class="stat-label">Vertices:</span><span class="stat-value">{opt['vertices']:,}</span></div>
                <div class="stat-row"><span class="stat-label">Triangles:</span><span class="stat-value">{opt['triangles']:,}</span></div>
                <div class="stat-row"><span class="stat-label">Materials:</span><span class="stat-value">{opt['materials']}</span></div>
                <div class="stat-row"><span class="stat-label">Textures:</span><span class="stat-value">{opt['textures']}</span></div>
            </div>
        </div>

        <div class="footer">
            GLTF/GLB 3D Asset Pipeline & DevOps Optimizer &bull; Automated Deployment Engine
        </div>
    </div>
</body>
</html>
"""
