import { addBone, attachSocket, finalizeRig } from './rigCommon.js';

export function createTerrestrialRig(profile = {}) {
  const { spineLen = 0.45, legHeight = 0.85, tailLen = 0.35, hasSaddle = false, hasEars = false, hasHorns = false } = profile;
  const bones = {};
  const root = addBone('root', null, [0, legHeight, 0], bones);
  const pelvis = addBone('pelvis', root, [0, 0, 0], bones);
  const s1 = addBone('spine_01', pelvis, [0, 0.05, spineLen * 0.33], bones);
  const s2 = addBone('spine_02', s1, [0, 0.03, spineLen * 0.33], bones);
  const chest = addBone('chest', s2, [0, 0.02, spineLen * 0.34], bones);
  const n1 = addBone('neck_01', chest, [0, 0.18, 0.12], bones);
  const n2 = addBone('neck_02', n1, [0, 0.16, 0.12], bones);
  const head = addBone('head', n2, [0, 0.12, 0.14], bones);
  addBone('jaw', head, [0, -0.06, 0.12], bones);
  const t1 = addBone('tail_01', pelvis, [0, 0.06, -0.12], bones);
  const t2 = addBone('tail_02', t1, [0, -0.04, -tailLen * 0.5], bones);
  addBone('tail_03', t2, [0, -0.03, -tailLen * 0.5], bones);

  for (const side of ['L', 'R']) {
    const dir = side === 'L' ? 1 : -1;
    const clav = addBone(`clavicle_${side}`, chest, [dir * 0.13, -0.04, 0.05], bones);
    const uArm = addBone(`upperArm_${side}`, clav, [dir * 0.09, -legHeight * 0.35, 0], bones);
    const fArm = addBone(`forearm_${side}`, uArm, [0, -legHeight * 0.35, -0.04], bones);
    addBone(`paw_${side}`, fArm, [0, -legHeight * 0.3, 0.08], bones);
    const thigh = addBone(`thigh_${side}`, pelvis, [dir * 0.22, -legHeight * 0.38, -0.04], bones);
    const shin = addBone(`shin_${side}`, thigh, [0, -legHeight * 0.32, -0.12], bones);
    const hock = addBone(`hock_${side}`, shin, [0, -legHeight * 0.18, 0.1], bones);
    addBone(`foot_${side}`, hock, [0, -legHeight * 0.12, 0.1], bones);
    if (hasEars) {
      const ear = addBone(`ear_${side}_01`, head, [dir * 0.08, 0.11, -0.02], bones);
      addBone(`ear_${side}_02`, ear, [0, 0.14, -0.02], bones);
    }
    if (hasHorns) {
      const horn = addBone(`horn_${side}_01`, head, [dir * 0.09, 0.1, -0.01], bones);
      addBone(`horn_${side}_02`, horn, [dir * 0.05, 0.16, 0.06], bones);
    }
  }
  attachSocket(head, 'socket_mouth', [0, -0.02, 0.24]);
  attachSocket(chest, 'socket_back', [0, 0.22, 0]);
  if (hasSaddle) attachSocket(s2, 'socket_saddle', [0, 0.22, 0]);
  return finalizeRig('TERRESTRE', root, bones, { profile: { ...profile } });
}

