import * as THREE from 'three';

/** Esqueleto 3D anatômico compartilhado. Altura de referência: 1,8 m. */
export type HumanoidBoneName =
  | 'pelvis' | 'spine' | 'chest' | 'neck' | 'head'
  | 'clavicle.L' | 'shoulder.L' | 'upperArm.L' | 'forearm.L' | 'hand.L'
  | 'clavicle.R' | 'shoulder.R' | 'upperArm.R' | 'forearm.R' | 'hand.R'
  | 'thigh.L' | 'shin.L' | 'foot.L' | 'toe.L'
  | 'thigh.R' | 'shin.R' | 'foot.R' | 'toe.R'
  | 'jaw' | 'eye.L' | 'eye.R' | 'brow.L' | 'brow.R';

export type HumanoidAction =
  | 'idle' | 'walk' | 'run' | 'attack' | 'hurt' | 'death'
  | 'cast' | 'sit' | 'sleep' | 'eat' | 'evolve' | 'victory' | 'defeat';

export type HumanoidExpression = 'neutral' | 'focused' | 'pain' | 'sleepy' | 'joy' | 'sad';

export interface HumanoidPose {
  state: HumanoidAction;
  time: number;
  speed?: number;
}

const clamp = (v:number, min:number, max:number) => Math.max(min, Math.min(max, v));

