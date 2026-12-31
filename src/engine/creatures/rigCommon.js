import * as THREE from 'three';

export const CREATURE_AXES = Object.freeze({ up: '+Y', forward: '+Z', right: '+X' });

export function addBone(name, parent, pos = [0, 0, 0], map = {}) {
  if (!name || map[name]) throw new Error(`Nome de osso inválido ou duplicado: ${name}`);
  const bone = new THREE.Bone();
  bone.name = name;
  bone.position.set(pos[0], pos[1], pos[2]);
  if (parent) parent.add(bone);
  map[name] = bone;
  return bone;
}

export function attachSocket(bone, socketName, offset = [0, 0, 0]) {
  if (!bone?.isBone) throw new TypeError('Socket exige um THREE.Bone.');
  if (bone.getObjectByName(socketName)) throw new Error(`Socket duplicado: ${socketName}`);
  const socket = new THREE.Object3D();
  socket.name = socketName;
  socket.position.set(offset[0], offset[1], offset[2]);
  bone.add(socket);
  return socket;
}

export function finalizeRig(rigType, root, bones, meta = {}) {
  const orderedBones = Object.values(bones);
  if (!root?.isBone || orderedBones[0] !== root) throw new Error('A raiz deve ser o primeiro osso do rig.');
  if (orderedBones.length !== new Set(orderedBones).size) throw new Error('O rig contém referências de osso duplicadas.');
  for (const bone of orderedBones) {
    if (bone.scale.x <= 0 || bone.scale.y <= 0 || bone.scale.z <= 0) {
      throw new Error(`Escala de osso deve ser positiva: ${bone.name}`);
    }
    if (!bone.isBone || (bone !== root && !bone.parent?.isBone)) {
      throw new Error(`Hierarquia inválida no osso: ${bone.name}`);
    }
  }
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(orderedBones);
  skeleton.calculateInverses();
  return { ...meta, rigType, root, bones, skeleton, boneNames: new Set(orderedBones.map((bone) => bone.name)) };
}

export function getTrackBoneName(trackName) {
  const bracketed = trackName.match(/\.bones\[([^\]]+)\]/);
  if (bracketed) return bracketed[1];
  const direct = trackName.match(/^([^.[\]]+)\.(?:position|quaternion|rotation|scale)(?:\.|$)/);
  return direct?.[1] ?? null;
}

function hasSafeScaleTrack(track) {
  if (!/\.scale(?:\.|$)/.test(track.name)) return true;
  for (const value of track.values) if (!Number.isFinite(value) || value <= 0) return false;
  return true;
}

export function sanitizeClipForRig(clip, boneNamesSet) {
  const allowed = boneNamesSet instanceof Set ? boneNamesSet : new Set(boneNamesSet);
  const tracks = clip.tracks
    .filter((track) => {
      const boneName = getTrackBoneName(track.name);
      return boneName !== null && allowed.has(boneName) && hasSafeScaleTrack(track);
    })
    .map((track) => track.clone());
  return new THREE.AnimationClip(clip.name, clip.duration, tracks, clip.blendMode);
}

export function filterClipToBones(clip, allowedBoneNames) {
  const allowed = allowedBoneNames instanceof Set ? allowedBoneNames : new Set(allowedBoneNames);
  const tracks = clip.tracks
    .filter((track) => allowed.has(getTrackBoneName(track.name)) && hasSafeScaleTrack(track))
    .map((track) => track.clone());
  return new THREE.AnimationClip(`${clip.name}_partial`, clip.duration, tracks, clip.blendMode);
}

export function buildPartialAdditiveClip(
  attackClip,
  { boneNames, referenceClip = null, referenceFrame = 0, fps = 30 }
) {
  if (!(attackClip instanceof THREE.AnimationClip)) throw new TypeError('attackClip deve ser um AnimationClip.');
  const partialAttack = filterClipToBones(attackClip, boneNames);
  if (!partialAttack.tracks.length) throw new Error('O ataque não possui tracks nos ossos permitidos.');
  const reference = referenceClip
    ? filterClipToBones(referenceClip, boneNames)
    : partialAttack.clone();
  const additive = THREE.AnimationUtils.makeClipAdditive(partialAttack, referenceFrame, reference, fps);
  additive.name = `${attackClip.name}_add`;
  additive.blendMode = THREE.AdditiveAnimationBlendMode;
  return additive;
}

export function normalizeClipForRig(clip, rig) {
  return sanitizeClipForRig(clip, rig.boneNames ?? new Set(Object.keys(rig.bones)));
}
