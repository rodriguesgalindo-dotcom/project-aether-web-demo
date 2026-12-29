import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const DEFAULT_ALPHA_TEST = 0.035;
const DEFAULT_LAYER_ORDER_STEP = 0.0005;

function assertTexture(record, label) {
  if (!record?.texture?.isTexture) throw new TypeError(`${label}: texture Three.js inválida.`);
  const image = record.texture.image;
  if (!image || !Number.isInteger(image.width) || !Number.isInteger(image.height)) {
    throw new TypeError(`${label}: a textura ainda não possui dimensões válidas.`);
  }
  return image;
}

function frameIndices(record, label) {
  const frames = record.frames;
  if (!Array.isArray(frames) || frames.length === 0) {
    throw new TypeError(`${label}: metadados frames são obrigatórios.`);
  }
  return frames.map((frame, index) => {
    const value = Number.isInteger(frame) ? frame : frame?.frame;
    if (!Number.isInteger(value) || value < 0 || value >= record.cols * record.rows) {
      throw new RangeError(`${label}: índice de quadro inválido na posição ${index}.`);
    }
    return value;
  });
}

export function validateAdventurerAtlas(record, label = 'atlas') {
  const image = assertTexture(record, label);
  const { cols, rows, width, height, frame_width: frameWidth, frame_height: frameHeight, pivot } = record;

  for (const [name, value] of Object.entries({ cols, rows, width, height, frameWidth, frameHeight })) {
    if (!Number.isInteger(value) || value <= 0) throw new TypeError(`${label}: ${name} deve ser inteiro positivo.`);
  }
  if (image.width !== width || image.height !== height) {
    throw new Error(`${label}: textura ${image.width}x${image.height} diverge dos metadados ${width}x${height}.`);
  }
  if (cols * frameWidth !== width || rows * frameHeight !== height) {
    throw new Error(`${label}: grade ${cols}x${rows} não divide exatamente o atlas ${width}x${height}.`);
  }
  if (!Array.isArray(pivot) || pivot.length !== 2 || !pivot.every(Number.isFinite) ||
      pivot[0] < 0 || pivot[0] > frameWidth || pivot[1] < 0 || pivot[1] > frameHeight) {
    throw new Error(`${label}: pivô deve estar dentro da célula e usar [x, y].`);
  }
  if (typeof record.sequence !== 'string' || !record.sequence) {
    throw new Error(`${label}: sequence é obrigatório para impedir mistura de animações.`);
  }
  if (!Number.isFinite(record.fps) || record.fps <= 0 || typeof record.loop !== 'boolean') {
    throw new Error(`${label}: fps e loop explícitos são obrigatórios.`);
  }
  const indices = frameIndices(record, label);
  return { imageWidth: image.width, imageHeight: image.height, frameIndices: indices };
}

function samePair(a, b, epsilon = 0.001) {
  return Array.isArray(a) && Array.isArray(b) && a.length === 2 && b.length === 2 &&
    Math.abs(a[0] - b[0]) <= epsilon && Math.abs(a[1] - b[1]) <= epsilon;
}

function validateLayerCompatibility(body, layer, label, bodyFrames) {
  const meta = validateAdventurerAtlas(layer, label);
  if (layer.sequence !== body.sequence) {
    throw new Error(`${label}: sequência "${layer.sequence}" não corresponde ao corpo "${body.sequence}".`);
  }
  if (layer.appearance && layer.appearance !== 'shared' && layer.appearance !== body.appearance) {
    throw new Error(`${label}: aparência "${layer.appearance}" não corresponde a "${body.appearance}".`);
  }
  if (layer.frame_width !== body.frame_width || layer.frame_height !== body.frame_height ||
      !samePair(layer.pivot, body.pivot)) {
    throw new Error(`${label}: canvas por quadro ou pivô incompatível com o corpo-base.`);
  }
  if (layer.fps !== body.fps || layer.loop !== body.loop) {
    throw new Error(`${label}: fps/loop precisam corresponder à animação-base.`);
  }

  const frameMap = layer.frameMap
    ? [...layer.frameMap]
    : (meta.frameIndices.length === bodyFrames.length &&
       meta.frameIndices.every((value, index) => value === bodyFrames[index])
        ? [...meta.frameIndices]
        : null);

  if (!Array.isArray(frameMap) || frameMap.length !== bodyFrames.length) {
    throw new Error(`${label}: frameMap explícito é necessário quando a ordem/quantidade de quadros difere.`);
  }
  if (frameMap.some(value => !Number.isInteger(value) || value < 0 || value >= layer.cols * layer.rows)) {
    throw new RangeError(`${label}: frameMap contém célula fora do atlas.`);
  }
  return frameMap;
}

