#!/usr/bin/env python3
"""Audit NPC source PNGs in preserved ZIPs and Camile's loose source sheets.

This tool never edits or extracts the originals. It reports dimensions, PNG
color/alpha format, actual transparent-pixel coverage and visible bounds.
Opaque sheets are reported as blocked candidates, not silently keyed out.
"""
from __future__ import annotations
import json
import struct
import zipfile
import zlib
from pathlib import Path

# Saelen's historical ZIP is deliberately absent: it is quarantined and must
# not be audited, mapped, validated, or counted as current Saelen content.
ARCHIVES = [
    "assets/sprites/characters/ilyria/source/sprites_guerreira_ilyria.zip",
    "assets/sprites/characters/celene/source/sprites_cleriga_celene-v2.zip",
]
CURRENT_SAELEN = [
    "assets/sprites/characters/saelen/animations/saelen_directional_movement_atlas.png",
    "assets/sprites/characters/saelen/animations/saelen_idle_actions_atlas.png",
    "assets/sprites/characters/saelen/animations/saelen_combat_movement_atlas.png",
]
LOOSE = sorted(Path("assets/sprites/project_aether_sprites_completo/03_npc_camile_maga").glob("*.png"))

def paeth(a: int, b: int, c: int) -> int:
    p = a + b - c
    pa, pb, pc = abs(p-a), abs(p-b), abs(p-c)
    return a if pa <= pb and pa <= pc else b if pb <= pc else c

def inspect_png(data: bytes, label: str) -> dict:
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        return {"source": label, "status": "not_png_payload",
                "signature_hex": data[:12].hex(),
                "note": "Arquivo com extensão PNG, mas conteúdo não é PNG; preservado e excluído da auditoria de pixels."}
    width = height = depth = color = interlace = 0
    chunks, transparency = [], False
    pos = 8
    while pos < len(data):
        length = struct.unpack(">I", data[pos:pos+4])[0]
        kind = data[pos+4:pos+8]
        payload = data[pos+8:pos+8+length]
        if kind == b"IHDR":
            width, height, depth, color, comp, filt, interlace = struct.unpack(">IIBBBBB", payload)
        elif kind == b"IDAT":
            chunks.append(payload)
        elif kind == b"tRNS":
            transparency = True
        elif kind == b"IEND":
            break
        pos += length + 12
    result = {"source": label, "width": width, "height": height,
              "bit_depth": depth, "color_type": color, "interlaced": bool(interlace)}
    has_alpha = color in (4, 6) or transparency
    result["alpha_channel_or_transparency"] = has_alpha
    if depth != 8 or interlace != 0 or color not in (4, 6):
        result["pixel_alpha_audit"] = "unsupported_layout_or_no_direct_alpha"
        result["status"] = "manual_review_required" if has_alpha else "opaque_source"
        return result
    channels = 4 if color == 6 else 2
    stride = width * channels
    raw = zlib.decompress(b"".join(chunks))
    previous = bytearray(stride)
    cursor = 0
    transparent = partial = opaque = 0
    min_x, min_y, max_x, max_y = width, height, -1, -1
    for y in range(height):
        filter_type = raw[cursor]
        cursor += 1
        row = bytearray(stride)
        for i in range(stride):
            value = raw[cursor]
            cursor += 1
            left = row[i-channels] if i >= channels else 0
            above = previous[i]
            upper_left = previous[i-channels] if i >= channels else 0
            if filter_type == 0: predictor = 0
            elif filter_type == 1: predictor = left
            elif filter_type == 2: predictor = above
            elif filter_type == 3: predictor = (left + above) // 2
            elif filter_type == 4: predictor = paeth(left, above, upper_left)
            else: raise ValueError(f"Filtro PNG {filter_type} desconhecido: {label}")
            row[i] = (value + predictor) & 255
        for x in range(width):
            alpha = row[x*channels + channels-1]
            if alpha == 0:
                transparent += 1
            else:
                if alpha < 255: partial += 1
                else: opaque += 1
                min_x, min_y = min(min_x, x), min(min_y, y)
                max_x, max_y = max(max_x, x), max(max_y, y)
        previous = row
    total = width * height
    result.update({
        "transparent_pixels": transparent,
        "partial_alpha_pixels": partial,
        "opaque_pixels": opaque,
        "transparent_ratio": round(transparent / total, 6),
        "visible_bounds": None if max_x < 0 else [min_x, min_y, max_x+1, max_y+1],
        "status": "transparent_source_candidate" if transparent else "alpha_channel_fully_opaque"
    })
    return result

def main() -> int:
    total = 0
    excluded_references = 0
    for source in CURRENT_SAELEN:
        path = Path(source)
        if not path.is_file():
            raise FileNotFoundError(source)
        total += 1
        print(json.dumps(inspect_png(path.read_bytes(), str(path)), ensure_ascii=False))
    for archive in ARCHIVES:
        path = Path(archive)
        if not path.is_file():
            raise FileNotFoundError(archive)
        with zipfile.ZipFile(path) as bundle:
            for item in bundle.infolist():
                if item.is_dir():
                    continue
                # Reference/concept art is source documentation, never a game sprite.
                # Keep it inside the untouched source ZIP, but exclude it from the
                # sprite audit and every downstream sprite-candidate count.
                normalized_name = item.filename.replace("\\\\", "/").lower()
                if normalized_name.startswith("reference/") or "/reference/" in normalized_name:
                    excluded_references += 1
                    print(json.dumps({"source": f"{archive}::{item.filename}",
                                      "status": "excluded_reference_asset",
                                      "runtime_eligible": False,
                                      "note": "Concept/reference material; preserved in source archive and excluded from sprite pipeline."}, ensure_ascii=False))
                    continue
                if not item.filename.lower().endswith(".png"):
                    continue
                total += 1
                print(json.dumps(inspect_png(bundle.read(item), f"{archive}::{item.filename}"), ensure_ascii=False))
    for path in LOOSE:
        total += 1
        print(json.dumps(inspect_png(path.read_bytes(), str(path)), ensure_ascii=False))
    if total == 0:
        raise RuntimeError("Nenhum PNG de NPC encontrado nos arquivos-fonte.")
    print(json.dumps({"summary": "NPC source art audit complete", "png_count": total,
                      "excluded_reference_assets": excluded_references,
                      "policy": "Originals preserved; reference art excluded from sprite pipeline; no chroma key or background removal."}))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
