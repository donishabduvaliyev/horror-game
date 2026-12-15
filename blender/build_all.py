"""Batch entrypoint for Blender headless asset build (`blender --background --python blender/build_all.py`)."""
from __future__ import annotations

import json
import os
import shutil
import sys

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from build_classroom_props import build_all_props
from build_architecture import build_all_architecture
from build_substitute import build_substitute


def main() -> None:
    raw_dir = os.path.join(ROOT_DIR, "assets", "raw", "models")
    pub_dir = os.path.join(ROOT_DIR, "public", "assets", "models")
    os.makedirs(raw_dir, exist_ok=True)
    os.makedirs(pub_dir, exist_ok=True)

    report = {}
    report.update(build_all_props(raw_dir))
    report.update(build_all_architecture(raw_dir))

    custom_candidates = (
        os.path.join(ROOT_DIR, "assets", "custom", "the_substitute_raw.glb"),
        os.path.join(ROOT_DIR, "assets", "custom", "the_substitute_raw.fbx"),
    )
    existing_custom = next((p for p in custom_candidates if os.path.exists(p)), None)
    if existing_custom and os.path.exists(os.path.join(pub_dir, "the_substitute.glb")):
        print(f"Using existing custom Substitute model ({existing_custom}); run 'npm run substitute:import' to rebuild it.")
    else:
        report.update(build_substitute(raw_dir))

    for asset_id, info in report.items():
        dst = os.path.join(pub_dir, f"{asset_id}.glb")
        shutil.copy2(info["filepath"], dst)
        info["bytes"] = os.path.getsize(dst)

    print("BLENDER_BUILD_REPORT:", json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
