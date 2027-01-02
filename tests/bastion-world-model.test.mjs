import test from 'node:test';
import assert from 'node:assert/strict';
import bastionMap from '../assets/sprites/world/maps/bastion_of_aether.json' with { type: 'json' };
import { BASTION_WORLD_MODEL, createBastionWorldModel } from '../src/three/bastion-world-model.mjs';

test('converte a planta XY em coordenadas Three.js XZ sem alterar metros', () => {
  const infirmary = BASTION_WORLD_MODEL.getAnchor('infirmary');
  assert.deepEqual(infirmary, { x: -44, y: 0, z: 30 });
  assert.equal(BASTION_WORLD_MODEL.units, 'meters');
  assert.equal(BASTION_WORLD_MODEL.metersPerLegacyUnit, 0.25);
});

test('preserva portão sudoeste, cinco segmentos e quatro torres do perímetro', () => {
  const perimeter = BASTION_WORLD_MODEL.perimeter;
  assert.equal(perimeter.closed, true);
  assert.equal(perimeter.gate.side, 'southwest');
  assert.equal(perimeter.gate.width, 12);
  assert.equal(perimeter.wallSegments.length, 5);
  assert.equal(perimeter.watchtowers.length, 4);
  assert.deepEqual(perimeter.watchtowers.map(item => item.id), [
    'watchtower_nw','watchtower_ne','watchtower_se','watchtower_sw'
  ]);
});

test('expõe todas as instalações e os residentes com anchors espaciais', () => {
  assert.equal(BASTION_WORLD_MODEL.locations.length, 19);
  assert.equal(BASTION_WORLD_MODEL.residents.length, 11);
  for (const item of [...BASTION_WORLD_MODEL.locations,...BASTION_WORLD_MODEL.residents]) {
    assert.ok(Number.isFinite(item.position.x));
    assert.ok(Number.isFinite(item.position.z));
  }
  assert.deepEqual(BASTION_WORLD_MODEL.getAnchor('saelen'), { x: -37.5, y: 0, z: -23.75 });
});

test('recusa planta sem quatro torres ou com identificadores duplicados', () => {
  const missingTower = structuredClone(bastionMap);
  missingTower.perimeter.watchtowers.pop();
  assert.throws(() => createBastionWorldModel(missingTower), /quatro torres/);
  const duplicate = structuredClone(bastionMap);
  duplicate.perimeter.watchtowers[1].id = duplicate.perimeter.watchtowers[0].id;
  assert.throws(() => createBastionWorldModel(duplicate), /Identificador duplicado/);
});
