export const MAX_EQUIPPED_ADVANCED_SKILLS = 5;
export const WEAPON_SKILL_UNLOCK_RANKS = [0,1,2,3,4];

export function createWeaponSkillLoadout(definitions, saved = {}) {
  const ids = Object.keys(definitions || {});
  const state = {};
  for (const weaponId of ids) {
    const skills = definitions[weaponId].advanced || [];
    const prior = saved?.[weaponId] || {};
    state[weaponId] = {
      unlocked: skills.filter((skill, i) => i === 0 || (prior.unlocked || []).includes(skill.id)).map(skill => skill.id),
      equipped: (prior.equipped || []).filter(id => skills.some(skill => skill.id === id)).slice(0, MAX_EQUIPPED_ADVANCED_SKILLS),
      training: Object.fromEntries(skills.map(skill => [skill.id, Math.max(0, Number(prior.training?.[skill.id]) || 0)]))
    };
  }
  function unlockByWeaponRank(weaponId, rank) {
    const skills = definitions[weaponId]?.advanced || [];
    if (!state[weaponId]) return [];
    const added = [];
    skills.forEach((skill, index) => {
      if (rank >= WEAPON_SKILL_UNLOCK_RANKS[index] && !state[weaponId].unlocked.includes(skill.id)) {
        state[weaponId].unlocked.push(skill.id);
        added.push(skill.id);
      }
    });
    return added;
  }
  function recordUse(weaponId, skillId, amount = 1) {
    const row = state[weaponId];
    if (!row || !row.unlocked.includes(skillId)) return null;
    row.training[skillId] = (row.training[skillId] || 0) + Math.max(0, Number(amount) || 0);
    return { xp: row.training[skillId], rank: Math.min(4, Math.floor(row.training[skillId] / 25)) };
  }
  function equip(weaponId, skillId) {
    const row = state[weaponId];
    if (!row || !row.unlocked.includes(skillId)) return { ok: false, reason: 'locked' };
    if ((row.training[skillId] || 0) < 25) return { ok: false, reason: 'untrained' };
    if (row.equipped.includes(skillId)) return { ok: true, reason: 'equipped' };
    if (row.equipped.length >= MAX_EQUIPPED_ADVANCED_SKILLS) return { ok: false, reason: 'full' };
    row.equipped.push(skillId);
    return { ok: true, reason: 'equipped' };
  }
  function unequip(weaponId, skillId) {
    const row = state[weaponId];
    if (!row) return false;
    row.equipped = row.equipped.filter(id => id !== skillId);
    return true;
  }
  function getWeapon(weaponId) {
    const row = state[weaponId];
    if (!row) return null;
    return { unlocked: [...row.unlocked], equipped: [...row.equipped], training: { ...row.training } };
  }
  function snapshot() {
    return Object.fromEntries(Object.entries(state).map(([id,row]) => [id, {
      unlocked:[...row.unlocked], equipped:[...row.equipped], training:{...row.training}
    }]));
  }
  return { unlockByWeaponRank, recordUse, equip, unequip, getWeapon, snapshot };
}
