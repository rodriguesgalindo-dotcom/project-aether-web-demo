#!/usr/bin/env python3
"""Validate candidate static NPC skin manifests without approving visual pivots."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "assets/sprites/skins/humanoids/npcs/atlas-manifests/static-skins.v1.json"

def fail(message: str) -> None:
    raise SystemExit(f"NPC skin manifest validation failed: {message}")

data = json.loads(MANIFEST.read_text(encoding="utf-8"))
if data.get("schema") != "project-aether.humanoid-static-skin-manifest" or data.get("version") != 1:
    fail("unsupported schema/version")
assets = data.get("assets", [])
if len(assets) != 13:
    fail(f"expected 13 NPC manifests, found {len(assets)}")

seen = set()
for asset in assets:
    npc = asset["id"]
    if npc in seen:
        fail(f"duplicate NPC id: {npc}")
    seen.add(npc)
    image = asset["image"]
    atlas = asset["atlas"]
    width, height = image["width"], image["height"]
    if atlas["columns"] != 4 or atlas["rows"] != 2:
        fail(f"{npc}: expected candidate 4x2 layout")
    if width % 4 or height % 2:
        fail(f"{npc}: image dimensions are not divisible by 4x2")
    cw, ch = width // 4, height // 2
    if (atlas["cellWidth"], atlas["cellHeight"]) != (cw, ch):
        fail(f"{npc}: cell dimensions do not match image dimensions")
    cells = asset.get("cells", [])
    if len(cells) != 8:
        fail(f"{npc}: expected exactly 8 cells")
    for slot, cell in enumerate(cells):
        x, y = (slot % 4) * cw, (slot // 4) * ch
        expected = {"x": x, "y": y, "width": cw, "height": ch}
        if cell.get("slot") != slot or cell.get("rect") != expected:
            fail(f"{npc}: invalid row-major candidate rectangle at slot {slot}")
        if cell.get("direction") is not None or cell.get("footPivot") is not None:
            fail(f"{npc}: unreviewed direction/pivot must remain null")
    if asset["baseSkin"].get("approval") != "blocked_until_weapon_free_source_or_layer_separation":
        fail(f"{npc}: base skin must remain blocked pending weapon-free source/layer review")
    if asset["integration"].get("humanoidRig") != "not_approved":
        fail(f"{npc}: static 4x2 atlas must not be marked runtime-approved")

by_id = {asset["id"]: asset for asset in assets}
eryndor = by_id["eryndor_veylith"]["accessories"]
if eryndor.get("embeddedInSource") != "staff" or eryndor["finalIntegration"].get("depthOcclusion") != "special_review_required":
    fail("Eryndor staff separation/occlusion policy missing")
ilyria = by_id["ilyria_aethervale"]["accessories"]
if set(ilyria.get("embeddedInSource", [])) != {"sword", "shield"}:
    fail("Ilyria sword/shield separation policy missing")
if ilyria["finalIntegration"].get("cellBounds") != "special_review_required":
    fail("Ilyria cell-boundary review policy missing")

print("NPC static skin manifests: PASS — 13 NPCs, 104 candidate cells, pivots/directions unapproved, weapon-free base requirement enforced.")
