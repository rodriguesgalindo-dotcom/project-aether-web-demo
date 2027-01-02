#!/usr/bin/env python3
"""Validate manually approved RGBA world atlas extractions."""
from __future__ import annotations
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "assets/sprites/world/atlas_manifest.json"

def main() -> None:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    sources = {item["id"]: item for item in data["sources"]}
    regions = data["extraction"].get("regions", [])
    if not regions:
        raise SystemExit("No approved world atlas regions")
    names = set()
    for region in regions:
        name = region["name"]
        if name in names:
            raise SystemExit(f"Duplicate extracted sprite name: {name}")
        names.add(name)
        source = sources[region["source"]]
        source_path = ROOT / source["path"]
        left, top, right, bottom = map(int, region["bbox"])
        with Image.open(source_path) as original:
            if original.format != "PNG" or original.mode != "RGBA":
                raise SystemExit(f"Source is not PNG RGBA: {source_path}")
            if original.size != (source["width"], source["height"]):
                raise SystemExit(f"Source dimensions changed: {source_path}")
            crop = original.crop((left, top, right, bottom))
            pivot_x, pivot_y = region["review"]["pivot_px"]
            if not (0 <= pivot_x <= crop.width and 0 <= pivot_y <= crop.height):
                raise SystemExit(f"Pivot outside crop: {name}")
            alpha_bounds = Image.eval(crop.getchannel("A"), lambda value: 255 if value > 8 else 0).getbbox()
            if alpha_bounds != (0, 0, crop.width, crop.height):
                raise SystemExit(f"Crop bounds differ from reviewed alpha component: {name}")
            target = ROOT / data["extraction"]["output_root"] / region["category"] / f"{name}.png"
            if not target.is_file():
                raise SystemExit(f"Missing extracted asset: {target}")
            with Image.open(target) as extracted:
                if extracted.mode != "RGBA" or extracted.size != crop.size:
                    raise SystemExit(f"Invalid extracted image: {target}")
                if extracted.tobytes() != crop.tobytes():
                    raise SystemExit(f"Extracted pixels differ from source crop: {name}")
    print(f"Validated {len(regions)} approved world RGBA crops; source PNGs unchanged.")

if __name__ == "__main__":
    main()
