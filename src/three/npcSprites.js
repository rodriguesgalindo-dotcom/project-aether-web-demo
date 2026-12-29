import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

export const NPC_SHEET_LAYOUT = Object.freeze({
  width: 864, height: 1152, cols: 4, rows: 3,
  frameWidth: 216, frameHeight: 384, frameAspect: 9 / 16,
  rowsByPurpose: Object.freeze({ portraits: 0, fullBody: 1, actions: 2 })
});

export const NPC_ROSTER = Object.freeze({
  rurik_vhal: Object.freeze({ npcId:'rurik_vhal', name:'Rurik Vhal', folder:'rurik_vhal', fileName:'1798510012419.png', heightMeters:1.90 }),
  dame_ysoria_kest: Object.freeze({ npcId:'dame_ysoria_kest', name:'Dame Ysoria Kest', folder:'dame_ysoria_kest', fileName:'1798510019932.png', heightMeters:1.78 }),
  nym_ardel: Object.freeze({ npcId:'nym_ardel', name:'Nym Ardel', folder:'nym_ardel', fileName:'1798510027428.png', heightMeters:1.68 }),
  taren_voss: Object.freeze({ npcId:'taren_voss', name:'Taren Voss', folder:'taren_voss', fileName:'1798510035139.png', heightMeters:1.83 }),
  brother_othmar_vale: Object.freeze({ npcId:'brother_othmar_vale', name:'Irmão Othmar Vale', folder:'brother_othmar_vale', fileName:'1798510042537.png', heightMeters:1.75 }),
  maelis_dorn: Object.freeze({ npcId:'maelis_dorn', name:'Maelis Dorn', folder:'maelis_dorn', fileName:'1798510049414.png', heightMeters:1.72 })
});

const ALIASES = Object.freeze({
  rurik:'rurik_vhal', 'rurik vhal':'rurik_vhal',
  ysoria:'dame_ysoria_kest', 'ysoria kest':'dame_ysoria_kest', 'dame ysoria kest':'dame_ysoria_kest',
  nym:'nym_ardel', 'nym ardel':'nym_ardel',
  taren:'taren_voss', 'taren voss':'taren_voss',
  othmar:'brother_othmar_vale', 'othmar vale':'brother_othmar_vale', 'irmao othmar vale':'brother_othmar_vale',
  maelis:'maelis_dorn', 'maelis dorn':'maelis_dorn'
});

const REPO = Object.freeze({
  owner:'rodriguesgalindo-dotcom',
  repo:'project-aether-web-demo',
  branch:'main',
  baseDir:'assets/sprites/characters/advanced_class_npcs'
});

function normalizeAlias(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
}

export function normalizeNpcFolder(value) {
  const normalized = normalizeAlias(value);
  const canonical = normalized.replace(/\s+/g,'_');
  if (NPC_ROSTER[canonical]) return canonical;
  if (ALIASES[normalized]) return ALIASES[normalized];
  throw new Error('NPC não cadastrado no roster: ' + value);
}

export function buildGithubNpcUrl(folderName, fileName) {
  const key = normalizeNpcFolder(folderName);
  const entry = NPC_ROSTER[key];
  const selectedFile = fileName ?? entry.fileName;
  if (selectedFile !== entry.fileName) throw new Error('Arquivo não registrado para ' + entry.name + ': ' + selectedFile);
  return [
    'https://raw.githubusercontent.com', REPO.owner, REPO.repo, REPO.branch,
    REPO.baseDir, entry.folder, encodeURIComponent(selectedFile)
  ].join('/');
}

export class NpcSpriteSheetManager {
  constructor({ onProgress = null } = {}) {
    this.onProgress = onProgress;
    this.loader = new THREE.TextureLoader();
    this.loader.setCrossOrigin('anonymous');
    this.cache = new Map();
    this.disposed = false;
  }

  async loadNpcSheet(folderName, { cols = 4, rows = 3, fileName, onProgress } = {}) {
    if (this.disposed) throw new Error('NpcSpriteSheetManager já foi descartado.');
    const key = normalizeNpcFolder(folderName);
    const rosterEntry = NPC_ROSTER[key];
    if (cols !== NPC_SHEET_LAYOUT.cols || rows !== NPC_SHEET_LAYOUT.rows) {
      throw new Error('A folha registrada usa grade 4×3; configuração recebida: ' + cols + '×' + rows);
    }

    const url = buildGithubNpcUrl(key, fileName);
    const cacheKey = [url, cols, rows].join('|');
    if (this.cache.has(cacheKey)) return this.cache.get(cacheKey);

    const pending = new Promise((resolve, reject) => {
      this.loader.load(url, texture => {
        const imageWidth = texture.image?.naturalWidth || texture.image?.width;
        const imageHeight = texture.image?.naturalHeight || texture.image?.height;
        if (imageWidth !== NPC_SHEET_LAYOUT.width || imageHeight !== NPC_SHEET_LAYOUT.height) {
          texture.dispose();
          reject(new Error(rosterEntry.name + ': dimensão inesperada ' + imageWidth + '×' + imageHeight + '; esperado 864×1152.'));
          return;
        }

        texture.colorSpace = THREE.SRGBColorSpace;
        texture.flipY = true;
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.magFilter = THREE.LinearFilter;
        texture.minFilter = THREE.LinearFilter;
        texture.generateMipmaps = false;
        texture.premultiplyAlpha = false;
        texture.needsUpdate = true;

        resolve({
          npcId:rosterEntry.npcId, name:rosterEntry.name, texture, cols, rows,
          meta:{
            ...rosterEntry, width:imageWidth, height:imageHeight,
            frameWidth:imageWidth/cols, frameHeight:imageHeight/rows,
            frameAspect:(imageWidth/cols)/(imageHeight/rows), layout:NPC_SHEET_LAYOUT
          }
        });
      }, event => {
        const callback = onProgress ?? this.onProgress;
        if (typeof callback === 'function') callback(rosterEntry,event);
      }, error => reject(new Error('Falha ao carregar ' + rosterEntry.name + ': ' + (error?.message ?? error))));
    });

    this.cache.set(cacheKey,pending);
    try { return await pending; }
    catch(error) { this.cache.delete(cacheKey); throw error; }
  }

  async preloadAll(options = {}) {
    const keys = Object.keys(NPC_ROSTER);
    const results = await Promise.allSettled(keys.map(key => this.loadNpcSheet(key,options)));
    return results.map((result,index) => ({
      npcId:keys[index], status:result.status,
      value:result.status === 'fulfilled' ? result.value : undefined,
      reason:result.status === 'rejected' ? result.reason : undefined
    }));
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    for (const pending of this.cache.values()) pending.then(record => record.texture.dispose()).catch(() => {});
    this.cache.clear();
  }
}
