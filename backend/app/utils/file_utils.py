import os
import re
from pathlib import Path
from typing import Optional

ALLOWED_EXTENSIONS = {".glb", ".gltf"}


def sanitize_filename(filename: str) -> str:
    """Sanitize filename to prevent path traversal and remove hazardous characters."""
    clean_name = os.path.basename(filename)
    # Remove any non-alphanumeric chars except dots, underscores, dashes
    clean_name = re.sub(r"[^\w\-.]", "_", clean_name)
    # Avoid leading dots
    clean_name = clean_name.lstrip(".")
    if not clean_name:
        clean_name = "unnamed_asset.glb"
    return clean_name


def get_file_extension(filename: str) -> str:
    """Return lowercase file extension without dot."""
    ext = Path(filename).suffix.lower()
    return ext.lstrip(".")


def is_allowed_file(filename: str) -> bool:
    """Check if the filename has an allowed 3D asset extension (.glb or .gltf)."""
    ext = Path(filename).suffix.lower()
    return ext in ALLOWED_EXTENSIONS


def get_file_size(file_path: str) -> int:
    """Return file size in bytes, or 0 if file does not exist."""
    try:
        return os.path.getsize(file_path)
    except (OSError, FileNotFoundError):
        return 0


def ensure_dir(dir_path: str) -> Path:
    """Ensure directory exists and return Path object."""
    p = Path(dir_path)
    p.mkdir(parents=True, exist_ok=True)
    return p


def safe_delete_file(file_path: Optional[str]) -> bool:
    """Safely delete a file if it exists."""
    if not file_path:
        return False
    try:
        p = Path(file_path)
        if p.exists() and p.is_file():
            p.unlink()
            return True
    except Exception:
        pass
    return False
