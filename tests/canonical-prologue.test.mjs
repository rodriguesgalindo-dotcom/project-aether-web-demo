import test from 'node:test';
import assert from 'node:assert/strict';
import { createCanonicalPrologue, transitionCanonicalPrologue, validateCanonicalPrologue, CANONICAL_PROLOGUE } from '../src/gameplay/canonical-prologue.mjs';

test('personagem masculino resgata a irmã e personagem feminino resgata o irmão', () => {
  const brother = createCanonicalPrologue({ appearance: 'male', playerName: 'Aren' });
  const sister = createCanonicalPrologue({ appearance: 'female', playerName: 'Lira' });
  assert.equal(brother.player.role, 'brother');
  assert.equal(brother.sibling.role, 'sister');
  assert.equal(brother.sibling.appearance, 'female');
  assert.equal(sister.player.role, 'sister');
  assert.equal(sister.sibling.role, 'brother');
  assert.equal(sister.sibling.appearance, 'male');
  assert.equal(brother.sibling.captiveFaction, 'goblin');
});

test('fluxo canônico exige libertar irmão, perder para Hobgoblin, ser resgatado e acordar na tenda médica', () => {
  let state = createCanonicalPrologue({ appearance: 'male' });
  for (const event of ['free_sibling', 'face_hobgoblin', 'player_defeated', 'rescuers_arrive', 'rescue_complete', 'wake_up']) {
    state = transitionCanonicalPrologue(state, event);
    assert.equal(validateCanonicalPrologue(state), true);
  }
  assert.equal(state.phase, 'complete');
  assert.equal(state.tutorialComplete, true);
  assert.equal(state.sibling.rescued, true);
  assert.deepEqual(state.boss.defeatedBy, ['saelen', 'ilyria', 'celene', 'camile']);
  assert.equal(state.locationAfterRescue, 'bastion_medical_tent');
  assert.deepEqual(state.instance, { mode: 'tutorial_linear', isTutorialOnly: true, replayable: false, sealed: true });
  assert.deepEqual(state.completion, { destination: 'bastion_medical_tent', rewardType: 'survival_and_rescue_only', itemReward: false, equipmentReward: false });
});

test('eventos fora de ordem não avançam a história', () => {
  const state = createCanonicalPrologue({ appearance: 'female' });
  assert.equal(transitionCanonicalPrologue(state, 'player_defeated'), state);
  assert.equal(state.phase, 'dungeon_infiltration');
});

test('não aceita aparência ou estado incompatível com o cânone', () => {
  assert.throws(() => createCanonicalPrologue({ appearance: 'unknown' }), TypeError);
  const state = createCanonicalPrologue({ appearance: 'male' });
  assert.equal(validateCanonicalPrologue({ ...state, sibling: { ...state.sibling, role: 'brother' } }), false);
});

test('a sequência e o grupo de resgate são dados canônicos imutáveis', () => {
  assert.deepEqual(CANONICAL_PROLOGUE.rescuers, ['saelen', 'ilyria', 'celene', 'camile']);
  assert.deepEqual(CANONICAL_PROLOGUE.phases, ['dungeon_infiltration', 'sibling_freed', 'hobgoblin_encounter', 'defeat', 'npc_rescue', 'medical_tent', 'complete']);
});


test('o primeiro tutorial só se encerra ao despertar na tenda médica e sela a instância', () => {
  let state = createCanonicalPrologue({ appearance: 'male' });
  for (const event of ['free_sibling', 'face_hobgoblin', 'player_defeated', 'rescuers_arrive', 'rescue_complete']) {
    state = transitionCanonicalPrologue(state, event);
  }
  assert.equal(state.phase, 'medical_tent');
  assert.equal(state.instance.sealed, false);
  state = transitionCanonicalPrologue(state, 'wake_up');
  assert.equal(state.phase, 'complete');
  assert.equal(state.instance.sealed, true);
  assert.equal(state.tutorialComplete, true);
  assert.equal(validateCanonicalPrologue(state), true);
  assert.equal(validateCanonicalPrologue({ ...state, completion: { ...state.completion, itemReward: true } }), false);
});
