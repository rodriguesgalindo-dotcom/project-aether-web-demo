/**
 * Project Aether — deterministic equipment state runtime.
 *
 * Pure gameplay/data layer: no renderer, DOM, Three.js or asset assumptions.
 * The same itemId is used by inventory, character sheet, loot and shop.
 */
export const RARITY_TIERS = Object.freeze([
  'common', 'uncommon', 'rare', 'exceptional', 'ultra-rare', 'legendary', 'epic'
]);
export const AURA_SLOT_LIMIT = 3;

const asArray = value => Array.isArray(value) ? value : [];
const nonEmpty = value => typeof value === 'string' && value.trim().length > 0;

function assert(condition, message) {
  if (!condition) throw new Error('[AetherEquipment] ' + message);
}

function indexById(entries, label) {
  const map = new Map();
  for (const entry of asArray(entries)) {
    assert(entry && nonEmpty(entry.id), label + ' precisa de id.');
    assert(!map.has(entry.id), label + ' duplicado: ' + entry.id);
    map.set(entry.id, entry);
  }
  return map;
}

function validateItem(item, slots) {
  assert(item && nonEmpty(item.itemId), 'Item precisa de itemId.');
  assert(nonEmpty(item.displayName), 'Item ' + item.itemId + ' precisa de displayName.');
  assert(nonEmpty(item.category), 'Item ' + item.itemId + ' precisa de category.');
  assert(nonEmpty(item.slotId) && slots.has(item.slotId), 'Slot inválido em ' + item.itemId + '.');
  assert(RARITY_TIERS.includes(item.rarity), 'Raridade inválida em ' + item.itemId + '.');
  assert(nonEmpty(item.meshAsset), 'Item ' + item.itemId + ' precisa de meshAsset autoral.');
  assert(nonEmpty(item.rigProfile), 'Item ' + item.itemId + ' precisa de rigProfile.');
  assert(nonEmpty(item.materialProfile), 'Item ' + item.itemId + ' precisa de materialProfile.');
  assert(Array.isArray(item.classCompatibility), 'Item ' + item.itemId + ' precisa de classCompatibility.');
}

function activeThresholds(set, count) {
  return asArray(set.thresholds)
    .filter(threshold => Number.isInteger(threshold.pieces) && threshold.pieces > 0 && count >= threshold.pieces)
    .sort((a, b) => a.pieces - b.pieces);
}

export class EquipmentRuntime {
  constructor({ slotDefinitions, items, sets = [], auraDefinitions = [], titles = [] }) {
    this.slots = indexById(asArray(slotDefinitions).map(slot => ({ ...slot, id: slot.id })), 'Slot');
    this.items = indexById(asArray(items).map(item => ({ ...item, id: item.itemId })), 'Item');
    this.sets = indexById(sets, 'Conjunto');
    this.auras = indexById(auraDefinitions, 'Aura');
    this.titles = indexById(titles, 'Título');

    for (const item of this.items.values()) validateItem(item, this.slots);
    for (const set of this.sets.values()) {
      assert(Array.isArray(set.pieceItemIds), 'Conjunto ' + set.id + ' precisa de pieceItemIds.');
      for (const itemId of set.pieceItemIds) assert(this.items.has(itemId), 'Item ' + itemId + ' ausente do conjunto ' + set.id + '.');
      for (const threshold of asArray(set.thresholds)) {
        assert(Number.isInteger(threshold.pieces) && threshold.pieces > 0, 'Limiar inválido no conjunto ' + set.id + '.');
      }
    }
    for (const aura of this.auras.values()) {
      assert(Number.isInteger(aura.slotCost ?? 1) && (aura.slotCost ?? 1) > 0, 'slotCost inválido na Aura ' + aura.id + '.');
    }

    this.equipped = new Map();
    this.unlockedTitles = new Set();
    this.selectedTitleId = null;
    this.unlockedAuraIds = new Set();
    this.revision = 0;
    this.derived = this._recalculate();
  }