export class HumanoidSkeleton {
  public readonly root: THREE.Group;
  public readonly skeletonRoot: THREE.Bone;
  public readonly bones: Record<HumanoidBoneName, THREE.Bone>;
  public readonly skeleton: THREE.Skeleton;
  private readonly bindRotations = new Map<HumanoidBoneName, THREE.Euler>();
  private disposed = false;
  private expression: HumanoidExpression = 'neutral';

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
      const bone = new THREE.Bone();
      bone.name = name;
      bone.position.set(x*s,y*s,z*s);
      parent.add(bone);
      b[name] = bone;
      this.bindRotations.set(name, bone.rotation.clone());
      return bone;
    };

    const pelvis = make('pelvis', this.skeletonRoot, 0, .88, 0);
    const spine = make('spine', pelvis, 0, .13, 0);
    const chest = make('chest', spine, 0, .20, 0);
    const neck = make('neck', chest, 0, .22, 0);
    const head = make('head', neck, 0, .13, 0);
    make('jaw', head, 0, -.075, .035);
    make('eye.L', head, -.045, .025, .075);
    make('eye.R', head, .045, .025, .075);
    make('brow.L', head, -.047, .060, .075);
    make('brow.R', head, .047, .060, .075);

    for (const [side,sign] of [['L',-1],['R',1]] as const) {
      const clavicle = make(`clavicle.${side}`, chest, sign*.08, .12, 0);
      const shoulder = make(`shoulder.${side}`, clavicle, sign*.12, .01, 0);
      const upperArm = make(`upperArm.${side}`, shoulder, sign*.18, -.035, 0);
      const forearm = make(`forearm.${side}`, upperArm, sign*.23, -.015, 0);
      make(`hand.${side}`, forearm, sign*.19, 0, 0);
      const thigh = make(`thigh.${side}`, pelvis, sign*.105, -.08, 0);
      const shin = make(`shin.${side}`, thigh, 0, -.40, 0);
      const foot = make(`foot.${side}`, shin, 0, -.39, .07);
      make(`toe.${side}`, foot, 0, -.005, .13);
    }

    this.bones = b;
    // Calculate every bone's bind-world matrix before THREE.Skeleton captures inverse binds.
    // Creating the Skeleton first would cache identity inverses and deform the mesh even at rest.
    this.root.updateMatrixWorld(true);
    this.skeleton = new THREE.Skeleton([this.skeletonRoot, ...Object.values(b)]);
    this.root.userData.skeleton = this.skeleton;
    this.root.userData.height = height;
    this.root.userData.anchor = 'bottom-center';
    this.root.userData.anatomyVersion = 2;
    this.root.updateMatrixWorld(true);
  }

  public getBone(name: HumanoidBoneName): THREE.Bone { return this.bones[name]; }

  public setExpression(expression: HumanoidExpression): void {
    if (this.disposed) throw new Error('HumanoidSkeleton já foi descartado.');
    this.expression = expression;
    const set = (name: HumanoidBoneName, x:number,y:number,z:number) => this.bones[name].rotation.set(x,y,z);
    set('jaw', 0, 0, expression === 'joy' ? -.12 : expression === 'pain' ? .08 : 0);
    const brow = expression === 'focused' ? -.16 : expression === 'pain' || expression === 'sad' ? .18 : expression === 'joy' ? -.08 : 0;
    set('brow.L', brow, 0, expression === 'focused' ? -.08 : 0);
    set('brow.R', brow, 0, expression === 'focused' ? .08 : 0);
    const eye = expression === 'sleepy' ? .22 : expression === 'joy' ? -.05 : 0;
    set('eye.L', eye, 0, 0);
    set('eye.R', eye, 0, 0);
    this.root.updateMatrixWorld(true);
  }

  public getExpression(): HumanoidExpression { return this.expression; }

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

    // Neutral locomotion with counter-rotation through pelvis, spine and shoulders.
    set('pelvis', 0, moving ? Math.sin(phase)*.035 : 0, 0);
    set('thigh.L', swing,0,0); set('thigh.R',counter,0,0);
    set('shin.L', Math.max(0,-swing)*.9,0,0); set('shin.R',Math.max(0,-counter)*.9,0,0);
    set('foot.L',-Math.max(0,swing)*.35,0,0); set('foot.R',-Math.max(0,counter)*.35,0,0);
    set('toe.L',Math.max(0,swing)*.18,0,0); set('toe.R',Math.max(0,counter)*.18,0,0);
    set('upperArm.L',counter*.72,0,0); set('upperArm.R',swing*.72,0,0);
    set('forearm.L',-.12+Math.max(0,swing)*.18,0,0);
    set('forearm.R',-.12+Math.max(0,counter)*.18,0,0);
    const breathing = pose.state === 'idle' ? Math.sin(pose.time*1.7)*.012 : 0;
    set('spine',breathing,0,0);
    set('chest',-breathing*.5,0,0);
    set('neck',0,0,0);
    set('clavicle.L',0,0,0); set('clavicle.R',0,0,0);

    switch (pose.state) {
      case 'attack':
        set('upperArm.R',-1.05,0,-.22); set('forearm.R',-1.0,0,0); set('spine',-.12,0,0); break;
      case 'cast':
        set('upperArm.L',-.95,0,-.28); set('forearm.L',-.72,0,0);
        set('upperArm.R',-.95,0,.28); set('forearm.R',-.72,0,0);
        set('spine',-.10,0,0); set('head',-.08,0,0); break;
      case 'sit':
        set('thigh.L',-1.25,0,0); set('thigh.R',-1.25,0,0);
        set('shin.L',1.35,0,0); set('shin.R',1.35,0,0);
        set('foot.L',-.10,0,0); set('foot.R',-.10,0,0);
        set('upperArm.L',-.18,0,0); set('upperArm.R',-.18,0,0); break;
      case 'sleep':
        set('spine',.30,0,.18); set('neck',.18,0,.12); set('head',.20,0,0);
        set('thigh.L',-.35,0,0); set('thigh.R',-.48,0,0);
        set('upperArm.L',-.25,0,-.25); set('upperArm.R',-.25,0,.25); break;
      case 'eat':
        set('upperArm.R',-1.35,0,-.18); set('forearm.R',-1.15,0,0);
        set('head',-.16,0,0); set('upperArm.L',-.20,0,.12); break;
      case 'evolve': {
        const pulse = .12 + .08*Math.sin(pose.time*5);
        set('upperArm.L',-2.35+pulse,0,-.22); set('forearm.L',-.25,0,0);
        set('upperArm.R',-2.35+pulse,0,.22); set('forearm.R',-.25,0,0);
        set('spine',-.08,0,0); break;
      }
      case 'victory':
        set('upperArm.L',-2.15,0,-.20); set('forearm.L',-.35,0,0);
        set('upperArm.R',-2.15,0,.20); set('forearm.R',-.35,0,0);
        set('chest',-.08,0,0); break;
      case 'hurt':
        set('spine',.16,0,0); set('chest',-.12,0,0);
        set('upperArm.L',-.35,0,-.2); set('upperArm.R',-.35,0,.2); break;
      case 'death':
      case 'defeat':
        set('spine',.85,0,0); set('chest',-.3,0,0);
        set('neck',.2,0,0); set('head',.25,0,0);
        set('thigh.L',-.65,0,0); set('thigh.R',-.65,0,0);
        set('upperArm.L',-.4,0,-.2); set('upperArm.R',-.4,0,.2); break;
    }
    // Facial bones remain independently controllable by setExpression().
    this.root.updateMatrixWorld(true);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.root.removeFromParent();
  }
}
