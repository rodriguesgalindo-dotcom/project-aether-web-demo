export const WORLD_DAY_MINUTES = 1440;
export const WORLD_CYCLE_SECONDS = 2 * 60 * 60; // 2 horas reais por dia completo.
export const DEFAULT_WORLD_TIME = 8 * 60;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const smooth = (a, b, value) => {
  const t = clamp((value - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const clockText = minutes => {
  const hour = Math.floor(minutes / 60) % 24;
  const minute = Math.floor(minutes % 60);
  return String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0');
};

export function createWorldClock(saved = {}) {
  let elapsed = Number.isFinite(saved.elapsed) && saved.elapsed >= 0 ? saved.elapsed % WORLD_DAY_MINUTES : DEFAULT_WORLD_TIME;
  let sinceSave = 0;

  function getState() {
    const minuteOfDay = elapsed % WORLD_DAY_MINUTES;
    const hour = minuteOfDay / 60;
    const dawn = smooth(4.5, 7, hour) * (1 - smooth(7, 8.2, hour));
    const dusk = smooth(16.5, 19.2, hour) * (1 - smooth(19.2, 20.5, hour));
    const night = clamp(1 - smooth(5, 7, hour) + smooth(17.5, 20, hour), 0, 1);
    const daylight = clamp(1 - night, 0, 1);
    const phase = hour >= 5 && hour < 7 ? 'dawn'
      : hour >= 7 && hour < 17.5 ? 'day'
      : hour >= 17.5 && hour < 20 ? 'dusk' : 'night';
    return {
      elapsed,
      minuteOfDay,
      hour: Math.floor(minuteOfDay / 60),
      minute: Math.floor(minuteOfDay % 60),
      time: clockText(minuteOfDay),
      phase,
      isNight: phase === 'night',
      daylight,
      nightFactor: night,
      dawnFactor: dawn,
      duskFactor: dusk,
      torchStrength: 0.28 + night * 0.95,
      ambientBrightness: 0.68 + daylight * 0.32,
      tint: phase === 'night'
        ? { color: 'rgb(13, 23, 48)', alpha: 0.28 * night }
        : { color: 'rgb(194, 112, 61)', alpha: 0.10 * Math.max(dawn, dusk) }
    };
  }

  function advance(realSeconds) {
    if (Number.isFinite(realSeconds) && realSeconds > 0) {
      elapsed = (elapsed + realSeconds * (WORLD_DAY_MINUTES / WORLD_CYCLE_SECONDS)) % WORLD_DAY_MINUTES;
      sinceSave += realSeconds;
    }
    const state = getState();
    return { ...state, shouldSave: sinceSave >= 30 };
  }
  function snapshot() {
    sinceSave = 0;
    return { version: 1, elapsed };
  }
  function getActivity(role) {
    const hour = getState().hour;
    const schedules = {
      guard: hour >= 5 && hour < 23 ? 'patrol' : 'rest',
      healer: hour >= 6 && hour < 22 ? 'treat_wounded' : 'rest',
      innkeeper: hour >= 6 && hour < 24 ? 'serve_guests' : 'rest',
      ranger: hour >= 5 && hour < 19 ? 'scout' : 'camp',
      merchant: hour >= 7 && hour < 20 ? 'trade' : 'closed',
      mage: hour >= 6 && hour < 22 ? 'study' : 'rest'
    };
    return schedules[role] || 'ambient';
  }
  return { advance, getState, snapshot, getActivity };
}
