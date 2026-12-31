import test from 'node:test';
import assert from 'node:assert/strict';
import { createEquipmentRuntime, RARITY_TIERS, AURA_SLOT_LIMIT } from '../src/gameplay/equipment-runtime.js';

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
  { id: 'aura_cost_two', slotCost: 2 }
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

test('limita Auras passivas aos três espaços', () => {
  const runtime = makeRuntime();
  runtime.unlockAura('aura_one');
  runtime.unlockAura('aura_two');
  runtime.unlockAura('aura_three');
  runtime.unlockAura('aura_set');
  assert.equal(runtime.getSnapshot().activeAuraIds.length, AURA_SLOT_LIMIT);
  assert.equal(runtime.getSnapshot().auraSlotsUsed, AURA_SLOT_LIMIT);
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
