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
