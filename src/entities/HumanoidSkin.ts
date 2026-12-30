import * as THREE from 'three';
import { SPRITE_CONTRACT } from '../core/animationContract';

export interface SkinConfig {
  id: string;
  texture: THREE.Texture;
  heightScale?: number;
  tintColor?: number;
}

// Uma geometria única compartilhada por todas as skins humanoides.
let sharedBottomCenterGeometry: THREE.PlaneGeometry | null = null;

function getSharedGeometry(): THREE.PlaneGeometry {
  if (!sharedBottomCenterGeometry) {
    sharedBottomCenterGeometry = new THREE.PlaneGeometry(
      SPRITE_CONTRACT.baseWidth,
      SPRITE_CONTRACT.baseHeight
    );
    // O plano passa a ocupar y=[0, baseHeight], com os pés na origem.
    sharedBottomCenterGeometry.translate(0, SPRITE_CONTRACT.baseHeight / 2, 0);
  }
  return sharedBottomCenterGeometry;
}

export class HumanoidSkin {
  public readonly id: string;
  public readonly mesh: THREE.Mesh;
  public readonly material: THREE.MeshBasicMaterial;
  public readonly heightScale: number;

  private readonly texture: THREE.Texture;
  private disposed = false;

  constructor(config: SkinConfig) {
    if (!config.id.trim()) throw new TypeError('HumanoidSkin exige um id.');
    if (!config.texture?.isTexture) throw new TypeError('HumanoidSkin exige uma textura Three.js válida.');

    this.id = config.id;
    this.heightScale = config.heightScale ?? 1.0;
    if (!Number.isFinite(this.heightScale) || this.heightScale <= 0) {
      throw new RangeError('heightScale deve ser um número positivo.');
    }

    // A cópia isola repeat/offset por instância. O source da imagem é compartilhado
    // no lado JavaScript, mas clones de Texture podem gerar alocações GPU próprias;
    // não assumir economia de VRAM sem medir o renderer/dispositivo.
    this.texture = config.texture.clone();
    this.texture.needsUpdate = true;
    this.texture.magFilter = THREE.NearestFilter;
    this.texture.minFilter = THREE.NearestFilter;
    this.texture.wrapS = THREE.ClampToEdgeWrapping;
    this.texture.wrapT = THREE.ClampToEdgeWrapping;
    this.texture.generateMipmaps = false;
    this.texture.repeat.set(
      1 / SPRITE_CONTRACT.columns,
      1 / SPRITE_CONTRACT.rows
    );

    this.material = new THREE.MeshBasicMaterial({
      map: this.texture,
      color: config.tintColor ?? 0xffffff,
      transparent: true,
      alphaTest: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    });

    this.mesh = new THREE.Mesh(getSharedGeometry(), this.material);
    this.mesh.name = `humanoid-skin:${this.id}`;
    this.mesh.scale.set(this.heightScale, this.heightScale, 1);
    this.mesh.userData.pivot = 'bottom-center';
    this.mesh.userData.heightScale = this.heightScale;
  }

  /** Aplica uma célula da grade canônica 8x6. */
  public applyFrame(column: number, row: number, flipX = false): void {
    if (this.disposed) throw new Error('HumanoidSkin já foi descartada.');
    if (!Number.isInteger(column) || column < 0 || column >= SPRITE_CONTRACT.columns ||
        !Number.isInteger(row) || row < 0 || row >= SPRITE_CONTRACT.rows) {
      throw new RangeError(`Célula fora do contrato: coluna=${column}, linha=${row}.`);
    }

    const uWidth = 1 / SPRITE_CONTRACT.columns;
    const vHeight = 1 / SPRITE_CONTRACT.rows;
    const offsetY = 1 - (row + 1) * vHeight;
    const offsetX = flipX ? (column + 1) * uWidth : column * uWidth;

    this.texture.repeat.set(flipX ? -uWidth : uWidth, vHeight);
    this.texture.offset.set(offsetX, offsetY);
    this.texture.needsUpdate = true;
  }

  /** Altera a escala somente da skin; a raiz/rig continua na posição dos pés. */
  public setHeightScale(heightScale: number): void {
    if (this.disposed) throw new Error('HumanoidSkin já foi descartada.');
    if (!Number.isFinite(heightScale) || heightScale <= 0) {
      throw new RangeError('heightScale deve ser um número positivo.');
    }
    this.mesh.scale.set(heightScale, heightScale, 1);
    this.mesh.userData.heightScale = heightScale;
  }

  /** Descarta somente recursos pertencentes a esta instância. */
  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.material.dispose();
    this.texture.dispose();
    // A geometria é globalmente compartilhada e não deve ser liberada aqui.
  }
}
