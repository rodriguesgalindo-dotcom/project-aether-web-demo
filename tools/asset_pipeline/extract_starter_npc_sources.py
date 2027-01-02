#!/usr/bin/env python3
"""Create a read-only visual-review artifact for the four canonical starter NPCs."""
from __future__ import annotations
import io
import json
import shutil
import zipfile
from pathlib import Path, PurePosixPath
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "artifacts" / "starter-npc-source-review"
IMAGE_EXTS = {".png", ".webp", ".jpg", ".jpeg"}
SOURCES = {
    "saelen": [
        "assets/sprites/characters/saelen/reference/saelen_character_reference.png",
        "assets/sprites/characters/saelen/animations/saelen_directional_movement_atlas.png",
        "assets/sprites/characters/saelen/animations/saelen_idle_actions_atlas.png",
        "assets/sprites/characters/saelen/animations/saelen_combat_movement_atlas.png",
    ],
    "camile": [
        "assets/sprites/project_aether_sprites_completo/03_npc_camile_maga/01_camile_maga_portraits_expressoes.png",
        "assets/sprites/project_aether_sprites_completo/03_npc_camile_maga/02_camile_maga_idle_alongar_descanso.png",
        "assets/sprites/project_aether_sprites_completo/03_npc_camile_maga/03_camile_maga_inspecao_troca_movimento.png",
        "assets/sprites/project_aether_sprites_completo/03_npc_camile_maga/04_camile_maga_movimento_8_direcoes.png",
    ],
}
ARCHIVES = {
    "ilyria": "assets/sprites/characters/ilyria/source/sprites_guerreira_ilyria.zip",
    "celene": "assets/sprites/characters/celene/source/sprites_cleriga_celene-v2.zip",
}

def inspect_bytes(data: bytes, label: str) -> dict:
    with Image.open(io.BytesIO(data)) as image:
        image.load()
        alpha = image.getchannel("A").getbbox() if "A" in image.getbands() else None
        return {
            "source": label, "width": image.width, "height": image.height,
            "mode": image.mode, "has_alpha": "A" in image.getbands(),
            "alpha_bbox": list(alpha) if alpha else None, "bytes": len(data)
        }

def write_image(data: bytes, npc: str, relative: str, source: str, report: list[dict]) -> None:
    rel = PurePosixPath(relative)
    if rel.is_absolute() or ".." in rel.parts or rel.suffix.lower() not in IMAGE_EXTS:
        raise ValueError(f"Unsafe or unsupported archive entry: {relative}")
    target = OUT / npc / Path(*rel.parts)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    report.append(inspect_bytes(data, source))

def main() -> None:
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    report: list[dict] = []
    for npc, paths in SOURCES.items():
        for raw in paths:
            source = ROOT / raw
            if not source.is_file():
                raise FileNotFoundError(source)
            write_image(source.read_bytes(), npc, source.name, raw, report)
    for npc, raw in ARCHIVES.items():
        archive = ROOT / raw
        if not archive.is_file():
            raise FileNotFoundError(archive)
        with zipfile.ZipFile(archive) as bundle:
            for member in bundle.infolist():
                if member.is_dir() or PurePosixPath(member.filename).suffix.lower() not in IMAGE_EXTS:
                    continue
                write_image(bundle.read(member), npc, member.filename, raw + "::" + member.filename, report)
    (OUT / "inventory.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    counts = {}
    for item in report:
        npc = item["source"].split("::", 1)[0].split("/")[3] if "::" not in item["source"] else item["source"].split("::", 1)[0].split("/")[-2]
        counts[npc] = counts.get(npc, 0) + 1
    print(json.dumps({"files": len(report), "by_source": counts, "report": str(OUT / "inventory.json")}, ensure_ascii=False))

if __name__ == "__main__":
    main()
