import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { AdventurerSpriteSheetManager, DEFAULT_ADVENTURER_PALETTE } from './src/three/adventurerSprites.js';
import { AdventurerBillboard } from './src/three/AdventurerBillboard.js';

const $ = id => document.getElementById(id);
const canvas = $('adventurerCanvas');
const status = $('assetStatus');
let renderer = null;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x161d1b);
const camera = new THREE.OrthographicCamera(-1.8, 1.8, 2.2, -2.2, 0.1, 30);
camera.position.set(0, 2.0, 5.5);
camera.lookAt(0, 0.95, 0);
const clock = new THREE.Clock();
const manager = new AdventurerSpriteSheetManager();
let player = null;
let currentAppearance = 'male';
let currentSequence = 'idle';
let currentName = 'Aventureiro';
let currentHairStyle = 'medium';
let currentAccessory = 'none';
let palette = { ...DEFAULT_ADVENTURER_PALETTE };
let resizeObserver = null;

function readSavedProfile() {
  try { return JSON.parse(localStorage.getItem('aether.playerProfile') || '{}') || {}; }
  catch { return {}; }
}
function saveProfile() {
  const old = readSavedProfile();
  const next = { ...old, name: currentName, appearance: currentAppearance, skin: palette.skin, hair: palette.hair, hairStyle: currentHairStyle, eye: palette.eye, outfit: palette.outfit, accessory: currentAccessory };
  localStorage.setItem('aether.playerProfile', JSON.stringify(next));
}
function setStatus(message, kind = 'info') {
  status.textContent = message;
  status.dataset.kind = kind;
}
function applyPalette() {
  player?.setPalette(palette);
  saveProfile();
}
function fitRenderer() {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  if (!renderer) return;
  renderer.setSize(width, height, false);
  const aspect = width / height;
  const viewHeight = 4.4;
  camera.left = -viewHeight * aspect / 2;
  camera.right = viewHeight * aspect / 2;
  camera.top = viewHeight / 2;
  camera.bottom = -viewHeight / 2;
  camera.updateProjectionMatrix();
}
async function updatePortrait() {
  const record = await manager.getPortrait(currentAppearance, 'neutral');
  $('portraitPreview').src = record.url;
}
async function changeAppearance() {
  currentAppearance = $('appearance').value;
  if (player) await player.setAppearance(currentAppearance);
  await updatePortrait();
  saveProfile();
}
async function changeSequence() {
  currentSequence = $('sequence').value;
  if (player) await player.setSequence(currentSequence);
  setStatus('Sprite carregado · ' + currentAppearance + ' · ' + currentSequence, 'success');
}
async function init() {
  const saved = readSavedProfile();
  const query = new URLSearchParams(window.location.search);
  const appearanceParam = query.get('appearance');
  currentAppearance = appearanceParam === 'female' ? 'female' : (appearanceParam === 'male' ? 'male' : (saved.appearance === 'female' ? 'female' : 'male'));
  currentName = query.get('name') || saved.name || 'Aventureiro';
  currentHairStyle = query.get('hairStyle') || saved.hairStyle || 'medium';
  currentAccessory = query.get('accessory') || saved.accessory || 'none';
  palette = {
    skin: query.get('skin') || saved.skin || DEFAULT_ADVENTURER_PALETTE.skin,
    hair: query.get('hair') || saved.hair || DEFAULT_ADVENTURER_PALETTE.hair,
    eye: query.get('eye') || saved.eye || DEFAULT_ADVENTURER_PALETTE.eye,
    outfit: query.get('outfit') || saved.outfit || DEFAULT_ADVENTURER_PALETTE.outfit
  };
  $('appearance').value = currentAppearance;
  $('skin').value = palette.skin;
  $('hair').value = palette.hair;
  $('eye').value = palette.eye;
  $('outfit').value = palette.outfit;
  $('hairStyle').value = currentHairStyle;
  $('accessory').value = currentAccessory;
  setStatus('Inicializando WebGL no dispositivo…');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x161d1b, 1);
  setStatus('Carregando manifesto e sprites RGBA…');
  await manager.loadManifest();
  player = await AdventurerBillboard.create(manager, {
    appearance: currentAppearance, sequence: currentSequence,
    heightMeters: 1.75, palette, contactShadow: true
  });
  scene.add(player.root);
  await updatePortrait();
  setStatus('Sprites RGBA carregados · pivô nos pés · animação real', 'success');
  fitRenderer();
  resizeObserver = new ResizeObserver(fitRenderer);
  resizeObserver.observe(canvas);
  renderer.setAnimationLoop(() => {
    const delta = Math.min(clock.getDelta(), 0.05);
    player?.update(delta, camera);
    renderer.render(scene, camera);
  });
}
$('appearance').addEventListener('change', () => changeAppearance().catch(e => setStatus(e.message, 'error')));
$('sequence').addEventListener('change', () => changeSequence().catch(e => setStatus(e.message, 'error')));
for (const key of ['skin', 'hair', 'eye', 'outfit']) {
  $(key).addEventListener('input', () => {
    palette[key] = $(key).value;
    applyPalette();
  });
}
$('resetPalette').addEventListener('click', () => {
  palette = { ...DEFAULT_ADVENTURER_PALETTE };
  for (const key of Object.keys(palette)) $(key).value = palette[key];
  applyPalette();
});
window.addEventListener('pagehide', () => {
  renderer?.setAnimationLoop(null);
  resizeObserver?.disconnect();
  player?.dispose();
  manager.dispose();
  renderer?.dispose();
});
init().catch(error => {
  console.error(error);
  setStatus('Falha ao iniciar a prévia: ' + (error?.message || String(error)) + '. Verifique WebGL e conexão com os assets.', 'error');
});