export function createWingedRig(profile = {}) {
  const { spineLen = 0.42, legHeight = 0.55, wingSpanHalf = 1.8, hasSaddle = false } = profile;
  const bones = {};
  const root = addBone('root', null, [0, legHeight, 0], bones);
  const pelvis = addBone('pelvis', root, [0, 0, 0], bones);
  const s1 = addBone('spine_01', pelvis, [0, 0.04, spineLen * 0.33], bones);
  const s2 = addBone('spine_02', s1, [0, 0.03, spineLen * 0.33], bones);
  const chest = addBone('chest', s2, [0, 0.02, spineLen * 0.34], bones);
  const n1 = addBone('neck_01', chest, [0, 0.14, 0.12], bones);
  const n2 = addBone('neck_02', n1, [0, 0.12, 0.12], bones);
  const head = addBone('head', n2, [0, 0.08, 0.14], bones);
  addBone('jaw', head, [0, -0.05, 0.14], bones);
  const t1 = addBone('tail_01', pelvis, [0, 0.02, -0.1], bones);
  const t2 = addBone('tail_02', t1, [0, 0, -0.25], bones);
  addBone('tail_fan', t2, [0, 0, -0.25], bones);
  for (const side of ['L', 'R']) {
    const dir = side === 'L' ? 1 : -1;
    const clav = addBone(`clavicle_${side}`, chest, [dir * 0.16, 0.06, 0.04], bones);
    const sh = addBone(`wing_shoulder_${side}`, clav, [dir * wingSpanHalf * 0.28, 0.05, 0], bones);
    const el = addBone(`wing_elbow_${side}`, sh, [dir * wingSpanHalf * 0.34, 0.02, -0.08], bones);
    const wr = addBone(`wing_wrist_${side}`, el, [dir * wingSpanHalf * 0.38, 0, 0.06], bones);
    addBone(`wing_tip_${side}`, wr, [dir * 0.25, -0.02, -0.15], bones);
    const thigh = addBone(`thigh_${side}`, pelvis, [dir * 0.16, -legHeight * 0.35, 0], bones);
    const shin = addBone(`shin_${side}`, thigh, [0, -legHeight * 0.35, -0.06], bones);
    addBone(`talon_${side}`, shin, [0, -legHeight * 0.3, 0.06], bones);
  }
  attachSocket(head, 'socket_mouth', [0, -0.02, 0.22]);
  attachSocket(chest, 'socket_back', [0, 0.2, -0.05]);
  if (hasSaddle) attachSocket(s2, 'socket_saddle', [0, 0.22, -0.05]);
  return finalizeRig('ALADO', root, bones, { profile: { ...profile } });
}

export function createAmorphousRig(profile = {}) {
  const { radius = 0.55, height = 0.7, lobeCount = 6, hasNucleus = true } = profile;
  if (!Number.isInteger(lobeCount) || lobeCount < 3) throw new RangeError('lobeCount deve ser inteiro >= 3.');
  const bones = {};
  const root = addBone('root', null, [0, 0, 0], bones);
  const core = addBone('core', root, [0, height * 0.45, 0], bones);
  addBone('apex', core, [0, height * 0.55, 0], bones);
  if (hasNucleus) addBone('nucleus', core, [0, 0, 0], bones);
  for (let i = 0; i < lobeCount; i++) {
    const angle = (i / lobeCount) * Math.PI * 2;
    const x = Math.sin(angle) * radius * 0.85;
    const z = Math.cos(angle) * radius * 0.85;
    const lobe = addBone(`lobe_${i}`, core, [x, -height * 0.15, z], bones);
    addBone(`lobe_tip_${i}`, lobe, [x * 0.25, -height * 0.15, z * 0.25], bones);
  }
  attachSocket(core, 'socket_core', [0, 0, 0]);
  attachSocket(core, 'socket_top', [0, height * 0.7, 0]);
  attachSocket(core, 'socket_front', [0, 0, radius * 1.1]);
  return finalizeRig('AMORFO', root, bones, { lobeCount, profile: { ...profile } });
}

export function createGelatinousCubeRig(profile = {}) {
  const { size = 1.2 } = profile;
  const h = size * 0.5;
  const bones = {};
  const root = addBone('root', null, [0, 0, 0], bones);
  const core = addBone('core', root, [0, h, 0], bones);
  addBone('nucleus', core, [0, 0, 0], bones);
  let idx = 0;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    addBone(`corner_${idx}`, core, [sx * h, sy * h, sz * h], bones);
    idx++;
  }
  attachSocket(core, 'socket_engulf', [0, 0, 0]);
  attachSocket(core, 'socket_top', [0, h, 0]);
  return finalizeRig('CUBO_GELATINOSO', root, bones, { size, profile: { ...profile } });
}

