import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
for (const token of ['assets/illustrations/aether-new-year-2027.webp','newyear-art','Feliz Ano Novo, aventureiros!','aether.newyear.2027.seen','@keyframes newyear-art-breathe']) { if (!html.includes(token)) throw new Error('Comunicado de Ano Novo ausente ou sem animação: '+token); }
const arenaHtml = fs.readFileSync('arena/index.html', 'utf8');

if (!html.includes('id="creatorArmor"') || !html.includes('id="creatorLeather"') ||
    !html.includes('ARRASTE PARA EXPLORAR AS DIREÇÕES') || !html.includes('boot-market') ||
    !html.includes('boot-dialogue-b')) {
  throw new Error('Customização ampliada ou abertura viva ausente');
}
const bastionMap = JSON.parse(fs.readFileSync('assets/sprites/world/maps/bastion_of_aether.json','utf8'));
if (bastionMap.schema_version !== 2 || bastionMap.architecture?.layout_model !== 'concentric_stepped_cube' ||
    bastionMap.architecture?.layers?.length !== 4 || bastionMap.locations?.length < 19 || bastionMap.npc_roster?.length !== 11) {
  throw new Error('Planta cúbica escalonada v2 do Bastião incompleta');
}
execFileSync(process.execPath,['tools/asset_pipeline/validate_bastion_map.mjs'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','creator-adventurer-preview.js'],{stdio:'inherit'});
execFileSync(process.execPath,['--check','src/three/main-character-layer.js'],{stdio:'inherit'});
const creatorPreview = fs.readFileSync('creator-adventurer-preview.js','utf8');
if (!creatorPreview.includes('AdventurerBillboard.create(manager') || !creatorPreview.includes('player.setPalette(palette)') || !creatorPreview.includes("const directions = ['south_southeast','west_northwest','north','northeast_east']") || creatorPreview.includes('loadDungeonModel')) throw new Error('Criador não usa a arte RGBA original e paleta funcional');
if (!html.includes('Forje sua lenda.') || !html.includes('creatorSkinSwatches') || !html.includes('creatorHairSwatches') || !html.includes('creatorEyeSwatches') || !html.includes('creatorOutfitSwatches') || !html.includes('creator-class-seal')) throw new Error('Interface premium de criação de personagem incompleta');
const mainCharacterLayer = fs.readFileSync('src/three/main-character-layer.js','utf8');
const performanceGovernor = fs.readFileSync('src/effects/performance_governor.js','utf8');
if (!performanceGovernor.includes('avgMs > 30') || !performanceGovernor.includes('avgMs < 18')) throw new Error('Governor de qualidade não está calibrado para a meta estável de 30 FPS');
if (!mainCharacterLayer.includes("import { AdventurerSpriteSheetManager }") || !mainCharacterLayer.includes("import { AdventurerBillboard }") || !mainCharacterLayer.includes("manager.loadSequence(variant,sequence)") || !mainCharacterLayer.includes("new AdventurerBillboard(manager,record") || !mainCharacterLayer.includes("state.moving ? movementSequence(state.face) : 'idle'") || !mainCharacterLayer.includes('new THREE.OrthographicCamera(-1,1,1,-1,.1,500)') || !mainCharacterLayer.includes('actor.update(') || !mainCharacterLayer.includes('contactShadow.position.x')) throw new Error('Personagem principal não utiliza os sprites RGBA canônicos, movimento direcional, câmera alinhada ou sombra de contato');
if ((!html.includes('screenX:worldToScreen(player.x,player.y).x') || !html.includes('screenY:worldToScreen(player.x,player.y).y')) && (!html.includes('screenX:bastionScreen?.x') || !html.includes('screenY:bastionScreen?.y') || !html.includes('threeBastionWorldLayer.update'))) throw new Error('Posição 3D do aventureiro não acompanha a câmera isométrica do mundo ativo');
const bastionWorldLayer = fs.readFileSync('src/three/main-bastion-world-layer.mjs','utf8');
if (!bastionWorldLayer.includes('createBastionSpriteLayer') || !bastionWorldLayer.includes('runtimeToBastionMeters') || !bastionWorldLayer.includes("legacyCanvas.style.visibility = 'hidden'")) throw new Error('Camada jogável Three.js do Bastião não está conectada ao mapa canônico');


for (const token of ["function confirmPlayerProfile()", "location.href='./arena/?campaign=canonical'", "aether.campaign.prologueCompleted", "boot-walker-lane", "boot-world-drift", "boot-walk-frames", "assets/sprites/characters/adventurer/male/directional/south_southeast.png", "assets/sprites/characters/adventurer/female/directional/northeast_east.png"]) {
  if (!html.includes(token)) throw new Error('Fluxo de criação direta ou abertura animada ausente: ' + token);
}
const creatorConfirm = html.slice(html.indexOf('function confirmPlayerProfile()'), html.indexOf('let message=', html.indexOf('function confirmPlayerProfile()')));
if (creatorConfirm.includes("renderLoadout()") || creatorConfirm.includes("$('loadout').classList.remove('hidden')")) throw new Error('Tela intermediária de preparação ainda está ligada à criação do personagem');
if (!html.includes('<div class="modal" id="loadout" hidden')) throw new Error('Tela antiga de preparação não está desativada');

if (!html.includes('"three":"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js"') || !html.includes('<script type="importmap">')) throw new Error('Mapa de importação do Three.js ausente na página principal');
const arenaHtmlForImports = fs.readFileSync('arena/index.html', 'utf8');
if (!arenaHtmlForImports.includes('"three":"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js"') || !arenaHtmlForImports.includes('<script type="importmap">')) throw new Error('Mapa de importação do Three.js ausente no prólogo');
const inline = html.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!inline) throw new Error('Módulo principal não encontrado em index.html');

const temp = path.join(os.tmpdir(), 'project-aether-inline.mjs');
fs.writeFileSync(temp, inline[1], 'utf8');
execFileSync(process.execPath, ['--check', temp], { stdio: 'inherit' });

for (const token of ['id="touchSkillFan"', 'id="skillFanToggle"', 'function renderTouchSkillFan()', "weaponSkillLoadout.select(weapon.id,id)", 'id="touchFanSlots"']) { if (!html.includes(token)) throw new Error('Leque móvel do mundo principal ausente ou desconectado: ' + token); }
for (const token of ["profile?.classId?(weaponLoadout.getWeapon(weaponId)?.active||'basic'):'basic'", "if(!profile?.classId)", "Escolha uma classe conversando com seu instrutor no Bastião."]) { if (!arenaHtml.includes(token)) throw new Error('Bloqueio de habilidades antes da classe ausente: ' + token); }
for (const token of ["location.replace('../?prologue=complete')", "location.href='../?prologue=complete'", "aether.campaign.prologueCompleted"]) { if (!arenaHtml.includes(token)) throw new Error('Retorno persistente do prólogo ausente: ' + token); }
for (const token of ["function saveOwnedWeapons()", "saveOwnedWeapons();renderEquipment()", "const current=ownedWeapons.find(v=>v.id===weapon.id&&v.name===weapon.name)", "aether.ownedWeapons"]) { if (!html.includes(token)) throw new Error('Persistência de armas e equipamento ausente: ' + token); }
for (const token of ["if(!playerProfile.classId)return false", "SEM CLASSE · USE O ATAQUE COMUM", "A CAMPANHA JÁ FOI INICIADA"]) { if (!html.includes(token)) throw new Error('Regra de classe/progressão ausente: ' + token); }
for (const token of ['id="skillFan"', 'id="fanToggle"', 'useSelectedWeaponSkill', 'weaponLoadout.recordUse', 'weaponLoadout.equip', "import { WEAPON_SKILL_CONSOLES, getWeaponSkillConsole }"]) {
  if (!arenaHtml.includes(token)) throw new Error('Leque de habilidades ausente ou desconectado: ' + token);
}
const arenaInline = arenaHtml.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!arenaInline) throw new Error('Controlador do prólogo não encontrado');
const arenaCheck = path.join(os.tmpdir(), 'project-aether-arena.mjs');
fs.writeFileSync(arenaCheck, arenaInline[1], 'utf8');
execFileSync(process.execPath, ['--check', arenaCheck], { stdio: 'inherit' });

