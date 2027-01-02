import test from 'node:test';
import assert from 'node:assert/strict';
import { createBastionCollisionRuntime } from '../src/gameplay/bastion-collision-runtime.mjs';

const collision = createBastionCollisionRuntime();

test('keeps the infirmary arrival position inside the palisade', () => {
  const result = collision.constrain(-176, 120);
  assert.equal(result.collided, false);
  assert.deepEqual({ x: result.x, y: result.y }, { x: -176, y: 120 });
});

test('blocks passage through north, east, south and west palisade segments', () => {
  for (const [x, y] of [[0, -380], [450, 0], [0, 380], [-450, 0]]) {
    const result = collision.constrain(x, y);
    assert.equal(result.collided, true);
    assert.ok(Math.hypot(result.x - x, result.y - y) > 0);
  }
});

test('preserves the canonical 12m southwest gate opening', () => {
  const result = collision.constrain(-450, 117);
  assert.equal(result.collided, false);
  assert.deepEqual({ x: result.x, y: result.y }, { x: -450, y: 117 });
});
