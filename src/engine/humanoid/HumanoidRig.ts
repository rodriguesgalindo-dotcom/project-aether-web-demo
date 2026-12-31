import * as THREE from 'three';
import { ANIM_CLIPS, AnimState, SPRITE_CONTRACT } from './animationContract';
import { HumanoidSkin, SkinConfig } from './HumanoidSkin';
import { HumanoidSkeleton } from './HumanoidSkeleton';
import type { HumanoidAction, HumanoidExpression } from './HumanoidSkeleton';
export class HumanoidRig {
  public readonly root: THREE.Group;
  public readonly headAnchor: THREE.Group;
  public readonly skin: HumanoidSkin;
  public readonly skeleton: HumanoidSkeleton;
  private poseTime = 0;
  private state: AnimState = 'idle';
  private frameIndex = 0;
  private elapsed = 0;
  private facingLeft = false;
  private disposed = false;
  private poseOverride: HumanoidAction | null = null;
  private poseSpeed = 1;
  constructor(skinConfig: SkinConfig) {
    this.root = new THREE.Group();
    this.root.name = `humanoid-rig:${skinConfig.id}`;
    this.root.position.y = 0;
    // Build and attach the bone hierarchy first so the skin can bind against
    // the final bind-pose world matrices instead of keeping a detached skeleton.
    this.skeleton = new HumanoidSkeleton(skinConfig.id);
    this.skeleton.root.scale.setScalar(skinConfig.heightScale ?? 1);
    this.root.add(this.skeleton.root);
    this.skin = new HumanoidSkin({ ...skinConfig, skeleton: this.skeleton });
    this.root.add(this.skin.mesh);
    this.headAnchor = new THREE.Group();
    this.headAnchor.name = `humanoid-head-anchor:${skinConfig.id}`;
    this.syncHeadAnchor();
    this.root.add(this.headAnchor);
    this.applyCurrentFrame();
  }
  public setState(nextState: AnimState, forceRestart = false): void {
    this.assertActive();
    if (this.state === 'death' && nextState !== 'death') return;
    if (this.state === nextState && !forceRestart && this.poseOverride === null) return;
    this.state = nextState; this.poseOverride = null; this.frameIndex = 0; this.elapsed = 0; this.applyCurrentFrame();
    this.skeleton.updatePose({ state: this.poseOverride ?? this.state, time: this.poseTime, speed: this.poseSpeed });
  }
  public setFacingLeft(left: boolean): void {
    this.assertActive();
    if (this.facingLeft === left) return;
    this.facingLeft = left; this.applyCurrentFrame();
  }
  public getFacingLeft(): boolean { return this.facingLeft; }
  public getState(): AnimState { return this.state; }
  public getFrameIndex(): number { return this.frameIndex; }
  /** Aplica uma pose anatômica sem alterar o estado/atlas legado de sprites. */
  public setPose(state: HumanoidAction, speed = 1): void {
    this.assertActive();
    if (!Number.isFinite(speed) || speed <= 0) throw new RangeError('Velocidade da pose deve ser positiva.');
    this.poseOverride = state;
    this.poseSpeed = speed;
    this.poseTime = 0;
    this.skeleton.updatePose({ state, time: this.poseTime, speed });
  }
  /** Retoma a pose derivada do estado de animação legado atual. */
  public clearPose(): void {
    this.assertActive();
    this.poseOverride = null;
    this.poseSpeed = 1;
    this.skeleton.updatePose({ state: this.state, time: this.poseTime });
  }
  public setExpression(expression: HumanoidExpression): void {
    this.assertActive();
    this.skeleton.setExpression(expression);
  }
  public getExpression(): HumanoidExpression {
    return this.skeleton.getExpression();
  }
  public setGroundPosition(x: number, z: number): void {
    this.assertActive();
    if (!Number.isFinite(x) || !Number.isFinite(z)) throw new TypeError('Posição deve conter números finitos.');
    this.root.position.set(x, 0, z);
  }
  public setHeightScale(heightScale: number): void {
    this.assertActive(); this.skin.setHeightScale(heightScale); this.skeleton.root.scale.setScalar(heightScale); this.syncHeadAnchor();
  }
  public update(deltaSeconds: number): void {
    this.assertActive();
    this.root.position.y = 0;
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return;
    this.poseTime += deltaSeconds;
    const clip = ANIM_CLIPS[this.state], frameDuration = 1 / clip.fps;
    this.skeleton.updatePose({ state: this.poseOverride ?? this.state, time: this.poseTime, speed: this.poseSpeed });
    this.elapsed += deltaSeconds;
    while (this.elapsed >= frameDuration) {
      this.elapsed -= frameDuration;
      if (this.frameIndex + 1 < clip.frames) { this.frameIndex++; this.applyCurrentFrame(); continue; }
      if (clip.loop) { this.frameIndex = 0; this.applyCurrentFrame(); continue; }
      this.frameIndex = clip.frames - 1; this.elapsed = 0; this.applyCurrentFrame();
      if (this.state === 'attack' || this.state === 'hurt') this.setState('idle');
      return;
    }
  }
  private syncHeadAnchor(): void {
    this.headAnchor.position.set(0, SPRITE_CONTRACT.baseHeight * this.skin.heightScale + 0.25, 0);
  }
  private applyCurrentFrame(): void {
    const clip = ANIM_CLIPS[this.state];
    this.skin.applyFrame(this.frameIndex, clip.row, this.facingLeft);
  }
  private assertActive(): void { if (this.disposed) throw new Error('HumanoidRig já foi descartado.'); }
  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true; this.skin.dispose(); this.skeleton.dispose(); this.root.removeFromParent();
  }
}
