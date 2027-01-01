import test from 'node:test';
import assert from 'node:assert/strict';
import { createWeaponSkillLoadout, MAX_EQUIPPED_ADVANCED_SKILLS } from '../src/gameplay/weapon-skill-loadout.mjs';
import { WEAPON_SKILL_CONSOLES } from '../src/gameplay/weapon-skill-console.mjs';

test('weapon mastery progressively releases each weapon skill', () => {
  const loadout = createWeaponSkillLoadout(WEAPON_SKILL_CONSOLES);
  assert.equal(loadout.getWeapon('bow').unlocked.length, 1);
  assert.deepEqual(loadout.unlockByWeaponRank('bow', 1), ['ranger_pin']);
  assert.deepEqual(loadout.unlockByWeaponRank('bow', 2), ['bow_triple_volley']);
  assert.equal(loadout.getWeapon('bow').unlocked.length, 3);
});

test('an advanced skill must be trained before it can be equipped', () => {
  const loadout = createWeaponSkillLoadout(WEAPON_SKILL_CONSOLES);
  const id = 'stick_sweeping_strike';
  assert.equal(loadout.equip('stick', id).reason, 'untrained');
  assert.equal(loadout.select('stick', id).ok, true, 'unlocked skill can be selected for training');
  loadout.recordUse('stick', id, 24);
  assert.equal(loadout.equip('stick', id).reason, 'untrained');
  loadout.recordUse('stick', id, 1);
  assert.equal(loadout.equip('stick', id).ok, true);
  assert.deepEqual(loadout.getWeapon('stick').equipped, [id]);
});

test('five advanced skills are the maximum and weapon loadouts remain independent', () => {
  const loadout = createWeaponSkillLoadout(WEAPON_SKILL_CONSOLES);
  for (const weaponId of Object.keys(WEAPON_SKILL_CONSOLES)) {
    loadout.unlockByWeaponRank(weaponId, 4);
    for (const skill of WEAPON_SKILL_CONSOLES[weaponId].advanced) loadout.recordUse(weaponId, skill.id, 25);
    assert.equal(loadout.getWeapon(weaponId).unlocked.length, 5);
    for (const skill of WEAPON_SKILL_CONSOLES[weaponId].advanced) assert.equal(loadout.equip(weaponId, skill.id).ok, true);
    assert.equal(loadout.equip(weaponId, 'not-a-skill').ok, false);
    assert.equal(loadout.getWeapon(weaponId).equipped.length, MAX_EQUIPPED_ADVANCED_SKILLS);
  }
  assert.equal(loadout.getWeapon('stick').equipped.length, 5);
  assert.equal(loadout.getWeapon('sword').equipped.length, 5);
});

test('saved progression restores unlocked, trained and equipped choices', () => {
  const first = createWeaponSkillLoadout(WEAPON_SKILL_CONSOLES);
  first.unlockByWeaponRank('staff', 1);
  first.recordUse('staff', 'fire_bolt', 30);
  first.equip('staff', 'fire_bolt');
  const restored = createWeaponSkillLoadout(WEAPON_SKILL_CONSOLES, first.snapshot());
  assert.deepEqual(restored.getWeapon('staff'), first.getWeapon('staff'));
});

test('equipped skill selection is personal, active and persistent', () => {
  const loadout = createWeaponSkillLoadout(WEAPON_SKILL_CONSOLES);
  loadout.unlockByWeaponRank('sword', 1);
  loadout.recordUse('sword', 'sword_diagonal_cut', 25);
  assert.equal(loadout.equip('sword', 'sword_diagonal_cut').ok, true);
  assert.equal(loadout.getWeapon('sword').active, 'sword_diagonal_cut');
  loadout.select('sword', 'basic');
  assert.equal(loadout.getWeapon('sword').active, 'basic');
  loadout.select('sword', 'sword_diagonal_cut');
  const restored = createWeaponSkillLoadout(WEAPON_SKILL_CONSOLES, loadout.snapshot());
  assert.equal(restored.getWeapon('sword').active, 'sword_diagonal_cut');
  assert.equal(restored.select('sword', 'bow_piercing_shot').reason, 'locked');
});
