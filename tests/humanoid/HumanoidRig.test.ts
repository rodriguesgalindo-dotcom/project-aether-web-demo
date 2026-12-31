import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { HumanoidRig } from '../../src/engine/humanoid/HumanoidRig';
import { SPRITE_CONTRACT } from '../../src/engine/humanoid/animationContract';

function makeTexture(): THREE.DataTexture {
  const data = new Uint8Array([255, 255, 255, 255]);
  const texture = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  texture.needsUpdate = true;
  return texture;
}

function makeRig(id = 'test-humanoid', heightScale = 1): HumanoidRig {
  return new HumanoidRig({ id, texture: makeTexture(), heightScale });
}

test('creates a bottom-center rig with its feet on the world ground plane', () => {
  const rig = makeRig();
  assert.equal(rig.root.position.y, 0);
  assert.equal(rig.skin.mesh.userData.pivot, 'bottom-center');
  assert.equal(rig.skin.mesh.position.y, 0);
  assert.equal(rig.skin.mesh.geometry.boundingBox, null);
  rig.dispose();
});

test('heightScale changes only the visual skin and its head anchor', () => {
  const rig = makeRig('scaled', 1);
  const rootBefore = rig.root.scale.clone();
  assert.deepEqual(rootBefore.toArray(), [1, 1, 1]);
  rig.setHeightScale(1.25);
  assert.deepEqual(rig.root.scale.toArray(), [1.25, 1.25, 1.25]);
  assert.deepEqual(rig.skin.mesh.scale.toArray(), [1, 1, 1]);
  assert.equal(rig.root.position.y, 0);
  rig.root.updateMatrixWorld(true);
  const headAnchorWorld = new THREE.Vector3();
  rig.headAnchor.getWorldPosition(headAnchorWorld);
  assert.equal(headAnchorWorld.y, (SPRITE_CONTRACT.baseHeight + 0.25) * 1.25);
  rig.dispose();
});

test('ground positioning always preserves y=0 and rejects non-finite coordinates', () => {
  const rig = makeRig();
  rig.setGroundPosition(12, -4);
  assert.deepEqual(rig.root.position.toArray(), [12, 0, -4]);
  assert.throws(() => rig.setGroundPosition(Number.NaN, 0), TypeError);
  assert.throws(() => rig.setGroundPosition(0, Number.POSITIVE_INFINITY), TypeError);
  rig.root.position.y = 9;
  rig.update(1 / 60);
  assert.equal(rig.root.position.y, 0);
  rig.dispose();
});

test('walk advances frames and looping clips wrap to frame zero', () => {
  const rig = makeRig();
  rig.setState('walk');
  rig.update(0.11);
  assert.equal(rig.getState(), 'walk');
  assert.equal(rig.getFrameIndex(), 1);
  rig.update(0.71);
  assert.equal(rig.getFrameIndex(), 0);
  rig.dispose();
});

test('attack and hurt return to idle after their non-looping clips finish', () => {
  const rig = makeRig();
  rig.setState('attack');
  rig.update(0.51);
  assert.equal(rig.getState(), 'idle');
  assert.equal(rig.getFrameIndex(), 0);
  rig.setState('hurt');
  rig.update(0.39);
  assert.equal(rig.getState(), 'idle');
  assert.equal(rig.getFrameIndex(), 0);
  rig.dispose();
});

test('death is terminal and remains on its final frame', () => {
  const rig = makeRig();
  rig.setState('death');
  rig.update(1.1);
  assert.equal(rig.getState(), 'death');
  assert.equal(rig.getFrameIndex(), 7);
  rig.setState('idle');
  assert.equal(rig.getState(), 'death');
  rig.update(2);
  assert.equal(rig.getFrameIndex(), 7);
  rig.dispose();
});

test('facing changes preserve the current state and frame', () => {
  const rig = makeRig();
  rig.setState('run');
  rig.update(0.08);
  const frame = rig.getFrameIndex();
  rig.setFacingLeft(true);
  assert.equal(rig.getFacingLeft(), true);
  assert.equal(rig.getState(), 'run');
  assert.equal(rig.getFrameIndex(), frame);
  rig.dispose();
});

test('skin instances clone textures but share immutable plane geometry', () => {
  const a = makeRig('a');
  const b = makeRig('b');
  assert.notEqual(a.skin.material.map, b.skin.material.map);
  assert.equal(a.skin.mesh.geometry, b.skin.mesh.geometry);
  a.dispose();
  b.dispose();
});

test('UV selection stays within the declared atlas grid, including horizontal flip', () => {
  const rig = makeRig();
  const texture = rig.skin.material.map!;
  rig.skin.applyFrame(2, 3, false);
  assert.deepEqual(texture.repeat.toArray(), [1 / 8, 1 / 6]);
  assert.deepEqual(texture.offset.toArray(), [2 / 8, 1 - 4 / 6]);
  rig.skin.applyFrame(2, 3, true);
  assert.deepEqual(texture.repeat.toArray(), [-1 / 8, 1 / 6]);
  assert.deepEqual(texture.offset.toArray(), [3 / 8, 1 - 4 / 6]);
  assert.throws(() => rig.skin.applyFrame(8, 0), RangeError);
  assert.throws(() => rig.skin.applyFrame(0, 6), RangeError);
  rig.dispose();
});

test('rejects invalid scale and prevents use after disposal', () => {
  assert.throws(() => makeRig('invalid-scale', 0), RangeError);
  const rig = makeRig();
  rig.dispose();
  assert.throws(() => rig.update(0.016), /descartado/);
  assert.throws(() => rig.setHeightScale(1.1), /descartado/);
  assert.throws(() => rig.skin.applyFrame(0, 0), /descartada/);
});

test('binds a weighted SkinnedMesh to the same skeleton that drives humanoid poses', () => {
  const rig = makeRig('bound-skin');
  assert.equal(rig.skin.mesh.isSkinnedMesh, true);
  assert.equal(rig.skin.mesh.skeleton, rig.skeleton.skeleton);
  assert.equal(rig.skin.mesh.userData.skeletonBound, true);
  const indices = rig.skin.mesh.geometry.getAttribute('skinIndex');
  const weights = rig.skin.mesh.geometry.getAttribute('skinWeight');
  assert.ok(indices.count > 400);
  assert.equal(weights.count, indices.count);
  for (let i = 0; i < weights.count; i++) {
    const sum = weights.getX(i) + weights.getY(i) + weights.getZ(i) + weights.getW(i);
    assert.ok(Math.abs(sum - 1) < 1e-5);
  }
  const before = rig.skeleton.getBone('thigh.L').rotation.x;
  rig.setState('walk');
  rig.update(0.12);
  assert.notEqual(rig.skeleton.getBone('thigh.L').rotation.x, before);
  rig.dispose();
});
