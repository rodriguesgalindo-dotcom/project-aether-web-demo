import {
  createSerpentineRig, createArachnidRig, createCephalopodRig,
  createAquaticRig, createColossalBipedRig
} from './rigFactory.js';

import {
  createTerrestrialRig, createWingedRig, createAmorphousRig,
  createGelatinousCubeRig, createHydraRig, createMimicRig
} from './rigFactory.js';

export const RIG_PRESETS = Object.freeze({
  coelho: { factory: createTerrestrialRig, profile: { spineLen: 0.24, legHeight: 0.28, tailLen: 0.08, hasEars: true } },
  raposa: { factory: createTerrestrialRig, profile: { spineLen: 0.36, legHeight: 0.42, tailLen: 0.34, hasEars: true } },
  cervo_caca: { factory: createTerrestrialRig, profile: { spineLen: 0.55, legHeight: 0.95, tailLen: 0.16, hasHorns: true } },
  cavalo_montaria: { factory: createTerrestrialRig, profile: { spineLen: 0.72, legHeight: 1.25, tailLen: 0.55, hasSaddle: true } },
  behemoth: { factory: createTerrestrialRig, profile: { spineLen: 1.1, legHeight: 1.5, tailLen: 0.85, hasHorns: true } },
  ave_comum: { factory: createWingedRig, profile: { spineLen: 0.32, legHeight: 0.32, wingSpanHalf: 1.2 } },
  montaria_alada: { factory: createWingedRig, profile: { spineLen: 0.75, legHeight: 1.2, wingSpanHalf: 2.8, hasSaddle: true } },
  dragao: { factory: createWingedRig, profile: { spineLen: 1.2, legHeight: 1.35, wingSpanHalf: 4.0 } },
  slime: { factory: createAmorphousRig, profile: { radius: 0.55, height: 0.7, lobeCount: 6, hasNucleus: true } },
  cubo_gelatinoso: { factory: createGelatinousCubeRig, profile: { size: 1.4 } },
  hidra_3: { factory: createHydraRig, profile: { headCount: 3, spineLen: 0.85, legHeight: 0.8, neckSegments: 4 } },
  mimico: { factory: createMimicRig, profile: { width: 0.85, height: 0.65, depth: 0.55 } },
  cobra_gigante: { factory: createSerpentineRig, profile: { segments: 14, segLen: 0.32 } },
  centopeia: { factory: createSerpentineRig, profile: { segments: 16, segLen: 0.24, hasLegs: true, legPairs: 7 } },
  aranha_cacadora: { factory: createArachnidRig, profile: { legPairs: 4, legSpan: 0.95, hasTailStinger: false } },
  escorpiao_rei: { factory: createArachnidRig, profile: { legPairs: 4, legSpan: 1.0, hasTailStinger: true, tailSegments: 6 } },
  kraken_jovem: { factory: createCephalopodRig, profile: { armCount: 8, armSegments: 4, armLength: 1.6 } },
  tubarao: { factory: createAquaticRig, profile: { bodySegments: 5, segLen: 0.42, hasDorsal: true } },
  arraia: { factory: createAquaticRig, profile: { bodySegments: 4, segLen: 0.3, hasDorsal: false } },
  golem_anciao: { factory: createColossalBipedRig, profile: { height: 3.8, shoulderWidth: 1.9 } }
});

export function spawnRigFromPreset(presetKey) {
  const preset = RIG_PRESETS[presetKey];
  if (!preset) throw new Error(`Preset de rig desconhecido: ${presetKey}`);
  return preset.factory({ ...preset.profile });
}
