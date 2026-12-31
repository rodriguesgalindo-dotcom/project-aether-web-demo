import * as THREE from 'three';
import { SPRITE_CONTRACT } from './animationContract';
import { HumanoidSkeleton } from './HumanoidSkeleton';
import type { HumanoidBoneName } from './HumanoidSkeleton';

export interface SkinConfig {
  id: string;
  texture: THREE.Texture;
  heightScale?: number;
  tintColor?: number;
  /** Skeleton whose bones deform this skin. Required by HumanoidRig. */
  skeleton?: HumanoidSkeleton;
}
let sharedBottomCenterGeometry: THREE.PlaneGeometry | null = null;
let sharedWeightedGeometry: THREE.BufferGeometry | null = null;
function getSharedGeometry(): THREE.PlaneGeometry {
  if (!sharedBottomCenterGeometry) {
    sharedBottomCenterGeometry = new THREE.PlaneGeometry(SPRITE_CONTRACT.baseWidth, SPRITE_CONTRACT.baseHeight, 16, 32);
    sharedBottomCenterGeometry.translate(0, SPRITE_CONTRACT.baseHeight / 2, 0);
  }
  return sharedBottomCenterGeometry;
}

/**
 * Generates a subdivided, weighted skin surface. The canonical RGBA atlas remains
 * the visual source; the skeleton now deforms the actual rendered mesh.
 */
function createWeightedGeometry(skeleton: HumanoidSkeleton): THREE.BufferGeometry {
  const source = getSharedGeometry();
  const geometry = source.clone();
  const positions = geometry.getAttribute('position') as THREE.BufferAttribute;
  const skinIndices = new Uint16Array(positions.count * 4);
  const skinWeights = new Float32Array(positions.count * 4);
  const names = Object.keys(skeleton.bones) as HumanoidBoneName[];
  const boneIndex = new Map<HumanoidBoneName, number>();
  names.forEach((name, index) => boneIndex.set(name, index));
  const samples: Array<{ name: HumanoidBoneName; index: number; x: number; y: number; z: number }> = [];
  skeleton.root.updateMatrixWorld(true);
  const rootInverse = skeleton.root.matrixWorld.clone().invert();
  for (const name of names) {
    const bone = skeleton.bones[name];
    const p = new THREE.Vector3();
    bone.getWorldPosition(p).applyMatrix4(rootInverse);
    samples.push({ name, index: boneIndex.get(name)!, x: p.x, y: p.y, z: p.z });
  }
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), y = positions.getY(i);
    const candidates = samples.map(sample => {
      let dx = x - sample.x, dy = y - sample.y;
      // Keep arm influence local to the shoulder/arm silhouette and leg influence
      // local to the lower half instead of allowing the torso bones to dominate.
      const isArmVertex = Math.abs(x) > .27 && y > .58 && y < 1.48;
      const isLegVertex = y < .82;
      let penalty = 0;
      if (sample.name.includes('Arm') || sample.name.includes('hand') || sample.name.includes('shoulder')) penalty += isArmVertex ? 0 : 1.1;
      if (sample.name.includes('thigh') || sample.name.includes('shin') || sample.name.includes('foot')) penalty += isLegVertex ? 0 : 1.1;
      if (sample.name === 'head') penalty += y > 1.48 ? 0 : 1.4;
      const distance = Math.hypot(dx, dy) + penalty;
      return { index: sample.index, distance };
    }).sort((a, b) => a.distance - b.distance).slice(0, 2);
    const total = candidates.reduce((sum, item) => sum + 1 / Math.max(.035, item.distance) ** 2, 0);
    candidates.forEach((item, j) => {
      skinIndices[i * 4 + j] = item.index;
      skinWeights[i * 4 + j] = (1 / Math.max(.035, item.distance) ** 2) / total;
    });
  }
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  return geometry;
}

function getSharedWeightedGeometry(skeleton: HumanoidSkeleton): THREE.BufferGeometry {
  if (!sharedWeightedGeometry) sharedWeightedGeometry = createWeightedGeometry(skeleton);
  return sharedWeightedGeometry;
}

export class HumanoidSkin {
  public readonly id: string;
  public readonly mesh: THREE.SkinnedMesh;
  public readonly material: THREE.MeshBasicMaterial;
  private _heightScale: number;
  private readonly texture: THREE.Texture;
  private readonly geometry: THREE.BufferGeometry;
  private disposed = false;
  public get heightScale(): number { return this._heightScale; }

  constructor(config: SkinConfig) {
    if (!config.id.trim()) throw new TypeError('HumanoidSkin exige um id.');
    if (!config.texture?.isTexture) throw new TypeError('HumanoidSkin exige uma textura Three.js válida.');
    if (!config.skeleton) throw new TypeError('HumanoidSkin exige o HumanoidSkeleton para deformação.');
    this.id = config.id;
    this._heightScale = config.heightScale ?? 1;
    if (!Number.isFinite(this._heightScale) || this._heightScale <= 0) throw new RangeError('heightScale deve ser positivo.');
    this.texture = config.texture.clone();
    this.texture.needsUpdate = true;
    this.texture.magFilter = THREE.NearestFilter;
    this.texture.minFilter = THREE.NearestFilter;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.generateMipmaps = false;
    this.texture.repeat.set(1 / SPRITE_CONTRACT.columns, 1 / SPRITE_CONTRACT.rows);
    this.material = new THREE.MeshBasicMaterial({
      map: this.texture, color: config.tintColor ?? 0xffffff, transparent: true,
      alphaTest: 0.1, side: THREE.DoubleSide, depthWrite: false, toneMapped: false,
    });
    this.geometry = getSharedWeightedGeometry(config.skeleton);
    this.mesh = new THREE.SkinnedMesh(this.geometry, this.material);
    this.mesh.name = `humanoid-skin:${this.id}`;
    this.mesh.scale.set(this._heightScale, this._heightScale, 1);
    this.mesh.userData.pivot = 'bottom-center';
    this.mesh.userData.heightScale = this._heightScale;
    config.skeleton.root.updateMatrixWorld(true);
    this.mesh.updateMatrixWorld(true);
    this.mesh.bind(config.skeleton.skeleton, this.mesh.matrixWorld);
    this.mesh.userData.skeletonBound = true;
    this.mesh.userData.weightedVertices = this.geometry.getAttribute('skinWeight').count;
  }

  public applyFrame(column: number, row: number, flipX = false): void {
    if (this.disposed) throw new Error('HumanoidSkin já foi descartada.');
    if (!Number.isInteger(column) || column < 0 || column >= SPRITE_CONTRACT.columns ||
        !Number.isInteger(row) || row < 0 || row >= SPRITE_CONTRACT.rows) {
      throw new RangeError(`Célula fora do contrato: coluna=${column}, linha=${row}.`);
    }
    const u = 1 / SPRITE_CONTRACT.columns, v = 1 / SPRITE_CONTRACT.rows;
    this.texture.repeat.set(flipX ? -u : u, v);
    this.texture.offset.set(flipX ? (column + 1) * u : column * u, 1 - (row + 1) * v);
    this.texture.needsUpdate = true;
  }

  public setHeightScale(heightScale: number): void {
    if (this.disposed) throw new Error('HumanoidSkin já foi descartada.');
    if (!Number.isFinite(heightScale) || heightScale <= 0) throw new RangeError('heightScale deve ser positivo.');
    this._heightScale = heightScale;
    this.mesh.scale.set(heightScale, heightScale, 1);
    this.mesh.userData.heightScale = heightScale;
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.material.dispose();
    this.texture.dispose();
  }
}
