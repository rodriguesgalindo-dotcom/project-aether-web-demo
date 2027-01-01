import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const lootables = JSON.parse(fs.readFileSync('assets/data/dungeon-lootables.v1.json', 'utf8'));
const loot = JSON.parse(fs.readFileSync('assets/data/loot-tables.v1.json', 'utf8'));
const table = loot.tables.find(entry => entry.id === 'tutorial_exploration_cache');

test('dungeon lootables use authored 3D models and low-rarity tutorial loot', () => {
  assert.equal(lootables.regionId, 'tutorial_dungeon');
  assert.equal(lootables.singleUse, true);
  assert.equal(lootables.rarityCeiling, 'uncommon');
  assert.deepEqual(lootables.lootPolicy.allowedRarities, ['common', 'uncommon']);
  assert.ok(lootables.models.wooden_chest.endsWith('wooden_chest.glb'));
  assert.ok(lootables.models.adventurer_remains.endsWith('adventurer_remains.glb'));
  assert.equal(lootables.placements.length, 4);
  assert.equal(new Set(lootables.placements.map(entry => entry.id)).size, lootables.placements.length);
  assert.ok(lootables.placements.some(entry => entry.visual === 'wooden_chest'));
  assert.ok(lootables.placements.some(entry => entry.visual === 'adventurer_remains'));
  assert.ok(table, 'tutorial exploration loot table must exist');
  for (const entry of [...table.guaranteed, ...table.rolls]) {
    assert.ok(['common', 'uncommon'].includes(entry.rarity), 'tutorial container loot must stay low rarity');
  }
  for (const entry of lootables.placements) {
    assert.ok(table.sourceKinds.includes(entry.kind), 'loot table must accept ' + entry.kind);
    assert.equal(entry.table, 'tutorial_exploration_cache');
  }
});
