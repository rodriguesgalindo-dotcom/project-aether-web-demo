import { BASTION_WORLD_MODEL } from '../three/bastion-world-model.mjs';

/**
 * Axis-aligned perimeter collision for the approved Bastion map.
 * Runtime coordinates use four legacy units per map meter.
 * The southwest 12m gate remains traversable; all other wall sides block.
 */
export function createBastionCollisionRuntime(model = BASTION_WORLD_MODEL, { radiusMeters = 3 } = {}) {
  if (!model?.perimeter?.wallSegments?.length || !Number.isFinite(model.metersPerLegacyUnit) || model.metersPerLegacyUnit <= 0) {
    throw new TypeError('Modelo espacial inválido para colisões do Bastião.');
  }
  if (!Number.isFinite(radiusMeters) || radiusMeters <= 0) throw new TypeError('Raio de colisão inválido.');
  const unitsPerMeter = 1 / model.metersPerLegacyUnit;
  const radius = radiusMeters * unitsPerMeter;
  const xs = model.perimeter.wallSegments.flatMap(wall => [wall.from.x, wall.to.x]);
  const zs = model.perimeter.wallSegments.flatMap(wall => [wall.from.z, wall.to.z]);
  const west = Math.min(...xs) * unitsPerMeter;
  const east = Math.max(...xs) * unitsPerMeter;
  const north = Math.min(...zs) * unitsPerMeter;
  const south = Math.max(...zs) * unitsPerMeter;
  const gateX = model.perimeter.gate.center.x * unitsPerMeter;
  const gateZ = model.perimeter.gate.center.z * unitsPerMeter;
  const gateHalfWidth = model.perimeter.gate.width * unitsPerMeter * 0.5 - radius;

  function constrain(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError('Posição do jogador inválida.');
    let px = x, py = y;
    py = Math.max(north + radius, Math.min(south - radius, py));
    px = Math.min(east - radius, px);
    const insideGateCorridor = Math.abs(py - gateZ) <= Math.max(0, gateHalfWidth);
    if (!insideGateCorridor) px = Math.max(west + radius, px);
    const collided = Math.abs(px - x) > 1e-9 || Math.abs(py - y) > 1e-9;
    return Object.freeze({ x: px, y: py, collided });
  }

  return Object.freeze({
    radiusMeters, radiusRuntimeUnits: radius,
    gate: Object.freeze({ x: gateX, y: gateZ, halfWidth: Math.max(0, gateHalfWidth) }),
    bounds: Object.freeze({ west, east, north, south }),
    constrain
  });
}
