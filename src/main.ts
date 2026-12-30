/**
 * Demonstração isolada do HumanoidRig: três alturas com os pés no mesmo y=0.
 *
 * Este arquivo é um exemplo TypeScript, ainda não conectado ao runtime do jogo.
 * A folha assets/humanoid_base_sheet.png deverá ser adicionada quando as novas
 * sprites padronizadas forem entregues. Os atlas irregulares atuais não devem
 * ser usados aqui como se fossem uma grade uniforme 8x6.
 */
import * as THREE from 'three';
import { HumanoidRig } from './engine/humanoid/HumanoidRig';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x18202a);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 2.5, 6);
camera.lookAt(0, 1, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

// O GridHelper é horizontal e está centrado precisamente no plano y=0.
const floor = new THREE.GridHelper(10, 10, 0x718096, 0x394553);
floor.position.y = 0;
scene.add(floor);

const loader = new THREE.TextureLoader();
const clock = new THREE.Clock();
const rigs: HumanoidRig[] = [];
let sourceTexture: THREE.Texture | null = null;
let animationFrame = 0;
let disposed = false;

function resize(): void {
  const width = Math.max(1, window.innerWidth);
  const height = Math.max(1, window.innerHeight);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(width, height);
}

function animate(): void {
  if (disposed) return;
  animationFrame = window.requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);

  for (const rig of rigs) {
    rig.update(delta);
    // Verificação contínua do contrato de ancoragem do chão.
    if (rig.root.position.y !== 0) {
      throw new Error('HumanoidRig violou o contrato: root.position.y deve ser 0.');
    }
  }

  renderer.render(scene, camera);
}

function cleanup(): void {
  if (disposed) return;
  disposed = true;
  window.cancelAnimationFrame(animationFrame);
  window.removeEventListener('resize', resize);
  window.removeEventListener('pagehide', cleanup);

  for (const rig of rigs) rig.dispose();
  rigs.length = 0;

  // Os rigs descartam seus clones; aqui liberamos a textura-fonte do loader.
  sourceTexture?.dispose();
  sourceTexture = null;
  renderer.dispose();
  renderer.domElement.remove();
}

window.addEventListener('resize', resize, { passive: true });
window.addEventListener('pagehide', cleanup, { once: true });

loader.load(
  'assets/humanoid_base_sheet.png',
  (baseSheet) => {
    if (disposed) {
      baseSheet.dispose();
      return;
    }

    sourceTexture = baseSheet;
    baseSheet.colorSpace = THREE.SRGBColorSpace;
    baseSheet.magFilter = THREE.NearestFilter;
    baseSheet.minFilter = THREE.NearestFilter;
    baseSheet.generateMipmaps = false;

    const shortNpc = new HumanoidRig({
      id: 'npc_short',
      texture: baseSheet,
      heightScale: 0.85,
      tintColor: 0xffe0b2,
    });
    shortNpc.setGroundPosition(-2, 0);
    shortNpc.setState('idle');

    const player = new HumanoidRig({
      id: 'player_adventurer',
      texture: baseSheet,
      heightScale: 1.0,
    });
    player.setGroundPosition(0, 0);
    player.setState('walk');

    const tallNpc = new HumanoidRig({
      id: 'npc_tall',
      texture: baseSheet,
      heightScale: 1.15,
      tintColor: 0xc5e1a5,
    });
    tallNpc.setGroundPosition(2, 0);
    tallNpc.setState('attack');
    tallNpc.setFacingLeft(true);

    rigs.push(shortNpc, player, tallNpc);
    scene.add(shortNpc.root, player.root, tallNpc.root);
    resize();
    animate();
  },
  undefined,
  (error) => {
    console.error(
      '[Project Aether] Não foi possível carregar assets/humanoid_base_sheet.png. ' +
      'Adicione a futura folha padronizada 8x6 para executar esta demonstração.',
      error
    );
  }
);
