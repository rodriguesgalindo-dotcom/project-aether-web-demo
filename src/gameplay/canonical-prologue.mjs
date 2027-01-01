export const CANONICAL_PROLOGUE = Object.freeze({
  id: 'aether-siblings-rescue-v1',
  captiveFaction: 'goblin',
  boss: 'hobgoblin_warlord',
  rescuers: Object.freeze(['saelen', 'ilyria', 'celene', 'camile']),
  medicalLocation: 'bastion_medical_tent',
  phases: Object.freeze(['dungeon_infiltration', 'sibling_freed', 'hobgoblin_encounter', 'defeat', 'npc_rescue', 'medical_tent', 'complete'])
});

const NEXT = Object.freeze({
  dungeon_infiltration: Object.freeze({ free_sibling: 'sibling_freed' }),
  sibling_freed: Object.freeze({ face_hobgoblin: 'hobgoblin_encounter' }),
  hobgoblin_encounter: Object.freeze({ player_defeated: 'defeat' }),
  defeat: Object.freeze({ rescuers_arrive: 'npc_rescue' }),
  npc_rescue: Object.freeze({ rescue_complete: 'medical_tent' }),
  medical_tent: Object.freeze({ wake_up: 'complete' }),
  complete: Object.freeze({})
});

export function createCanonicalPrologue({ appearance, playerName = 'Aventureiro' } = {}) {
  if (appearance !== 'male' && appearance !== 'female') {
    throw new TypeError('A aparência do personagem deve ser male ou female.');
  }
  const player = appearance === 'female' ? 'sister' : 'brother';
  const sibling = player === 'sister' ? 'brother' : 'sister';
  return {
    id: CANONICAL_PROLOGUE.id,
    phase: 'dungeon_infiltration',
    player: { role: player, appearance, name: String(playerName).trim() || 'Aventureiro' },
    sibling: { role: sibling, appearance: appearance === 'female' ? 'male' : 'female', rescued: false, captiveFaction: 'goblin' },
    boss: { id: CANONICAL_PROLOGUE.boss, defeatedBy: null, canonicallyOverpowered: true },
    rescuers: [...CANONICAL_PROLOGUE.rescuers],
    locationAfterRescue: CANONICAL_PROLOGUE.medicalLocation,
    tutorialComplete: false,
    instance: { mode: 'tutorial_linear', isTutorialOnly: true, replayable: false, sealed: false },
    completion: { destination: CANONICAL_PROLOGUE.medicalLocation, rewardType: 'survival_and_rescue_only', itemReward: false, equipmentReward: false },
    history: [{ phase: 'dungeon_infiltration', event: 'campaign_started' }]
  };
}

export function transitionCanonicalPrologue(state, event) {
  if (!state || state.id !== CANONICAL_PROLOGUE.id || !NEXT[state.phase]) {
    throw new TypeError('Estado da introdução canônica inválido.');
  }
  const next = NEXT[state.phase][event];
  if (!next) return state;
  if (state.phase === 'dungeon_infiltration' && event === 'free_sibling') {
    state = { ...state, sibling: { ...state.sibling, rescued: true } };
  }
  if (state.phase === 'npc_rescue' && event === 'rescue_complete') {
    state = { ...state, boss: { ...state.boss, defeatedBy: [...CANONICAL_PROLOGUE.rescuers] } };
  }
  return {
    ...state,
    phase: next,
    tutorialComplete: next === 'complete',
    instance: { ...state.instance, sealed: next === 'complete' },
    history: [...state.history, { phase: next, event }]
  };
}

export function validateCanonicalPrologue(state) {
  if (!state || state.id !== CANONICAL_PROLOGUE.id || !CANONICAL_PROLOGUE.phases.includes(state.phase)) return false;
  if (!['male', 'female'].includes(state.player?.appearance)) return false;
  if (state.player.role === state.sibling?.role) return false;
  if (state.sibling?.captiveFaction !== 'goblin') return false;
  if (state.boss?.id !== CANONICAL_PROLOGUE.boss || state.boss.canonicallyOverpowered !== true) return false;
  if (JSON.stringify(state.rescuers) !== JSON.stringify(CANONICAL_PROLOGUE.rescuers)) return false;
  if (state.instance?.mode !== 'tutorial_linear' || state.instance.isTutorialOnly !== true || state.instance.replayable !== false) return false;
  if (state.completion?.destination !== CANONICAL_PROLOGUE.medicalLocation || state.completion.rewardType !== 'survival_and_rescue_only' || state.completion.itemReward !== false || state.completion.equipmentReward !== false) return false;
  if (state.tutorialComplete !== (state.phase === 'complete')) return false;
  if (state.instance.sealed !== (state.phase === 'complete')) return false;
  if (state.phase === 'complete' && (!state.sibling.rescued || JSON.stringify(state.boss.defeatedBy) !== JSON.stringify(CANONICAL_PROLOGUE.rescuers))) return false;
  return true;
}
