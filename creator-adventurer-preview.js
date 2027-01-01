import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { AdventurerSpriteSheetManager } from './src/three/adventurerSprites.js';
import { AdventurerBillboard } from './src/three/AdventurerBillboard.js';
import { loadDungeonModel } from './src/three/dungeon-model-runtime.js';

const canvas = document.getElementById('creatorAdventurerCanvas');
const status = document.getElementById('creatorSpriteStatus');
if (!canvas || !status) throw new Error('Contêiner da prévia artística do criador não encontrado.');

const manager = new AdventurerSpriteSheetManager();
const scene = new THREE.Scene();
// Standard PBR materials require real lights; without them the rig appears as a black silhouette.
const creatorHemisphere = new THREE.HemisphereLight(0xe9dfc8, 0x394336, 2.05);
scene.add(creatorHemisphere);
const creatorKey = new THREE.DirectionalLight(0xffe7bd, 3.1);
creatorKey.position.set(-3.5, 5.5, 4.5);
scene.add(creatorKey);
const creatorFill = new THREE.DirectionalLight(0x9bb8d1, 1.05);
creatorFill.position.set(3, 2.2, -3.5);
scene.add(creatorFill);
const camera = new THREE.OrthographicCamera(-1.15, 1.15, 2.05, -0.15, 0.1, 30);
camera.position.set(0, 1.15, 6);
camera.lookAt(0, 0.95, 0);
const clock = new THREE.Clock();
let renderer = null;
let adventurer = null;
let adventurerRig = null;
let adventurerRigVariant = null;
let rigPromise = null;
let rigPromiseVariant = null;
let rigFailed = false;
let createPromise = null;
let resizeObserver = null;
let appearanceRequest = 0;
let disposed = false;
let dragPointer = null;
let previousPointerX = 0;
let creatorYaw = 0;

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
    outfit: document.getElementById('creatorOutfit')?.value || '#b7a58a',
    armor: document.getElementById('creatorArmor')?.value || '#777b7a',
    leather: document.getElementById('creatorLeather')?.value || '#684b35',
    hairStyle: document.getElementById('creatorHairStyle')?.value || 'medium',
    accessory: document.getElementById('creatorAccessory')?.value || 'none'
  };
}

async function setAppearance(profile) {
  const request = ++appearanceRequest;
  const variant = profile.appearance === 'female' ? 'female' : 'male';
  if (adventurerRig && adventurerRigVariant !== variant) {
    adventurerRig.dispose();
    adventurerRig = null;
    adventurerRigVariant = null;
  }
  if (!rigFailed && !adventurerRig) {
    if (!rigPromise || rigPromiseVariant !== variant) {
      rigPromiseVariant = variant;
      rigPromise = loadDungeonModel('./assets/glb/humanoids-player_' + variant + '.glb', {
        heightMeters: 1.72,
        appearance: {
          skin: profile.skin, hair: profile.hair, eye: profile.eye,
          outfit: profile.outfit, armor: profile.armor, leather: profile.leather, hairStyle: profile.hairStyle, accessory: profile.accessory
        },
        clip: 'Idle'
      }).catch(error => {
        rigFailed = true;
        console.warn('[Aether creator] Modelo 3D ainda indisponível; usando sprite RGBA.', error);
        return null;
      });
    }
    const rig = await rigPromise;
    if (request !== appearanceRequest || disposed) {
      if (rig && rigPromiseVariant !== variant) rig.dispose();
      return;
    }
    if (rig) {
      adventurerRig = rig;
      adventurerRigVariant = variant;
      scene.add(rig.root);
      rig.root.rotation.y = creatorYaw;
    }
  }
  if (request !== appearanceRequest || disposed) return;
  if (adventurerRig) {
    adventurerRig.setAppearance({
      skin: profile.skin, hair: profile.hair, eye: profile.eye,
      outfit: profile.outfit, armor: profile.armor, leather: profile.leather, hairStyle: profile.hairStyle, accessory: profile.accessory
    });
    adventurerRig.setAction('Idle');
    adventurerRig.root.rotation.y = creatorYaw;
    status.textContent = 'MODELO 3D RIGADO · APARÊNCIA PERSONALIZÁVEL';
    status.dataset.state = 'ready';
    return;
  }
  try {
    if (!adventurer) {
      await manager.loadManifest();
      if (!createPromise) {
        createPromise = AdventurerBillboard.create(manager, {
          appearance: variant,
          sequence: 'idle',
          heightMeters: 1.72,
          palette: { skin: profile.skin, hair: profile.hair, eye: profile.eye, outfit: profile.outfit },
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
    status.textContent = 'SPRITE ARTÍSTICO ORIGINAL · RGBA · FALLBACK';
    status.dataset.state = 'ready';
  } catch (error) {
    console.error('[Aether creator sprite]', error);
    status.textContent = 'NÃO FOI POSSÍVEL CARREGAR O MODELO';
    status.dataset.state = 'error';
  }
}
function sync() {
  const profile = profileFromForm();
  setAppearance(profile);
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
  fit();
  resizeObserver = new ResizeObserver(fit);
  resizeObserver.observe(canvas.parentElement);
  await setAppearance(profileFromForm());
  renderer.setAnimationLoop(() => {
    if (disposed) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    adventurerRig?.update(delta);
    adventurer?.update(delta, camera);
    renderer.render(scene, camera);
  });
}

canvas.addEventListener('pointerdown', event => { dragPointer = event.pointerId; previousPointerX = event.clientX; canvas.setPointerCapture?.(event.pointerId); });
canvas.addEventListener('pointermove', event => { if (dragPointer !== event.pointerId) return; creatorYaw += (event.clientX - previousPointerX) * 0.012; previousPointerX = event.clientX; if (adventurerRig) adventurerRig.root.rotation.y = creatorYaw; });
canvas.addEventListener('pointerup', event => { if (dragPointer === event.pointerId) dragPointer = null; });
canvas.addEventListener('pointercancel', () => { dragPointer = null; });
window.addEventListener('aether:creator-preview-change', sync);
window.addEventListener('pagehide', () => {
  disposed = true;
  renderer?.setAnimationLoop(null);
  resizeObserver?.disconnect();
  adventurer?.dispose();
  adventurerRig?.dispose();
  manager.dispose();
  renderer?.dispose();
}, { once: true });

init().catch(error => {
  console.error('[Aether creator preview init]', error);
  status.textContent = 'WEBGL INDISPONÍVEL · PRÉVIA NÃO CARREGADA';
  status.dataset.state = 'error';
});
