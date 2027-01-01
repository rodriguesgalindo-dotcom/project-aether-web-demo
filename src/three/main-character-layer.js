import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { AdventurerSpriteSheetManager } from './adventurerSprites.js';
import { AdventurerBillboard } from './AdventurerBillboard.js';

const DIRECTIONS = Object.freeze([
  { id: 'north', min: -Math.PI * 0.75, max: -Math.PI * 0.25 },
  { id: 'northeast_east', min: -Math.PI * 0.25, max: Math.PI * 0.25 },
  { id: 'south_southeast', min: Math.PI * 0.25, max: Math.PI * 0.75 },
  { id: 'west_northwest', min: Math.PI * 0.75, max: Math.PI * 1.25 }
]);

function directionFor(angle) {
  let a = angle;
  if (a < -Math.PI * 0.75) a += Math.PI * 2;
  if (a >= Math.PI * 0.75) return 'west_northwest';
  return DIRECTIONS.find(item => a >= item.min && a < item.max)?.id || 'west_northwest';
}

export async function createMainCharacterLayer({ pixelScale = 50, onStatus = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.id = 'aether-three-character-layer';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100vw', height: '100dvh',
    display: 'block', pointerEvents: 'none', zIndex: '1'
  });
  document.body.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas, alpha: true, antialias: false, depth: false, stencil: false,
    premultipliedAlpha: false, powerPreference: 'low-power'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.autoClear = true;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(0, 1, 1, 0, 0.1, 200);
  camera.position.set(0, 0, 100);
  camera.lookAt(0, 0, 0);

  const manager = new AdventurerSpriteSheetManager();
  let actor = null;
  let currentAppearance = null;
  let currentSequence = null;
  let pendingAppearance = null;
  let pendingSequence = null;
  let requestedToken = 0;
  let disposed = false;
  let width = 0;
  let height = 0;
  let ready = false;

  function resize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    if (w === width && h === height) return;
    width = w;
    height = h;
    renderer.setSize(w, h, false);
    camera.left = 0;
    camera.right = w;
    camera.top = h;
    camera.bottom = 0;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  async function replaceActor(appearance, sequence) {
    const token = ++requestedToken;
    pendingAppearance = appearance;
    pendingSequence = sequence;
    let record;
    try { record = await manager.loadSequence(appearance, sequence); }
    catch (error) {
      if (token === requestedToken) { pendingAppearance = null; pendingSequence = null; }
      throw error;
    }
    if (disposed || token !== requestedToken) return;
    const next = new AdventurerBillboard(manager, record, {
      heightMeters: 1.75,
      pixelScale,
      billboardYOnly: false,
      contactShadow: false
    });
    next.root.scale.setScalar(1.42);
    next.root.position.set(width * 0.5, height * 0.47, 0);
    if (actor) {
      scene.remove(actor.root);
      actor.dispose();
    }
    actor = next;
    scene.add(actor.root);
    currentAppearance = appearance;
    currentSequence = sequence;
    pendingAppearance = null;
    pendingSequence = null;
    ready = true;
    onStatus?.({ state: 'ready', appearance, sequence });
  }

  try {
    await replaceActor('male', 'idle');
  } catch (error) {
    window.removeEventListener('resize', resize);
    manager.dispose();
    renderer.dispose();
    canvas.remove();
    throw error;
  }

  return {
    get ready() { return ready; },
    update(state, deltaSeconds) {
      if (disposed) return;
      resize();
      const appearance = state.appearance === 'female' ? 'female' : 'male';
      const moving = Boolean(state.moving);
      const sequence = moving ? directionFor(Number(state.face) || 0) : 'idle';
      if ((appearance !== currentAppearance || sequence !== currentSequence) &&
          (appearance !== pendingAppearance || sequence !== pendingSequence)) {
        replaceActor(appearance, sequence).catch(error => {
          onStatus?.({ state: 'error', error });
          console.error('[Aether Three.js character]', error);
        });
      }
      if (!actor) return;
      const shakeX = Number(state.shakeX) || 0;
      const shakeY = Number(state.shakeY) || 0;
      actor.root.position.set(width * 0.5 + shakeX, height * 0.47 - shakeY, 0);
      actor.update(deltaSeconds, camera);
      renderer.render(scene, camera);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      requestedToken++;
      window.removeEventListener('resize', resize);
      if (actor) actor.dispose();
      manager.dispose();
      renderer.dispose();
      canvas.remove();
    }
  };
}
