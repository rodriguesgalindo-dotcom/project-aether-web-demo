import test from 'node:test';
import assert from 'node:assert/strict';
import { runtimeToBastionMeters } from '../src/three/bastion-runtime-coordinates.mjs';

test('converte posição legada para metros do mapa sem trocar os eixos', () => {
  assert.deepEqual(runtimeToBastionMeters({ x: -176, y: 120 }), { x: -44, z: 30 });
  assert.deepEqual(runtimeToBastionMeters({ x: 0, y: 0 }), { x: 0, z: 0 });
});

test('rejeita posições inválidas antes de projetar o jogador na câmera', () => {
  assert.throws(() => runtimeToBastionMeters({ x: NaN, y: 2 }), /inválida/);
  assert.throws(() => runtimeToBastionMeters(null), /inválida/);
});