function makeFrameGeometry(record, heightMeters) {
  const width = heightMeters * (record.frame_width / record.frame_height);
  const height = heightMeters;
  const pivotX = (record.pivot[0] / record.frame_width - 0.5) * width;
  const pivotY = (record.pivot[1] / record.frame_height - 0.5) * height;
  const geometry = new THREE.PlaneGeometry(width, height);
  geometry.translate(-pivotX, pivotY, 0);
  return geometry;
}

function applyAtlasCell(texture, record, cellIndex) {
  const col = cellIndex % record.cols;
  const row = Math.floor(cellIndex / record.cols);
  const halfU = 0.5 / record.width;
  const halfV = 0.5 / record.height;
  texture.repeat.set(1 / record.cols - 2 * halfU, 1 / record.rows - 2 * halfV);
  texture.offset.set(col / record.cols + halfU, 1 - (row + 1) / record.rows + halfV);
  texture.needsUpdate = true;
}

/**
 * Composição de aparência por camadas. O corpo-base é obrigatório e continua
 * controlando a animação; camadas cosméticas opcionais apenas acompanham seus frames.
 *
 * Cada record deve conter: texture, sequence, appearance, cols, rows, width,
 * height, frame_width, frame_height, pivot, frames, fps e loop.
 * Camadas com ordem de quadros diferente precisam declarar frameMap.
 */
export class LayeredAdventurerSprite {
  constructor({
    body,
    layers = {},
    heightMeters = 1.75,
    alphaTest = DEFAULT_ALPHA_TEST,
    layerOrderStep = DEFAULT_LAYER_ORDER_STEP,
    contactShadow = true
  } = {}) {
    if (!body) throw new TypeError('LayeredAdventurerSprite exige um corpo-base; ele não pode ser opcional.');
    if (!Number.isFinite(heightMeters) || heightMeters <= 0) throw new RangeError('heightMeters deve ser positivo.');
    if (!Number.isFinite(alphaTest) || alphaTest < 0 || alphaTest >= 1) throw new RangeError('alphaTest inválido.');

    const bodyMeta = validateAdventurerAtlas(body, 'body');
    this.bodyRecord = body;
    this.bodyFrames = bodyMeta.frameIndices;
    this.heightMeters = heightMeters;
    this.alphaTest = alphaTest;
    this.layerOrderStep = layerOrderStep;
    this.elapsed = 0;
    this.cursor = 0;
    this.playing = false;
    this.disposed = false;
    this.layerEntries = new Map();

    this.root = new THREE.Group();
    this.root.name = 'player:layered-adventurer';
    this.root.userData.sequence = body.sequence;
    this.root.userData.appearance = body.appearance || 'unspecified';
    this.root.userData.pivot = 'shared-feet-contact';

    this.spriteGroup = new THREE.Group();
    this.spriteGroup.name = 'adventurer-visual-layers';
    this.root.add(this.spriteGroup);
    this.body = this._createMesh(body, 'body', 0);
    this.spriteGroup.add(this.body.mesh);

    let order = 1;
    for (const [name, config] of Object.entries(layers)) {
      this.addLayer(name, config, { visible: config?.visible === true, order });
      order += 1;
    }

    if (contactShadow) {
      this.shadowGeometry = new THREE.CircleGeometry(heightMeters * 0.15, 24);
      this.shadowGeometry.rotateX(-Math.PI / 2);
      this.shadowMaterial = new THREE.MeshBasicMaterial({
        color: 0x080b09, transparent: true, opacity: 0.22,
        depthWrite: false, toneMapped: false
      });
      this.shadow = new THREE.Mesh(this.shadowGeometry, this.shadowMaterial);
      this.shadow.position.y = 0.012;
      this.shadow.renderOrder = 1;
      this.shadow.name = 'ground-contact-shadow';
      this.root.add(this.shadow);
    }

    this.setFrameCursor(0);
    this.playing = this.bodyFrames.length > 1;
  }

