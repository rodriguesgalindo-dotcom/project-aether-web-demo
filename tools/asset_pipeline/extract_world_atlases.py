#!/usr/bin/env python3
"""Extract individually measured regions from Project Aether world atlas PNGs.

Requires Pillow: python -m pip install Pillow
Run from repository root:
  python tools/asset_pipeline/extract_world_atlases.py

The script deliberately refuses to invent a grid. Add measured rectangles to
assets/sprites/world/atlas_manifest.json before running it.
"""
from __future__ import annotations
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "assets/sprites/world/atlas_manifest.json"

def main() -> int:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    extraction = data["extraction"]
    regions = extraction.get("regions", [])
    if not regions:
        raise SystemExit(
            "No measured regions are defined. Map and review each sprite's "
            "pixel bounds in atlas_manifest.json before extraction."
        )

    output_root = ROOT / extraction.get("output_root", "assets/sprites/world/extracted/")
    written = 0
    for region in regions:
        source = next((s for s in data["sources"] if s["id"] == region["source"]), None)
        if source is None:
            raise ValueError(f"Unknown source atlas: {region['source']}")
        src_path = ROOT / source["path"]
        with Image.open(src_path) as im:
            if im.format != "PNG" or im.mode != "RGBA":
                raise ValueError(f"{src_path} must remain PNG RGBA; got {im.format}/{im.mode}")
            if im.size != (source["width"], source["height"]):
                raise ValueError(f"Unexpected dimensions for {src_path}: {im.size}")
            left, top, right, bottom = map(int, region["bbox"])
            if not (0 <= left < right <= im.width and 0 <= top < bottom <= im.height):
                raise ValueError(f"Invalid bbox for {region['name']}: {region['bbox']}")
            crop = im.crop((left, top, right, bottom))
            if crop.getchannel("A").getbbox() is None:
                raise ValueError(f"Region is fully transparent: {region['name']}")
            target = output_root / region["category"] / f"{region['name']}.png"
            target.parent.mkdir(parents=True, exist_ok=True)
            crop.save(target, format="PNG", optimize=True)
            written += 1
    print(f"Extracted {written} validated RGBA sprites to {output_root}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
