#!/usr/bin/env python3
"""Non-destructive integrity audit for every Adventurer PNG and atlas manifest."""
from __future__ import annotations
import json, struct, sys, zlib
from pathlib import Path

ROOT = Path("assets/sprites/characters/adventurer")
PNG_SIG = b"\x89PNG\r\n\x1a\n"
CHANNELS = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}

def inspect_png(path: Path) -> dict:
    data = path.read_bytes()
    result = {"file": str(path), "bytes": len(data), "valid": False}
    if not data.startswith(PNG_SIG):
        result["error"] = "invalid PNG signature"
        return result
    pos, chunks, idat, crc_errors = 8, [], bytearray(), []
    width = height = bit_depth = color_type = interlace = None
    seen_iend = False
    transparency = False
    try:
        while pos < len(data):
            if pos + 12 > len(data):
                raise ValueError("truncated chunk header")
            length = struct.unpack(">I", data[pos:pos+4])[0]
            kind = data[pos+4:pos+8]
            end = pos + 12 + length
            if end > len(data):
                raise ValueError("truncated chunk payload")
            payload = data[pos+8:pos+8+length]
            expected_crc = struct.unpack(">I", data[pos+8+length:end])[0]
            actual_crc = zlib.crc32(kind + payload) & 0xffffffff
            if actual_crc != expected_crc:
                crc_errors.append(kind.decode("ascii", "replace"))
            chunks.append(kind.decode("ascii", "replace"))
            if kind == b"IHDR":
                if length != 13:
                    raise ValueError("invalid IHDR length")
                width, height, bit_depth, color_type, compression, filtering, interlace = struct.unpack(">IIBBBBB", payload)
                if compression != 0 or filtering != 0:
                    raise ValueError("unsupported PNG compression/filter method")
            elif kind == b"IDAT":
                idat.extend(payload)
            elif kind == b"tRNS":
                transparency = True
            elif kind == b"IEND":
                if length != 0:
                    raise ValueError("invalid IEND")
                seen_iend = True
                pos = end
                break
            pos = end
        if not seen_iend:
            raise ValueError("missing IEND")
        if crc_errors:
            raise ValueError("CRC mismatch in " + ", ".join(crc_errors))
        if not width or not height:
            raise ValueError("missing/invalid dimensions")
        if bit_depth not in (1, 2, 4, 8, 16) or color_type not in CHANNELS:
            raise ValueError("unsupported PNG color format")
        if interlace != 0:
            raise ValueError("interlaced PNG requires separate visual decoding")
        raw = zlib.decompress(bytes(idat))
        bits_per_pixel = CHANNELS[color_type] * bit_depth
        row_bytes = (width * bits_per_pixel + 7) // 8
        expected = height * (row_bytes + 1)
        if len(raw) != expected:
            raise ValueError(f"decompressed scanline size mismatch: {len(raw)} != {expected}")
        bad_filters = sum(1 for y in range(height) if raw[y * (row_bytes + 1)] > 4)
        if bad_filters:
            raise ValueError(f"{bad_filters} invalid PNG row filter(s)")
        has_alpha = color_type in (4, 6) or transparency
        result.update({
            "valid": True, "width": width, "height": height,
            "bit_depth": bit_depth, "color_type": color_type,
            "has_alpha": has_alpha, "interlaced": bool(interlace),
            "chunks": len(chunks), "crc_errors": 0,
            "decompressed_bytes": len(raw),
            "alpha_pixels_inspected": color_type in (4, 6),
        })
        if not has_alpha:
            result["warning"] = "sprite PNG has no alpha channel/transparency chunk"
        return result
    except Exception as exc:
        result["error"] = str(exc)
        return result

def main() -> int:
    pngs = sorted(ROOT.rglob("*.png"))
    files = {str(p.relative_to(ROOT)): inspect_png(p) for p in pngs}
    manifest_path = ROOT / "adventurer_manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    manifest_checks = []
    for seq in manifest.get("sequences", []):
        variant = seq.get("appearance")
        family = ("directional" if seq["sequence"].split("_", 1)[1] in
                  {"north", "northeast_east", "south_southeast", "west_northwest"}
                  else "idle" if seq["sequence"].endswith(("idle", "stretch_rest"))
                  else "actions")
        rel = f"{variant}/{family}/{seq['file']}"
        reasons = []
        if rel not in files:
            reasons.append("referenced PNG missing")
        if seq.get("cols", 0) * seq.get("frame_width", 0) != seq.get("width"):
            reasons.append("columns x frame_width != atlas width")
        if seq.get("rows", 0) * seq.get("frame_height", 0) != seq.get("height"):
            reasons.append("rows x frame_height != atlas height")
        if len(seq.get("frames", [])) != seq.get("cols", 0) * seq.get("rows", 0):
            reasons.append("frame metadata count != grid cell count")
        if not isinstance(seq.get("pivot"), list) or len(seq["pivot"]) != 2:
            reasons.append("invalid pivot")
        if not isinstance(seq.get("fps"), (int, float)) or seq["fps"] <= 0:
            reasons.append("invalid fps")
        if not isinstance(seq.get("loop"), bool):
            reasons.append("invalid loop flag")
        image = files.get(rel, {})
        if image.get("valid") and (image.get("width"), image.get("height")) != (seq.get("width"), seq.get("height")):
            reasons.append("PNG dimensions differ from manifest")
        manifest_checks.append({"sequence": seq.get("sequence"), "file": rel, "ok": not reasons, "issues": reasons})
    for portrait in manifest.get("portraits", []):
        rel = portrait.get("file")
        if rel not in files:
            manifest_checks.append({"portrait": rel, "ok": False, "issues": ["referenced portrait missing"]})
        elif not files[rel].get("valid"):
            manifest_checks.append({"portrait": rel, "ok": False, "issues": ["portrait PNG invalid"]})

    failures = [v for v in files.values() if not v.get("valid") or not v.get("has_alpha")]
    manifest_failures = [v for v in manifest_checks if not v["ok"]]
    report = {
        "asset_root": str(ROOT),
        "png_count": len(pngs),
        "png_failures_or_alpha_warnings": failures,
        "manifest_sequence_count": len(manifest.get("sequences", [])),
        "manifest_portrait_count": len(manifest.get("portraits", [])),
        "manifest_failures": manifest_failures,
        "files": files,
        "manifest_checks": manifest_checks,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 1 if failures or manifest_failures else 0

if __name__ == "__main__":
    sys.exit(main())
