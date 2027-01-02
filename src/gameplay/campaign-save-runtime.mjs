import { CANONICAL_PROLOGUE, validateCanonicalPrologue } from './canonical-prologue.mjs';
import bastionMap from '../../assets/sprites/world/maps/bastion_of_aether.json' with { type: 'json' };

export const CAMPAIGN_SAVE_KEYS = Object.freeze({
  prologue: 'aether.campaign.prologue',
  completed: 'aether.campaign.prologueCompleted',
  checkpoint: 'aether.campaign.checkpoint',
  arrivalSeen: 'aether.campaign.arrivalSeen'
});

export const BASTION_METERS_PER_LEGACY_UNIT = Number(bastionMap.coordinate_system?.meters_per_legacy_unit);
if (!Number.isFinite(BASTION_METERS_PER_LEGACY_UNIT) || BASTION_METERS_PER_LEGACY_UNIT <= 0) {
  throw new Error('A planta do Bastião precisa definir uma escala válida para as unidades do mundo.');
}

const infirmary = bastionMap.locations?.find(location => location.id === 'infirmary');
if (!Array.isArray(infirmary?.position) || !Number.isFinite(infirmary.position[0]) || !Number.isFinite(infirmary.position[1])) {
  throw new Error('A planta do Bastião precisa definir coordenadas válidas para a enfermaria.');
}
export const BASTION_ARRIVAL_POSITION = Object.freeze({
  x: infirmary.position[0],
  y: infirmary.position[1]
});

/** Convert map meters into the legacy simulation units still used by index.html. */
export function toLegacyWorldPosition(position) {
  const safe = safePosition(position);
  return {
    x: safe.x / BASTION_METERS_PER_LEGACY_UNIT,
    y: safe.y / BASTION_METERS_PER_LEGACY_UNIT
  };
}

function parse(storage, key) {
  try { return JSON.parse(storage.getItem(key) || 'null'); }
  catch { return null; }
}

function safePosition(position) {
  const x = Number(position?.x), y = Number(position?.y);
  return Number.isFinite(x) && Number.isFinite(y)
    ? { x, y }
    : { ...BASTION_ARRIVAL_POSITION };
}

/**
 * Commits the canonical tutorial completion as a recoverable campaign checkpoint.
 * The completion marker is written last so a partial storage failure cannot
 * falsely mark the tutorial as completed.
 */
export function commitBastionArrival(storage, {
  prologue,
  playerProfile,
  progression,
  position = BASTION_ARRIVAL_POSITION,
  arrivalSeen = false
} = {}) {
  if (!storage || typeof storage.setItem !== 'function' || !validateCanonicalPrologue(prologue) ||
      prologue.phase !== 'complete' || prologue.instance?.sealed !== true ||
      prologue.completion?.destination !== CANONICAL_PROLOGUE.medicalLocation) {
    throw new TypeError('Não é possível concluir a campanha sem o despertar canônico na tenda médica.');
  }

  const checkpoint = {
    schemaVersion: 1,
    campaignId: CANONICAL_PROLOGUE.id,
    status: 'bastion_arrival',
    location: CANONICAL_PROLOGUE.medicalLocation,
    world: 'bastion_of_aether',
    player: {
      name: String(playerProfile?.name || prologue.player.name || 'Aventureiro').slice(0, 24),
      appearance: playerProfile?.appearance === 'female' ? 'female' : 'male',
      hpRatio: 0.68,
      // `position` remains in map meters; runtimePosition is for the legacy simulation.
      position: safePosition(position),
      runtimePosition: toLegacyWorldPosition(position)
    },
    progression: {
      level: Math.max(1, Math.floor(Number(progression?.level) || 1)),
      xp: Math.max(0, Math.floor(Number(progression?.xp) || 0)),
      next: Math.max(1, Math.floor(Number(progression?.next) || 100))
    },
    arrivalSeen: arrivalSeen === true
  };

  storage.setItem(CAMPAIGN_SAVE_KEYS.prologue, JSON.stringify(prologue));
  storage.setItem(CAMPAIGN_SAVE_KEYS.checkpoint, JSON.stringify(checkpoint));
  storage.setItem(CAMPAIGN_SAVE_KEYS.arrivalSeen, arrivalSeen === true ? 'true' : 'false');
  storage.setItem(CAMPAIGN_SAVE_KEYS.completed, 'true');
  return checkpoint;
}

export function restoreBastionArrival(storage) {
  if (!storage || storage.getItem(CAMPAIGN_SAVE_KEYS.completed) !== 'true') return null;
  const prologue = parse(storage, CAMPAIGN_SAVE_KEYS.prologue);
  const rawCheckpoint = storage.getItem(CAMPAIGN_SAVE_KEYS.checkpoint);
  let checkpoint = parse(storage, CAMPAIGN_SAVE_KEYS.checkpoint);
  // Upgrade saves created by the previous completion flag, which had no arrival checkpoint.
  // A malformed checkpoint is corruption, not a legacy save eligible for migration.
  if (rawCheckpoint === null && validateCanonicalPrologue(prologue) && prologue.phase === 'complete') {
    commitBastionArrival(storage, {
      prologue,
      playerProfile: parse(storage, 'aether.playerProfile'),
      progression: parse(storage, 'aether.characterProgression'),
      arrivalSeen: storage.getItem(CAMPAIGN_SAVE_KEYS.arrivalSeen) === 'true'
    });
    checkpoint = parse(storage, CAMPAIGN_SAVE_KEYS.checkpoint);
  }
  if (!validateCanonicalPrologue(prologue) || prologue.phase !== 'complete' ||
      checkpoint?.schemaVersion !== 1 ||
      checkpoint?.campaignId !== CANONICAL_PROLOGUE.id ||
      checkpoint?.status !== 'bastion_arrival' ||
      checkpoint?.location !== CANONICAL_PROLOGUE.medicalLocation ||
      checkpoint?.world !== 'bastion_of_aether') return null;
  return {
    prologue,
    checkpoint,
    arrivalSeen: storage.getItem(CAMPAIGN_SAVE_KEYS.arrivalSeen) === 'true'
  };
}

export function markBastionArrivalSeen(storage) {
  const restored = restoreBastionArrival(storage);
  if (!restored) return false;
  storage.setItem(CAMPAIGN_SAVE_KEYS.arrivalSeen, 'true');
  const checkpoint = { ...restored.checkpoint, arrivalSeen: true };
  storage.setItem(CAMPAIGN_SAVE_KEYS.checkpoint, JSON.stringify(checkpoint));
  return true;
}
