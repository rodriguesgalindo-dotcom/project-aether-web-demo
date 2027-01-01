/**
 * Project Aether — skill, talent and Aura progression.
 * Data-driven rules; no renderer or DOM dependency.
 * Skills gain mastery through use. Auras have no fixed slot limit and
 * resonate with practiced skills and unlocked talent tags.
 */
const list = value => Array.isArray(value) ? value : [];
const need = (ok, message) => { if (!ok) throw new Error('[AetherProgression] ' + message); };
const keyed = (rows, label) => {
  const map = new Map();
  for (const row of list(rows)) {
    need(row && typeof row.id === 'string' && row.id, label + ' sem id.');
    need(!map.has(row.id), label + ' duplicado: ' + row.id);
    map.set(row.id, row);
  }
  return map;
};
const cleanTags = value => [...new Set(list(value).filter(x => typeof x === 'string' && x))];
const nextMasteryXp = rank => 20 + Math.max(0, rank - 1) * 15;

export class SkillAuraProgression {
  constructor({ skills, talents = [], auras = [] }) {
    this.skills = keyed(skills, 'Skill');
    this.talents = keyed(talents, 'Talento');
    this.auras = keyed(auras, 'Aura');
    this.skillState = new Map([...this.skills.keys()].map(id => [id, { uses: 0, xp: 0, rank: 0 }]));
    this.unlockedTalents = new Set();
    this.equippedAuras = new Set();
    this.talentPoints = 0;
    this.totalUses = 0;
    for (const talent of this.talents.values()) {
      for (const req of list(talent.requires)) need(this.talents.has(req), 'Pré-requisito de talento inexistente: ' + req);
    }
    for (const aura of this.auras.values()) {
      for (const req of list(aura.requiresSkills)) need(this.skills.has(req), 'Skill de ressonância inexistente: ' + req);
    }
  }
  recordUse(skillId, amount = 1) {
    const skill = this.skills.get(skillId);
    const state = this.skillState.get(skillId);
    need(skill && state, 'Skill desconhecida: ' + skillId);
    need(Number.isInteger(amount) && amount > 0 && amount <= 1000, 'Quantidade de uso inválida.');
    state.uses += amount;
    this.totalUses += amount;
    state.xp += amount * Math.max(1, Number(skill.trainingWeight) || 1);
    let gained = 0;
    while (state.xp >= nextMasteryXp(state.rank)) {
      state.xp -= nextMasteryXp(state.rank);
      state.rank += 1;
      gained += 1;
    }
    return { skillId, uses: state.uses, rank: state.rank, xp: state.xp, nextRankXp: nextMasteryXp(state.rank), ranksGained: gained };
  }
  grantTalentPoints(amount = 1) {
    need(Number.isInteger(amount) && amount > 0 && amount <= 100, 'Pontos de talento inválidos.');
    this.talentPoints += amount;
    return this.talentPoints;
  }
  unlockTalent(talentId) {
    const talent = this.talents.get(talentId);
    need(talent, 'Talento desconhecido: ' + talentId);
    need(!this.unlockedTalents.has(talentId), 'Talento já desbloqueado.');
    need(list(talent.requires).every(id => this.unlockedTalents.has(id)), 'Pré-requisitos do talento não atendidos.');
    const requiredSkill = talent.requiresSkill;
    if (requiredSkill) need((this.skillState.get(requiredSkill)?.rank ?? 0) >= (talent.requiredSkillRank ?? 1), 'Maestria da Skill insuficiente.');
    const cost = Math.max(1, Number(talent.cost) || 1);
    need(this.talentPoints >= cost, 'Pontos de talento insuficientes.');
    this.talentPoints -= cost;
    this.unlockedTalents.add(talentId);
    return this.getSnapshot();
  }
  equipAura(auraId) {
    need(this.auras.has(auraId), 'Aura desconhecida: ' + auraId);
    need(!this.equippedAuras.has(auraId), 'Aura já está em ressonância.');
    this.equippedAuras.add(auraId);
    return this.getResonance();
  }
  unequipAura(auraId) {
    need(this.equippedAuras.has(auraId), 'Aura não está equipada.');
    this.equippedAuras.delete(auraId);
    return this.getResonance();
  }
  getResonance() {
    const practiced = new Set([...this.skillState].filter(([, s]) => s.uses > 0).map(([id]) => id));
    const talentTags = new Set([...this.unlockedTalents].flatMap(id => cleanTags(this.talents.get(id)?.tags)));
    const rows = [...this.equippedAuras].map(id => {
      const aura = this.auras.get(id);
      const skillMatches = list(aura.requiresSkills).filter(skill => practiced.has(skill));
      const tagMatches = cleanTags(aura.resonatesWith).filter(tag => talentTags.has(tag));
      const resonant = skillMatches.length > 0 || tagMatches.length > 0;
      return { id, resonant, skillMatches, tagMatches, effects: { ...(aura.effects ?? {}) }, resonanceBonus: resonant ? { ...(aura.resonanceBonus ?? {}) } : {} };
    });
    const totals = {};
    for (const row of rows) for (const [key, value] of Object.entries(row.effects)) if (Number.isFinite(value)) totals[key] = (totals[key] ?? 0) + value;
    for (const row of rows) for (const [key, value] of Object.entries(row.resonanceBonus)) if (Number.isFinite(value)) totals[key] = (totals[key] ?? 0) + value;
    return { equippedCount: rows.length, auras: rows, passiveTotals: totals };
  }
  restoreSnapshot(snapshot = {}) {
    need(snapshot && typeof snapshot === 'object', 'Save inválido.');
    if (snapshot.skills && typeof snapshot.skills === 'object') {
      for (const [id, saved] of Object.entries(snapshot.skills)) {
        const state = this.skillState.get(id);
        if (!state || !saved || typeof saved !== 'object') continue;
        state.uses = Math.max(0, Math.floor(Number(saved.uses) || 0));
        state.xp = Math.max(0, Math.floor(Number(saved.xp) || 0));
        state.rank = Math.max(0, Math.min(50, Math.floor(Number(saved.rank) || 0)));
      }
    }
    this.totalUses = [...this.skillState.values()].reduce((sum, state) => sum + state.uses, 0);
    this.talentPoints = Math.max(0, Math.floor(Number(snapshot.talentPoints) || 0));
    this.unlockedTalents.clear();
    for (const id of list(snapshot.unlockedTalents)) if (this.talents.has(id)) this.unlockedTalents.add(id);
    this.equippedAuras.clear();
    for (const id of list(snapshot.equippedAuras)) if (this.auras.has(id)) this.equippedAuras.add(id);
    return this.getSnapshot();
  }
  getSnapshot() {
    return {
      talentPoints: this.talentPoints,
      totalUses: this.totalUses,
      skills: Object.fromEntries([...this.skillState].map(([id, state]) => [id, { ...state, nextRankXp: nextMasteryXp(state.rank) }])),
      unlockedTalents: [...this.unlockedTalents],
      equippedAuras: [...this.equippedAuras],
      resonance: this.getResonance()
    };
  }
}
export function createSkillAuraProgression(config) { return new SkillAuraProgression(config); }
