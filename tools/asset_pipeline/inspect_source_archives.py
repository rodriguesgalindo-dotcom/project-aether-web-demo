#!/usr/bin/env python3
"""Inventory original Project Aether sprite archives without modifying them."""
from __future__ import annotations
import json
import zipfile
from pathlib import Path, PurePosixPath

ARCHIVES = [
    "assets/sprites/world/source_archives/sprites_cenario.zip",
    "assets/sprites/world/source_archives/sprites_traps_debris_scenery.zip",
    "assets/sprites/characters/ilyria/source/sprites_guerreira_ilyria.zip",
    "assets/sprites/characters/celene/source/sprites_cleriga_celene-v2.zip",
    "assets/sprites/characters/saelen/source/patrulheiro_saelen_sprites.zip",
]

def main() -> int:
    for archive in ARCHIVES:
        if not Path(archive).is_file():
            raise FileNotFoundError(archive)
        with zipfile.ZipFile(archive) as bundle:
            for item in bundle.infolist():
                if item.is_dir():
                    continue
                suffix = PurePosixPath(item.filename).suffix.lower()
                if suffix in {".png", ".webp", ".jpg", ".jpeg", ".json", ".txt", ".md", ".ase", ".aseprite"}:
                    print(json.dumps({
                        "archive": archive,
                        "entry": item.filename,
                        "bytes": item.file_size,
                        "compressed_bytes": item.compress_size,
                        "extension": suffix
                    }, ensure_ascii=False))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
