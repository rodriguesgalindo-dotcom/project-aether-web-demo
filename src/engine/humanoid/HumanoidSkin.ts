import * as THREE from 'three';
import { SPRITE_CONTRACT } from './animationContract';
export interface SkinConfig { id: string; texture: THREE.Texture; heightScale?: number; tintColor?: number; }
let sharedBottomCenterGeometry: THREE.PlaneGeometry | null = null;
function getSharedGeometry(): THREE.PlaneGeometry {
  if (!sharedBottomCenterGeometry) {
    sharedBottomCenterGeometry = new THREE.PlaneGeometry(SPRITE_CONTRACT.baseWidth, SPRITE_CONTRACT.baseHeight);
    sharedBottomCenterGeometry.translate(0, SPRITE_CONTRACT.baseHeight / 2, 0);
  }
  return sharedBottomCenterGeometry;
}
export class HumanoidSkin {
  public readonly id: string;
  public readonly mesh: THREE.Mesh;
  public readonly material: THREE.MeshBasicMaterial;
  private _heightScale: number;
  private readonly texture: THREE.Texture;
  private disposed = false;
  public get heightScale(): number { return this._heightScale; }
  constructor(config: SkinConfig) {
    if (!config.id.trim()) throw new TypeError('HumanoidSkin exige um id.');
    if (!config.texture?.isTexture) throw new TypeError('HumanoidSkin exige uma textura Three.js válida.');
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
    this.mesh = new THREE.Mesh(getSharedGeometry(), this.material);
    this.mesh.name = `humanoid-skin:${this.id}`;
    this.mesh.scale.set(this._heightScale, this._heightScale, 1);
    this.mesh.userData.pivot = 'bottom-center';
    this.mesh.userData.heightScale = this._heightScale;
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
