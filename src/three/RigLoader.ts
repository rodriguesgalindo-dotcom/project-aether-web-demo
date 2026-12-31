import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface LoadedRigGLB {
  root: THREE.Group;
  scene: THREE.Group;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  update(deltaSeconds: number): void;
  dispose(): void;
}

export interface RigLoadOptions {
  /** Uniform per-instance scale; does not mutate the armature hierarchy. */
  heightScale?: number;
  /** Optional exact clip names that must exist before the rig is accepted. */
  requiredActions?: readonly string[];
  /** Ground-origin tolerance in Three.js world units after glTF axis conversion. */
  groundTolerance?: number;
  /** Required bone names for a specific rig family (e.g. HumanoidRig_3D). */
  requiredBones?: readonly string[];
  /** Reject scenes without at least one real THREE.SkinnedMesh. */
  requireSkinnedMesh?: boolean;
  /** Maximum allowed absolute deviation from a normalized per-vertex weight sum. */
  weightTolerance?: number;
}

/**
 * Validate actual glTF skin bindings before a model enters gameplay.
 * Checks skeleton names, vertex influence indices and normalized weights.
 */
export function validateRigScene(scene: THREE.Object3D, options: Pick<RigLoadOptions,'requiredBones'|'requireSkinnedMesh'|'weightTolerance'> = {}): void {
  const tolerance = options.weightTolerance ?? 1e-4;
  if (!Number.isFinite(tolerance) || tolerance < 0) throw new RangeError('weightTolerance must be finite and non-negative.');
  const skeletons = new Set<THREE.Skeleton>();
  const skinnedMeshes: THREE.SkinnedMesh[] = [];
  scene.traverse(object => {
    if ((object as THREE.SkinnedMesh).isSkinnedMesh) {
      const mesh = object as THREE.SkinnedMesh;
      skinnedMeshes.push(mesh);
      skeletons.add(mesh.skeleton);
    }
  });
  if (options.requireSkinnedMesh && skinnedMeshes.length === 0) {
    throw new Error('GLB contains no SkinnedMesh; a rigid/static model cannot satisfy a deforming rig contract.');
  }
  if (options.requiredBones?.length) {
    const completeSkeleton = [...skeletons].find(skeleton => {
      const available = new Set(skeleton.bones.map(bone => bone.name));
      return options.requiredBones!.every(name => available.has(name));
    });
    if (!completeSkeleton) {
      const available = new Set<string>();
      for (const skeleton of skeletons) for (const bone of skeleton.bones) available.add(bone.name);
      const missing = options.requiredBones.filter(name => !available.has(name));
      throw new Error('Missing required rig bones: no single GLB skeleton satisfies the contract. Missing bones: ' + (missing.length ? missing.join(', ') : 'bones are split across separate skeletons'));
    }
  }
  for (const mesh of skinnedMeshes) {
    const geometry = mesh.geometry;
    const indices = geometry.getAttribute('skinIndex');
    const weights = geometry.getAttribute('skinWeight');
    if (!indices || !weights || indices.itemSize < 4 || weights.itemSize < 4) {
      throw new Error('SkinnedMesh must provide four skinIndex and skinWeight influences: ' + mesh.name);
    }
    if (indices.count !== weights.count) throw new Error('skinIndex/skinWeight vertex count mismatch: ' + mesh.name);
    for (let i=0;i<weights.count;i++) {
      let sum=0;
      for (let j=0;j<4;j++) {
        const weight=weights.getComponent(i,j);
        const index=indices.getComponent(i,j);
        if (!Number.isFinite(weight) || weight < 0) throw new Error('Invalid skin weight at vertex '+i+' on '+mesh.name);
        if (weight > tolerance && (!Number.isInteger(index) || index < 0 || index >= mesh.skeleton.bones.length)) {
          throw new Error('Skin bone index out of range at vertex '+i+' on '+mesh.name);
        }
        sum+=weight;
      }
      if (Math.abs(sum-1)>tolerance) throw new Error('Skin weights are not normalized at vertex '+i+' on '+mesh.name+' (sum='+sum.toFixed(6)+').');
    }
  }
}

