import { BASTION_WORLD_MODEL } from '../three/bastion-world-model.mjs';

function nearestPoint(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared)) : 0;
  return { x: ax + dx * t, y: ay + dy * t, t };
}

/**
 * Keeps the player on the inside of the approved Bastion palisade.
 * Coordinates are the legacy runtime units (four per map meter).
 * The southwest gate is naturally open because the canonical map has no
 * wall segment across its 12m doorway.
 */
export function createBastionCollisionRuntime(model = BASTION_WORLD_MODEL, { radiusMeters = 3 } = {}) {
  if (!model?.perimeter?.wallSegments || !Number.isFinite(model.metersPerLegacyUnit) || model.metersPerLegacyUnit <= 0) {
    throw new TypeError('Modelo espacial inválido para colisões do Bastião.');
  }
  if (!Number.isFinite(radiusMeters) || radiusMeters <= 0) throw new TypeError('Raio de colisão inválido.');
  const unitsPerMeter = 1 / model.metersPerLegacyUnit;
  const radius = radiusMeters * unitsPerMeter;
  const walls = model.perimeter.wallSegments.map(segment => {
    const ax = segment.from.x * unitsPerMeter, ay = segment.from.z * unitsPerMeter;
    const bx = segment.to.x * unitsPerMeter, by = segment.to.z * unitsPerMeter;
    const dx = bx - ax, dy = by - ay, length = Math.hypot(dx, dy) || 1;
    let nx = -dy / length, ny = dx / length;
    const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5;
    if ((-mx) * nx + (-my) * ny < 0) { nx = -nx; ny = -ny; }
    return Object.freeze({ ax, ay, bx, by, nx, ny, length });
  });

  function constrain(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError('Posição do jogador inválida.');
    let px = x, py = y, collided = false;
    for (let pass = 0; pass < 2; pass++) {
      for (const wall of walls) {
        const closest = nearestPoint(px, py, wall.ax, wall.ay, wall.bx, wall.by);
        const dx = px - closest.x, dy = py - closest.y;
        const distance = Math.hypot(dx, dy);
        if (distance >= radius) continue;
        const signedInside = dx * wall.nx + dy * wall.ny;
        if (signedInside >= radius) continue;
        const withinSegment = closest.t > 0 && closest.t < 1;
        if (withinSegment) {
          const push = radius - signedInside;
          px += wall.nx * push;
          py += wall.ny * push;
        } else if (distance > 1e-6) {
          const push = radius - distance;
          px += dx / distance * push;
          py += dy / distance * push;
        } else {
          px += wall.nx * radius;
          py += wall.ny * radius;
        }
        collided = true;
      }
    }
    return Object.freeze({ x: px, y: py, collided });
  }

  return Object.freeze({ radiusMeters, radiusRuntimeUnits: radius, constrain });
}
