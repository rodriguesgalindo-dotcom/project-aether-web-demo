import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

/**
 * Project Aether — NPC 2.5D runtime.
 * Sprite sheets must be pre-cleaned transparent PNGs. crop is a normalized
 * top-left rectangle around the actual 12-frame grid, excluding title/header.
 * No guessed sheet layout is applied: the caller must supply verified crop data.
 */

export const DIRECTIONS_8 = Object.freeze(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
export const ZONES = Object.freeze({ STARTER: 'starter_city', ADVANCED: 'advanced_city' });

export const NPC_SPAWN_RULES = Object.freeze([
  { npcId: 'faelen', tier: 'guardiao', zoneId: ZONES.STARTER, permanentInZone: false, heightMeters: 1.93, position: [12, 0, -4] },
  { npcId: 'camile', tier: 'maga', zoneId: ZONES.STARTER, permanentInZone: false, heightMeters: 1.56, position: [-10, 0, -6] },
  { npcId: 'faelen', tier: 'paladino', zoneId: ZONES.ADVANCED, permanentInZone: true, heightMeters: 1.93, unlockClassId: 'paladino', minLevel: 13, requiredQuestId: 'prova_do_limiar', position: [0, 0, -18] },
  { npcId: 'camile', tier: 'arquimaga', zoneId: ZONES.ADVANCED, permanentInZone: true, heightMeters: 1.56, unlockClassId: 'arquimago', minLevel: 13, requiredQuestId: 'eco_da_cinza_antiga', position: [8, 0, -16] },
]);

const DEFAULT_ROW_MAP = Object.freeze({ N: 0, NE: 1, E: 2, SE: 3, S: 4, SW: 5, W: 6, NW: 7 });

function normalizedCrop(crop) {
  if (!crop || ![crop.x, crop.y, crop.width, crop.height].every(Number.isFinite)) {
    throw new Error('Sprite crop ausente: informe um retângulo normalizado verificado para excluir cabeçalhos e margens.');
  }
  if (crop.x < 0 || crop.y < 0 || crop.width <= 0 || crop.height <= 0 ||
      crop.x + crop.width > 1 || crop.y + crop.height > 1) {
    throw new Error('Sprite crop inválido: os limites devem estar entre 0 e 1.');
  }
  return crop;
}

export class DirectionalSpriteController {
  constructor({
    texture,
    crop,
    framesPerRow = 12,
    totalRows = 8,
    directionToRow = DEFAULT_ROW_MAP,
    fps = 12,
    heightMeters = 1.93,
    referenceHeightMeters = 1.93,
    worldUnitsPerMeter = 1,
    shadowRadius = 0.28,
  }) {
    if (!texture?.isTexture) throw new Error('DirectionalSpriteController requer uma THREE.Texture válida.');
    if (framesPerRow !== 12) throw new Error('As animações fornecidas devem usar exatamente 12 quadros por ciclo.');
    if (!Number.isFinite(heightMeters) || heightMeters <= 0 || referenceHeightMeters <= 0) throw new Error('Altura física inválida.');
    this.group = new THREE.Group();
    this.baseTexture = texture;
    this.crop = normalizedCrop(crop);
    this.framesPerRow = framesPerRow;
    this.totalRows = totalRows;
    this.directionToRow = { ...DEFAULT_ROW_MAP, ...directionToRow };
    this.fps = Math.max(1, fps);
    this.frame = 0;
    this.elapsed = 0;
    this.direction = 'S';
    this.disposed = false;

    const relativeScale = (heightMeters / referenceHeightMeters) * worldUnitsPerMeter;
    const frameAspect = (crop.width / framesPerRow) / (crop.height / totalRows);
    const planeHeight = relativeScale;
    const planeWidth = planeHeight * frameAspect;

    this.texture = texture.clone();
    this.texture.minFilter = THREE.NearestFilter;
    this.texture.magFilter = THREE.NearestFilter;
    this.texture.generateMipmaps = false;
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.needsUpdate = true;

    this.material = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      alphaTest: 0.5,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const geometry = new THREE.PlaneGeometry(planeWidth, planeHeight);
    geometry.translate(0, planeHeight / 2, 0); // feet at local y=0
    this.plane = new THREE.Mesh(geometry, this.material);
    this.plane.position.y = 0;
    this.group.add(this.plane);

    const shadowGeometry = new THREE.CircleGeometry(shadowRadius * (heightMeters / referenceHeightMeters), 24);
    shadowGeometry.rotateX(-Math.PI / 2);
    this.shadowMaterial = new THREE.MeshBasicMaterial({
      color: 0x080b09, transparent: true, opacity: 0.36, depthWrite: false,
    });
    this.shadow = new THREE.Mesh(shadowGeometry, this.shadowMaterial);
    this.shadow.position.y = 0.012;
    this.shadow.renderOrder = 1;
    this.group.add(this.shadow);
    this.applyFrame();
  }

  setDirection(direction) {
    if (!(direction in this.directionToRow)) throw new Error('Direção de sprite inválida: ' + direction);
    this.direction = direction;
    this.applyFrame();
  }

  setFps(fps) { this.fps = Math.max(1, Number(fps) || 1); }

  setFrame(frame) {
    this.frame = ((Math.trunc(frame) % this.framesPerRow) + this.framesPerRow) % this.framesPerRow;
    this.applyFrame();
  }

  update(deltaSeconds, camera) {
    if (this.disposed) return;
    const delta = Math.max(0, Math.min(Number(deltaSeconds) || 0, 0.25));
    // Y-only billboard: the sprite never pitches toward an elevated camera.
    const dx = camera.position.x - this.group.position.x;
    const dz = camera.position.z - this.group.position.z;
    if (Math.abs(dx) + Math.abs(dz) > 1e-6) this.plane.rotation.y = Math.atan2(dx, dz);

    this.elapsed += delta;
    const frameDuration = 1 / this.fps;
    const steps = Math.floor(this.elapsed / frameDuration);
    if (steps > 0) {
      this.elapsed -= steps * frameDuration;
      this.frame = (this.frame + steps) % this.framesPerRow;
      this.applyFrame();
    }
  }

  applyFrame() {
    const row = this.directionToRow[this.direction] ?? 4;
    const frameWidth = this.crop.width / this.framesPerRow;
    const frameHeight = this.crop.height / this.totalRows;
    const u = this.crop.x + this.frame * frameWidth;
    const top = this.crop.y + row * frameHeight;
    this.texture.repeat.set(frameWidth, frameHeight);
    // Three.js texture offset uses a bottom-left origin; crop metadata uses top-left.
    this.texture.offset.set(u, 1 - top - frameHeight);
    this.texture.needsUpdate = true;
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.plane.geometry.dispose();
    this.material.dispose();
    this.texture.dispose();
    this.shadow.geometry.dispose();
    this.shadowMaterial.dispose();
  }
}


/**
 * Sprite controller for irregular source sheets.
 *
 * Each clip is authored with explicit source-pixel rectangles and a per-frame
 * pivot (top-left pixel coordinates). No grid, equal-cell, or 12-frame
 * assumptions are made. The frame map must come from reviewed source art.
 *
 * clips example:
 * {
 *   idle: { fps: 6, loop: true, directions: {
 *     S: [{ x: 10, y: 20, width: 80, height: 120, pivotX: 40, pivotY: 118 }]
 *   }}
 * }
 */
export class FrameRegionSpriteController {
  constructor({
    texture,
    clips,
    heightMeters = 1.8,
    worldUnitsPerMeter = 1,
    alphaTest = 0.05,
    shadowRadius = 0.24,
  }) {
    if (!texture?.isTexture || !texture.image?.width || !texture.image?.height) {
      throw new Error('FrameRegionSpriteController requer textura carregada com dimensões.');
    }
    if (!clips || typeof clips !== 'object' || !Object.keys(clips).length) {
      throw new Error('Mapa explícito de animações ausente.');
    }
    if (!Number.isFinite(heightMeters) || heightMeters <= 0 ||
        !Number.isFinite(worldUnitsPerMeter) || worldUnitsPerMeter <= 0) {
      throw new Error('Escala física inválida para NPC.');
    }

    this.baseTexture = texture;
    this.imageWidth = texture.image.width;
    this.imageHeight = texture.image.height;
    this.clips = clips;
    this.height = heightMeters * worldUnitsPerMeter;
    this.group = new THREE.Group();
    this.group.name = 'npc-frame-region';
    this.disposed = false;
    this.elapsed = 0;
    this.frameIndex = 0;
    this.currentClip = null;
    this.currentDirection = 'S';
    this.frames = [];
    this.fps = 6;
    this.loop = true;
    this.playing = false;

    this.texture = texture.clone();
    this.texture.minFilter = THREE.NearestFilter;
    this.texture.magFilter = THREE.NearestFilter;
    this.texture.generateMipmaps = false;
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.material = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      alphaTest,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    this.plane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.material);
    this.group.add(this.plane);

    const shadowGeometry = new THREE.CircleGeometry(shadowRadius * worldUnitsPerMeter, 24);
    shadowGeometry.rotateX(-Math.PI / 2);
    this.shadowMaterial = new THREE.MeshBasicMaterial({
      color: 0x080b09, transparent: true, opacity: 0.3,
      depthWrite: false, toneMapped: false,
    });
    this.shadow = new THREE.Mesh(shadowGeometry, this.shadowMaterial);
    this.shadow.position.y = 0.012;
    this.shadow.renderOrder = 1;
    this.group.add(this.shadow);

    this.setAnimation(Object.keys(clips)[0], 'S');
  }

  _resolveFrames(clipName, direction) {
    const clip = this.clips[clipName];
    if (!clip) throw new Error('Animação inexistente: ' + clipName);
    const frames = clip.directions?.[direction] ?? clip.frames;
    if (!Array.isArray(frames) || !frames.length) {
      throw new Error('Quadros ausentes para ' + clipName + '/' + direction);
    }
    for (const frame of frames) {
      const values = [frame?.x, frame?.y, frame?.width, frame?.height, frame?.pivotX, frame?.pivotY];
      if (!values.every(Number.isFinite) || frame.width <= 0 || frame.height <= 0 ||
          frame.x < 0 || frame.y < 0 || frame.x + frame.width > this.imageWidth ||
          frame.y + frame.height > this.imageHeight ||
          frame.pivotX < 0 || frame.pivotX > frame.width ||
          frame.pivotY < 0 || frame.pivotY > frame.height) {
        throw new Error('Retângulo/pivô inválido em ' + clipName + '/' + direction);
      }
    }
    return frames;
  }

  setAnimation(clipName, direction = this.currentDirection, { restart = true } = {}) {
    const clip = this.clips[clipName];
    const frames = this._resolveFrames(clipName, direction);
    if (!restart && this.currentClip === clipName && this.currentDirection === direction) return this;
    this.currentClip = clipName;
    this.currentDirection = direction;
    this.frames = frames;
    this.fps = Number.isFinite(clip.fps) && clip.fps > 0 ? clip.fps : 6;
    this.loop = clip.loop !== false;
    this.playing = frames.length > 1;
    this.frameIndex = 0;
    this.elapsed = 0;
    this._applyFrame();
    return this;
  }

  setDirection(direction) {
    return this.setAnimation(this.currentClip, direction, { restart: false });
  }

  _applyFrame() {
    const frame = this.frames[this.frameIndex];
    const u = frame.x / this.imageWidth;
    const top = frame.y / this.imageHeight;
    const width = frame.width / this.imageWidth;
    const height = frame.height / this.imageHeight;
    this.texture.repeat.set(width, height);
    this.texture.offset.set(u, 1 - top - height);
    this.texture.needsUpdate = true;

    const scale = this.height / frame.height;
    this.plane.scale.set(frame.width * scale, frame.height * scale, 1);
    this.plane.position.set(
      (frame.width * 0.5 - frame.pivotX) * scale,
      (frame.pivotY - frame.height * 0.5) * scale,
      0
    );
  }

  update(deltaSeconds, camera) {
    if (this.disposed) return;
    if (camera) {
      const dx = camera.position.x - this.group.position.x;
      const dz = camera.position.z - this.group.position.z;
      if (Math.abs(dx) + Math.abs(dz) > 1e-6) this.plane.rotation.y = Math.atan2(dx, dz);
    }
    if (!this.playing) return;
    this.elapsed += Math.max(0, Math.min(Number(deltaSeconds) || 0, 0.25));
    const duration = 1 / this.fps;
    while (this.elapsed >= duration && this.playing) {
      this.elapsed -= duration;
      if (this.frameIndex < this.frames.length - 1) this.frameIndex++;
      else if (this.loop) this.frameIndex = 0;
      else { this.playing = false; break; }
      this._applyFrame();
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.group.remove(this.plane, this.shadow);
    this.plane.geometry.dispose();
    this.material.dispose();
    this.texture.dispose();
    this.shadow.geometry.dispose();
    this.shadowMaterial.dispose();
    this.frames = [];
  }
}

/**
 * Converts world movement to an 8-way direction in camera screen-space.
 * Camera right and camera screen-up are projected onto the ground plane.
 */
export function vectorToCameraDirection8(dx, dz, camera) {
  if (Math.hypot(dx, dz) < 1e-7) return 'S';
  camera.updateMatrixWorld();
  const e = camera.matrixWorld.elements;
  const right = new THREE.Vector2(e[0], e[2]).normalize();
  const up = new THREE.Vector2(e[4], e[6]).normalize();
  const movement = new THREE.Vector2(dx, dz).normalize();
  const horizontal = movement.dot(right);
  const vertical = movement.dot(up);
  const angle = (Math.atan2(horizontal, vertical) * 180 / Math.PI + 360) % 360;
  return DIRECTIONS_8[Math.round(angle / 45) % 8];
}

export class WorldZoneManager {
  constructor({ rules = NPC_SPAWN_RULES, advancedCityAvailable = false } = {}) {
    this.rules = rules;
    this.zoneAvailability = new Map([[ZONES.STARTER, true], [ZONES.ADVANCED, Boolean(advancedCityAvailable)]]);
    this.activeZone = null;
    this.activeScene = null;
    this.spawned = new Map();
  }

  setZoneAvailable(zoneId, available) {
    this.zoneAvailability.set(zoneId, Boolean(available));
  }

  loadZone(zoneId, scene, factory) {
    if (!this.zoneAvailability.get(zoneId)) {
      throw new Error('Zona indisponível: ' + zoneId + '. O mapa ainda não foi implementado/liberado.');
    }
    if (!scene?.isScene || typeof factory !== 'function') throw new Error('Cena Three.js e factory são obrigatórias.');
    this.clearZone();
    this.activeZone = zoneId;
    this.activeScene = scene;

    const seen = new Set();
    for (const rule of this.rules.filter(item => item.zoneId === zoneId)) {
      if (seen.has(rule.npcId)) throw new Error('Regra duplicada para ' + rule.npcId + ' em ' + zoneId);
      seen.add(rule.npcId);
      const controller = factory(rule);
      if (!controller?.group?.isObject3D || typeof controller.update !== 'function' || typeof controller.dispose !== 'function') {
        throw new Error('A factory deve retornar um controlador Three.js válido para ' + rule.npcId);
      }
      controller.group.position.set(...rule.position);
      scene.add(controller.group);
      this.spawned.set(rule.npcId, { rule, controller });
    }
    return [...this.spawned.values()].map(entry => entry.rule);
  }

  canUnlockClass(npcId, player) {
    const entry = this.spawned.get(npcId);
    const rule = entry?.rule;
    if (!rule?.unlockClassId || this.activeZone !== ZONES.ADVANCED) return false;
    if ((Number(player?.level) || 0) < (rule.minLevel ?? 1)) return false;
    return !rule.requiredQuestId || player?.questsCompleted?.[rule.requiredQuestId] === true;
  }

  update(deltaSeconds, camera) {
    for (const { controller } of this.spawned.values()) controller.update(deltaSeconds, camera);
  }

  clearZone() {
    for (const { controller } of this.spawned.values()) {
      this.activeScene?.remove(controller.group);
      controller.dispose();
    }
    this.spawned.clear();
    this.activeScene = null;
    this.activeZone = null;
  }

  dispose() { this.clearZone(); }
}

export function loadNpcTexture(url, onProgress) {
  const loader = new THREE.TextureLoader();
  return new Promise((resolve, reject) => {
    loader.load(url, texture => {
      texture.minFilter = THREE.NearestFilter;
      texture.magFilter = THREE.NearestFilter;
      texture.generateMipmaps = false;
      texture.colorSpace = THREE.SRGBColorSpace;
      resolve(texture);
    }, onProgress, reject);
  });
}
