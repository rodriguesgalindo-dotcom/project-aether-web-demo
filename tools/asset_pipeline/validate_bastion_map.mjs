import fs from 'node:fs';

const file = 'assets/sprites/world/maps/bastion_of_aether.json';
const map = JSON.parse(fs.readFileSync(file, 'utf8'));
const fail = message => { throw new Error('Bastião de Aether: ' + message); };
const arch = map.architecture;
if (map.map_id !== 'bastion_of_aether' || map.schema_version !== 2) fail('identidade/schema v2 inválido');
if (map.visual_direction?.projection !== 'isometric_2_5d' || map.visual_direction?.camera !== 'fixed_orthographic_isometric') fail('projeção/câmera isométrica fixa ausente');
if (map.visual_direction?.no_canvas2d !== true || map.visual_direction?.no_procedural_placeholder_geometry !== true) fail('restrições visuais não estão preservadas');
if (arch?.layout_model !== 'concentric_stepped_cube' || arch.grid_m !== 2) fail('hub cúbico escalonado ou grade modular de 2 m ausente');
if (arch.layers?.length !== 4 || arch.layers.map(x => x.id).join(',') !== 'layer_0,layer_1,layer_2,layer_3') fail('as quatro camadas arquitetônicas estão incompletas ou fora de ordem');
if (arch.central_plaza?.radius_m < 12 || arch.central_plaza?.radius_m > 16 || arch.central_plaza?.clear_radius_m < 12) fail('praça central não respeita raio livre de 12–16 m');
for (const id of ['respawn_anchor','return_portal','shared_stash','rift_waypoint']) if (!arch.central_plaza.features.includes(id)) fail('função central ausente: ' + id);
const requiredServices = new Set(['forge','alchemy','relic_merchant','contracts_board','chapel','barracks','supply_depot','stable','rift_entrance']);
const locations = new Set((map.locations ?? []).map(x => x.id));
for (const id of requiredServices) if (!locations.has(id)) fail('serviço/área essencial ausente: ' + id);
const towers = map.perimeter?.watchtowers ?? [];
if (towers.length !== 4 || new Set(towers.map(t => t.corner)).size !== 4) fail('devem existir exatamente quatro torres, uma por canto');
if (!map.perimeter?.gate?.interactable || map.perimeter?.gate?.side !== 'southwest') fail('portão sudoeste interativo ausente');
if (map.perimeter.gate.width < 10 || map.perimeter.gate.width > 14) fail('abertura do portão sudoeste deve medir aproximadamente 12 m');
const westGap = Math.abs(map.perimeter.wall_segments.find(x => x.id === 'west_wall_south_of_gate').from[1] - map.perimeter.wall_segments.find(x => x.id === 'west_wall_north_of_gate').to[1]);
if (Math.abs(westGap - map.perimeter.gate.width) > 0.1) fail('abertura da paliçada não corresponde à largura do portão');
if (arch.layers[3].outer_radius_m < 137) fail('anel externo não contém os quatro cantos da planta e as torres');
if (map.npc_roster?.length !== 11) fail('o Bastião deve listar os 11 NPCs residentes atuais');
const npcUnlocks = new Map((map.npc_roster ?? []).map(n => [n.id,n.unlocks]));
for (const [npc, klass] of [['saelen','ranger'],['ilyria','warrior'],['celene','cleric'],['camile','arcanist']]) if (npcUnlocks.get(npc) !== klass) fail('NPC/quest/classe inicial incorretos: ' + npc);
const camile = (map.npc_roster ?? []).find(n => n.id === 'camile');
if (!camile?.advanced_zone_only || camile.advanced_form !== 'camile_archmage') fail('Camile Arquimaga deve permanecer exclusiva da região avançada');
if (!(map.infirmary?.npc_rotation ?? []).includes('camile')) fail('Camile ausente do revezamento de cuidados');
if (map.gameplay?.safe_zone !== true || map.gameplay?.hostile_spawns_outside_perimeter !== true || map.gameplay?.no_arena_or_wave_spawns !== true) fail('regras de zona segura ausentes');
if (map.dungeon?.id !== 'rift_breach_act_0' || map.dungeon.target_duration_minutes?.[0] !== 10 || map.dungeon.target_duration_minutes?.[1] !== 15) fail('Masmorra da Ruptura não está definida como Ato 0 de 10–15 minutos');
for (const id of ['antechamber','goblin_corridors','goblin_courtyards','ossuary','hobgoblin_sector']) if (!map.dungeon.rooms.some(room => room.id === id)) fail('set-piece da Ruptura ausente: ' + id);
if (map.dungeon.rare_pack?.guaranteed_first_upgrade !== true || map.dungeon.rooms.find(r => r.id === 'hobgoblin_sector')?.boss_patterns?.length !== 3) fail('encontro raro ou padrões do Hobgoblin incompletos');
if (map.art_requirements?.source_files_must_remain_unchanged !== true || map.art_requirements?.extraction_requires_manually_measured_bounds_and_visual_review !== true) fail('preservação/revisão manual de arte não declarada');
if (!['modular_layout_v2_specified_blender_scaffold_pending_visual_assets_and_threejs_integration'].includes(map.status)) fail('status declara integração visual ainda não realizada');
for (const point of [...map.locations, ...map.npc_roster]) {
  if (!Array.isArray(point.position) || point.position.length !== 2 || point.position[0] < map.bounds.min_x || point.position[0] > map.bounds.max_x || point.position[1] < map.bounds.min_y || point.position[1] > map.bounds.max_y) fail('coordenada fora dos limites: ' + point.id);
}
const layerById = new Map(arch.layers.map(layer => [layer.id, layer]));
for (const point of [...map.locations, ...map.npc_roster]) {
  const radius = Math.hypot(point.position[0], point.position[1]);
  const layer = layerById.get(point.layer);
  if (!layer) fail('camada arquitetônica inexistente: ' + point.id);
  if (radius < layer.inner_radius_m - 0.01 || radius > layer.outer_radius_m + 0.01) {
    fail('posição não pertence ao anel declarado: ' + point.id + ' (' + point.layer + ', raio ' + radius.toFixed(1) + ' m)');
  }
}
for (const tower of towers) {
  if (Math.hypot(...tower.position) > arch.layers[3].outer_radius_m) fail('torre fora da camada periférica: ' + tower.id);
}
console.log('Bastião v2: quatro camadas, praça 15 m, serviços, 4 torres, 11 NPCs e Ato 0 validados.');
