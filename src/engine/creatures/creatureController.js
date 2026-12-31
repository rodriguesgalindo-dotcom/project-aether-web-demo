import * as THREE from 'three';
import { sanitizeClipForRig } from './rigCommon.js';

export class AmorphousMotionSolver {
  constructor(rig, { baseScale = 1, waveFreq = 5, waveAmp = 0.16 } = {}) {
    this.rig = rig; this.baseScale = baseScale; this.waveFreq = waveFreq; this.waveAmp = waveAmp;
    this.time = 0; this.pulse = 0; this.moveDir = new THREE.Vector3(0, 0, 1);
  }
  triggerPulse(strength = 1) { this.pulse = Math.min(1.5, Math.max(this.pulse, strength)); }
  update(dt, { speed = 0, moveDir = null } = {}) {
    this.time += dt;
    if (moveDir && moveDir.lengthSq() > 1e-5) this.moveDir.copy(moveDir).normalize();
    const core = this.rig.bones.core;
    if (!core) return;
    this.pulse = Math.max(0, this.pulse - dt * 3.2);
    const squash = Math.sin(this.time * 2.4) * 0.05 + this.pulse * 0.28 - Math.min(0.2, speed * 0.04);
    const stretch = 1 - squash * 0.65;
    core.scale.set(this.baseScale * (1 + squash * 0.5), this.baseScale * stretch, this.baseScale * (1 + squash * 0.5));
    const forward = new THREE.Vector3();
    for (let i = 0; i < (this.rig.lobeCount || 0); i++) {
      const lobe = this.rig.bones[`lobe_${i}`], tip = this.rig.bones[`lobe_tip_${i}`];
      if (!lobe) continue;
      forward.set(lobe.position.x, 0, lobe.position.z).normalize();
      const align = Math.max(0, forward.dot(this.moveDir));
      const wave = Math.sin(this.time * this.waveFreq - i * 0.7) * this.waveAmp * (0.35 + speed * 0.25 + align * 0.65);
      lobe.rotation.x = wave * (0.6 + align * 0.8);
      if (tip) tip.rotation.x = wave * 0.5 + this.pulse * 0.35;
    }
  }
}

export class GelatinousCubeSolver {
  constructor(rig, { wobbleAmp = 0.08, wobbleFreq = 4 } = {}) {
    this.rig = rig; this.wobbleAmp = wobbleAmp; this.wobbleFreq = wobbleFreq; this.time = 0; this.impact = 0;
  }
  triggerImpact(strength = 1) { this.impact = Math.min(1.5, Math.max(this.impact, strength)); }
  update(dt) {
    this.time += dt; this.impact = Math.max(0, this.impact - dt * 3.5);
    for (let i = 0; i < 8; i++) {
      const corner = this.rig.bones[`corner_${i}`];
      if (!corner) continue;
      const s = 1 + Math.sin(this.time * this.wobbleFreq + i * 0.9) * this.wobbleAmp + this.impact * 0.22;
      corner.scale.set(s, 2 - s, s);
    }
  }
}

