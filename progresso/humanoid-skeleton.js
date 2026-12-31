import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

/**
 * Lightweight runtime binding for the campfire scene. The canonical skin texture
 * is applied to a subdivided SkinnedMesh; the bone hierarchy deforms that mesh.
 * This is a 2D-facing skin surface with real skeletal deformation, not a volumetric
 * final character model. The production HumanoidRig owns the shared typed rig.
 */
export function createCampfireHumanoid({ id, texture, material, height = 3, width = 3 * 336 / 378 }) {
  const root = new THREE.Group();
  root.name = `humanoid:${id}`;
  const bones = {};
  const rootBone = new THREE.Bone();
  rootBone.name = 'root';
  root.add(rootBone);
  const addBone = (name, parent, x, y, z = 0) => {
    const bone = new THREE.Bone();
    bone.name = name;
    bone.position.set(x, y, z);
    parent.add(bone);
    bones[name] = bone;
    return bone;
  };
  const pelvis = addBone('pelvis', rootBone, 0, height * .49);
  const spine = addBone('spine', pelvis, 0, height * .075);
  const chest = addBone('chest', spine, 0, height * .12);
  const neck = addBone('neck', chest, 0, height * .13);
  addBone('head', neck, 0, height * .085);
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    const shoulder = addBone(`shoulder.${side}`, chest, sign * width * .15, height * .07);
    const upperArm = addBone(`upperArm.${side}`, shoulder, sign * width * .12, 0);
    const forearm = addBone(`forearm.${side}`, upperArm, sign * width * .14, 0);
    addBone(`hand.${side}`, forearm, sign * width * .11, 0);
    const thigh = addBone(`thigh.${side}`, pelvis, sign * width * .075, -height * .055);
    const shin = addBone(`shin.${side}`, thigh, 0, -height * .22);
    addBone(`foot.${side}`, shin, 0, -height * .215, height * .035);
  }

  const geometry = new THREE.PlaneGeometry(width, height, 18, 36);
  const position = geometry.getAttribute('position');
  const indices = new Uint16Array(position.count * 4);
  const weights = new Float32Array(position.count * 4);
  const boneNames = Object.keys(bones);
  root.updateMatrixWorld(true);
  const samples = boneNames.map((name, index) => {
    const p = new THREE.Vector3();
    bones[name].getWorldPosition(p);
    return { name, index, x: p.x, y: p.y };
  });
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i) + height / 2;
    const armRegion = Math.abs(x) > width * .24 && y > height * .48 && y < height * .84;
    const legRegion = y < height * .48;
    const nearest = samples.map(b => {
      let penalty = 0;
      const arm = /shoulder|upperArm|forearm|hand/.test(b.name);
      const leg = /thigh|shin|foot/.test(b.name);
      if (arm && !armRegion) penalty += height * .38;
      if (leg && !legRegion) penalty += height * .38;
      if (b.name === 'head' && y < height * .78) penalty += height * .45;
      return { index: b.index, distance: Math.hypot(x - b.x, y - b.y) + penalty };
    }).sort((a, b) => a.distance - b.distance).slice(0, 2);
    const raw = nearest.map(v => 1 / Math.max(.035, v.distance) ** 2);
    const total = raw[0] + raw[1];
    nearest.forEach((v, j) => {
      indices[i * 4 + j] = v.index;
      weights[i * 4 + j] = raw[j] / total;
    });
  }
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));

  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.name = `skinned-canonical-skin:${id}`;
  mesh.position.y = height / 2;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  root.add(mesh);
  root.updateMatrixWorld(true);
  mesh.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(Object.values(bones));
  skeleton.calculateInverses();
  mesh.bind(skeleton, mesh.matrixWorld);
  mesh.userData.skeletonBound = true;
  mesh.userData.weightedVertices = position.count;

  const pose = (state, time, speed = 1) => {
    const moving = state === 'walk' || state === 'run';
    const amplitude = state === 'run' ? .48 : .34;
    const phase = moving ? time * (state === 'run' ? 10 : 7.2) * Math.max(.35, speed) : 0;
    const left = moving ? Math.sin(phase) * amplitude : 0;
    const right = -left;
    bones['thigh.L'].rotation.z = left;
    bones['thigh.R'].rotation.z = right;
    bones['shin.L'].rotation.z = Math.max(0, -left) * .7;
    bones['shin.R'].rotation.z = Math.max(0, -right) * .7;
    bones['upperArm.L'].rotation.z = right * .7;
    bones['upperArm.R'].rotation.z = left * .7;
    bones['forearm.L'].rotation.z = -.08;
    bones['forearm.R'].rotation.z = -.08;
    bones.spine.rotation.z = state === 'idle' ? Math.sin(time * 1.7) * .008 : 0;
    if (state === 'attack') {
      bones['upperArm.R'].rotation.z = -1.0;
      bones['forearm.R'].rotation.z = -.8;
      bones.spine.rotation.z = -.08;
    } else if (state === 'hurt') {
      bones.spine.rotation.z = .1;
    } else if (state === 'death') {
      bones.spine.rotation.z = .7;
      bones['thigh.L'].rotation.z = -.5;
      bones['thigh.R'].rotation.z = -.5;
    }
    root.updateMatrixWorld(true);
    skeleton.update();
  };
  return {
    root, mesh, skeleton, bones, geometry,
    setPose: pose,
    dispose() { root.removeFromParent(); geometry.dispose(); material.dispose(); texture.dispose(); skeleton.dispose(); }
  };
}