  _createMesh(record, name, order) {
    const map = record.texture.clone();
    map.needsUpdate = true;
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    const material = new THREE.MeshBasicMaterial({
      map, transparent: true, alphaTest: this.alphaTest,
      side: THREE.DoubleSide, depthWrite: false, toneMapped: false
    });
    if (record.tintHex) material.color.set(record.tintHex);
    const geometry = makeFrameGeometry(this.bodyRecord, this.heightMeters);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.z = order * this.layerOrderStep;
    mesh.renderOrder = 2 + order;
    return { mesh, map, material, geometry };
  }

  addLayer(name, record, { visible = false, order = this.layerEntries.size + 1 } = {}) {
    this._assertActive();
    if (typeof name !== 'string' || !name.trim()) throw new TypeError('Nome de camada obrigatório.');
    if (this.layerEntries.has(name)) throw new Error(`Camada já existe: ${name}`);
    const frameMap = validateLayerCompatibility(this.bodyRecord, record, `layer:${name}`, this.bodyFrames);
    const resources = this._createMesh(record, name, order);
    resources.mesh.visible = Boolean(visible);
    this.spriteGroup.add(resources.mesh);
    this.layerEntries.set(name, { ...resources, record, frameMap, order, visible: Boolean(visible) });
    this._applyLayerFrame(this.layerEntries.get(name), this.cursor);
    return this;
  }

  setLayerVisible(name, visible) {
    this._assertActive();
    const entry = this.layerEntries.get(name);
    if (!entry) throw new Error(`Camada desconhecida: ${name}`);
    entry.visible = Boolean(visible);
    entry.mesh.visible = entry.visible;
    return this;
  }

  setLayerTint(name, tintHex = null) {
    this._assertActive();
    const entry = this.layerEntries.get(name);
    if (!entry) throw new Error(`Camada desconhecida: ${name}`);
    entry.material.color.set(tintHex || '#ffffff');
    return this;
  }

  _applyLayerFrame(entry, cursor) {
    applyAtlasCell(entry.map, entry.record, entry.frameMap[cursor]);
  }

  setFrameCursor(cursor) {
    this._assertActive();
    if (!Number.isInteger(cursor) || cursor < 0 || cursor >= this.bodyFrames.length) {
      throw new RangeError(`Cursor de animação fora da sequência: ${cursor}`);
    }
    this.cursor = cursor;
    applyAtlasCell(this.body.map, this.bodyRecord, this.bodyFrames[cursor]);
    for (const entry of this.layerEntries.values()) this._applyLayerFrame(entry, cursor);
    return this;
  }

  setFrameCell(cellIndex) {
    const cursor = this.bodyFrames.indexOf(cellIndex);
    if (cursor < 0) throw new RangeError(`Célula ${cellIndex} não pertence à sequência-base.`);
    return this.setFrameCursor(cursor);
  }

  play({ reset = false } = {}) {
    this._assertActive();
    if (reset) this.setFrameCursor(0);
    this.elapsed = 0;
    this.playing = this.bodyFrames.length > 1;
    return this;
  }

  pause() {
    this._assertActive();
    this.playing = false;
    return this;
  }

  update(deltaSeconds) {
    this._assertActive();
    if (!this.playing || !Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return this;
    this.elapsed += deltaSeconds;
    const frameDuration = 1 / this.bodyRecord.fps;
    while (this.elapsed >= frameDuration && this.playing) {
      this.elapsed -= frameDuration;
      const next = this.cursor + 1;
      if (next >= this.bodyFrames.length) {
        if (this.bodyRecord.loop) this.setFrameCursor(0);
        else {
          this.setFrameCursor(this.bodyFrames.length - 1);
          this.playing = false;
        }
      } else {
        this.setFrameCursor(next);
      }
    }
    return this;
  }

  setContactOffset(x = 0, y = 0) {
    this._assertActive();
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError('Offset de contato inválido.');
    this.spriteGroup.position.set(x, y, 0);
    return this;
  }

  _assertActive() {
    if (this.disposed) throw new Error('LayeredAdventurerSprite já foi descartado.');
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    const disposeResources = entry => {
      entry.mesh.parent?.remove(entry.mesh);
      entry.geometry.dispose();
      entry.material.dispose();
      entry.map.dispose();
    };
    disposeResources(this.body);
    for (const entry of this.layerEntries.values()) disposeResources(entry);
    this.layerEntries.clear();
    this.shadow?.parent?.remove(this.shadow);
    this.shadowGeometry?.dispose();
    this.shadowMaterial?.dispose();
    this.root.parent?.remove(this.root);
  }
}