export const HUMANOID_GLB_REQUIRED_BONES = Object.freeze([
  'root','pelvis','spine','chest','neck','head','jaw','eye.L','eye.R','brow.L','brow.R',
  'clavicle.L','shoulder.L','upperArm.L','forearm.L','hand.L',
  'clavicle.R','shoulder.R','upperArm.R','forearm.R','hand.R',
  'thigh.L','shin.L','foot.L','toe.L','thigh.R','shin.R','foot.R','toe.R',
] as const);

export const HUMANOID_GLB_REQUIRED_ACTIONS = Object.freeze([
  'Idle','Walk','Run','Attack','Hurt','Death',
] as const);

/** Strict entry point for authored, volumetric humanoid GLBs. */
export function loadHumanoidGLB(url:string, options:RigLoadOptions = {}):Promise<LoadedRigGLB> {
  return loadRigGLB(url,{
    ...options,
    requiredBones:options.requiredBones ?? HUMANOID_GLB_REQUIRED_BONES,
    requiredActions:options.requiredActions ?? HUMANOID_GLB_REQUIRED_ACTIONS,
    requireSkinnedMesh:true,
  });
}

export async function loadRigGLB(
  url: string,
  options: RigLoadOptions = {},
): Promise<LoadedRigGLB> {
  const heightScale = options.heightScale ?? 1;
  const groundTolerance = options.groundTolerance ?? 0.025;
  if (!Number.isFinite(heightScale) || heightScale <= 0) {
    throw new RangeError('heightScale must be a finite positive number.');
  }
  if (!Number.isFinite(groundTolerance) || groundTolerance < 0) {
    throw new RangeError('groundTolerance must be a finite non-negative number.');
  }

  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(url);
  const scene = gltf.scene;
  scene.updateMatrixWorld(true);
  validateRigScene(scene, options);

  const box = new THREE.Box3().setFromObject(scene);
  if (box.isEmpty() || !Number.isFinite(box.min.y) || !Number.isFinite(box.max.y)) {
    throw new Error('GLB has no measurable 3D geometry.');
  }
  if (Math.abs(box.min.y) > groundTolerance) {
    throw new Error(
      `GLB ground origin invalid: minimum Y is ${box.min.y.toFixed(4)}; expected 0 ± ${groundTolerance}.`,
    );
  }

  const root = new THREE.Group();
  root.name = 'RigInstance_HeightScaled_Y0';
  root.scale.setScalar(heightScale);
  root.add(scene);

  const mixer = new THREE.AnimationMixer(scene);
  const actions: Record<string, THREE.AnimationAction> = {};
  for (const clip of gltf.animations) actions[clip.name] = mixer.clipAction(clip);

  const missing = (options.requiredActions ?? []).filter(name => !actions[name]);
  if (missing.length) {
    root.removeFromParent();
    scene.traverse(object => {
      if (!(object as THREE.Mesh).isMesh) return;
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach(material => material?.dispose());
    });
    throw new Error('GLB missing required animation clips: ' + missing.join(', '));
  }

  let disposed = false;
  return {
    root,
    scene,
    mixer,
    actions,
    update(deltaSeconds: number) {
      if (disposed) throw new Error('Loaded rig has been disposed.');
      if (Number.isFinite(deltaSeconds) && deltaSeconds > 0) mixer.update(deltaSeconds);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      mixer.stopAllAction();
      mixer.uncacheRoot(scene);
      root.removeFromParent();
      scene.traverse(object => {
        if (!(object as THREE.Mesh).isMesh) return;
        const mesh = object as THREE.Mesh;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach(material => material?.dispose());
      });
    },
  };
}