export function createHydraRig(profile = {}) {
  const { headCount = 3, spineLen = 0.8, legHeight = 0.75, neckSegments = 4, neckSegLen = 0.24 } = profile;
  if (!Number.isInteger(headCount) || headCount < 1) throw new RangeError('headCount deve ser inteiro >= 1.');
  if (!Number.isInteger(neckSegments) || neckSegments < 1) throw new RangeError('neckSegments deve ser inteiro >= 1.');
  const bones = {};
  const root = addBone('root', null, [0, legHeight, 0], bones);
  const pelvis = addBone('pelvis', root, [0, 0, 0], bones);
  const s1 = addBone('spine_01', pelvis, [0, 0.06, spineLen * 0.5], bones);
  const chest = addBone('chest', s1, [0, 0.08, spineLen * 0.5], bones);
  const t1 = addBone('tail_01', pelvis, [0, 0.04, -0.2], bones);
  const t2 = addBone('tail_02', t1, [0, -0.04, -0.45], bones);
  addBone('tail_03', t2, [0, -0.03, -0.45], bones);
  for (const side of ['L', 'R']) {
    const dir = side === 'L' ? 1 : -1;
    const uArm = addBone(`upperArm_${side}`, chest, [dir * 0.34, -legHeight * 0.35, 0.05], bones);
    const fArm = addBone(`forearm_${side}`, uArm, [0, -legHeight * 0.35, 0], bones);
    addBone(`paw_${side}`, fArm, [0, -legHeight * 0.3, 0.1], bones);
    const thigh = addBone(`thigh_${side}`, pelvis, [dir * 0.34, -legHeight * 0.38, -0.05], bones);
    const shin = addBone(`shin_${side}`, thigh, [0, -legHeight * 0.32, -0.1], bones);
    addBone(`foot_${side}`, shin, [0, -legHeight * 0.3, 0.12], bones);
  }
  for (let h = 0; h < headCount; h++) {
    const t = headCount === 1 ? 0 : (h / (headCount - 1)) * 2 - 1;
    let parent = addBone(`neck_${h}_01`, chest, [t * 0.28, 0.2, 0.15], bones);
    for (let seg = 2; seg <= neckSegments; seg++) {
      parent = addBone(`neck_${h}_0${seg}`, parent, [t * 0.04, neckSegLen, 0.08], bones);
    }
    const head = addBone(`head_${h}`, parent, [0, 0.1, 0.16], bones);
    addBone(`jaw_${h}`, head, [0, -0.06, 0.14], bones);
    attachSocket(head, `socket_mouth_${h}`, [0, -0.02, 0.26]);
  }
  return finalizeRig('HIDRA', root, bones, { headCount, profile: { ...profile } });
}

export function createMimicRig(profile = {}) {
  const { width = 0.8, height = 0.65, depth = 0.55 } = profile;
  const bones = {};
  const root = addBone('root', null, [0, 0, 0], bones);
  const body = addBone('body_base', root, [0, height * 0.35, 0], bones);
  const lid = addBone('lid_hinge', body, [0, height * 0.25, -depth * 0.5], bones);
  addBone('lid_front', lid, [0, 0, depth], bones);
  const tg1 = addBone('tongue_01', body, [0, 0.05, 0], bones);
  const tg2 = addBone('tongue_02', tg1, [0, 0.04, depth * 0.45], bones);
  const tg3 = addBone('tongue_03', tg2, [0, 0, depth * 0.45], bones);
  attachSocket(tg3, 'socket_tongue_tip', [0, 0, 0.12]);
  const legs = [['FL', width * 0.42, depth * 0.35], ['FR', -width * 0.42, depth * 0.35], ['BL', width * 0.42, -depth * 0.35], ['BR', -width * 0.42, -depth * 0.35]];
  for (const [tag, x, z] of legs) {
    const hip = addBone(`leg_hip_${tag}`, body, [x, -height * 0.15, z], bones);
    const knee = addBone(`leg_knee_${tag}`, hip, [0, -height * 0.2, 0], bones);
    addBone(`leg_foot_${tag}`, knee, [0, -height * 0.2, 0.05], bones);
  }
  attachSocket(body, 'socket_interior', [0, 0.05, 0]);
  return finalizeRig('MIMICO', root, bones, { profile: { ...profile } });
}
