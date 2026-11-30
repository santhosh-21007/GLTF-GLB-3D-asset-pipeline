import os
import shutil
import time
from pathlib import Path
from typing import Dict, Any, Optional
from app.services.compressor import AssetCompressor
from app.services.asset_analyzer import AssetAnalyzer
from app.utils.file_utils import get_file_size


class AssetOptimizer:
    """Orchestrates multi-stage 3D asset optimization and compression."""

    def __init__(self, input_path: str, output_path: str):
        self.input_path = Path(input_path)
        self.output_path = Path(output_path)
        self.output_path.parent.mkdir(parents=True, exist_ok=True)

    def optimize(self, options: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """
        Runs optimization pipeline according to configuration options.
        Options:
            - remove_unused (bool): prune unreferenced properties
            - mesh_optimization (bool): weld duplicate vertices & dedup
            - simplify (bool): reduce polygon count
            - simplify_ratio (float): mesh simplification ratio (0.1 to 0.95)
            - draco (bool): apply Draco geometry compression
            - meshopt (bool): apply Meshopt geometry compression
            - texture_resize (bool): resize textures
            - max_texture_size (int): max texture dimension (e.g. 1024)
        """
        opts = options or {}
        remove_unused = opts.get("remove_unused", True)
        mesh_opt = opts.get("mesh_optimization", True)
        simplify = opts.get("simplify", False)
        simplify_ratio = float(opts.get("simplify_ratio", 0.75))
        draco = opts.get("draco", False)
        meshopt = opts.get("meshopt", False)
        texture_resize = opts.get("texture_resize", False)
        max_texture_size = int(opts.get("max_texture_size", 1024))

        start_time = time.time()
        stages_log = []

        # Temporary working files for chained operations
        temp_dir = self.output_path.parent / f"temp_{int(start_time)}"
        temp_dir.mkdir(parents=True, exist_ok=True)

        current_file = self.input_path
        step_idx = 0

        try:
            # 1. Base optimization: Prune + Dedup + Weld
            if mesh_opt or remove_unused:
                step_idx += 1
                next_file = temp_dir / f"step_{step_idx}.glb"
                stages_log.append("Executing general mesh optimization and pruning...")
                
                # gltf-transform optimize combines dedup, prune, and instance
                res = AssetCompressor.run_cli_command(
                    ["npx", "@gltf-transform/cli", "optimize", str(current_file), str(next_file)]
                )
                if res["success"] and next_file.exists() and get_file_size(str(next_file)) > 0:
                    current_file = next_file
                    stages_log.append("Mesh optimization and pruning completed.")
                else:
                    stages_log.append(f"Notice: optimize step skipped or reported: {res['stderr'][:200]}")

            # 2. Polygon Simplification
            if simplify and 0.0 < simplify_ratio < 1.0:
                step_idx += 1
                next_file = temp_dir / f"step_{step_idx}.glb"
                stages_log.append(f"Simplifying mesh geometry (ratio: {simplify_ratio})...")
                res = AssetCompressor.run_cli_command(
                    ["npx", "@gltf-transform/cli", "simplify", str(current_file), str(next_file), "--ratio", str(simplify_ratio)]
                )
                if res["success"] and next_file.exists() and get_file_size(str(next_file)) > 0:
                    current_file = next_file
                    stages_log.append("Polygon simplification completed.")
                else:
                    stages_log.append(f"Notice: simplify step skipped or reported: {res['stderr'][:200]}")

            # 3. Texture Resizing
            if texture_resize and max_texture_size > 0:
                step_idx += 1
                next_file = temp_dir / f"step_{step_idx}.glb"
                stages_log.append(f"Resizing textures to max {max_texture_size}x{max_texture_size}...")
                res = AssetCompressor.run_cli_command(
                    ["npx", "@gltf-transform/cli", "resize", str(current_file), str(next_file),
                     "--width", str(max_texture_size), "--height", str(max_texture_size)]
                )
                if res["success"] and next_file.exists() and get_file_size(str(next_file)) > 0:
                    current_file = next_file
                    stages_log.append("Texture resizing completed.")
                else:
                    stages_log.append(f"Notice: texture resize skipped or reported: {res['stderr'][:200]}")

            # 4. Geometry Compression (Draco or Meshopt)
            if draco:
                step_idx += 1
                next_file = temp_dir / f"step_{step_idx}.glb"
                stages_log.append("Applying Google Draco geometry compression...")
                res = AssetCompressor.apply_draco(str(current_file), str(next_file))
                if res["success"] and next_file.exists() and get_file_size(str(next_file)) > 0:
                    current_file = next_file
                    stages_log.append("Draco compression completed.")
                else:
                    stages_log.append(f"Notice: Draco compression reported: {res['stderr'][:200]}")
            elif meshopt:
                step_idx += 1
                next_file = temp_dir / f"step_{step_idx}.glb"
                stages_log.append("Applying Meshopt geometry compression...")
                res = AssetCompressor.apply_meshopt(str(current_file), str(next_file))
                if res["success"] and next_file.exists() and get_file_size(str(next_file)) > 0:
                    current_file = next_file
                    stages_log.append("Meshopt compression completed.")
                else:
                    stages_log.append(f"Notice: Meshopt compression reported: {res['stderr'][:200]}")

            # If no steps modified current_file, run a standard optimize pass
            if current_file == self.input_path:
                stages_log.append("Applying default optimization pass...")
                res = AssetCompressor.run_cli_command(
                    ["npx", "@gltf-transform/cli", "optimize", str(self.input_path), str(self.output_path)]
                )
                if not (res["success"] and self.output_path.exists()):
                    # Copy as fallback
                    shutil.copy2(self.input_path, self.output_path)
            else:
                # Copy the last processed step to final output
                shutil.copy2(current_file, self.output_path)

            elapsed = time.time() - start_time
            stages_log.append(f"Optimization finished in {elapsed:.2f}s")

            # Clean temporary files
            shutil.rmtree(temp_dir, ignore_errors=True)

            # Analyze optimized asset to verify results
            opt_analyzer = AssetAnalyzer(str(self.output_path))
            opt_stats = opt_analyzer.analyze()

            return {
                "success": True,
                "elapsed_seconds": elapsed,
                "stages_log": stages_log,
                "optimized_path": str(self.output_path),
                "optimized_size": get_file_size(str(self.output_path)),
                "optimized_stats": opt_stats
            }

        except Exception as e:
            shutil.rmtree(temp_dir, ignore_errors=True)
            return {
                "success": False,
                "elapsed_seconds": time.time() - start_time,
                "stages_log": stages_log,
                "error": str(e),
                "optimized_size": 0,
                "optimized_stats": {}
            }
