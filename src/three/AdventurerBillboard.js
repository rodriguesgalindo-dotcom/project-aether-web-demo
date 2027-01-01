import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { DEFAULT_ADVENTURER_PALETTE, createAdventurerPaletteMaterial } from './adventurerSprites.js';

const CAMERA_WORLD = new THREE.Vector3();
const ROOT_WORLD = new THREE.Vector3();

export class AdventurerBillboard {
  constructor(manager, sheetRecord, {
    heightMeters = 1.75, pixelScale = 1, palette = DEFAULT_ADVENTURER_PALETTE,
    billboardYOnly = true, contactShadow = true
  } = {}) {
    if (!sheetRecord?.texture?.isTexture) throw new Error('AdventurerBillboard requer uma textura Three.js válida.');
    if (!Number.isInteger(sheetRecord.cols) || sheetRecord.cols < 1) throw new Error('Metadados de quadros inválidos.');
    if (!Number.isFinite(heightMeters) || heightMeters <= 0 || !Number.isFinite(pixelScale) || pixelScale <= 0) throw new Error('Altura física ou escala inválida.');
    this.manager = manager;
    this.sheetRecord = sheetRecord;
    this.appearance = sheetRecord.appearance;
    this.sequence = sheetRecord.sequence.slice(this.appearance.length + 1);
    this.height = heightMeters * pixelScale;
    this.billboardYOnly = billboardYOnly;
    this.palette = { ...DEFAULT_ADVENTURER_PALETTE, ...palette };
    this.disposed = false;
    this.currentFrame = 0;
    this.elapsed = 0;
    this.playing = false;
    this.animIndex = 0;
    this.frames = Array.from({ length: sheetRecord.cols }, (_, i) => i);
    this.fps = sheetRecord.fps || 8;
    this.loop = Boolean(sheetRecord.loop);

    this.root = new THREE.Group();
    this.root.name = 'player:adventurer';
    this.root.userData.appearance = this.appearance;
    this.root.userData.sequence = sheetRecord.sequence;
    this.root.userData.pivot = 'feet-center';
    this.root.userData.source = 'assets/sprites/characters/adventurer';

    this.map = sheetRecord.texture.clone();
    this.map.needsUpdate = true;
    this.material = createAdventurerPaletteMaterial(this.map, this.palette, { faceVisible: this._faceVisible() });
    this.mesh = new THREE.Mesh(this._geometry(), this.material);
    this.mesh.renderOrder = 2;
    this.root.add(this.mesh);

    if (contactShadow) {
      this.shadowGeometry = new THREE.CircleGeometry(this.height * 0.15, 24);
      this.shadowGeometry.rotateX(-Math.PI / 2);
      this.shadowMaterial = new THREE.MeshBasicMaterial({ color: 0x080b09, transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false });
      this.shadow = new THREE.Mesh(this.shadowGeometry, this.shadowMaterial);
      this.shadow.position.y = 0.012;
      this.shadow.renderOrder = 1;
      this.root.add(this.shadow);
    }
    this.setFrame(0);
    this.playSequence(this.frames, { fps: this.fps, loop: this.loop });
  }

  static async create(manager, options = {}) {
    const appearance = options.appearance === 'female' ? 'female' : 'male';
    const sequence = options.sequence || 'idle';
    const record = await manager.loadSequence(appearance, sequence);
    return new AdventurerBillboard(manager, record, options);
  }

  _geometry() {
    const frameWidth = this.sheetRecord.frame_width;
    const frameHeight = this.sheetRecord.frame_height;
    const visibleHeight = this.sheetRecord.visible_height || frameHeight;
    const geometryHeight = this.height * (frameHeight / visibleHeight);
    const width = geometryHeight * (frameWidth / frameHeight);
    const pivot = this.sheetRecord.pivot || [frameWidth / 2, frameHeight];
    const pivotOffsetX = (pivot[0] / frameWidth - 0.5) * width;
    const pivotOffsetY = (pivot[1] / frameHeight - 0.5) * geometryHeight;
    const geometry = new THREE.PlaneGeometry(width, geometryHeight);
    geometry.translate(-pivotOffsetX, pivotOffsetY, 0);
    return geometry;
  }

  _faceVisible() {
    return this.sequence === 'idle' || this.sequence === 'south_southeast' || this.sequence === 'northeast_east';
  }

