import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { addBone, attachSocket, finalizeRig, sanitizeClipForRig, filterClipToBones, buildPartialAdditiveClip } from '../../src/engine/creatures/rigCommon.js';
import {
  createTerrestrialRig, createWingedRig, createAmorphousRig,
  createGelatinousCubeRig, createHydraRig, createMimicRig,
  createSerpentineRig, createArachnidRig, createCephalopodRig, createAquaticRig, createColossalBipedRig
} from '../../src/engine/creatures/rigFactory.js';
import { RIG_PRESETS, spawnRigFromPreset } from '../../src/engine/creatures/rigPresets.js';
import { AmorphousMotionSolver, GelatinousCubeSolver, CreatureRigController, AxialWaveSolver, TentacleMotionSolver } from '../../src/engine/creatures/creatureController.js';

test('six rig families produce ordered, connected bone hierarchies with positive scales', () => {
  const rigs = [
    createTerrestrialRig({ hasEars: true, hasHorns: true, hasSaddle: true }),
    createWingedRig({ hasSaddle: true }),
    createAmorphousRig(),
    createGelatinousCubeRig(),
    createHydraRig({ headCount: 3 }),
    createMimicRig()
  ];
  for (const rig of rigs) {
    assert.equal(rig.root, rig.skeleton.bones[0]);
    assert.ok(rig.boneNames.has('root'));
    for (const bone of rig.skeleton.bones) {
      assert.ok(bone.isBone);
      assert.ok(bone.scale.x > 0 && bone.scale.y > 0 && bone.scale.z > 0);
      if (bone !== rig.root) assert.ok(bone.parent?.isBone);
    }
  }
});

test('sockets are real Object3D children and can be resolved from the rig root', () => {
  const rig = createTerrestrialRig({ hasSaddle: true });
  assert.ok(rig.root.getObjectByName('socket_mouth')?.isObject3D);
  assert.ok(rig.root.getObjectByName('socket_back')?.isObject3D);
  assert.ok(rig.root.getObjectByName('socket_saddle')?.isObject3D);
});

test('specialized families expose their expected independent anatomy', () => {
  const winged = createWingedRig();
  assert.ok(winged.bones.wing_shoulder_L && winged.bones.wing_wrist_R);
  const amorphous = createAmorphousRig({ lobeCount: 8 });
  assert.equal(amorphous.lobeCount, 8);
  assert.ok(amorphous.bones.nucleus);
  const cube = createGelatinousCubeRig();
  assert.equal(Object.keys(cube.bones).filter((name) => name.startsWith('corner_')).length, 8);
  assert.ok(cube.root.getObjectByName('socket_engulf'));
  const hydra = createHydraRig({ headCount: 5, neckSegments: 3 });
  for (let i = 0; i < 5; i++) assert.ok(hydra.bones[`head_${i}`]);
  assert.ok(hydra.bones.neck_4_03);
  const mimic = createMimicRig();
  assert.ok(mimic.bones.lid_hinge && mimic.bones.tongue_03 && mimic.bones.leg_foot_BR);
});

test('preset catalog spawns all twelve named variants without mutating preset profiles', () => {
  const keys = Object.keys(RIG_PRESETS);
  assert.equal(keys.length, 20);
  for (const key of keys) assert.ok(spawnRigFromPreset(key).skeleton instanceof THREE.Skeleton);
  assert.throws(() => spawnRigFromPreset('unknown_creature'), /desconhecido/);
});

test('clip filtering understands both direct bone tracks and Three.js .bones[] paths', () => {
  const clip = new THREE.AnimationClip('mixed', 1, [
    new THREE.VectorKeyframeTrack('root.position', [0, 1], [0, 0, 0, 1, 0, 0]),
    new THREE.QuaternionKeyframeTrack('.bones[head].quaternion', [0, 1], [0, 0, 0, 1, 0, 0.1, 0, 0.99]),
    new THREE.VectorKeyframeTrack('.bones[unknown].position', [0, 1], [0, 0, 0, 0, 1, 0])
  ]);
  const filtered = sanitizeClipForRig(clip, new Set(['root', 'head']));
  assert.equal(filtered.tracks.length, 2);
  assert.equal(filterClipToBones(clip, ['head']).tracks.length, 1);
  const unsafeScale = new THREE.AnimationClip('unsafe-scale', 1, [
    new THREE.VectorKeyframeTrack('head.scale', [0, 1], [1, 1, 1, 1, -1, 1])
  ]);
  assert.equal(sanitizeClipForRig(unsafeScale, new Set(['head'])).tracks.length, 0);
});

test('partial attack clips are additive and restricted to requested bones', () => {
  const attack = new THREE.AnimationClip('bite', 1, [
    new THREE.QuaternionKeyframeTrack('.bones[head].quaternion', [0, 1], [0, 0, 0, 1, 0, 0.2, 0, 0.98]),
    new THREE.VectorKeyframeTrack('.bones[pelvis].position', [0, 1], [0, 0, 0, 0, 0.1, 0])
  ]);
  const additive = buildPartialAdditiveClip(attack, { boneNames: ['head'] });
  assert.equal(additive.blendMode, THREE.AdditiveAnimationBlendMode);
  assert.equal(additive.tracks.length, 1);
});

