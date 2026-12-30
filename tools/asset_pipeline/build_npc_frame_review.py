#!/usr/bin/env python3
"""Build review contact sheets and conservative alpha occupancy reports for NPC sources.

Original PNGs and ZIP archives are read-only. This tool does not crop, key,
resample, or generate runtime sprite frames. Transparent row/column bands are
reported only as visual-review hints; they are not treated as frame boundaries.
"""
from __future__ import annotations

import json
import zipfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(".")
MANIFEST = ROOT / "assets/sprites/characters/npc_source_manifest.json"
OUT = ROOT / "artifacts/npc-frame-review"
SCALE = 0.34
GAP = 24
LABEL_H = 34
BG_A = (47, 50, 58, 255)
BG_B = (64, 67, 76, 255)


def alpha_runs(values: list[int], threshold: int = 0) -> list[list[int]]:
    runs, start = [], None
    for index, value in enumerate(values):
        active = value > threshold
        if active and start is None:
            start = index
        elif not active and start is not None:
            runs.append([start, index])
            start = None
    if start is not None:
        runs.append([start, len(values)])
    return runs


def open_sources(data: dict):
    """Yield only current, approved runtime candidates; quarantined archives are never opened."""
    for character in data["characters"]:
        current_sheets = character.get("current_animation_sheets")
        if current_sheets is not None:
            base = ROOT / "assets/sprites/characters"
            for sheet in current_sheets:
                path = base / sheet["path"]
                if not path.is_file():
                    raise FileNotFoundError(f"Current approved sheet missing: {path}")
                yield character["id"], sheet["id"], str(path), path.read_bytes()
            continue

        # Non-Saelen NPCs still use their explicitly inventoried source archives
        # or loose source directory. Saelen's historical archive is quarantined.
        archive = character.get("source_archive")
        if archive and character.get("source_archive_status") != "preserved_quarantined_excluded_from_current_pipeline":
            with zipfile.ZipFile(ROOT / "assets/sprites/characters" / archive) as zf:
                for sheet in character["sheets"]:
                    yield character["id"], sheet["id"], sheet["member"], zf.read(sheet["member"])
        elif character.get("source_directory"):
            folder = ROOT / "assets/sprites" / character["source_directory"]
            for sheet in character["sheets"]:
                path = folder / sheet["member"]
                yield character["id"], sheet["id"], str(path), path.read_bytes()
        else:
            raise RuntimeError(f"No current pipeline source defined for {character['id']}")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    grouped: dict[str, list[tuple[str, str, Image.Image]]] = {}
    reports = []
    progress_path = OUT / "stage-9-progress.json"
    progress = json.loads(progress_path.read_text(encoding="utf-8"))
    expected_total = progress["sheet_total"]
    sources = list(open_sources(manifest))
    source_keys = [(character, sheet_id) for character, sheet_id, _, _ in sources]
    if len(source_keys) != expected_total:
        raise RuntimeError(
            f"Current pipeline source count mismatch: manifest={len(source_keys)}, "
            f"stage-9-progress={expected_total}. Refusing to build misleading review artifacts."
        )
    if len(set(source_keys)) != len(source_keys):
        raise RuntimeError("Duplicate current NPC sheet IDs found in source manifest.")
    source_dir = OUT / "source-sheets"
    grid_dir = OUT / "coordinate-overlays"
    source_dir.mkdir(exist_ok=True)
    grid_dir.mkdir(exist_ok=True)
    for character, sheet_id, source, payload in sources:
        import io
        image = Image.open(io.BytesIO(payload)).convert("RGBA")
        alpha = image.getchannel("A")
        # Preserve a byte-identical copy of each source PNG for precise local measurement.
        stem = f"{character}__{sheet_id}"
        (source_dir / f"{stem}.png").write_bytes(payload)
        # Coordinate grid is a review aid only; it never defines frame boundaries.
        overlay = image.copy()
        grid = ImageDraw.Draw(overlay, "RGBA")
        step = 48
        for gx in range(0, image.width, step):
            grid.line((gx, 0, gx, image.height), fill=(255, 210, 40, 150), width=1)
            grid.text((gx + 2, 2), str(gx), fill=(255, 245, 180, 255), stroke_width=1, stroke_fill=(20, 20, 20, 220))
        for gy in range(0, image.height, step):
            grid.line((0, gy, image.width, gy), fill=(40, 220, 255, 150), width=1)
            grid.text((2, gy + 2), str(gy), fill=(180, 245, 255, 255), stroke_width=1, stroke_fill=(20, 20, 20, 220))
        overlay.save(grid_dir / f"{stem}__grid.png", optimize=True)
        col_occupancy = [sum(1 for y in range(image.height) if alpha.getpixel((x, y)) > 0)
                         for x in range(image.width)]
        row_occupancy = [sum(1 for x in range(image.width) if alpha.getpixel((x, y)) > 0)
                         for y in range(image.height)]
        reports.append({
            "character": character, "sheet_id": sheet_id, "source": source,
            "width": image.width, "height": image.height,
            "alpha_nonzero_pixels": sum(row_occupancy),
            "occupied_row_bands": alpha_runs(row_occupancy),
            "occupied_column_bands": alpha_runs(col_occupancy),
            "interpretation": "occupancy bands are hints only; inspect contact sheet before defining frame rectangles or pivots"
        })
        grouped.setdefault(character, []).append((sheet_id, source, image.copy()))

    for character, sheets in grouped.items():
        thumb_w, thumb_h = round(756 * SCALE), round(1344 * SCALE)
        cols = 2
        rows = (len(sheets) + cols - 1) // cols
        cell_w, cell_h = thumb_w, thumb_h + LABEL_H
        canvas = Image.new("RGBA", (GAP + cols * (cell_w + GAP),
                                    GAP + rows * (cell_h + GAP)), (28, 30, 35, 255))
        draw = ImageDraw.Draw(canvas)
        for index, (sheet_id, source, original) in enumerate(sheets):
            x = GAP + (index % cols) * (cell_w + GAP)
            y = GAP + (index // cols) * (cell_h + GAP)
            draw.text((x, y + 7), f"{sheet_id} — {source.split('/')[-1]}", fill=(245, 245, 245, 255))
            thumb = original.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
            checker = Image.new("RGBA", thumb.size, BG_A)
            tile = Image.new("RGBA", (16, 16), BG_B)
            for cy in range(0, thumb_h, 16):
                for cx in range(0, thumb_w, 16):
                    if (cx // 16 + cy // 16) % 2:
                        checker.alpha_composite(tile, (cx, cy))
            checker.alpha_composite(thumb)
            canvas.alpha_composite(checker, (x, y + LABEL_H))
        canvas.convert("RGB").save(OUT / f"{character}-contact-sheet.jpg", quality=92)

    (OUT / "alpha-occupancy-review.json").write_text(
        json.dumps({"schema_version": 1, "purpose": "visual review aid; not runtime frame metadata",
                    "sheets": reports}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8")
    print(json.dumps({"status": "success", "characters": sorted(grouped),
                      "sheets": len(reports), "contact_sheets": len(grouped),
                      "full_resolution_source_copies": len(reports),
                      "coordinate_overlays": len(reports),
                      "output": str(OUT),
                      "runtime_frames_extracted": 0,
                      "original_sources_modified": False}))


if __name__ == "__main__":
    main()
