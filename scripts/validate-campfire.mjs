import { readFileSync, statSync } from 'node:fs';

const html = readFileSync('progresso/index.html', 'utf8');
const js = readFileSync('progresso/campfire.js', 'utf8');
const humanoid = readFileSync('progresso/humanoid-skeleton.js', 'utf8');

for (const token of ['campfire-fallback', 'fallback-fire', 'aether-campfire-webgl', 'campfire-chat-form', 'campfire-chat-log', 'campfire-music-toggle', 'kings-feast.mp3']) {
  if (!html.includes(token)) throw new Error('Campfire interaction element missing: ' + token);
}
const musicPath = 'assets/audio/title/kings-feast.mp3';
const music = statSync(musicPath);
if (!music.isFile() || music.size < 100000) throw new Error('The selected camp music file is missing or unexpectedly small.');
if (!js.includes('alpha:true')) throw new Error('Campfire renderer must preserve transparent WebGL.');
if (!js.includes("import { createCampfireHumanoid } from './humanoid-skeleton.js'")) {
  throw new Error('Campfire Saelen must use the weighted humanoid skeleton module.');
}
if (!js.includes("createCampfireHumanoid({id:'saelen-veyrath'")) {
  throw new Error('Saelen canonical skin must instantiate through the skinned humanoid rig.');
}
if (!humanoid.includes('new THREE.SkinnedMesh') || !humanoid.includes('mesh.bind(skeleton, mesh.matrixWorld)') ||
    !humanoid.includes('skinIndex') || !humanoid.includes('skinWeight') || !humanoid.includes('setPose')) {
  throw new Error('Campfire humanoid must bind weighted vertices to animated bones.');
}
if (!js.includes('assets/sprites/skins/humanoids/npcs/saelen_veyrath/saelen_skin_humanoidrig.png')) {
  throw new Error('Campfire must load Saelen from the canonical NPC skin.');
}
if (js.includes('saelen_directional_movement_atlas') || js.includes('npc_frame_maps/current/saelen')) {
  throw new Error('Historical/legacy Saelen movement sheets must not enter the production campfire.');
}
if (js.includes("frameFor(map,'unarmed','S')") || js.includes('stage-9-progress.json')) {
  throw new Error('Campfire must not depend on historical movement atlases or workflow-progress dialogue.');
}
if (!js.includes('const saelenRoute=') || !js.includes('showSaelenGreeting(true)')) {
  throw new Error('Saelen camp route and fourth-wall greeting are required.');
}
if (!js.includes("document.querySelector('#campfire-chat-form')") || !js.includes("document.querySelector('#campfire-music')")) {
  throw new Error('Visitor text chat and optional camp music must be wired.');
}
if (js.includes('makeTalk(') || /makeTalk\(['"](?:Ilyria|Celene|Camile|Faelen|Rurik)/.test(js)) {
  throw new Error('NPC dialogue must not appear unless that NPC is physically rendered in the camp.');
}
if (js.includes('createSeatedPlayer') || js.includes('loadSequence(appearance')) {
  throw new Error('Unvalidated player sprites must not be rendered at the campfire.');
}
if (html.includes('O grupo compartilha histórias')) throw new Error('Campfire copy must not imply absent NPCs are currently present.');
console.log('Campfire canonical Saelen skin, visitor chat, verified music asset, and presence-gated NPC dialogue verified.');
