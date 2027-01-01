import test from 'node:test';
import assert from 'node:assert/strict';
import { createSkillAuraProgression } from '../src/gameplay/skill-aura-runtime.mjs';
import catalog from '../assets/data/skill-aura-progression.v1.json' with { type: 'json' };
const make = () => createSkillAuraProgression(catalog);

test('uso real treina Skill e eleva maestria por patamares', () => {
  const p = make();
  const first = p.recordUse('dodge', 1);
  assert.equal(first.uses, 1);
  assert.equal(first.rank, 0);
  const trained = p.recordUse('dodge', 20);
  assert.ok(trained.rank >= 1);
  assert.equal(trained.uses, 21);
});

test('talentos respeitam pontos, pré-requisitos e maestria exigida', () => {
  const p = make();
  p.grantTalentPoints(2);
  assert.throws(() => p.unlockTalent('measured_footwork'), /Maestria/);
  p.recordUse('dodge', 20);
  p.unlockTalent('measured_footwork');
  assert.equal(p.getSnapshot().talentPoints, 1);
  assert.throws(() => p.unlockTalent('flame_control'), /Pré-requisitos/);
});

test('Aura entra em ressonância por uso de Skill ou tags de talento', () => {
  const p = make();
  p.equipAura('aura_ember');
  assert.equal(p.getResonance().auras[0].resonant, false);
  p.recordUse('fire_bolt', 1);
  assert.equal(p.getResonance().auras[0].resonant, true);
  assert.equal(p.getResonance().passiveTotals.fireDamage, 0.07);
});

test('não existe limite fixo de Auras equipadas', () => {
  const p = make();
  for (const aura of catalog.auras) p.equipAura(aura.id);
  assert.equal(p.getResonance().equippedCount, catalog.auras.length);
  assert.throws(() => p.equipAura('aura_ember'), /já está/);
});

test('remover Aura recalcula efeitos sem apagar maestria', () => {
  const p = make();
  p.recordUse('dodge', 2);
  p.equipAura('aura_wayfarer');
  p.unequipAura('aura_wayfarer');
  assert.equal(p.getResonance().equippedCount, 0);
  assert.equal(p.getSnapshot().skills.dodge.uses, 2);
});

test('snapshot restaura maestria, talentos e Auras com validação de IDs', () => {
  const p = make();
  p.recordUse('fire_bolt', 22);
  p.grantTalentPoints(2);
  p.unlockTalent('combat_foundation');
  p.equipAura('aura_ember');
  const snapshot = p.getSnapshot();
  const restored = make();
  restored.restoreSnapshot(snapshot);
  assert.deepEqual(restored.getSnapshot(), snapshot);
  restored.restoreSnapshot({ skills: { unknown: { uses: 999 }, dodge: { uses: 3, xp: 2, rank: 1 } }, equippedAuras: ['missing', 'aura_wayfarer'] });
  assert.equal(restored.getSnapshot().skills.dodge.uses, 3);
  assert.deepEqual(restored.getSnapshot().equippedAuras, ['aura_wayfarer']);
});
