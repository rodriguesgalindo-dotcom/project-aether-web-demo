import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { BASTION_WORLD_MODEL } from './bastion-world-model.mjs';
import { createBastionSpriteLayer } from './bastion-world-sprite-layer.mjs';
import { runtimeToBastionMeters } from './bastion-runtime-coordinates.mjs';
import { AdventurerSpriteSheetManager } from './adventurerSprites.js';
import { AdventurerBillboard } from './AdventurerBillboard.js';

const DIRECTION_SEQUENCES = [
  { angle: -Math.PI / 4, sequence: 'northeast_east' },
  { angle: Math.PI / 4, sequence: 'south_southeast' },
  { angle: 3 * Math.PI / 4, sequence: 'west_northwest' },
  { angle: -3 * Math.PI / 4, sequence: 'north' }
];

function movementSequence(face) {
  const angle = Math.atan2(Math.sin(Number(face) || 0), Math.cos(Number(face) || 0));
  let best = DIRECTION_SEQUENCES[0], distance = Infinity;
  for (const candidate of DIRECTION_SEQUENCES) {
    const d = Math.abs(Math.atan2(Math.sin(angle - candidate.angle), Math.cos(angle - candidate.angle)));
    if (d < distance) { best = candidate; distance = d; }
  }
  return best.sequence;
}

export async function createMainBastionWorldLayer({
  assetRoot = './assets/sprites/world/extracted/',
  viewHeight = 48,
  appearance = 'male',
  palette = {},
  onStatus = null
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.id = 'aether-three-bastion-world';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100vw', height: '100dvh',
    display: 'block', pointerEvents: 'none', zIndex: '0', visibility: 'hidden'
  });
  document.body.insertBefore(canvas, document.body.firstChild);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas, alpha: true, antialias: false, depth: true, stencil: false,
      powerPreference: 'low-power', failIfMajorPerformanceCaveat: false
    });
  } catch (error) {
    canvas.remove();
    throw error;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-viewHeight, viewHeight, viewHeight, -viewHeight, 0.1, 700);
  const textureLoader = new THREE.TextureLoader();
  let spriteLayer = null;
  const adventurerManager = new AdventurerSpriteSheetManager();
  let adventurer = null, adventurerKey = '', pendingAdventurerKey = '', requestToken = 0;
  let disposed = false, activated = false;
  let width = 1, height = 1;
  const focus = new THREE.Vector3(-44, 0, 30);

  function resize() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    const aspect = width / height;
    camera.left = -viewHeight * aspect * 0.5;
    camera.right = viewHeight * aspect * 0.5;
    camera.top = viewHeight * 0.5;
    camera.bottom = -viewHeight * 0.5;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
    renderer.setSize(width, height, false);
  }

  function aimAt(position) {
    const x = Number(position?.x);
    const z = Number(position?.z ?? position?.y);
    if (Number.isFinite(x) && Number.isFinite(z)) focus.set(x, 0, z);
    camera.position.set(focus.x - 140, 150, focus.z + 140);
    camera.lookAt(focus.x, 0, focus.z);
    camera.updateMatrixWorld();
  }

  function project(position) {
    const point = new THREE.Vector3(Number(position.x), 0, Number(position.z ?? position.y));
    point.project(camera);
    return {
      x: (point.x + 1) * width * 0.5,
      y: (1 - point.y) * height * 0.5
    };
  }

  async function replaceAdventurer(nextAppearance, sequence, nextPalette = {}) {
    const variant = nextAppearance === 'female' ? 'female' : 'male';
    const key = variant + ':' + sequence;
    if (key === adventurerKey || key === pendingAdventurerKey) return;
    const token = ++requestToken;
    pendingAdventurerKey = key;
    try {
      const record = await adventurerManager.loadSequence(variant, sequence);
      const next = new AdventurerBillboard(adventurerManager, record, {
        heightMeters: 1.72, pixelScale: 1, palette: nextPalette,
        billboardYOnly: true, contactShadow: true
      });
      if (disposed || token !== requestToken) { next.dispose(); return; }
      const previous = adventurer;
      adventurer = next;
      adventurerKey = key;
      pendingAdventurerKey = '';
      scene.add(adventurer.root);
      if (previous) { scene.remove(previous.root); previous.dispose(); }
    } catch (error) {
      if (token === requestToken) pendingAdventurerKey = '';
      throw error;
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  aimAt(focus);

  try {
    onStatus?.({ state: 'loading', message: 'Carregando terreno e estruturas RGBA aprovados…' });
    spriteLayer = await createBastionSpriteLayer({
      THREE, scene, model: BASTION_WORLD_MODEL, textureLoader, assetRoot,
      worldUnitsPerPixel: 0.018, tileMeters: 2
    });
    await replaceAdventurer(appearance, 'idle', palette);
    if (disposed) throw new Error('A camada do Bastião foi descartada durante a inicialização.');
    onStatus?.({ state: 'prepared', renderer: 'threejs', assets: 11, structures: spriteLayer.structures.length });
  } catch (error) {
    window.removeEventListener('resize', resize);
    spriteLayer?.dispose();
    adventurer?.dispose();
    adventurerManager.dispose();
    renderer.dispose();
    canvas.remove();
    throw error;
  }

  return {
    get prepared() { return !disposed && Boolean(spriteLayer) && Boolean(adventurer); },
    get ready() { return !disposed && activated && Boolean(spriteLayer) && Boolean(adventurer); },
    activate() {
      if (disposed || !spriteLayer || !adventurer) return false;
      activated = true;
      canvas.style.visibility = 'visible';
      const legacyCanvas = document.querySelector('#world');
      if (legacyCanvas) legacyCanvas.style.visibility = 'hidden';
      return true;
    },
    update(runtimePosition, state = {}, deltaSeconds = 0) {
      if (disposed || !activated || !spriteLayer) return;
      let position;
      try { position = runtimeToBastionMeters(runtimePosition); }
      catch { return; }
      aimAt(position);
      const nextAppearance = state.appearance === 'female' ? 'female' : 'male';
      const nextSequence = state.moving ? movementSequence(state.face) : 'idle';
      if (adventurerKey !== nextAppearance + ':' + nextSequence && pendingAdventurerKey !== nextAppearance + ':' + nextSequence) {
        replaceAdventurer(nextAppearance, nextSequence, state.palette || {}).catch(error => {
          console.error('[Aether Three.js adventurer]', error);
          onStatus?.({ state: 'error', error });
        });
      }
      if (adventurer) {
        if (state.palette) adventurer.setPalette(state.palette);
        adventurer.root.position.set(position.x, 0, position.z);
        adventurer.update(Math.min(0.05, Math.max(0, Number(deltaSeconds) || 0)), camera);
      }
      renderer.render(scene, camera);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      requestToken++;
      window.removeEventListener('resize', resize);
      spriteLayer?.dispose();
      if (adventurer) { scene.remove(adventurer.root); adventurer.dispose(); }
      adventurerManager.dispose();
      renderer.dispose();
      canvas.remove();
      const legacyCanvas = document.querySelector('#world');
      if (legacyCanvas) legacyCanvas.style.visibility = '';
    }
  };
}
