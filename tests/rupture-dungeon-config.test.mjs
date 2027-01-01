import test from 'node:test';
import assert from 'node:assert/strict';
import config from '../assets/data/rupture-dungeon.v1.json' with { type: 'json' };

const rarityOrder = ['common', 'uncommon', 'rare', 'exceptional', 'ultra-rare', 'legendary', 'epic'];

test('Ruptura Ato 0 declara pipeline determinístico e grade de leitura isométrica', () => {
  assert.equal(config.regionId, 'tutorial_dungeon');
  assert.equal(config.zoneTier, 0);
  assert.deepEqual(config.generation.inputs, ['seed', 'player_level', 'sibling_gender']);
  assert.deepEqual(config.generation.room_count, { min: 7, max: 10 });
  assert.deepEqual(config.generation.shortcuts, { min: 1, max: 2 });
  assert.equal(config.generation.grid_tile_m, 2);
  assert.equal(config.generation.corridor_min_width_m, 6);
  assert.deepEqual(config.generation.doorway_width_m, { min: 4, max: 6 });
  assert.ok(config.generation.build_order.indexOf('navmesh') < config.generation.build_order.indexOf('spawns'));
});

test('todos os sete tiers oficiais existem e tiers bloqueados têm peso zero', () => {
  assert.deepEqual(config.rarity.official_order, rarityOrder);
  const cap = config.rarity.zone_tier_caps['0'];
  for (const rarity of rarityOrder) assert.ok(cap[rarity], 'tier ausente: ' + rarity);
  for (const rarity of ['ultra-rare', 'legendary', 'epic']) assert.equal(cap[rarity].weight, 0);
  assert.ok(cap.exceptional.weight > 0 && cap.exceptional.weight < 0.5);
  assert.equal(cap.exceptional.requires_secret_cache, true);
});

test('perfis de fonte usam pesos válidos e não liberam tiers bloqueados', () => {
  for (const [source, weights] of Object.entries(config.rarity.source_profiles)) {
    const total = rarityOrder.reduce((sum, rarity) => sum + (weights[rarity] ?? 0), 0);
    assert.ok(Math.abs(total - 100) < 1e-9, source + ' precisa somar 100');
    for (const rarity of rarityOrder) assert.ok((weights[rarity] ?? 0) >= 0, source + ': peso negativo');
    for (const rarity of ['ultra-rare', 'legendary', 'epic']) assert.equal(weights[rarity], 0);
  }
  assert.equal(config.rarity.source_profiles.secret_cache.exceptional, 0.4);
  assert.equal(config.rarity.source_profiles.destructible.rare, 0);
  assert.ok(config.rarity.source_profiles.ossuary_cache.rare > config.rarity.source_profiles.container.rare);
});

test('raridade visual e perfil de combate permanecem desacoplados', () => {
  assert.equal(config.rarity.visual_and_stats_decoupled, true);
  assert.equal(config.rarity.stat_profile_may_trade_off, true);
  assert.ok(config.rarity.visual_rarity_controls.includes('silhouette'));
  assert.ok(config.rarity.combat_profile_controls.includes('behavior'));
});

test('salas de combate exigem respiro e adds do chefe não reaparecem', () => {
  assert.ok(config.pacing.every_combat_room_requires.includes('one_clean_dead_zone_or_safe_pocket'));
  assert.ok(config.pacing.every_combat_room_requires.includes('one_flask_charge_jar_or_equivalent_respite'));
  assert.equal(config.pacing.rooms.ARENA_BOSS.goblin_adds.respawn, false);
  assert.equal(config.pacing.rooms.ENTRY.enemy_count, 0);
});
