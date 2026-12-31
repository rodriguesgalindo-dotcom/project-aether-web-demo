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
  assert.equal(rig.skeleton.bones.length, expected.length);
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
  assert.equal(rig.skeleton.root.scale.x,1.25);
  rig.setHeightScale(1.5);
  assert.equal(rig.skin.mesh.scale.x,1);
  assert.equal(rig.skeleton.root.scale.x,1.5);
  rig.dispose();
});
