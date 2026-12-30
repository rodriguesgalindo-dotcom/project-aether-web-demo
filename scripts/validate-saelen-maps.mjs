import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = process.cwd();
const mapPath = resolve(root, "assets/sprites/characters/npc_frame_maps/current/saelen_supplemental_maps.compact.json");
const map = JSON.parse(await readFile(mapPath, "utf8"));
const expectedSheets = new Map([
  ["idle_actions_atlas", { file: "saelen_idle_actions_atlas.png", sha256: "348e27a6507938d3793d51fff88b11d8167e4361bc6c1cfcf688c7d9e78068d7", frames: 48 }],
  ["combat_movement_atlas", { file: "saelen_combat_movement_atlas.png", sha256: "9b7892859fd71b3ab10f0b60627726e26a907516cb5f7ab056f2a9c95cbac57f", frames: 48 }],
]);

if (map.character !== "saelen" || map.sheets.length !== 2) throw new Error("Unexpected Saelen map registry.");
let total = 0;
const seen = new Set();

for (const sheet of map.sheets) {
  const expected = expectedSheets.get(sheet.id);
  if (!expected) throw new Error(`Unexpected sheet: ${sheet.id}`);
  if (sheet.frame_count !== expected.frames || sheet.frames.length !== expected.frames) throw new Error(`${sheet.id}: frame count mismatch`);
  if (sheet.dimensions[0] !== 756 || sheet.dimensions[1] !== 1344) throw new Error(`${sheet.id}: dimensions mismatch`);
  const sourcePath = resolve(root, "assets/sprites/characters/saelen/animations", expected.file);
  const bytes = await readFile(sourcePath);
  const actualHash = createHash("sha256").update(bytes).digest("hex");
  if (actualHash !== expected.sha256 || sheet.source_sha256 !== expected.sha256) throw new Error(`${sheet.id}: source SHA-256 mismatch`);
  if (bytes.toString("ascii", 1, 4) !== "PNG" || bytes.readUInt32BE(16) !== 756 || bytes.readUInt32BE(20) !== 1344) throw new Error(`${sheet.id}: PNG header/dimensions mismatch`);

  const groupCounts = new Map();
  for (const group of sheet.groups) groupCounts.set(group.id, group.frame_count);
  const observedCounts = new Map();
  for (const frame of sheet.frames) {
    if (!Array.isArray(frame) || frame.length !== 10) throw new Error(`${sheet.id}: malformed frame tuple`);
    const [id, state, group, index, x, y, w, h, pivotX, pivotY] = frame;
    if (seen.has(id)) throw new Error(`Duplicate frame id: ${id}`);
    seen.add(id);
    if (!groupCounts.has(group)) throw new Error(`${sheet.id}: unknown group ${group}`);
    observedCounts.set(group, (observedCounts.get(group) ?? 0) + 1);
    if (![x,y,w,h,pivotX,pivotY].every(Number.isFinite) || w <= 0 || h <= 0) throw new Error(`${id}: invalid rectangle/pivot`);
    if (x < 0 || y < 0 || x + w > 756 || y + h > 1344) throw new Error(`${id}: rectangle outside source bounds`);
    if (pivotX < x || pivotX > x + w || pivotY < y || pivotY > y + h) throw new Error(`${id}: pivot outside frame rectangle`);
    if (!state || !Number.isInteger(index) || index < 1 || index > 12) throw new Error(`${id}: invalid state/index`);
  }
  for (const [group, count] of groupCounts) if (observedCounts.get(group) !== count) throw new Error(`${sheet.id}: group count mismatch for ${group}`);
  total += sheet.frames.length;
  process.stdout.write(`PASS ${sheet.id}: ${sheet.frames.length} frames, source hash and geometry valid\\n`);
}
if (total !== 96) throw new Error(`Expected 96 frames, found ${total}`);
process.stdout.write(`PASS Saelen supplemental maps: ${total} frames total\\n`);
