import json
import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, Text, DateTime
from app.database.database import Base


class Asset(Base):
    __tablename__ = "assets"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    original_filename = Column(String(255), nullable=False)
    file_format = Column(String(10), nullable=False)  # 'glb' or 'gltf'
    upload_date = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # File sizes in bytes
    original_file_size = Column(Integer, default=0)
    optimized_file_size = Column(Integer, nullable=True)

    # 3D Statistics (original)
    polygon_count = Column(Integer, default=0)
    vertex_count = Column(Integer, default=0)
    triangle_count = Column(Integer, default=0)
    mesh_count = Column(Integer, default=0)
    material_count = Column(Integer, default=0)
    texture_count = Column(Integer, default=0)
    animation_count = Column(Integer, default=0)
    node_count = Column(Integer, default=0)
    scene_count = Column(Integer, default=0)

    # Optimized Statistics
    opt_polygon_count = Column(Integer, nullable=True)
    opt_vertex_count = Column(Integer, nullable=True)
    opt_triangle_count = Column(Integer, nullable=True)
    opt_mesh_count = Column(Integer, nullable=True)
    opt_material_count = Column(Integer, nullable=True)
    opt_texture_count = Column(Integer, nullable=True)

    # Metrics
    optimization_percentage = Column(Float, nullable=True)
    processing_time_seconds = Column(Float, nullable=True)

    # Status: UPLOADED, VALIDATED, ANALYZED, OPTIMIZING, OPTIMIZED, FAILED
    processing_status = Column(String(50), default="UPLOADED")
    error_message = Column(Text, nullable=True)

    # File paths (relative to backend root)
    original_file_path = Column(String(512), nullable=False)
    optimized_file_path = Column(String(512), nullable=True)
    report_file_path = Column(String(512), nullable=True)

    # JSON details
    validation_details = Column(Text, nullable=True)  # JSON string
    analysis_details = Column(Text, nullable=True)    # JSON string
    optimization_options = Column(Text, nullable=True) # JSON string
    pipeline_stages = Column(Text, nullable=True)     # JSON string

    def to_dict(self):
        return {
            "id": self.id,
            "original_filename": self.original_filename,
            "file_format": self.file_format,
            "upload_date": self.upload_date.isoformat() if self.upload_date else None,
            "original_file_size": self.original_file_size,
            "optimized_file_size": self.optimized_file_size,
            "polygon_count": self.polygon_count,
            "vertex_count": self.vertex_count,
            "triangle_count": self.triangle_count,
            "mesh_count": self.mesh_count,
            "material_count": self.material_count,
            "texture_count": self.texture_count,
            "animation_count": self.animation_count,
            "node_count": self.node_count,
            "scene_count": self.scene_count,
            "opt_polygon_count": self.opt_polygon_count,
            "opt_vertex_count": self.opt_vertex_count,
            "opt_triangle_count": self.opt_triangle_count,
            "opt_mesh_count": self.opt_mesh_count,
            "opt_material_count": self.opt_material_count,
            "opt_texture_count": self.opt_texture_count,
            "optimization_percentage": round(self.optimization_percentage, 2) if self.optimization_percentage is not None else None,
            "processing_time_seconds": round(self.processing_time_seconds, 2) if self.processing_time_seconds is not None else None,
            "processing_status": self.processing_status,
            "error_message": self.error_message,
            "original_file_path": self.original_file_path,
            "optimized_file_path": self.optimized_file_path,
            "report_file_path": self.report_file_path,
            "validation_details": json.loads(self.validation_details) if self.validation_details else None,
            "analysis_details": json.loads(self.analysis_details) if self.analysis_details else None,
            "optimization_options": json.loads(self.optimization_options) if self.optimization_options else None,
            "pipeline_stages": json.loads(self.pipeline_stages) if self.pipeline_stages else None,
        }