  equip(itemId, slotId) {
    const item = this.items.get(itemId);
    assert(item, 'Item desconhecido: ' + itemId + '.');
    assert(this.slots.has(slotId), 'Slot desconhecido: ' + slotId + '.');
    assert(item.slotId === slotId, itemId + ' não pode ocupar o slot ' + slotId + '.');
    this.equipped.set(slotId, itemId);
    return this._commit();
  }

  unequip(slotId) {
    assert(this.slots.has(slotId), 'Slot desconhecido: ' + slotId + '.');
    this.equipped.delete(slotId);
    return this._commit();
  }

  unlockAura(auraId) {
    assert(this.auras.has(auraId), 'Aura desconhecida: ' + auraId + '.');
    this.unlockedAuraIds.add(auraId);
    return this._commit();
  }

  unlockTitle(titleId) {
    assert(this.titles.has(titleId), 'Título desconhecido: ' + titleId + '.');
    this.unlockedTitles.add(titleId);
    return this._snapshot();
  }

  selectTitle(titleId = null) {
    assert(titleId === null || this.unlockedTitles.has(titleId), 'Título ainda não desbloqueado: ' + titleId + '.');
    this.selectedTitleId = titleId;
    return this._snapshot();
  }

  _commit() {
    this.revision += 1;
    this.derived = this._recalculate();
    return this._snapshot();
  }

  _recalculate() {
    const equippedItems = [...this.equipped.entries()].map(([slotId, itemId]) => ({
      slotId, item: this.items.get(itemId)
    })).filter(entry => entry.item);

    const setCounts = new Map();
    for (const { item } of equippedItems) {
      if (item.setId && this.sets.has(item.setId)) {
        setCounts.set(item.setId, (setCounts.get(item.setId) ?? 0) + 1);
      }
    }

    const activeSetBonuses = [];
    const grantedAuraIds = new Set();
    const grantedTitleIds = new Set();
    for (const [setId, count] of setCounts) {
      const set = this.sets.get(setId);
      for (const threshold of activeThresholds(set, count)) {
        for (const bonusId of asArray(threshold.bonusIds)) activeSetBonuses.push(bonusId);
        if (threshold.auraId) grantedAuraIds.add(threshold.auraId);
        if (threshold.titleId) grantedTitleIds.add(threshold.titleId);
      }
      if (count >= set.pieceItemIds.length) {
        if (set.auraId) grantedAuraIds.add(set.auraId);
        if (set.titleId) grantedTitleIds.add(set.titleId);
      }
    }

    for (const titleId of grantedTitleIds) {
      if (this.titles.has(titleId)) this.unlockedTitles.add(titleId);
    }

    const auraCandidates = new Set([...this.unlockedAuraIds, ...grantedAuraIds]);
    const activeAuras = [];
    let auraSlotsUsed = 0;
    for (const auraId of auraCandidates) {
      const aura = this.auras.get(auraId);
      if (!aura) continue;
      const cost = aura.slotCost ?? 1;
      if (auraSlotsUsed + cost > AURA_SLOT_LIMIT) continue;
      activeAuras.push(auraId);
      auraSlotsUsed += cost;
    }

    return {
      setCounts: Object.fromEntries(setCounts),
      activeSetBonuses: [...new Set(activeSetBonuses)],
      grantedAuraIds: [...grantedAuraIds],
      activeAuraIds: activeAuras,
      auraSlotsUsed,
      unlockedTitleIds: [...this.unlockedTitles],
      selectedTitleId: this.selectedTitleId
    };
  }

  _snapshot() {
    return {
      revision: this.revision,
      equipped: Object.fromEntries(this.equipped),
      ...this.derived
    };
  }

  getSnapshot() { return this._snapshot(); }
}

export function createEquipmentRuntime(config) {
  return new EquipmentRuntime(config);
}
