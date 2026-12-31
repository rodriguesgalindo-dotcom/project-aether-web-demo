import * as THREE from 'three';

/**
 * Esqueleto anatômico 3D compartilhado por jogador e NPCs.
 * As medidas são normalizadas para uma altura de referência de 1.8 unidades.
 * Os ossos são independentes da arte/skin; nenhuma sprite histórica é usada.
 */
export type HumanoidBoneName =
  | 'pelvis' | 'spine' | 'chest' | 'neck' | 'head'
  | 'shoulder.L' | 'upperArm.L' | 'forearm.L' | 'hand.L'
  | 'shoulder.R' | 'upperArm.R' | 'forearm.R' | 'hand.R'
  | 'thigh.L' | 'shin.L' | 'foot.L'
  | 'thigh.R' | 'shin.R' | 'foot.R';

export interface HumanoidPose {
  state: 'idle' | 'walk' | 'run' | 'attack' | 'hurt' | 'death';
  time: number;
  speed?: number;
}

const V = (x:number,y:number,z:number) => new THREE.Vector3(x,y,z);

export class HumanoidSkeleton {
  public readonly root: THREE.Group;
  public readonly skeletonRoot: THREE.Bone;
  public readonly bones: Record<HumanoidBoneName, THREE.Bone>;
  public readonly skeleton: THREE.Skeleton;
  private readonly bindRotations = new Map<HumanoidBoneName, THREE.Euler>();
  private disposed = false;

  constructor(id: string, height = 1.8) {
    if (!Number.isFinite(height) || height <= 0) throw new RangeError('Altura do esqueleto deve ser positiva.');
    const s = height / 1.8;
    this.root = new THREE.Group();
    this.root.name = `humanoid-skeleton:${id}`;
    this.skeletonRoot = new THREE.Bone();
    this.skeletonRoot.name = 'root';
    this.root.add(this.skeletonRoot);

    const b = {} as Record<HumanoidBoneName, THREE.Bone>;
    const make = (name: HumanoidBoneName, parent: THREE.Bone, x:number,y:number,z:number) => {
      const bone = new THREE.Bone(); bone.name = name; bone.position.set(x*s,y*s,z*s);
      parent.add(bone); b[name] = bone; this.bindRotations.set(name, bone.rotation.clone());
      return bone;
    };
    const pelvis = make('pelvis', this.skeletonRoot, 0, .88, 0);
    const spine = make('spine', pelvis, 0, .13, 0);
    const chest = make('chest', spine, 0, .20, 0);
    const neck = make('neck', chest, 0, .22, 0);
    make('head', neck, 0, .13, 0);
    for (const [side,sign] of [['L',-1],['R',1]] as const) {
      const shoulder = make(`shoulder.${side}`, chest, sign*.20*s, .13*s, 0);
      const upperArm = make(`upperArm.${side}`, shoulder, sign*.18*s, -.035*s, 0);
      const forearm = make(`forearm.${side}`, upperArm, sign*.23*s, -.015*s, 0);
      make(`hand.${side}`, forearm, sign*.19*s, 0, 0);
      const thigh = make(`thigh.${side}`, pelvis, sign*.105*s, -.08*s, 0);
      const shin = make(`shin.${side}`, thigh, 0, -.40*s, 0);
      make(`foot.${side}`, shin, 0, -.39*s, .07*s);
    }
    this.bones = b;
    this.skeleton = new THREE.Skeleton(Object.values(b));
    this.root.userData.skeleton = this.skeleton;
    this.root.userData.height = height;
    this.root.userData.anchor = 'bottom-center';
    this.root.updateMatrixWorld(true);
  }

  public getBone(name: HumanoidBoneName): THREE.Bone { return this.bones[name]; }

  public updatePose(pose: HumanoidPose): void {
    if (this.disposed) throw new Error('HumanoidSkeleton já foi descartado.');
    const moving = pose.state === 'walk' || pose.state === 'run';
    const rate = pose.state === 'run' ? 10.5 : 7.2;
    const amplitude = pose.state === 'run' ? .72 : .48;
    const phase = moving ? pose.time * rate * Math.max(.35, pose.speed ?? 1) : 0;
    const swing = moving ? Math.sin(phase) * amplitude : 0;
    const counter = moving ? Math.sin(phase + Math.PI) * amplitude : 0;
    const set = (name: HumanoidBoneName, x:number,y:number,z:number) => {
      const base = this.bindRotations.get(name)!;
      this.bones[name].rotation.set(base.x+x,base.y+y,base.z+z);
    };
    set('thigh.L', swing,0,0); set('thigh.R',counter,0,0);
    set('shin.L', Math.max(0,-swing)*.9,0,0); set('shin.R',Math.max(0,-counter)*.9,0,0);
    set('foot.L',-Math.max(0,swing)*.35,0,0); set('foot.R',-Math.max(0,counter)*.35,0,0);
    set('upperArm.L',counter*.72,0,0); set('upperArm.R',swing*.72,0,0);
    set('forearm.L',-.12+Math.max(0,swing)*.18,0,0);
    set('forearm.R',-.12+Math.max(0,counter)*.18,0,0);
    const breathing = pose.state === 'idle' ? Math.sin(pose.time*1.7)*.012 : 0;
    set('spine',breathing,0,0);
    set('chest',-breathing*.5,0,0);
    if (pose.state === 'attack') {
      set('upperArm.R',-1.05,0,-.22); set('forearm.R',-1.0,0,0);
      set('spine',-.12,0,0);
    } else if (pose.state === 'hurt') {
      set('spine',.16,0,0); set('chest',-.12,0,0);
    } else if (pose.state === 'death') {
      set('spine',.85,0,0); set('chest',-.3,0,0);
      set('thigh.L',-.65,0,0); set('thigh.R',-.65,0,0);
    }
    this.root.updateMatrixWorld(true);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.root.removeFromParent();
  }
}