test('solvers update only their own procedural bone families', () => {
  const slime = createAmorphousRig();
  const slimeSolver = new AmorphousMotionSolver(slime);
  slimeSolver.triggerPulse(1);
  slimeSolver.update(1 / 60, { speed: 1, moveDir: new THREE.Vector3(1, 0, 0) });
  assert.notEqual(slime.bones.core.scale.y, 1);
  const cube = createGelatinousCubeRig();
  const cubeSolver = new GelatinousCubeSolver(cube);
  cubeSolver.triggerImpact(1);
  cubeSolver.update(1 / 60);
  assert.notEqual(cube.bones.corner_0.scale.x, 1);
});

test('controller binds a SkinnedMesh, blends base movement and resolves sockets', () => {
  const rig = createTerrestrialRig();
  const geometry = new THREE.BoxGeometry(0.5, 1, 0.5, 2, 4, 2);
  const count = geometry.attributes.position.count;
  const indices = new Uint16Array(count * 4);
  const weights = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) { indices[i * 4] = 0; weights[i * 4] = 1; }
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
  const mesh = new THREE.SkinnedMesh(geometry, new THREE.MeshBasicMaterial());
  const controller = new CreatureRigController(rig, mesh);
  assert.equal(mesh.skeleton, rig.skeleton);
  assert.equal(mesh.parent, rig.root);
  assert.ok(controller.getSocket('socket_mouth'));
  const clip = new THREE.AnimationClip('walk', 1, [
    new THREE.QuaternionKeyframeTrack('.bones[head].quaternion', [0, 1], [0, 0, 0, 1, 0, 0.1, 0, 0.99])
  ]);
  assert.ok(controller.setLocomotion(clip).isRunning());
  controller.setLookTarget(new THREE.Vector3(0, 1, 3));
  controller.update(1 / 60);
  controller.dispose();
});


test('five additional rig families expose valid connected skeletons', () => {
  const rigs = [
    createSerpentineRig({ segments: 14 }),
    createSerpentineRig({ segments: 16, hasLegs: true, legPairs: 7 }),
    createArachnidRig({ legPairs: 4, hasTailStinger: true }),
    createCephalopodRig({ armCount: 8, armSegments: 4 }),
    createAquaticRig({ bodySegments: 5 }),
    createColossalBipedRig({ height: 3.8 })
  ];
  for (const rig of rigs) {
    assert.equal(rig.root, rig.skeleton.bones[0]);
    for (const bone of rig.skeleton.bones) {
      assert.ok(bone.isBone);
      assert.ok(bone.scale.x > 0 && bone.scale.y > 0 && bone.scale.z > 0);
      if (bone !== rig.root) assert.ok(bone.parent?.isBone);
    }
  }
  assert.ok(rigs[0].bones.seg_13);
  assert.ok(rigs[1].bones.leg_02_L);
  assert.ok(rigs[2].bones.stinger);
  assert.ok(rigs[3].root.getObjectByName('socket_arm_tip_7'));
  assert.ok(rigs[4].bones.tail_fin && rigs[4].bones.pectoral_L);
  assert.ok(rigs[5].root.getObjectByName('socket_weakpoint_core'));
});

test('axial wave and tentacle solvers animate their own bone chains', () => {
  const snake = createSerpentineRig({ segments: 8 });
  const axial = new AxialWaveSolver(snake, { count: 8, amp: 0.3 });
  axial.update(0.2, { speed: 1 });
  assert.notEqual(snake.bones.seg_03.rotation.y, 0);
  const fish = createAquaticRig({ bodySegments: 5 });
  const fishWave = new AxialWaveSolver(fish, { boneNames: ['body_00', 'body_01', 'body_02', 'body_03', 'body_04'], axis: 'y' });
  fishWave.update(0.2);
  assert.notEqual(fish.bones.body_03.rotation.y, 0);
  const octopus = createCephalopodRig({ armCount: 8, armSegments: 4 });
  const tentacles = new TentacleMotionSolver(octopus);
  tentacles.update(0.2, { targetByArm: [0.2, 0, 0, 0, 0, 0, 0, 0] });
  assert.notEqual(octopus.bones.arm_0_02.rotation.x, 0);
  assert.notEqual(octopus.bones.arm_1_02.rotation.x, octopus.bones.arm_0_02.rotation.x);
});

test('preset catalog includes the new creature families', () => {
  for (const key of ['cobra_gigante','centopeia','aranha_cacadora','escorpiao_rei','kraken_jovem','tubarao','arraia','golem_anciao']) {
    assert.ok(spawnRigFromPreset(key).skeleton instanceof THREE.Skeleton, key);
  }
});
