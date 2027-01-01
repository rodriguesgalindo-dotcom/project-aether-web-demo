import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv2020 from 'ajv/dist/2020.js';
import config from '../assets/data/rupture-dungeon.v1.json' with { type: 'json' };
import entitySchema from '../assets/schemas/project_aether_entities.schema.json' with { type: 'json' };
import examples from '../assets/data/entities/rupture-act-0-examples.v1.json' with { type: 'json' };

const rarityOrder = ['comum', 'incomum', 'raro', 'excepcional', 'ultra_raro', 'lendario', 'epico'];

test('Ruptura Ato 0 declara pipeline determinístico e grade de leitura isométrica', () => {
  assert.equal(config.regionId, 'tutorial_dungeon');
  assert.equal(config.zoneTier, 0);
  assert.equal(config.instance_mode, 'tutorial_linear');
  assert.equal(config.is_tutorial_only, true);
  assert.equal(config.replayable, false);
  assert.equal(config.completion.destination, 'bastion_medical_tent');
  assert.equal(config.completion.seal_instance, true);
  assert.equal(config.completion.item_reward, false);
  assert.equal(config.completion.equipment_reward, false);
  assert.equal('EXIT_PORTAL' in config.generation.room_archetypes, false);
  assert.equal(config.generation.graph_constraints.tutorial_ends_after_npc_extraction, true);
  assert.equal(config.pacing.rooms.ARENA_BOSS.player_victory_required, false);
  assert.deepEqual(config.pacing.rooms.ARENA_BOSS.npc_intervention, ['saelen', 'ilyria', 'celene', 'camile']);
  assert.equal(config.pacing.rooms.ARENA_BOSS.boss_loot_enabled, false);
  assert.equal(config.loot_sources.forbidden_source_kinds.includes('boss'), true);
  assert.equal(config.validation.boss_loot_must_be_disabled, true);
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
  for (const rarity of ['ultra_raro', 'lendario', 'epico']) assert.equal(cap[rarity].weight, 0);
  assert.ok(cap.excepcional.weight > 0 && cap.excepcional.weight < 0.5);
  assert.equal(cap.excepcional.requires_secret_cache, true);
});

test('perfis de fonte usam pesos válidos e não liberam tiers bloqueados', () => {
  for (const [source, weights] of Object.entries(config.rarity.source_profiles)) {
    const total = rarityOrder.reduce((sum, rarity) => sum + (weights[rarity] ?? 0), 0);
    assert.ok(Math.abs(total - 100) < 1e-9, source + ' precisa somar 100');
    for (const rarity of rarityOrder) assert.ok((weights[rarity] ?? 0) >= 0, source + ': peso negativo');
    for (const rarity of ['ultra_raro', 'lendario', 'epico']) assert.equal(weights[rarity], 0);
  }
  assert.equal(config.rarity.source_profiles.secret_cache.excepcional, 0.4);
  assert.equal(config.rarity.source_profiles.destructible.raro, 0);
  assert.ok(config.rarity.source_profiles.ossuary_cache.raro > config.rarity.source_profiles.container.raro);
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


test('schema compartilhado declara Draft 2020-12 e enum oficial em português', () => {
  assert.equal(entitySchema.$schema, 'https://json-schema.org/draft/2020-12/schema');
  assert.deepEqual(entitySchema.$defs.rarity_enum.enum, rarityOrder);
  assert.deepEqual(entitySchema.properties.domain.enum, ['weapon', 'armor', 'accessory', 'monster', 'creature']);
  assert.ok(entitySchema.properties.presentation.properties.visual_rarity.$ref.endsWith('/rarity_enum'));
  assert.ok(entitySchema.properties.stat_profile.properties.stat_tier_reference.$ref.endsWith('/rarity_enum'));
  assert.ok(entitySchema.properties.effects_profile.properties.mechanics_tier_reference.$ref.endsWith('/rarity_enum'));
});

test('exemplos da Ruptura preservam desacoplamento visual, stats e mecânicas', () => {
  assert.equal(examples.length, 4);
  assert.equal(examples.some(entity => entity.name === 'Adaga da Fenda'), false);
  for (const entity of examples) {
    assert.ok(rarityOrder.includes(entity.presentation.visual_rarity));
    assert.ok(rarityOrder.includes(entity.stat_profile.stat_tier_reference));
    assert.ok(rarityOrder.includes(entity.effects_profile.mechanics_tier_reference));
    assert.ok(entity.progression_rules.min_zone_tier <= entity.progression_rules.max_zone_tier);
    for (const tradeOff of entity.stat_profile.trade_offs) assert.ok(tradeOff.delta_percent <= 0);
  }
  const brigandine = examples.find(entity => entity.id === 'arm_rupture_brigandine_01');
  assert.equal(brigandine.domain, 'armor');
  assert.equal(brigandine.presentation.visual_rarity, 'comum');
  assert.ok(brigandine.stat_profile.trade_offs.some(x => x.stat_key === 'move_speed' && x.delta_percent === -4));

  const locket = examples.find(entity => entity.id === 'acc_rupture_sibling_locket_01');
  assert.equal(locket.presentation.visual_rarity, 'raro');
  assert.equal(locket.presentation.visual_override_reason, 'narrative_relic');
  assert.equal(locket.stat_profile.stat_tier_reference, 'comum');
  assert.equal(locket.effects_profile.mechanics_tier_reference, 'incomum');

  const bat = examples.find(entity => entity.id === 'crt_rupture_cave_bat_01');
  assert.equal(bat.domain_data.harvestable, true);
  assert.deepEqual(bat.progression_rules.loot_source_tags, ['creature', 'destructible']);
  assert.equal(bat.stat_profile.stat_tier_reference, 'comum');
  const elite = examples.find(entity => entity.id === 'mon_goblin_pyre_scout');
  assert.equal(elite.presentation.visual_rarity, 'raro');
  assert.equal(elite.stat_profile.stat_tier_reference, 'incomum');
  assert.equal(elite.effects_profile.mechanics_tier_reference, 'raro');
  assert.ok(elite.stat_profile.trade_offs.some(x => x.stat_key === 'armor_rating' && x.delta_percent < 0));
});

test('instâncias de exemplo validam contra o JSON Schema Draft 2020-12', () => {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const validate = ajv.compile(entitySchema);
  for (const entity of examples) {
    const valid = validate(entity);
    assert.equal(valid, true, JSON.stringify(validate.errors));
  }
});

test('lint de progressão e anti-power-creep rejeita combinações inválidas', () => {
  const rank = new Map(rarityOrder.map((rarity, index) => [rarity, index]));
  for (const entity of examples) {
    const rules = entity.progression_rules;
    assert.ok(rules.min_zone_tier <= rules.max_zone_tier, entity.id + ': faixa de zona invertida');
    assert.ok(rules.recommended_level >= 1, entity.id + ': nível recomendado inválido');
    const visualRank = rank.get(entity.presentation.visual_rarity);
    const statRank = rank.get(entity.stat_profile.stat_tier_reference);
    const cosmeticOnly = ['cosmetic_tier', 'narrative_relic'].includes(entity.presentation.visual_override_reason);
    if (visualRank > statRank && !cosmeticOnly) {
      assert.ok(entity.stat_profile.trade_offs.length > 0, entity.id + ': raridade visual acima do perfil numérico exige trade-off auditável');
    }
    if (rules.min_zone_tier === 0) {
      assert.ok(visualRank <= rank.get('raro') || (entity.presentation.visual_rarity === 'excepcional' && rules.loot_source_tags.includes('chest')), entity.id + ': raridade acima do teto padrão do Ato 0');
    }
  }
});
