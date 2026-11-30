def format_bytes(size_in_bytes: int) -> str:
    """Format bytes into human-readable string representation."""
    if size_in_bytes is None or size_in_bytes < 0:
        return "0 B"
    units = ["B", "KB", "MB", "GB", "TB"]
    unit_index = 0
    size = float(size_in_bytes)
    while size >= 1024.0 and unit_index < len(units) - 1:
        size /= 1024.0
        unit_index += 1
    if unit_index == 0:
        return f"{int(size)} {units[unit_index]}"
    return f"{size:.2f} {units[unit_index]}"


def calculate_reduction_percentage(original_size: int, optimized_size: int) -> float:
    """Calculate percentage size reduction: ((original - optimized) / original) * 100"""
    if not original_size or original_size <= 0:
        return 0.0
    if optimized_size is None or optimized_size < 0:
        return 0.0
    reduction = ((original_size - optimized_size) / original_size) * 100.0
    return max(0.0, min(100.0, round(reduction, 2)))
