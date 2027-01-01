import test from 'node:test';
import assert from 'node:assert/strict';
import { createLootRuntime, LOOT_RARITIES } from '../src/gameplay/loot-runtime.mjs';
import catalog from '../assets/data/loot-tables.v1.json' with { type: 'json' };

const makeRuntime = () => createLootRuntime({ regions: catalog.regions, tables: catalog.tables });

test('mantém as sete raridades canônicas em ordem', () => {
  assert.deepEqual(LOOT_RARITIES, ['common','uncommon','rare','exceptional','ultra-rare','legendary','epic']);
  assert.deepEqual(catalog.rarityOrder, LOOT_RARITIES);
});

test('resolve loot determinístico para mesma seed e fonte', () => {
  const a = makeRuntime().resolve({ sourceInstanceId:'room-1-rat-1', regionId:'tutorial_dungeon', sourceKind:'creature', tableId:'tutorial_weak_creature', sourceLevel:1, playerLevel:1, seed:'run-42' });
  const b = makeRuntime().resolve({ sourceInstanceId:'room-1-rat-1', regionId:'tutorial_dungeon', sourceKind:'creature', tableId:'tutorial_weak_creature', sourceLevel:1, playerLevel:1, seed:'run-42' });
  assert.deepEqual(a.drops, b.drops);
});

test('fauna, monstros, destrutíveis e exploração usam tabelas distintas; chefe não tem tabela tutorial', () => {
  const runtime = makeRuntime();
  const cases = [
    ['creature','tutorial_weak_creature'], ['monster','tutorial_weak_monster'],
    ['destructible','tutorial_breakable_cache'],
    ['exploration','tutorial_exploration_cache']
  ];
  assert.equal(catalog.tables.some(table => table.id === 'tutorial_boss_rescue'), false);
  assert.deepEqual(catalog.regions.find(region => region.id === 'tutorial_dungeon').forbiddenSourceKinds, ['boss']);
  for (const [kind, table] of cases) {
    const result = runtime.resolve({ sourceInstanceId:'source-'+kind, regionId:'tutorial_dungeon', sourceKind:kind, tableId:table, sourceLevel:1, playerLevel:1, seed:'tutorial' });
    assert.equal(result.resolved, true);
    assert.ok(result.drops.length > 0);
  }
});

test('nível de drop nunca ultrapassa os limites da região e da fonte', () => {
  const runtime = makeRuntime();
  const result = runtime.resolve({ sourceInstanceId:'overlevelled-player', regionId:'tutorial_dungeon', sourceKind:'monster', tableId:'tutorial_weak_monster', sourceLevel:3, playerLevel:80, seed:'fixed' });
  for (const drop of result.drops) assert.ok(drop.itemLevel >= 1 && drop.itemLevel <= 3);
});

test('fonte só resolve uma vez e coleta não duplica', () => {
  const runtime = makeRuntime();
  const args = { sourceInstanceId:'chest-unique', regionId:'tutorial_dungeon', sourceKind:'exploration', tableId:'tutorial_exploration_cache', sourceLevel:1, playerLevel:1, seed:'fixed' };
  const first = runtime.resolve(args);
  const again = runtime.resolve({ ...args, seed:'different' });
  assert.deepEqual(again, first);
  const collected = runtime.collect('chest-unique', 0);
  assert.deepEqual(collected.collected, [0]);
  assert.throws(() => runtime.collect('chest-unique', 0), /já coletado/);
});

test('rejeita tabela incompatível com uma fonte não bloqueada', () => {
  assert.throws(() => makeRuntime().resolve({ sourceInstanceId:'wrong-source', regionId:'tutorial_dungeon', sourceKind:'destructible', tableId:'tutorial_weak_creature', sourceLevel:1, playerLevel:1 }), /não atende fonte/);
});

test('snapshot persiste fontes resolvidas e itens já coletados sem permitir duplicação', () => {
  const first = makeRuntime();
  const args = { sourceInstanceId:'persistent-frontier-foe', regionId:'frontier_wilds', sourceKind:'monster', tableId:'frontier_monster', sourceLevel:5, playerLevel:5, seed:'save' };
  const record = first.resolve(args);
  first.collect(args.sourceInstanceId, 0);
  const restored = makeRuntime();
  restored.restoreSnapshot(first.getSnapshot());
  const after = restored.resolve({ ...args, seed:'different' });
  assert.deepEqual(after, first.resolve(args));
  assert.deepEqual(after.collected, [0]);
  assert.throws(() => restored.collect(args.sourceInstanceId, 0), /já coletado/);
});

test('separa loot de monstros e humanoides hostis do Bastião', () => {
  const runtime = makeRuntime();
  const monster = runtime.resolve({ sourceInstanceId:'bastion-goblin-01', regionId:'bastion_outskirts', sourceKind:'monster', tableId:'bastion_outskirts_monster', sourceLevel:2, playerLevel:2, seed:'frontier' });
  const humanoid = runtime.resolve({ sourceInstanceId:'bastion-raider-01', regionId:'bastion_outskirts', sourceKind:'humanoid', tableId:'bastion_outskirts_humanoid', sourceLevel:2, playerLevel:2, seed:'frontier' });
  assert.ok(monster.drops.some(drop => drop.itemId === 'monster_essence_faint'));
  assert.ok(humanoid.drops.some(drop => drop.itemId === 'salvaged_gear'));
  assert.notEqual(monster.tableId, humanoid.tableId);
});


test('bloqueia qualquer loot de chefe na Ruptura, mesmo com tabela injetada', () => {
  const hostileBossTable = {
    id: 'legacy_hobgoblin_table', sourceKinds: ['boss'], minDropLevel: 1, maxDropLevel: 3,
    guaranteed: [{ itemId: 'forbidden_boss_item', category: 'relic', rarity: 'rare' }],
    rollCount: 0, rolls: []
  };
  const runtime = createLootRuntime({ regions: catalog.regions, tables: [...catalog.tables, hostileBossTable] });
  assert.throws(() => runtime.resolve({
    sourceInstanceId: 'hobgoblin-legacy-drop', regionId: 'tutorial_dungeon',
    sourceKind: 'boss', tableId: 'legacy_hobgoblin_table', sourceLevel: 1, playerLevel: 1
  }), /proibida na região/);
});

test('rejeita snapshots antigos que tentem restaurar loot do Hobgoblin', () => {
  const hostileBossTable = {
    id: 'legacy_hobgoblin_table', sourceKinds: ['boss'], minDropLevel: 1, maxDropLevel: 3,
    guaranteed: [], rollCount: 0, rolls: []
  };
  const runtime = createLootRuntime({ regions: catalog.regions, tables: [...catalog.tables, hostileBossTable] });
  assert.throws(() => runtime.restoreSnapshot([{
    sourceInstanceId: 'old-hobgoblin-save', regionId: 'tutorial_dungeon',
    sourceKind: 'boss', tableId: 'legacy_hobgoblin_table', seed: 'legacy',
    drops: [{ itemId: 'forbidden_boss_item', rarity: 'rare', itemLevel: 1, quantity: 1 }],
    collected: []
  }]), /proibida na região/);
});
