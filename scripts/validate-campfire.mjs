import { readFileSync, statSync } from 'node:fs';

const html = readFileSync('progresso/index.html', 'utf8');
const js = readFileSync('progresso/campfire.js', 'utf8');
const humanoid = readFileSync('progresso/saelen-volumetric.js', 'utf8');

for (const token of ['campfire-fallback', 'fallback-fire', 'aether-campfire-webgl', 'campfire-chat-form', 'campfire-chat-log', 'campfire-music-toggle', 'kings-feast.mp3']) {
  if (!html.includes(token)) throw new Error('Campfire interaction element missing: ' + token);
}
const musicPath = 'assets/audio/title/kings-feast.mp3';
const music = statSync(musicPath);
if (!music.isFile() || music.size < 100000) throw new Error('The selected camp music file is missing or unexpectedly small.');
if (!js.includes('alpha:true')) throw new Error('Campfire renderer must preserve transparent WebGL.');
if (!js.includes("import { createSaelenVolumetricBody } from './saelen-volumetric.js'")) {
  throw new Error('Campfire Saelen must use the volumetric 3D character module.');
}
if (!js.includes("createSaelenVolumetricBody({id:'saelen-veyrath'")) {
  throw new Error('Saelen must instantiate from the approved canonical-skin identity reference.');
}
for (const token of ['new THREE.SkinnedMesh', 'createWeightedLoft', 'tailored-ranger-tunic-shell', 'overlapping-waist-tunic-layer', 'padded-upper-sleeve-', 'layered-forearm-sleeve-', 'ranger-glove-', 'high-leather-boot-shaft-', 'thick-wrapped-leather-belt', 'ranger-belt-pouch', 'white-hair-strand-', 'eye-socket-', 'lower-eyelid-', 'nostril-left', 'ear-inner-', "B('ankle.'+side", "B('toe.'+side", 'skinWeight', 'normalizeSkinWeights', 'new THREE.Skeleton', 'left-shoulder-fur-tuft-', 'saelen-back-sword-and-scabbard', "if(state==='greet')", "bones['shoulder.R'].rotation.z = 2.18", "bones['thigh.L'].rotation.x = swing", 'setPose']) {
  if (!humanoid.includes(token)) throw new Error('Saelen volumetric character component missing: ' + token);
}
if (!js.includes('assets/sprites/skins/humanoids/npcs/saelen_veyrath/saelen_skin_humanoidrig.png')) {
  throw new Error('Campfire must load Saelen from the canonical NPC skin.');
}
if (!js.includes('map.repeat.set(1,1)') || js.includes('map.repeat.set(.25,.5)') || js.includes('map.offset.set(0,.5)')) throw new Error('The full canonical 4x2 skin atlas must be available to the 3D projection, not cropped to one sprite cell.');
if (js.includes('saelen_directional_movement_atlas') || js.includes('npc_frame_maps/current/saelen')) {
  throw new Error('Historical/legacy Saelen movement sheets must not enter the production campfire.');
}
if (js.includes("frameFor(map,'unarmed','S')") || js.includes('stage-9-progress.json')) {
  throw new Error('Campfire must not depend on historical movement atlases or workflow-progress dialogue.');
}
if (!js.includes('const saelenRoute=') || !js.includes('showSaelenGreeting(true)')) {
  throw new Error('Saelen camp route and fourth-wall greeting are required.');
}
if (!js.includes('lastWorldClockTick') || !js.includes('getHours()') || !js.includes('moon.position.copy(sun.position)') || !html.includes('campfire-world-clock')) {
  throw new Error('Campfire must show a real-device clock and synchronized dynamic day/night lighting.');
}
if (!js.includes('Patrulha contorna os quatro bancos de tronco') || !js.includes('x:2,z:5.05')) {
  throw new Error('Saelen patrol must use the collision-safe route around the log benches.');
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
console.log('Campfire volumetric Saelen articulation, greeting wave, bench-safe route, real-time day/night clock, visitor chat, music asset, and presence-gated NPC dialogue verified.');