export class CreatureRigController {
  constructor(rig, mesh, solver = null) {
    if (!rig?.root?.isBone || !(rig.skeleton instanceof THREE.Skeleton)) throw new TypeError('Rig de criatura inválido.');
    if (!mesh?.isSkinnedMesh) throw new TypeError('O mesh da criatura deve ser um THREE.SkinnedMesh.');
    this.rig = rig; this.mesh = mesh; this.solver = solver;
    this.boneNames = rig.boneNames ?? new Set(Object.keys(rig.bones));
    rig.root.updateMatrixWorld(true);
    if (mesh.skeleton !== rig.skeleton) mesh.bind(rig.skeleton);
    if (!mesh.parent) rig.root.add(mesh);
    this.mixer = new THREE.AnimationMixer(rig.root);
    this.baseAction = null; this.lookTarget = null;
    this.headBone = rig.bones.head || rig.bones.head_0 || null;
  }
  setLocomotion(clip, { fadeDuration = 0.2 } = {}) {
    const safeClip = sanitizeClipForRig(clip, this.boneNames);
    if (!safeClip.tracks.length) throw new Error('Clip de locomoção sem tracks compatíveis com o rig.');
    const next = this.mixer.clipAction(safeClip, this.rig.root, THREE.NormalAnimationBlendMode);
    next.setLoop(THREE.LoopRepeat, Infinity); next.setEffectiveWeight(1); next.play();
    if (this.baseAction && this.baseAction !== next) this.baseAction.crossFadeTo(next, fadeDuration, false);
    this.baseAction = next;
    return next;
  }
  playPartialAttack(additiveClip, { weight = 1, fadeIn = 0.08, timeScale = 1 } = {}) {
    const safeClip = sanitizeClipForRig(additiveClip, this.boneNames);
    if (!safeClip.tracks.length) throw new Error('Clip aditivo sem tracks compatíveis com o rig.');
    safeClip.blendMode = THREE.AdditiveAnimationBlendMode;
    const action = this.mixer.clipAction(safeClip, this.rig.root, THREE.AdditiveAnimationBlendMode);
    action.reset(); action.setLoop(THREE.LoopOnce, 1); action.clampWhenFinished = false;
    action.timeScale = timeScale; action.setEffectiveWeight(weight); action.fadeIn(fadeIn); action.play();
    return action;
  }
  setLookTarget(worldPosOrNull) { this.lookTarget = worldPosOrNull ? worldPosOrNull.clone() : null; }
  update(dt, motionState = {}) {
    if (!Number.isFinite(dt) || dt < 0) throw new RangeError('delta deve ser finito e não negativo.');
    this.mixer.update(dt);
    if (this.lookTarget && this.headBone) {
      this.rig.root.updateMatrixWorld(true);
      const localTarget = this.headBone.worldToLocal(this.lookTarget.clone());
      if (localTarget.lengthSq() > 1e-8) {
        const desired = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), localTarget.normalize());
        this.headBone.quaternion.slerp(desired, 1 - Math.exp(-8 * dt));
      }
    }
    if (this.solver) this.solver.update(dt, motionState);
  }
  getSocket(name) { return this.rig.root.getObjectByName(name) || null; }
  dispose() { this.mixer.stopAllAction(); this.mixer.uncacheRoot(this.rig.root); this.mesh.removeFromParent(); }
}

/** Onda axial viajante para cadeias segmentadas e corpos aquáticos. */
export class AxialWaveSolver {
  constructor(rig, { boneNames = null, bonePrefix = 'seg_', count = null, amp = 0.18, freq = 6, phaseStep = 0.65, axis = 'y' } = {}) {
    this.rig = rig; this.amp = amp; this.freq = freq; this.phaseStep = phaseStep; this.axis = axis; this.time = 0;
    this.boneNames = boneNames ?? Array.from({ length: count ?? 0 }, (_, i) => `${bonePrefix}${String(i).padStart(2, '0')}`);
    if (!['x', 'y', 'z'].includes(axis)) throw new RangeError('Eixo axial inválido.');
  }
  update(dt, { speed = 1, amplitude = this.amp } = {}) {
    this.time += dt * (0.4 + Math.max(0, speed) * 0.8);
    for (let i = 0; i < this.boneNames.length; i++) {
      const bone = this.rig.bones[this.boneNames[i]];
      if (!bone) continue;
      const angle = Math.sin(this.time * this.freq - i * this.phaseStep) * amplitude;
      bone.rotation[this.axis] = angle;
    }
  }
}

/** Ondulação independente de cada cadeia de tentáculos. */
export class TentacleMotionSolver {
  constructor(rig, { armCount = rig.armCount ?? 0, segments = rig.armSegments ?? 0, amp = 0.22, freq = 2.8, phaseStep = 0.7 } = {}) {
    this.rig = rig; this.armCount = armCount; this.segments = segments; this.amp = amp; this.freq = freq; this.phaseStep = phaseStep; this.time = 0;
  }
  update(dt, { targetByArm = null, strength = 1 } = {}) {
    this.time += dt;
    for (let arm = 0; arm < this.armCount; arm++) {
      const target = targetByArm?.[arm] ?? 0;
      for (let segment = 1; segment <= this.segments; segment++) {
        const bone = this.rig.bones[`arm_${arm}_${String(segment).padStart(2, '0')}`];
        if (!bone) continue;
        const phase = this.time * this.freq - segment * this.phaseStep + arm * 0.61;
        bone.rotation.x = Math.sin(phase) * this.amp * strength + target * (segment / this.segments);
        bone.rotation.y = Math.cos(phase * 0.73) * this.amp * 0.45;
      }
    }
  }
}

