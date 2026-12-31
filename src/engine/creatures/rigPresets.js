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
  mimico: { factory: createMimicRig, profile: { width: 0.85, height: 0.65, depth: 0.55 } }
});

export function spawnRigFromPreset(presetKey) {
  const preset = RIG_PRESETS[presetKey];
  if (!preset) throw new Error(`Preset de rig desconhecido: ${presetKey}`);
  return preset.factory({ ...preset.profile });
}
