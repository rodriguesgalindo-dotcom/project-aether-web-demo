import test from 'node:test';
import assert from 'node:assert/strict';
import { createEquipmentRuntime, RARITY_TIERS } from '../src/gameplay/equipment-runtime.js';

const slots = [{ id: 'head' }, { id: 'chest' }, { id: 'main_hand' }];
const items = [
  { itemId: 'helm_a', displayName: 'Elmo A', category: 'helmet', slotId: 'head', rarity: 'rare', meshAsset: 'models/helm_a.glb', rigProfile: 'HumanoidRig_3D', materialProfile: 'steel', classCompatibility: ['guerreiro'], setId: 'set_a' },
  { itemId: 'chest_a', displayName: 'Peitoral A', category: 'chest-armor', slotId: 'chest', rarity: 'exceptional', meshAsset: 'models/chest_a.glb', rigProfile: 'HumanoidRig_3D', materialProfile: 'steel', classCompatibility: ['guerreiro'], setId: 'set_a' },
  { itemId: 'sword_b', displayName: 'Espada B', category: 'weapon', slotId: 'main_hand', rarity: 'epic', meshAsset: 'models/sword_b.glb', rigProfile: 'EquipmentAttachmentRig_3D', materialProfile: 'ember', classCompatibility: ['guerreiro'] }
];
const sets = [{
  id: 'set_a', pieceItemIds: ['helm_a', 'chest_a'],
  thresholds: [{ pieces: 2, bonusIds: ['bonus_set_a'], auraId: 'aura_set', titleId: 'title_set' }]
}];
const auraDefinitions = [
  { id: 'aura_one', slotCost: 1 }, { id: 'aura_two', slotCost: 1 },
  { id: 'aura_three', slotCost: 1 }, { id: 'aura_set', slotCost: 1 },
  { id: 'aura_cost_two', slotCost: 2 },
  { id: 'aura_four' }, { id: 'aura_five' }, { id: 'aura_six' }
];
const titles = [{ id: 'title_set', displayName: 'Guardião do Conjunto' }];
const makeRuntime = () => createEquipmentRuntime({ slotDefinitions: slots, items, sets, auraDefinitions, titles });

test('mantém a taxonomia canônica com sete raridades ordenadas', () => {
  assert.deepEqual(RARITY_TIERS, ['common', 'uncommon', 'rare', 'exceptional', 'ultra-rare', 'legendary', 'epic']);
});

test('equipar peças ativa bônus e título do conjunto completo; remover recalcula', () => {
  const runtime = makeRuntime();
  runtime.equip('helm_a', 'head');
  assert.deepEqual(runtime.getSnapshot().activeSetBonuses, []);
  runtime.equip('chest_a', 'chest');
  assert.deepEqual(runtime.getSnapshot().activeSetBonuses, ['bonus_set_a']);
  assert.deepEqual(runtime.getSnapshot().grantedAuraIds, ['aura_set']);
  assert.deepEqual(runtime.getSnapshot().unlockedTitleIds, ['title_set']);
  runtime.unequip('chest');
  assert.deepEqual(runtime.getSnapshot().activeSetBonuses, []);
  assert.deepEqual(runtime.getSnapshot().grantedAuraIds, []);
  assert.deepEqual(runtime.getSnapshot().unlockedTitleIds, ['title_set']);
});

test('ativa todas as Auras desbloqueadas sem limite fixo de espaços', () => {
  const runtime = makeRuntime();
  for (const id of ['aura_one', 'aura_two', 'aura_three', 'aura_set', 'aura_cost_two', 'aura_four', 'aura_five', 'aura_six']) runtime.unlockAura(id);
  assert.equal(runtime.getSnapshot().activeAuraIds.length, 8);
  assert.deepEqual(runtime.getSnapshot().activeAuraIds, ['aura_one', 'aura_two', 'aura_three', 'aura_set', 'aura_cost_two', 'aura_four', 'aura_five', 'aura_six']);
  assert.equal('auraSlotsUsed' in runtime.getSnapshot(), false);
});

test('não permite item em slot incompatível nem raridade inventada', () => {
  const runtime = makeRuntime();
  assert.throws(() => runtime.equip('helm_a', 'chest'), /não pode ocupar/);
  assert.throws(() => createEquipmentRuntime({
    slotDefinitions: slots,
    items: [{ ...items[0], rarity: 'mythic' }]
  }), /Raridade inválida/);
});

test('título só pode ser selecionado após desbloqueio', () => {
  const runtime = makeRuntime();
  assert.throws(() => runtime.selectTitle('title_set'), /não desbloqueado/);
  runtime.unlockTitle('title_set');
  assert.equal(runtime.selectTitle('title_set').selectedTitleId, 'title_set');
});
