import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { HumanoidSkeleton, type HumanoidAction } from '../../src/engine/humanoid/HumanoidSkeleton.ts';

test('anatomical humanoid rig exposes joint chains and facial controls', () => {
  const rig = new HumanoidSkeleton('anatomy-review');
  const expected = [
    'pelvis','spine','chest','neck','head',
    'clavicle.L','shoulder.L','upperArm.L','forearm.L','hand.L',
    'clavicle.R','shoulder.R','upperArm.R','forearm.R','hand.R',
    'thigh.L','shin.L','foot.L','toe.L','thigh.R','shin.R','foot.R','toe.R',
    'jaw','eye.L','eye.R','brow.L','brow.R'
  ];
  for (const name of expected) {
    const bone = rig.bones[name as keyof typeof rig.bones];
    assert.ok(bone?.isBone, name);
    assert.ok(bone.parent?.isBone, name + ' parent');
  }
  assert.equal(rig.skeleton.bones.length, expected.length + 1);
  assert.equal(rig.skeleton.bones[0].name, 'root');
  assert.equal(rig.root.userData.anchor, 'bottom-center');
  assert.equal(rig.root.userData.anatomyVersion, 2);
});

test('reference action poses drive distinct joint groups without changing the legacy sprite atlas', () => {
  const rig = new HumanoidSkeleton('action-review');
  const actions: HumanoidAction[] = ['idle','walk','run','attack','hurt','death','cast','sit','sleep','eat','evolve','victory','defeat'];
  for (const action of actions) {
    rig.updatePose({ state: action, time: .75, speed: 1 });
    for (const bone of Object.values(rig.bones)) {
      assert.ok(Number.isFinite(bone.rotation.x) && Number.isFinite(bone.rotation.y) && Number.isFinite(bone.rotation.z), action);
    }
  }
  rig.updatePose({ state: 'sit', time: 0 });
  assert.notEqual(rig.bones['thigh.L'].rotation.x, 0);
  rig.updatePose({ state: 'cast', time: 0 });
  assert.notEqual(rig.bones['upperArm.L'].rotation.x, 0);
  assert.notEqual(rig.bones['upperArm.R'].rotation.x, 0);
  assert.ok(rig.skeleton instanceof THREE.Skeleton);
});

test('facial expression controls remain independent from body action poses', () => {
  const rig = new HumanoidSkeleton('face-review');
  rig.setExpression('focused');
  assert.equal(rig.getExpression(), 'focused');
  assert.notEqual(rig.bones['brow.L'].rotation.x, 0);
  rig.updatePose({ state: 'walk', time: 1 });
  assert.notEqual(rig.bones['brow.L'].rotation.x, 0);
  rig.setExpression('sleepy');
  assert.notEqual(rig.bones['eye.L'].rotation.x, 0);
  assert.equal(rig.getExpression(), 'sleepy');
});

test('HumanoidRig exposes new poses without changing legacy sprite state', async () => {
  const { HumanoidRig } = await import('../../src/engine/humanoid/HumanoidRig.ts');
  const rig = new HumanoidRig({ id: 'api-review', texture: new THREE.Texture() });
  rig.setPose('sit');
  assert.equal(rig.getState(), 'idle');
  rig.update(1 / 60);
  assert.notEqual(rig.skeleton.bones['thigh.L'].rotation.x, 0);
  rig.setExpression('joy');
  assert.equal(rig.getExpression(), 'joy');
  rig.clearPose();
  assert.equal(rig.getState(), 'idle');
  assert.equal(rig.getExpression(), 'joy');
  rig.dispose();
});

test('weighted skin uses four normalized influences and applies height scale once', async () => {
  const { HumanoidRig } = await import('../../src/engine/humanoid/HumanoidRig.ts');
  const rig = new HumanoidRig({ id: 'weight-audit', texture: new THREE.Texture(), heightScale: 1.25 });
  const indices = rig.skin.mesh.geometry.getAttribute('skinIndex');
  const weights = rig.skin.mesh.geometry.getAttribute('skinWeight');
  assert.equal(indices.itemSize, 4);
  assert.equal(weights.itemSize, 4);
  assert.equal(weights.count, indices.count);
  for (let i=0;i<weights.count;i++) {
    const sum=weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i);
    assert.ok(Math.abs(sum-1)<1e-5, 'vertex '+i+' weight sum='+sum);
    for (const value of [weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)]) {
      assert.ok(Number.isFinite(value) && value>=0);
    }
  }
  assert.equal(rig.skin.mesh.scale.x,1);
  assert.equal(rig.skin.mesh.scale.y,1);
  assert.equal(rig.root.scale.x,1.25);
  assert.equal(rig.skeleton.root.scale.x,1);
  rig.setHeightScale(1.5);
  assert.equal(rig.skin.mesh.scale.x,1);
  assert.equal(rig.root.scale.x,1.5);
  assert.equal(rig.skeleton.root.scale.x,1);
  rig.dispose();
});

test('GLB rig validator accepts normalized real skinning and rejects missing bones or invalid weights', async () => {
  const { validateRigScene } = await import('../../src/three/RigLoader.ts');
  const scene = new THREE.Group();
  const root = new THREE.Bone(); root.name = 'root';
  const pelvis = new THREE.Bone(); pelvis.name = 'pelvis'; pelvis.position.y = .5; root.add(pelvis);
  scene.add(root); scene.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton([root,pelvis]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0, .1,.2,0, .2,.3,0],3));
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute([0,1,0,0, 0,1,0,0, 0,1,0,0],4));
  geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute([.5,.5,0,0, .25,.75,0,0, 1,0,0,0],4));
  const mesh = new THREE.SkinnedMesh(geometry,new THREE.MeshBasicMaterial());
  mesh.bind(skeleton);
  scene.add(mesh);
  validateRigScene(scene,{requiredBones:['root','pelvis'],requireSkinnedMesh:true});
  assert.throws(()=>validateRigScene(scene,{requiredBones:['root','pelvis','head']}),/missing required rig bones/i);
  const weights=geometry.getAttribute('skinWeight') as THREE.BufferAttribute;
  weights.setXYZW(0,.2,.2,0,0);
  assert.throws(()=>validateRigScene(scene,{requireSkinnedMesh:true}),/not normalized/i);
});

test('weighted humanoid mesh vertices follow articulated limb motion', async () => {
  const { HumanoidRig } = await import('../../src/engine/humanoid/HumanoidRig.ts');
  const rig = new HumanoidRig({ id: 'deformation-audit', texture: new THREE.Texture() });
  const mesh = rig.skin.mesh;
  const position = mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
  mesh.updateMatrixWorld(true);
  mesh.skeleton.update();
  const before = new THREE.Vector3();
  const after = new THREE.Vector3();
  let moved = false;
  for (let i=0;i<position.count;i++) {
    before.fromBufferAttribute(position,i);
    after.copy(before);
    mesh.applyBoneTransform(i,after);
    if (after.distanceTo(before)>1e-5) { moved=true; break; }
  }
  rig.skeleton.updatePose({state:'walk',time:.37,speed:1});
  rig.skeleton.root.updateMatrixWorld(true);
  mesh.updateMatrixWorld(true);
  mesh.skeleton.update();
  let deformed = false;
  for (let i=0;i<position.count;i++) {
    before.fromBufferAttribute(position,i);
    after.copy(before);
    mesh.applyBoneTransform(i,after);
    if (after.distanceTo(before)>1e-4) { deformed=true; break; }
  }
  assert.equal(moved,false,'bind pose should preserve original vertex positions');
  assert.equal(deformed,true,'walking pose should deform weighted vertices');
  rig.dispose();
});
