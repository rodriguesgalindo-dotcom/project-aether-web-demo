import * as THREE from 'three';
import { ANIM_CLIPS, AnimState, SPRITE_CONTRACT } from '../core/animationContract';
import { HumanoidSkin, SkinConfig } from './HumanoidSkin';

/**
 * Motor lógico compartilhado por jogador e NPCs humanoides.
 * A raiz representa o contato dos pés com o plano do mundo; a skin é anexada
 * uma única vez e não é substituída durante a vida desta instância.
 */
export class HumanoidRig {
  public readonly root: THREE.Group;
  public readonly headAnchor: THREE.Group;
  public readonly skin: HumanoidSkin;

  private state: AnimState = 'idle';
  private frameIndex = 0;
  private elapsed = 0;
  private facingLeft = false;
  private disposed = false;

  constructor(skinConfig: SkinConfig) {
    this.root = new THREE.Group();
    this.root.name = `humanoid-rig:${skinConfig.id}`;
    this.root.position.y = 0;

    // Skin permanente: acoplada uma única vez durante a instanciação.
    this.skin = new HumanoidSkin(skinConfig);
    this.root.add(this.skin.mesh);

    // A âncora acompanha a altura visual sem escalar a raiz ou a lógica.
    this.headAnchor = new THREE.Group();
    this.headAnchor.name = `humanoid-head-anchor:${skinConfig.id}`;
    this.syncHeadAnchor();
    this.root.add(this.headAnchor);

    this.applyCurrentFrame();
  }

  public setState(nextState: AnimState, forceRestart = false): void {
    this.assertActive();
    // Morte é terminal nesta instância: não há retorno automático à vida.
    if (this.state === 'death' && nextState !== 'death') return;
    if (this.state === nextState && !forceRestart) return;

    this.state = nextState;
    this.frameIndex = 0;
    this.elapsed = 0;
    this.applyCurrentFrame();
  }

  public setFacingLeft(left: boolean): void {
    this.assertActive();
    if (this.facingLeft === left) return;
    this.facingLeft = left;
    this.applyCurrentFrame();
  }

  public getFacingLeft(): boolean {
    return this.facingLeft;
  }

  public getState(): AnimState {
    return this.state;
  }

  public getFrameIndex(): number {
    return this.frameIndex;
  }

  /** Define a posição horizontal; a altura lógica permanece sempre em y=0. */
  public setGroundPosition(x: number, z: number): void {
    this.assertActive();
    if (!Number.isFinite(x) || !Number.isFinite(z)) {
      throw new TypeError('A posição do HumanoidRig deve conter números finitos.');
    }
    this.root.position.set(x, 0, z);
  }

  /** Escala apenas a skin e reposiciona a âncora visual da cabeça. */
  public setHeightScale(heightScale: number): void {
    this.assertActive();
    this.skin.setHeightScale(heightScale);
    this.syncHeadAnchor();
  }

  public update(deltaSeconds: number): void {
    this.assertActive();

    // Protege o contrato mesmo se algum sistema externo alterar root.position.y.
    this.root.position.y = 0;

    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;

    const clip = ANIM_CLIPS[this.state];
    const frameDuration = 1 / clip.fps;
    this.elapsed += deltaSeconds;

    // Processa todos os quadros vencidos, sem perder tempo acumulado em FPS baixos.
    while (this.elapsed >= frameDuration) {
      this.elapsed -= frameDuration;

      if (this.frameIndex + 1 < clip.frames) {
        this.frameIndex += 1;
        this.applyCurrentFrame();
        continue;
      }

      if (clip.loop) {
        this.frameIndex = 0;
        this.applyCurrentFrame();
        continue;
      }

      this.frameIndex = clip.frames - 1;
      this.elapsed = 0;
      this.applyCurrentFrame();

      // Ataque e dano retornam ao repouso; morte permanece no último quadro.
      if (this.state === 'attack' || this.state === 'hurt') {
        this.setState('idle');
      }
      return;
    }
  }

  private syncHeadAnchor(): void {
    this.headAnchor.position.set(
      0,
      SPRITE_CONTRACT.baseHeight * this.skin.heightScale + 0.25,
      0
    );
  }

  private applyCurrentFrame(): void {
    const clip = ANIM_CLIPS[this.state];
    this.skin.applyFrame(this.frameIndex, clip.row, this.facingLeft);
  }

  private assertActive(): void {
    if (this.disposed) throw new Error('HumanoidRig já foi descartado.');
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.skin.dispose();
    this.root.removeFromParent();
  }
}
