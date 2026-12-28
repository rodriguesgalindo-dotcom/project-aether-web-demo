import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const inline = html.match(/<script type="module">([\\s\\S]*?)<\\/script>/);
if (!inline) throw new Error('Módulo principal não encontrado em index.html');

const temp = path.join(os.tmpdir(), 'project-aether-inline.mjs');
fs.writeFileSync(temp, inline[1], 'utf8');
execFileSync(process.execPath, ['--check', temp], { stdio: 'inherit' });

const refs = new Set();
for (const match of html.matchAll(/(?:url|src|href)\\s*[:=]\\s*['"]((?:\\.\\/)?assets\\/[^'"]+)['"]/g)) {
  refs.add(match[1].replace(/^\\.\\//, '').split(/[?#]/)[0]);
}
for (const ref of refs) {
  if (!fs.existsSync(ref)) throw new Error('Asset local referenciado ausente: ' + ref);
}

const required = [
  'assets/sprites/characters/city_guards/city_guard_base_idle.png',
  'assets/sprites/characters/adventurer/asset_manifest.json',
  'assets/sprites/characters/adventurer/source/1798334710551.png',
  'assets/sprites/characters/adventurer/source/1798334714929.png',
  'assets/sprites/characters/adventurer/source/1798334718085.png',
  'assets/sprites/characters/adventurer/source/1798334722265.png'
];
for (const file of required) {
  if (!fs.existsSync(file)) throw new Error('Fonte obrigatória ausente: ' + file);
}
if (!html.includes('function drawCityGuard') || !html.includes('cityGuardAtlas')) {
  throw new Error('Integração do guarda não está ligada ao renderer');
}
if (!sw.includes('aether-web-v047')) throw new Error('Cache do service worker não corresponde à build 0.47');

console.log('Project Aether validation OK');
console.log('Inline JavaScript: syntax OK');
console.log('Local image references checked: ' + refs.size);
console.log('Guard runtime link: OK');
console.log('Adventurer source pages: 4/4');
