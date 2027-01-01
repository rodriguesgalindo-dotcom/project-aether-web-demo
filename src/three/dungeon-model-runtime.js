import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/utils/SkeletonUtils.js';

const loader = new GLTFLoader();
const gltfCache = new Map();
async function cachedGLTF(url) {
  if (!gltfCache.has(url)) {
    const pending = loader.loadAsync(url).catch(error => { gltfCache.delete(url); throw error; });
    gltfCache.set(url, pending);
  }
  return gltfCache.get(url);
}

export async function loadDungeonModel(url, {
  heightMeters = null,
  appearance = null,
  clip = 'Idle',
  loop = true,
} = {}) {
  const source = await cachedGLTF(url);
  const model = cloneSkeleton(source.scene);
  const animations = source.animations;
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const sourceHeight = bounds.max.y - bounds.min.y;
  if (bounds.isEmpty() || !Number.isFinite(sourceHeight) || sourceHeight <= 0.05) {
    throw new Error('Modelo 3D sem volume mensurável: ' + url);
  }
  const root = new THREE.Group();
  root.name = 'AetherRiggedModel';
  if (Number.isFinite(heightMeters) && heightMeters > 0) {
    root.scale.setScalar(heightMeters / sourceHeight);
  }
  root.add(model);
  root.userData.rigged = true;
  root.userData.source = url;

  const materials = new Map();
  model.traverse(object => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    const list = Array.isArray(object.material) ? object.material : [object.material];
    for (const mat of list) if (mat?.name) materials.set(mat.name, mat);
  });

  const colorMap = {
    skin: 'Skin_Base', hair: 'Hair_Base', eye: 'Eye_Base', eyes: 'Eye_Base',
    outfit: 'Cloth_Base', armor: 'Armor_Metal', leather: 'Leather_Base',
  };
  function setAppearance(values = {}) {
    for (const [key, value] of Object.entries(values)) {
      if (key === 'hairStyle') {
        const style = ['short','medium','long','tied','braid'].includes(value) ? value : 'medium';
        model.traverse(object => {
          if (!object.name.includes('HairStyle_')) return;
          object.visible = style === 'braid'
            ? object.name.includes('HairStyle_braid_')
            : object.name.endsWith('HairStyle_' + style);
        });
        continue;
      }
      if (key === 'accessory') {
        model.traverse(object => {
          if (object.name.endsWith('Accessory_Headband')) object.visible = value === 'headband';
          if (object.name.endsWith('Accessory_Hood')) object.visible = value === 'hood';
        });
        continue;
      }
      const name = colorMap[key] || key;
      const target = materials.get(name);
      if (!target || !value) continue;
      if (target.color) target.color.set(value);
      target.needsUpdate = true;
    }
  }
  if (appearance) setAppearance(appearance);

  const mixer = animations.length ? new THREE.AnimationMixer(model) : null;
  const actions = new Map();
  for (const actionClip of animations) actions.set(actionClip.name, mixer.clipAction(actionClip));
  let activeAction = null;
  function setAction(name, { fade = 0.12, repeat = loop } = {}) {
    if (!mixer || !actions.has(name)) return false;
    const next = actions.get(name);
    if (activeAction === next) return true;
    next.reset();
    next.setLoop(repeat ? THREE.LoopRepeat : THREE.LoopOnce, repeat ? Infinity : 1);
    next.clampWhenFinished = !repeat;
    if (activeAction && activeAction !== next) {
      activeAction.fadeOut(fade);
      next.fadeIn(fade);
    }
    next.play();
    activeAction = next;
    return true;
  }
  if (clip) setAction(clip, { fade: 0, repeat: loop });

  return {
    root, scene: model, mixer, actions, materials, setAppearance, setAction,
    update(delta) { if (mixer && Number.isFinite(delta) && delta > 0) mixer.update(delta); },
    dispose() {
      mixer?.stopAllAction();
      root.removeFromParent();
      // Geometry/materials are shared by SkeletonUtils clones through gltfCache.
      // Do not dispose shared GPU resources while another creature still uses them.
    },
  };
}
