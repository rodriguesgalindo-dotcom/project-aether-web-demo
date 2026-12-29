import fs from 'node:fs';

const file = 'assets/sprites/world/maps/bastion_of_aether.json';
const map = JSON.parse(fs.readFileSync(file, 'utf8'));
const fail = message => { throw new Error('Bastião de Aether: ' + message); };
if (map.map_id !== 'bastion_of_aether' || map.visual_direction?.projection !== 'isometric_2_5d') fail('identidade/projeção inválida');
if (map.visual_direction?.no_canvas2d !== true || map.visual_direction?.no_procedural_placeholder_geometry !== true) fail('restrições visuais não estão preservadas');
const towers = map.perimeter?.watchtowers ?? [];
if (towers.length !== 4 || new Set(towers.map(t => t.corner)).size !== 4) fail('devem existir exatamente quatro torres, uma por canto');
if (!map.perimeter?.gate?.interactable || map.perimeter?.gate?.side !== 'southwest') fail('portão sudoeste interativo ausente');
const required = new Set(['personal_chest','weapon_shop','forge','stable','inn','infirmary','arcane_tent']);
const locations = new Set((map.locations ?? []).map(x => x.id));
for (const id of required) if (!locations.has(id)) fail('instalação obrigatória ausente: ' + id);
const npcUnlocks = new Map((map.npc_roster ?? []).map(n => [n.id,n.unlocks]));
for (const [npc, klass] of [['saelen','ranger'],['ilyria','warrior'],['celene','cleric'],['camile','arcanist']]) {
  if (npcUnlocks.get(npc) !== klass) fail('NPC/quest/classe inicial incorretos: ' + npc);
}
const camile = (map.npc_roster ?? []).find(n => n.id === 'camile');
if (!camile?.advanced_zone_only || camile.advanced_form !== 'camile_archmage') fail('Camile Arquimaga deve permanecer exclusiva da região avançada');
if (!(map.infirmary?.npc_rotation ?? []).includes('camile')) fail('Camile ausente do revezamento de cuidados');
if (map.gameplay?.safe_zone !== true || map.gameplay?.hostile_spawns_outside_perimeter !== true ||
    map.gameplay?.no_arena_or_wave_spawns !== true || map.gameplay?.adoptable_animals_and_pets_invulnerable !== true) {
  fail('regras de zona segura/ecologia/proteção de pets ausentes');
}
if (map.art_requirements?.source_files_must_remain_unchanged !== true ||
    map.art_requirements?.extraction_requires_manually_measured_bounds_and_visual_review !== true) {
  fail('preservação e revisão manual de arte não estão declaradas');
}
if (map.status !== 'layout_specified_visual_scene_not_yet_integrated') fail('status não pode declarar cena visual integrada antes da implementação');
console.log('Bastião de Aether: layout JSON válido; quatro torres, sete serviços, quatro NPCs, quests e regras de segurança conferidos.');
console.log('Bastião de Aether: arte visual e integração Three.js continuam bloqueadas até assets RGBA aprovados.');
