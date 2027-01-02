import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { BASTION_WORLD_MODEL } from './bastion-world-model.mjs';
import { createBastionSpriteLayer } from './bastion-world-sprite-layer.mjs';

const METERS_PER_RUNTIME_UNIT = 0.25;

export function runtimeToBastionMeters(runtimePosition) {
  const x = Number(runtimePosition?.x) * METERS_PER_RUNTIME_UNIT;
  const z = Number(runtimePosition?.y) * METERS_PER_RUNTIME_UNIT;
  if (!Number.isFinite(x) || !Number.isFinite(z)) throw new TypeError('Posição legada do jogador inválida.');
  return Object.freeze({ x, z });
}

export async function createMainBastionWorldLayer({
  assetRoot = './assets/sprites/world/extracted/',
  viewHeight = 190,
  onStatus = null
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.id = 'aether-three-bastion-world';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100vw', height: '100dvh',
    display: 'block', pointerEvents: 'none', zIndex: '0'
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
  let disposed = false;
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

  resize();
  window.addEventListener('resize', resize, { passive: true });
  aimAt(focus);

  try {
    onStatus?.({ state: 'loading', message: 'Carregando terreno e estruturas RGBA aprovados…' });
    spriteLayer = await createBastionSpriteLayer({
      THREE, scene, model: BASTION_WORLD_MODEL, textureLoader, assetRoot,
      worldUnitsPerPixel: 0.018, tileMeters: 2
    });
    if (disposed) throw new Error('A camada do Bastião foi descartada durante a inicialização.');
    const legacyCanvas = document.querySelector('#world');
    if (legacyCanvas) legacyCanvas.style.visibility = 'hidden';
    onStatus?.({ state: 'ready', renderer: 'threejs', assets: 11, structures: spriteLayer.structures.length });
  } catch (error) {
    window.removeEventListener('resize', resize);
    spriteLayer?.dispose();
    renderer.dispose();
    canvas.remove();
    throw error;
  }

  return {
    get ready() { return !disposed && Boolean(spriteLayer); },
    update(runtimePosition, shake = null) {
      if (disposed || !spriteLayer) return null;
      let position;
      try { position = runtimeToBastionMeters(runtimePosition); }
      catch { return null; }
      aimAt(position);
      renderer.render(scene, camera);
      const screen = project(position);
      screen.x += Number(shake?.x) || 0;
      screen.y += Number(shake?.y) || 0;
      return screen;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      window.removeEventListener('resize', resize);
      spriteLayer?.dispose();
      renderer.dispose();
      canvas.remove();
      const legacyCanvas = document.querySelector('#world');
      if (legacyCanvas) legacyCanvas.style.visibility = '';
    }
  };
}
