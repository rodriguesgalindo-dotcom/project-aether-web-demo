import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { AdventurerSpriteSheetManager } from './src/three/adventurerSprites.js';
import { AdventurerBillboard } from './src/three/AdventurerBillboard.js';

const canvas = document.getElementById('creatorAdventurerCanvas');
const status = document.getElementById('creatorSpriteStatus');
if (!canvas || !status) throw new Error('Contêiner da prévia artística do criador não encontrado.');

const manager = new AdventurerSpriteSheetManager();
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1.15, 1.15, 2.05, -0.15, 0.1, 30);
camera.position.set(0, 1.15, 6);
camera.lookAt(0, 0.95, 0);
const clock = new THREE.Clock();
let renderer = null;
let adventurer = null;
let createPromise = null;
let resizeObserver = null;
let appearanceRequest = 0;
let disposed = false;

function fit() {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  if (!renderer) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setSize(width, height, false);
  const aspect = width / height;
  const viewHeight = 2.15;
  camera.left = -viewHeight * aspect / 2;
  camera.right = viewHeight * aspect / 2;
  camera.top = viewHeight / 2;
  camera.bottom = -viewHeight / 2;
  camera.updateProjectionMatrix();
}

function profileFromForm() {
  return {
    appearance: document.querySelector('[data-gender].selected')?.dataset.gender || 'male',
    skin: document.getElementById('creatorSkin')?.value || '#b89570',
    hair: document.getElementById('creatorHair')?.value || '#302a24',
    eye: document.getElementById('creatorEye')?.value || '#493629',
    outfit: document.getElementById('creatorOutfit')?.value || '#b7a58a'
  };
}

async function setAppearance(appearance) {
  const request = ++appearanceRequest;
  const variant = appearance === 'female' ? 'female' : 'male';
  try {
    if (!adventurer) {
      if (!createPromise) {
        createPromise = AdventurerBillboard.create(manager, {
          appearance: variant,
          sequence: 'idle',
          heightMeters: 1.72,
          billboardYOnly: false,
          contactShadow: true
        }).then(instance => {
          adventurer = instance;
          scene.add(adventurer.root);
          return adventurer;
        }).finally(() => { createPromise = null; });
      }
      await createPromise;
    }
    if (request !== appearanceRequest || disposed) return;
    if (adventurer.appearance !== variant) await adventurer.setAppearance(variant);
    if (request !== appearanceRequest || disposed) return;
    status.textContent = 'SPRITE ARTÍSTICO ORIGINAL · RGBA';
    status.dataset.state = 'ready';
  } catch (error) {
    console.error('[Aether creator sprite]', error);
    status.textContent = 'NÃO FOI POSSÍVEL CARREGAR O SPRITE';
    status.dataset.state = 'error';
  }
}

function sync() {
  const profile = profileFromForm();
  setAppearance(profile.appearance);
}

async function init() {
  status.textContent = 'CARREGANDO SPRITE ORIGINAL…';
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true,
    powerPreference: 'low-power',
    failIfMajorPerformanceCaveat: false
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  await manager.loadManifest();
  fit();
  resizeObserver = new ResizeObserver(fit);
  resizeObserver.observe(canvas.parentElement);
  await setAppearance(profileFromForm().appearance);
  renderer.setAnimationLoop(() => {
    if (disposed) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    adventurer?.update(delta, camera);
    renderer.render(scene, camera);
  });
}

window.addEventListener('aether:creator-preview-change', sync);
window.addEventListener('pagehide', () => {
  disposed = true;
  renderer?.setAnimationLoop(null);
  resizeObserver?.disconnect();
  adventurer?.dispose();
  manager.dispose();
  renderer?.dispose();
}, { once: true });

init().catch(error => {
  console.error('[Aether creator preview init]', error);
  status.textContent = 'WEBGL INDISPONÍVEL · PRÉVIA NÃO CARREGADA';
  status.dataset.state = 'error';
});
