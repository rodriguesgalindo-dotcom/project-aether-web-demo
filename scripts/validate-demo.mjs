import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const inline = html.match(/<script type="module">([\s\S]*?)<\/script>/);
if (!inline) throw new Error('Módulo principal não encontrado em index.html');

const temp = path.join(os.tmpdir(), 'project-aether-inline.mjs');
fs.writeFileSync(temp, inline[1], 'utf8');
execFileSync(process.execPath, ['--check', temp], { stdio: 'inherit' });

const refs = new Set();
for (const match of html.matchAll(/(?:url|src|href)\s*[:=]\s*['"]((?:\.\/)?assets\/[^'"]+)['"]/g)) {
  refs.add(match[1].replace(/^\.\//, '').split(/[?#]/)[0]);
}
for (const ref of refs) {
  if (!fs.existsSync(ref)) throw new Error('Asset local referenciado ausente: ' + ref);
}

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
if (!sw.includes('aether-web-v048')) throw new Error('Cache do service worker não corresponde à build 0.47');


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
if (!previewHtml.includes('./src/three/main.js')) {
  throw new Error('Página de preview não referencia o entrypoint Three.js');
}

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
