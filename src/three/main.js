import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { NpcSpriteSheetManager, NPC_ROSTER } from './npcSprites.js';
import { NpcBillboard, FRAME_PRESETS } from './NpcBillboard.js';

const canvas=document.querySelector('#aether-three-canvas');
const statusNode=document.querySelector('#aether-three-status');
if (!canvas) throw new Error('Canvas #aether-three-canvas não encontrado.');

const scene=new THREE.Scene();
const camera=new THREE.OrthographicCamera(-4,4,4,-4,0.1,100);
camera.position.set(0,4.2,9);
camera.lookAt(0,0,0);

const renderer=new THREE.WebGLRenderer({
  canvas, antialias:true, alpha:true, powerPreference:'low-power'
});
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
renderer.setSize(window.innerWidth,window.innerHeight,false);

const manager=new NpcSpriteSheetManager();
const npcsInScene=new Map();
let animationFrame=0;
let disposed=false;

function setStatus(message) {
  if (statusNode) statusNode.textContent=message;
}

function resize() {
  const width=Math.max(1,window.innerWidth);
  const height=Math.max(1,window.innerHeight);
  const aspect=width/height;
  const viewHeight=aspect<0.8?9.4:7.6;
  camera.left=-viewHeight*aspect*0.5;
  camera.right=viewHeight*aspect*0.5;
  camera.top=viewHeight*0.5;
  camera.bottom=-viewHeight*0.5;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  renderer.setSize(width,height,false);
}

function previewPosition(index) {
  const column=index%2;
  const row=Math.floor(index/2);
  return new THREE.Vector3(column===0?-0.92:0.92,0,2.05-row*2.05);
}

async function spawnNpcFromGithubFolder(folderName,index) {
  const sheet=await manager.loadNpcSheet(folderName,{cols:4,rows:3});
  const npc=new NpcBillboard(sheet,{
    pixelScale:1,
    heightMeters:sheet.meta.heightMeters,
    billboardYOnly:true
  });
  npc.root.position.copy(previewPosition(index));
  npc.setFrame(FRAME_PRESETS.idleStart);
  scene.add(npc.root);
  npcsInScene.set(sheet.npcId,npc);
  return npc;
}

async function initialize() {
  setStatus('Carregando as seis folhas PNG originais…');
  const entries=Object.keys(NPC_ROSTER);
  const results=await Promise.allSettled(entries.map((folder,index)=>spawnNpcFromGithubFolder(folder,index)));
  const failed=results.filter(result=>result.status==='rejected');
  const loaded=results.length-failed.length;
  if (failed.length) {
    console.error('[Project Aether] Falha ao carregar NPCs:',failed.map(item=>item.reason));
    setStatus(loaded+'/6 NPCs carregados. Consulte o console para detalhes.');
  } else {
    setStatus('6/6 NPCs carregados • PNG 864×1152 • grade 4×3 • pivô nos pés');
  }
}

const clock=new THREE.Clock();
function animate() {
  if (disposed) return;
  animationFrame=window.requestAnimationFrame(animate);
  const delta=clock.getDelta();
  for (const npc of npcsInScene.values()) npc.update(delta,camera);
  renderer.render(scene,camera);
}

function cleanup() {
  if (disposed) return;
  disposed=true;
  window.cancelAnimationFrame(animationFrame);
  window.removeEventListener('resize',resize);
  for (const npc of npcsInScene.values()) {
    scene.remove(npc.root);
    npc.dispose();
  }
  npcsInScene.clear();
  manager.dispose();
  renderer.dispose();
}

window.addEventListener('resize',resize,{passive:true});
window.addEventListener('pagehide',cleanup,{once:true});
resize();
initialize().catch(error=>{
  console.error('[Project Aether] Falha ao iniciar a cena Three.js:',error);
  setStatus('Falha ao iniciar. Consulte o console do navegador.');
});
animate();