const refs = new Set();
for (const match of html.matchAll(/(?:url|src|href)\s*[:=]\s*['"]((?:\.\/)?assets\/[^'"]+)['"]/g)) {
  refs.add(match[1].replace(/^\.\//, '').split(/[?#]/)[0]);
}
for (const ref of refs) {
  if (!fs.existsSync(ref)) throw new Error('Asset local referenciado ausente: ' + ref);
}

if (!html.includes("stickOrigin={x:e.clientX,y:e.clientY}") || !html.includes("stick.setPointerCapture(pointer)") || !html.includes("e.clientX>innerWidth*.72") || !html.includes("addEventListener('blur',resetStick)") || !html.includes("document.hidden)resetStick()")) throw new Error('Joystick flutuante por toque não está corretamente conectado ao movimento');
// Legacy Canvas 2D scale is not accepted as evidence of Bastion world scale; the v2 map is authoritative.
const required = [
  'assets/sprites/characters/adventurer/asset_manifest.json',
  'assets/sprites/characters/adventurer/source/1798334710551.png',
  'assets/sprites/characters/adventurer/source/1798334714929.png',
  'assets/sprites/characters/adventurer/source/1798334718085.png',
  'assets/sprites/characters/adventurer/source/1798334722265.png'
];
for (const file of required) {
  if (!fs.existsSync(file)) throw new Error('Fonte obrigatória ausente: ' + file);
}
if (html.includes('cityGuardAtlas') || html.includes('drawCityGuard')) {
  throw new Error('Prancha de guarda com fundo/numeração não pode ser carregada como sprite de jogo');
}
if (!sw.includes('aether-web-v081')) throw new Error('Cache do service worker não corresponde à build 0.59');
if (!sw.includes("./src/gameplay/loot-runtime.mjs") || !sw.includes("./assets/data/loot-tables.v1.json")) throw new Error('Service worker não armazena o runtime e o catálogo de loot');
if (!html.includes('lootRuntime.resolve') || !html.includes('lootRuntime.collect') || !html.includes("localStorage.getItem('aether.loot')")) throw new Error('Loot regional não está conectado a morte, coleta e persistência do inventário');
if (!html.includes("createCanonicalPrologue") || !html.includes("location.href='./arena/?campaign=canonical'")) throw new Error('A criação de personagem não inicia o prólogo canônico na masmorra');
const prologueModule = fs.readFileSync('src/gameplay/canonical-prologue.mjs', 'utf8');
const prologueCheck = path.join(os.tmpdir(), 'project-aether-canonical-prologue.mjs');
fs.writeFileSync(prologueCheck, prologueModule, 'utf8');
execFileSync(process.execPath, ['--check', prologueCheck], { stdio: 'inherit' });
execFileSync(process.execPath, ['--test', 'tests/canonical-prologue.test.mjs'], { stdio: 'inherit' });
const dungeonModelRuntime = fs.readFileSync('src/three/dungeon-model-runtime.js', 'utf8');
const dungeonModelCheck = path.join(os.tmpdir(), 'project-aether-dungeon-model-runtime.mjs');
fs.writeFileSync(dungeonModelCheck, dungeonModelRuntime, 'utf8');
execFileSync(process.execPath, ['--check', dungeonModelCheck], { stdio: 'inherit' });
for (const file of ['assets/data/player-appearance.v1.json','assets/data/dungeon-creatures.v1.json','assets/data/dungeon-lootables.v1.json']) JSON.parse(fs.readFileSync(file,'utf8'));
const required3DModels = ['assets/glb/humanoids-player_male.glb','assets/glb/humanoids-player_female.glb','assets/glb/monsters-goblin.glb','assets/glb/monsters-hobgoblin.glb','assets/glb/animals-dungeon_rat.glb','assets/glb/animals/dungeon_bat.glb','assets/glb/animals/dungeon_spider.glb','assets/glb/lootables/wooden_chest.glb','assets/glb/lootables/adventurer_remains.glb'];
for (const file of required3DModels) if (!fs.existsSync(file) || fs.statSync(file).size < 1024) throw new Error('Modelo GLB ausente ou inválido: ' + file);
for (const file of required3DModels) if (!sw.includes('./' + file)) throw new Error('Service worker não pré-carrega o modelo: ' + file);
execFileSync(process.execPath, ['--test', 'tests/dungeon-lootables.test.mjs'], { stdio: 'inherit' });
const arena = fs.readFileSync('arena/index.html', 'utf8');
if (!arena.includes('loadDungeonModel') || !arena.includes('spawnDungeonFauna') || !arena.includes('collectDungeonLoot')) throw new Error('Prólogo sem integração de modelos 3D, fauna ambiente e saque de baús/restos');
if (!arena.includes("createCanonicalPrologue") || !arena.includes("freeSiblingAndSummonBoss") || !arena.includes("finishCanonicalRescue") || !arena.includes("aether.campaign.prologueCompleted")) throw new Error('O prólogo jogável não contém libertação do irmão, derrota canônica, resgate e transição para o Bastião');
if (!html.includes('arrival-dialog') || !html.includes('portrait/injured.png')) throw new Error('A chegada à tenda médica não apresenta o despertar dos irmãos feridos');

if (!sw.includes('three-adventurer-preview.html') || !sw.includes("cache:isModule?'no-cache':'default'")) throw new Error('Service worker não preserva a navegação específica da prévia Three.js');


const npcRuntime = fs.readFileSync('src/three/npc-runtime.js', 'utf8');
const npcRuntimeCheck = path.join(os.tmpdir(), 'project-aether-npc-runtime.mjs');
fs.writeFileSync(npcRuntimeCheck, npcRuntime, 'utf8');
execFileSync(process.execPath, ['--check', npcRuntimeCheck], { stdio: 'inherit' });

for (const modulePath of ['src/three/npcSprites.js', 'src/three/NpcBillboard.js', 'src/three/main.js']) {
  const source = fs.readFileSync(modulePath, 'utf8');
  const checkPath = path.join(os.tmpdir(), 'project-aether-' + path.basename(modulePath, '.js') + '.mjs');
  fs.writeFileSync(checkPath, source, 'utf8');
  execFileSync(process.execPath, ['--check', checkPath], { stdio: 'inherit' });
}

const previewHtml = fs.readFileSync('three-npc-preview.html', 'utf8');
if (previewHtml.includes('./src/three/main.js') || !previewHtml.includes('Álbum histórico de NPCs')) {
  throw new Error('Sprites antigas de NPCs devem aparecer apenas no álbum histórico, nunca no preview de produção');
}

if (!html.includes('creatorSpritePreviewLink') || !html.includes('three-adventurer-preview.html')) {
  throw new Error('Criação de personagem não está ligada à prévia real do aventureiro');
}
const adventurerPreviewController = fs.readFileSync('adventurer-preview.js', 'utf8');
if (!adventurerPreviewController.includes('new URLSearchParams(window.location.search)')) {
  throw new Error('Prévia do aventureiro não recebe a paleta ainda não confirmada do criador');
}
const adventurerPreviewHtml = fs.readFileSync('three-adventurer-preview.html', 'utf8');
if (!adventurerPreviewHtml.includes('./adventurer-preview.js')) {
  throw new Error('Prévia do aventureiro não referencia seu controlador Three.js');
}
for (const modulePath of ['src/three/adventurerSprites.js', 'src/three/AdventurerBillboard.js', 'src/three/LayeredAdventurerSprite.js', 'adventurer-preview.js', 'creator-adventurer-preview.js']) {
  const source = fs.readFileSync(modulePath, 'utf8');
  const checkPath = path.join(os.tmpdir(), 'project-aether-' + path.basename(modulePath, '.js') + '.mjs');
  fs.writeFileSync(checkPath, source, 'utf8');
  execFileSync(process.execPath, ['--check', checkPath], { stdio: 'inherit' });
}
const adventurerRoot = 'assets/sprites/characters/adventurer';
const adventurerManifest = JSON.parse(fs.readFileSync(path.join(adventurerRoot, 'adventurer_manifest.json'), 'utf8'));
if (adventurerManifest.sequences.length !== 16 || adventurerManifest.portraits.length !== 12) {
  throw new Error('Manifesto do aventureiro deve conter 16 sequências e 12 retratos');
}
const directionalGroups = new Set(['north', 'northeast_east', 'south_southeast', 'west_northwest']);
let adventurerFrameCount = 0;
for (const sequence of adventurerManifest.sequences) {
  const suffix = sequence.sequence.slice(sequence.appearance.length + 1);
  const family = directionalGroups.has(suffix) ? 'directional' : (suffix === 'idle' || suffix === 'stretch_rest' ? 'idle' : 'actions');
  const file = path.join(adventurerRoot, sequence.appearance, family, sequence.file);
  if (!fs.existsSync(file)) throw new Error('Atlas do aventureiro ausente: ' + file);
  const png = fs.readFileSync(file);
  if (png.toString('hex', 0, 8) !== '89504e470d0a1a0a' || png[25] !== 6) throw new Error('Atlas do aventureiro deve ser PNG RGBA: ' + file);
  if (png.readUInt32BE(16) !== sequence.width || png.readUInt32BE(20) !== sequence.height) throw new Error('Dimensões do atlas divergentes: ' + file);
  if (sequence.cols !== 12 || !sequence.visible_height || sequence.visible_height <= 0) throw new Error('Metadados de quadro/escala inválidos: ' + sequence.sequence);
  if (sequence.pivot[0] < 0 || sequence.pivot[0] > sequence.frame_width || sequence.pivot[1] < 0 || sequence.pivot[1] > sequence.frame_height) throw new Error('Pivô fora do quadro: ' + sequence.sequence);
  adventurerFrameCount += sequence.cols;
}
for (const portrait of adventurerManifest.portraits) {
  const file = path.join(adventurerRoot, portrait.file);
  if (!fs.existsSync(file)) throw new Error('Retrato do aventureiro ausente: ' + file);
  const png = fs.readFileSync(file);
  if (png.toString('hex', 0, 8) !== '89504e470d0a1a0a' || png[25] !== 6) throw new Error('Retrato deve ser PNG RGBA: ' + file);
}
if (adventurerFrameCount !== 192 || adventurerManifest.source_preserved !== true) throw new Error('Contagem de quadros ou preservação das fontes inválida');
console.log('Adventurer sprites: 16 atlas / 192 quadros / 12 retratos RGBA; pivôs e dimensões OK');
console.log('Three.js Adventurer preview modules: syntax OK');

const advancedNpcSheets = [
  'assets/sprites/characters/advanced_class_npcs/rurik_vhal/1798510012419.png',
  'assets/sprites/characters/advanced_class_npcs/dame_ysoria_kest/1798510019932.png',
  'assets/sprites/characters/advanced_class_npcs/nym_ardel/1798510027428.png',
  'assets/sprites/characters/advanced_class_npcs/taren_voss/1798510035139.png',
  'assets/sprites/characters/advanced_class_npcs/brother_othmar_vale/1798510042537.png',
  'assets/sprites/characters/advanced_class_npcs/maelis_dorn/1798510049414.png'
];
for (const file of advancedNpcSheets) {
  if (!fs.existsSync(file)) throw new Error('Folha de NPC avançado ausente: ' + file);
  const png = fs.readFileSync(file);
  if (png.toString('hex', 0, 8) !== '89504e470d0a1a0a') throw new Error('PNG inválido: ' + file);
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const colorType = png[25];
  if (width !== 864 || height !== 1152 || colorType !== 6) {
    throw new Error('Folha de NPC deve ser PNG RGBA 864×1152: ' + file);
  }
}
console.log('Advanced NPC sprite sheets: ' + advancedNpcSheets.length + '/6 PNG RGBA 864×1152 present');
console.log('Three.js NPC preview modules: syntax OK');

const npcAssetRoot = 'assets/sprites/project_aether_sprites_completo';
const npcManifest = JSON.parse(fs.readFileSync(path.join(npcAssetRoot, 'manifest.json'), 'utf8'));
if (npcManifest.length !== 21) throw new Error('Manifesto de sprites: esperado 21 imagens, recebido ' + npcManifest.length);
for (const entry of npcManifest) {
  const assetPath = path.join(npcAssetRoot, entry.arquivo);
  if (!fs.existsSync(assetPath)) throw new Error('Sprite do manifesto ausente: ' + assetPath);
}
for (const token of [
  'texture.clone()', 'THREE.NearestFilter', 'generateMipmaps = false',
  'advancedCityAvailable = false', 'prova_do_limiar', 'eco_da_cinza_antiga',
  'vectorToCameraDirection8', 'this.activeScene?.remove'
]) {
  if (!npcRuntime.includes(token)) throw new Error('Requisito ausente no runtime NPC: ' + token);
}
console.log('Three.js NPC runtime: syntax and required integration contracts OK');
console.log('NPC sprite manifest: ' + npcManifest.length + '/21 source images present');

console.log('Project Aether validation OK');
console.log('Inline JavaScript: syntax OK');
console.log('Local image references checked: ' + refs.size);
console.log('Guard presentation sheet excluded from runtime pending clean extraction: OK');
console.log('Adventurer source pages: 4/4');
execFileSync(process.execPath, ['tools/asset_pipeline/audit-png-alpha.mjs'], { stdio: 'inherit' });
