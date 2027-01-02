import bastionMap from '../../assets/sprites/world/maps/bastion_of_aether.json' with { type: 'json' };

const finitePair = value => Array.isArray(value) && value.length >= 2 &&
  Number.isFinite(Number(value[0])) && Number.isFinite(Number(value[1]));

function pointFromMap(position, elevation = 0) {
  if (!finitePair(position)) throw new TypeError('Coordenada inválida na planta do Bastião.');
  return Object.freeze({ x: Number(position[0]), y: Number(elevation) || 0, z: Number(position[1]) });
}

function requireId(value, kind) {
  if (!value || typeof value.id !== 'string' || !value.id.trim()) {
    throw new TypeError('Elemento sem identificador: ' + kind);
  }
  return value.id;
}

function uniqueById(items, kind) {
  const seen = new Set();
  return items.map(item => {
    const id = requireId(item, kind);
    if (seen.has(id)) throw new Error('Identificador duplicado em ' + kind + ': ' + id);
    seen.add(id);
    return item;
  });
}

/**
 * Canonical, renderer-neutral representation of the approved Bastion map.
 * Coordinates remain in meters and are converted from map XY to Three.js XZ.
 * This module intentionally creates no geometry and no visual placeholders.
 */
export function createBastionWorldModel(source = bastionMap) {
  const scale = Number(source?.coordinate_system?.meters_per_legacy_unit);
  if (source?.map_id !== 'bastion_of_aether' || !Number.isFinite(scale) || scale <= 0) {
    throw new TypeError('Planta canônica do Bastião inválida ou sem escala.');
  }
  const perimeter = source.perimeter;
  if (perimeter?.closed !== true || !Array.isArray(perimeter.wall_segments) ||
      !Array.isArray(perimeter.watchtowers) || perimeter.watchtowers.length !== 4) {
    throw new Error('O perímetro precisa ser fechado e conter quatro torres.');
  }
  const locations = uniqueById(source.locations || [], 'local');
  const npcs = uniqueById(source.npc_roster || [], 'NPC');
  const walls = uniqueById(perimeter.wall_segments, 'segmento de muralha');
  const towers = uniqueById(perimeter.watchtowers, 'torre');
  const gate = perimeter.gate;
  if (!finitePair(gate?.center) || !(Number(gate.width) > 0)) {
    throw new Error('O portão principal precisa de centro e largura válidos.');
  }

  const bounds = source.bounds;
  if (![bounds?.min_x,bounds?.max_x,bounds?.min_y,bounds?.max_y].every(Number.isFinite) ||
      bounds.min_x >= bounds.max_x || bounds.min_y >= bounds.max_y) {
    throw new Error('Limites espaciais inválidos na planta do Bastião.');
  }

  const wallSegments = walls.map(wall => {
    if (!finitePair(wall.from) || !finitePair(wall.to)) {
      throw new TypeError('Segmento de muralha sem extremos válidos: ' + wall.id);
    }
    return Object.freeze({ id: wall.id, from: pointFromMap(wall.from), to: pointFromMap(wall.to) });
  });
  const watchtowers = towers.map(tower => Object.freeze({
    id: tower.id, corner: tower.corner, facing: tower.facing, position: pointFromMap(tower.position)
  }));
  const serviceLocations = locations.map(location => Object.freeze({
    id: location.id, name: location.name, kind: location.kind,
    interaction: location.interaction || null, layer: location.layer || null,
    position: pointFromMap(location.position)
  }));
  const residents = npcs.map(npc => Object.freeze({
    id: npc.id, role: npc.role, duty: npc.duty || null,
    questId: npc.quest_id || null, unlocks: npc.unlocks || null,
    position: pointFromMap(npc.position), layer: npc.layer || null
  }));

  const center = pointFromMap(source.central_area?.position || [0,0]);
  const gateModel = Object.freeze({
    id: gate.id, side: gate.side, width: Number(gate.width),
    interactable: gate.interactable === true, center: pointFromMap(gate.center)
  });

  return Object.freeze({
    id: source.map_id,
    displayName: source.display_name,
    units: 'meters',
    metersPerLegacyUnit: scale,
    projection: source.visual_direction?.projection || 'isometric_2_5d',
    bounds: Object.freeze({
      minX: Number(bounds.min_x), maxX: Number(bounds.max_x),
      minZ: Number(bounds.min_y), maxZ: Number(bounds.max_y)
    }),
    perimeter: Object.freeze({
      closed: true, gate: gateModel,
      wallSegments: Object.freeze(wallSegments),
      watchtowers: Object.freeze(watchtowers)
    }),
    centralArea: Object.freeze({
      id: source.central_area.id, position: center,
      path: Object.freeze((source.central_area.path || []).map(point => pointFromMap(point))),
      clearRadiusMeters: Number(source.architecture?.central_plaza?.clear_radius_m) || 14
    }),
    locations: Object.freeze(serviceLocations),
    residents: Object.freeze(residents),
    getAnchor(id) {
      const found = serviceLocations.find(item => item.id === id) ||
        residents.find(item => item.id === id);
      return found ? found.position : null;
    },
    depthKey(position) {
      return Number(position?.x || 0) + Number(position?.z || 0);
    }
  });
}

export const BASTION_WORLD_MODEL = createBastionWorldModel();