  setFrame(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.sheetRecord.cols) throw new RangeError('Quadro inválido: ' + index);
    this.currentFrame = index;
    const halfU = 0.5 / this.sheetRecord.width;
    const halfV = 0.5 / this.sheetRecord.height;
    const cellU = 1 / this.sheetRecord.cols;
    this.map.repeat.set(cellU - 2 * halfU, 1 - 2 * halfV);
    this.map.offset.set(index * cellU + halfU, halfV);
    this.map.needsUpdate = true;
    if (this.material.uniforms?.frameScale) {
      this.material.uniforms.frameScale.value.set(cellU - 2 * halfU, 1 - 2 * halfV);
      this.material.uniforms.frameOffset.value.set(index * cellU + halfU, halfV);
      this.material.uniforms.faceVisible.value = this._faceVisible() ? 1 : 0;
    }
    return this;
  }

  playSequence(frames = this.frames, { fps = this.fps, loop = this.loop } = {}) {
    if (!Array.isArray(frames) || frames.length === 0) throw new Error('A sequência precisa conter quadros.');
    if (!Number.isFinite(fps) || fps <= 0) throw new Error('FPS inválido.');
    if (frames.some(frame => !Number.isInteger(frame) || frame < 0 || frame >= this.sheetRecord.cols)) throw new RangeError('Quadro fora do atlas.');
    this.frames = [...frames];
    this.fps = fps;
    this.loop = Boolean(loop);
    this.animIndex = 0;
    this.elapsed = 0;
    this.playing = this.frames.length > 1;
    this.setFrame(this.frames[0]);
    return this;
  }

  async setSequence(sequence) {
    const record = await this.manager.loadSequence(this.appearance, sequence);
    this._replaceSheet(record);
    return this;
  }

  async setAppearance(appearance) {
    const variant = appearance === 'female' ? 'female' : 'male';
    if (variant === this.appearance) return this;
    const record = await this.manager.loadSequence(variant, this.sequence);
    this._replaceSheet(record);
    this.appearance = variant;
    this.root.userData.appearance = variant;
    return this;
  }

  _replaceSheet(record) {
    const oldMap = this.map;
    const oldMaterial = this.material;
    const oldGeometry = this.mesh.geometry;
    this.sheetRecord = record;
    this.sequence = record.sequence.slice(record.appearance.length + 1);
    this.map = record.texture.clone();
    this.map.needsUpdate = true;
    this.material = createAdventurerPaletteMaterial(this.map, this.palette, { faceVisible: this._faceVisible() });
    this.mesh.material = this.material;
    this.mesh.geometry = this._geometry();
    oldGeometry.dispose();
    oldMaterial.dispose();
    oldMap.dispose();
    this.root.userData.sequence = record.sequence;
    this.playSequence(Array.from({ length: record.cols }, (_, i) => i), { fps: record.fps || 8, loop: record.loop });
  }

  setPalette(palette = {}) {
    this.palette = { ...this.palette, ...palette };
    for (const key of ['skin','hair','eye','outfit']) {
      const uniform = ({skin:'skinColor',hair:'hairColor',eye:'eyeColor',outfit:'outfitColor'})[key];
      if (this.material.uniforms?.[uniform]) this.material.uniforms[uniform].value.set(this.palette[key]);
    }
    return this;
  }

  stopAnimation() {
    this.playing = false;
    this.elapsed = 0;
    return this;
  }

  update(deltaSeconds, camera) {
    if (this.disposed) return;
    if (camera && this.billboardYOnly) {
      camera.getWorldPosition(CAMERA_WORLD);
      this.root.getWorldPosition(ROOT_WORLD);
      const dx = CAMERA_WORLD.x - ROOT_WORLD.x;
      const dz = CAMERA_WORLD.z - ROOT_WORLD.z;
      if (Math.abs(dx) + Math.abs(dz) > 1e-7) this.root.rotation.y = Math.atan2(dx, dz);
    }
    if (!this.playing || this.fps <= 0) return;
    this.elapsed += Math.max(0, Math.min(Number(deltaSeconds) || 0, 0.25));
    const duration = 1 / this.fps;
    while (this.elapsed >= duration && this.playing) {
      this.elapsed -= duration;
      if (this.animIndex < this.frames.length - 1) this.animIndex++;
      else if (this.loop) this.animIndex = 0;
      else { this.playing = false; break; }
      this.setFrame(this.frames[this.animIndex]);
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.root.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.map.dispose();
    if (this.shadow) {
      this.root.remove(this.shadow);
      this.shadow.geometry.dispose();
      this.shadow.material.dispose();
    }
    this.frames.length = 0;
  }
}
