/**
 * Project Aether — deterministic loot runtime.
 * Pure data layer: no renderer, DOM, persistence adapter or scene dependency.
 */
export const LOOT_RARITIES = Object.freeze([
  'common', 'uncommon', 'rare', 'exceptional', 'ultra-rare', 'legendary', 'epic'
]);
const raritySet = new Set(LOOT_RARITIES);
const arr = value => Array.isArray(value) ? value : [];
const assert = (ok, message) => { if (!ok) throw new Error('[AetherLoot] ' + message); };
const int = (n, fallback) => Number.isInteger(n) ? n : fallback;

function hashSeed(value) {
  let h = 2166136261;
  for (const ch of String(value)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let state = hashSeed(seed) || 0x9e3779b9;
  return () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}
function index(entries, label) {
  const map = new Map();
  for (const entry of arr(entries)) {
    assert(entry && typeof entry.id === 'string' && entry.id, label + ' sem id.');
    assert(!map.has(entry.id), label + ' duplicado: ' + entry.id);
    map.set(entry.id, entry);
  }
  return map;
}
function weightedPick(entries, random) {
  const valid = entries.filter(e => Number.isFinite(e.weight) && e.weight > 0);
  const total = valid.reduce((sum, e) => sum + e.weight, 0);
  if (!total) return null;
  let cursor = random() * total;
  for (const entry of valid) { cursor -= entry.weight; if (cursor < 0) return entry; }
  return valid[valid.length - 1] ?? null;
}
function itemLevel(region, source, playerLevel, random) {
  const low = Math.max(region.minDropLevel, int(source.minDropLevel, region.minDropLevel));
  const high = Math.min(region.maxDropLevel, int(source.maxDropLevel, region.maxDropLevel));
  assert(low <= high, 'Faixa de nível da fonte não cruza a faixa regional.');
  const target = Math.min(high, Math.max(low, int(source.sourceLevel, region.recommendedLevel)));
  const adjusted = Math.min(high, Math.max(low, Math.round((target * 0.65) + (playerLevel * 0.35))));
  const floor = Math.max(low, adjusted - 1);
  const ceiling = Math.min(high, adjusted + 1);
  return floor + Math.floor(random() * (ceiling - floor + 1));
}
export class LootRuntime {
  constructor({ regions, tables }) {
    this.regions = index(regions, 'Região');
    this.tables = index(tables, 'Tabela');
    this.resolved = new Map();
    for (const table of this.tables.values()) {
      for (const entry of [...arr(table.guaranteed), ...arr(table.rolls)]) {
        assert(entry && typeof entry.itemId === 'string' && entry.itemId, 'Entrada de loot sem itemId em ' + table.id + '.');
        assert(raritySet.has(entry.rarity), 'Raridade inválida em ' + table.id + ': ' + entry.rarity);
        assert(Number.isFinite(entry.weight ?? 1) && (entry.weight ?? 1) >= 0, 'Peso inválido em ' + table.id + '.');
      }
    }
  }
  resolve({ sourceInstanceId, regionId, sourceKind, tableId, sourceLevel, playerLevel = 1, seed = 'aether' }) {
    assert(typeof sourceInstanceId === 'string' && sourceInstanceId, 'sourceInstanceId obrigatório.');
    if (this.resolved.has(sourceInstanceId)) return this.resolved.get(sourceInstanceId);
    const region = this.regions.get(regionId);
    const table = this.tables.get(tableId);
    assert(region, 'Região desconhecida: ' + regionId + '.');
    assert(table, 'Tabela desconhecida: ' + tableId + '.');
    assert(arr(table.sourceKinds).includes(sourceKind), 'Tabela ' + tableId + ' não atende fonte ' + sourceKind + '.');
    const level = Math.max(1, int(playerLevel, 1));
    const source = {
      ...table,
      sourceLevel: int(sourceLevel, region.recommendedLevel),
      minDropLevel: table.minDropLevel,
      maxDropLevel: table.maxDropLevel
    };
    const random = rng([seed, sourceInstanceId, regionId, tableId].join('|'));
    const drops = [];
    const add = entry => {
      const countMin = Math.max(1, int(entry.minCount, 1));
      const countMax = Math.max(countMin, int(entry.maxCount, countMin));
      const count = countMin + Math.floor(random() * (countMax - countMin + 1));
      drops.push({
        itemId: entry.itemId, category: entry.category ?? 'material',
        rarity: entry.rarity, itemLevel: itemLevel(region, source, level, random),
        quantity: count, sourceInstanceId
      });
    };
    for (const entry of arr(table.guaranteed)) add(entry);
    const rolls = Math.max(0, int(table.rollCount, 0));
    for (let i = 0; i < rolls; i++) {
      const entry = weightedPick(arr(table.rolls), random);
      if (entry) add(entry);
    }
    const result = Object.freeze({
      sourceInstanceId, regionId, sourceKind, tableId, resolved: true,
      seed: String(seed), drops: Object.freeze(drops.map(Object.freeze)), collected: Object.freeze([])
    });
    this.resolved.set(sourceInstanceId, result);
    return result;
  }
  collect(sourceInstanceId, dropIndex) {
    const record = this.resolved.get(sourceInstanceId);
    assert(record, 'Fonte ainda não resolvida: ' + sourceInstanceId + '.');
    assert(Number.isInteger(dropIndex) && dropIndex >= 0 && dropIndex < record.drops.length, 'Drop inválido.');
    const collected = new Set(record.collected);
    assert(!collected.has(dropIndex), 'Drop já coletado.');
    collected.add(dropIndex);
    const updated = Object.freeze({ ...record, collected: Object.freeze([...collected].sort((a,b) => a-b)) });
    this.resolved.set(sourceInstanceId, updated);
    return updated;
  }
  getSnapshot() {
    return [...this.resolved.values()].map(record => ({ ...record, drops: record.drops.map(drop => ({ ...drop })), collected: [...record.collected] }));
  }
}
export function createLootRuntime(config) { return new LootRuntime(config); }
