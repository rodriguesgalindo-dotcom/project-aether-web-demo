import test from 'node:test';
import assert from 'node:assert/strict';
import { getWeaponSkillConsole, WEAPON_SKILL_CONSOLES } from '../src/gameplay/weapon-skill-console.mjs';

test('each equipped weapon has its own default common attack', () => {
  for (const [id, spec] of Object.entries(WEAPON_SKILL_CONSOLES)) {
    assert.ok(spec.weaponIcon);
    assert.ok(spec.basic.id.startsWith('basic_'));
    assert.ok(spec.basic.name);
    assert.equal(spec.advanced.length, 5);
    assert.notEqual(spec.basic.id, id);
  }
});

test('five advanced skills are distinct and fan-ready for every weapon', () => {
  for (const spec of Object.values(WEAPON_SKILL_CONSOLES)) {
    const ids = spec.advanced.map(skill => skill.id);
    assert.equal(new Set(ids).size, 5);
    for (const skill of spec.advanced) {
      assert.ok(skill.name);
      assert.ok(skill.icon);
      assert.ok(skill.description);
    }
  }
});

test('console falls back safely and changes with weapon identity', () => {
  assert.equal(getWeaponSkillConsole('unknown').weaponName, 'Graveto');
  assert.equal(getWeaponSkillConsole('bow').basic.name, 'Flecha comum');
  assert.equal(getWeaponSkillConsole('staff').basic.name, 'Faísca arcana');
});
