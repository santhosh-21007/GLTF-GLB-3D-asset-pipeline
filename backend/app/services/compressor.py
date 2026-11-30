import subprocess
import os
import shutil
from pathlib import Path
from typing import Dict, Any, Optional


class AssetCompressor:
    """Handles 3D compression techniques: Draco, Meshopt, and Quantization."""

    @staticmethod
    def run_cli_command(command: list[str], timeout: int = 120) -> Dict[str, Any]:
        """Execute gltf-transform CLI command."""
        try:
            # On Windows shell=True is needed if running npx batch script
            is_windows = os.name == "nt"
            res = subprocess.run(
                command,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=timeout,
                shell=is_windows
            )
            return {
                "success": res.returncode == 0,
                "stdout": res.stdout,
                "stderr": res.stderr,
                "returncode": res.returncode
            }
        except subprocess.TimeoutExpired:
            return {
                "success": False,
                "stdout": "",
                "stderr": "Compression process timed out after 120 seconds",
                "returncode": -1
            }
        except Exception as e:
            return {
                "success": False,
                "stdout": "",
                "stderr": str(e),
                "returncode": -1
            }

    @classmethod
    def apply_draco(cls, input_path: str, output_path: str, method: str = "edgebreaker") -> Dict[str, Any]:
        """Compress geometry using Draco."""
        cmd = ["npx", "@gltf-transform/cli", "draco", str(input_path), str(output_path), "--method", method]
        return cls.run_cli_command(cmd)

    @classmethod
    def apply_meshopt(cls, input_path: str, output_path: str, level: str = "medium") -> Dict[str, Any]:
        """Compress geometry and animation using Meshopt."""
        cmd = ["npx", "@gltf-transform/cli", "meshopt", str(input_path), str(output_path), "--level", level]
        return cls.run_cli_command(cmd)

    @classmethod
    def apply_quantize(cls, input_path: str, output_path: str) -> Dict[str, Any]:
        """Quantize vertex attributes to reduce precision and memory size."""
        cmd = ["npx", "@gltf-transform/cli", "quantize", str(input_path), str(output_path)]
        return cls.run_cli_command(cmd)
