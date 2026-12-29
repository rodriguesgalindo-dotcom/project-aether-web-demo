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
