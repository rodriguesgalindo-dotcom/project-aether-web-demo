#!/usr/bin/env python3
"""Create review-only connected-alpha candidates for irregular world atlas sheets.

This tool never crops or changes source assets. Its output is a visual audit aid:
connected alpha islands are only candidate bounds, not approved sprite regions.
"""
from __future__ import annotations
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "assets/sprites/world/atlas_manifest.json"
OUT = ROOT / "artifacts/world-atlas-review"
ALPHA_THRESHOLD = 8
MIN_ALPHA_PIXELS = 96
MIN_SIDE = 5

class UnionFind:
    def __init__(self):
        self.parent = [0]
        self.stats = {}
    def make(self, x0, x1, y, count):
        label = len(self.parent)
        self.parent.append(label)
        self.stats[label] = [x0, y, x1, y, count]
        return label
    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return a
        if a > b:
            a, b = b, a
        self.parent[b] = a
        sa, sb = self.stats[a], self.stats.pop(b)
        sa[0] = min(sa[0], sb[0]); sa[1] = min(sa[1], sb[1])
        sa[2] = max(sa[2], sb[2]); sa[3] = max(sa[3], sb[3])
        sa[4] += sb[4]
        return a

def runs_for_row(alpha_values, threshold):
    runs = []
    start = None
    for x, value in enumerate(alpha_values):
        if value > threshold and start is None:
            start = x
        elif value <= threshold and start is not None:
            runs.append((start, x - 1))
            start = None
    if start is not None:
        runs.append((start, len(alpha_values) - 1))
    return runs

def analyze(image, threshold):
    width, height = image.size
    alpha = image.getchannel("A")
    uf = UnionFind()
    previous = []
    for y in range(height):
        runs = runs_for_row(alpha.crop((0, y, width, y + 1)).getdata(), threshold)
        current = []
        p = 0
        for x0, x1 in runs:
            count = x1 - x0 + 1
            label = uf.make(x0, x1, y, count)
            while p < len(previous) and previous[p][1] < x0 - 1:
                p += 1
            q = p
            while q < len(previous) and previous[q][0] <= x1 + 1:
                label = uf.union(label, previous[q][2])
                q += 1
            current.append((x0, x1, label))
        previous = current
    merged = {}
    for label in list(uf.stats):
        root = uf.find(label)
        if root not in merged:
            merged[root] = uf.stats[root][:]
    components = []
    for x0, y0, x1, y1, count in merged.values():
        width_box, height_box = x1 - x0 + 1, y1 - y0 + 1
        if count < MIN_ALPHA_PIXELS or width_box < MIN_SIDE or height_box < MIN_SIDE:
            continue
        components.append({
            "bbox": [x0, y0, x1 + 1, y1 + 1],
            "alpha_pixels": count,
            "width": width_box,
            "height": height_box,
            "fill_ratio": round(count / (width_box * height_box), 4)
        })
    components.sort(key=lambda c: (c["bbox"][1], c["bbox"][0]))
    return components

def main():
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    result = {
        "schema_version": 1,
        "status": "review_candidates_only_not_approved_for_extraction",
        "alpha_threshold": ALPHA_THRESHOLD,
        "connectivity": 8,
        "minimum_alpha_pixels": MIN_ALPHA_PIXELS,
        "coordinate_format": "[left, top, right, bottom], right/bottom exclusive",
        "sources": []
    }
    for source in data["sources"]:
        path = ROOT / source["path"]
        with Image.open(path) as original:
            if original.format != "PNG" or original.mode != "RGBA":
                raise SystemExit(f"Expected original PNG RGBA: {path}")
            if original.size != (source["width"], source["height"]):
                raise SystemExit(f"Source dimensions changed: {path}")
            components = analyze(original, ALPHA_THRESHOLD)
            annotated = original.convert("RGBA")
            draw = ImageDraw.Draw(annotated)
            for index, component in enumerate(components, 1):
                left, top, right, bottom = component["bbox"]
                draw.rectangle((left, top, right - 1, bottom - 1), outline=(255, 64, 64, 255), width=2)
                label = str(index)
                tx, ty = left + 2, top + 2
                draw.rectangle((tx - 1, ty - 1, tx + 18, ty + 14), fill=(12, 12, 16, 220))
                draw.text((tx, ty), label, fill=(255, 255, 255, 255))
            preview_path = OUT / f"{source['id']}_components.png"
            annotated.save(preview_path, format="PNG", optimize=True)
            result["sources"].append({
                "id": source["id"],
                "source_path": source["path"],
                "source_sha256_git_blob": source["sha256_git_blob"],
                "dimensions": list(original.size),
                "component_count": len(components),
                "preview": str(preview_path.relative_to(ROOT)),
                "components": components
            })
            print(f"{source['id']}: {len(components)} connected-alpha candidates")
    (OUT / "atlas_region_candidates.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"Review-only atlas report written to {OUT}")

if __name__ == "__main__":
    main()
