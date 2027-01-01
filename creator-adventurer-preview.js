import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { AdventurerSpriteSheetManager, DEFAULT_ADVENTURER_PALETTE } from './src/three/adventurerSprites.js';
import { AdventurerBillboard } from './src/three/AdventurerBillboard.js';

const $ = id => document.getElementById(id);
const canvas = $('creatorAdventurerCanvas');
const status = $('creatorSpriteStatus');
if (!canvas || !status) throw new Error('Prévia do aventureiro não encontrada.');

const manager = new AdventurerSpriteSheetManager();
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1.8,1.8,2.15,-.15,.1,30);
camera.position.set(0,1,7);
camera.lookAt(0,1,0);
const clock = new THREE.Clock();
let renderer = null, player = null, disposed = false, resizeObserver = null;
let appearance = 'male';
let sequence = 'idle';
let palette = {...DEFAULT_ADVENTURER_PALETTE};
let turn = 0, dragPointer = null, lastX = 0, dragDistance = 0;
const directions = ['south_southeast','west_northwest','north','northeast_east'];
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(.48,48),
  new THREE.MeshBasicMaterial({color:0x07100d,transparent:true,opacity:.58,depthWrite:false,toneMapped:false})
);
ground.scale.set(1,.24,1);
ground.position.set(0,.025,-.35);
scene.add(ground);
const halo = new THREE.Mesh(
  new THREE.RingGeometry(.53,.56,64),
  new THREE.MeshBasicMaterial({color:0xc9a86a,transparent:true,opacity:.46,side:THREE.DoubleSide,depthWrite:false,toneMapped:false})
);
halo.position.set(0,.02,-.3);
scene.add(halo);

function profileFromForm(){
 return {
  appearance:document.querySelector('[data-gender].selected')?.dataset.gender||'male',
  skin:$('creatorSkin')?.value||palette.skin,
  hair:$('creatorHair')?.value||palette.hair,
  eye:$('creatorEye')?.value||palette.eye,
  outfit:$('creatorOutfit')?.value||palette.outfit
 };
}
function fit(){
 if(!renderer)return;
 const rect=canvas.getBoundingClientRect();
 const w=Math.max(1,Math.round(rect.width)),h=Math.max(1,Math.round(rect.height));
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.2));
 renderer.setSize(w,h,false);
 const aspect=w/h,viewHeight=2.35;
 camera.left=-viewHeight*aspect/2;camera.right=viewHeight*aspect/2;
 camera.top=viewHeight/2;camera.bottom=-viewHeight/2;
 camera.updateProjectionMatrix();
}
function setStatus(message,state='info'){status.textContent=message;status.dataset.state=state;}
async function setDirection(index){
 turn=(index+directions.length)%directions.length;
 const next=directions[turn];
 if(!player||sequence===next)return;
 sequence=next;
 try{await player.setSequence(sequence);setStatus('ARTE ORIGINAL · 4 DIREÇÕES · ANIMAÇÃO ATIVA','ready');}
 catch(error){console.warn('[Aether creator direction]',error);setStatus('DIREÇÃO INDISPONÍVEL · MANTENDO VISUAL','error');}
}
async function sync(){
 const p=profileFromForm();
 const nextAppearance=p.appearance==='female'?'female':'male';
 palette={skin:p.skin,hair:p.hair,eye:p.eye,outfit:p.outfit};
 if(!player)return;
 if(nextAppearance!==appearance){
  appearance=nextAppearance;
  const old=player;
  try{
   const next=await AdventurerBillboard.create(manager,{appearance,sequence:'idle',heightMeters:1.78,palette,contactShadow:false,billboardYOnly:false});
   if(disposed){next.dispose();return;}
   scene.add(next.root);scene.remove(old.root);old.dispose();player=next;sequence='idle';turn=0;
  }catch(error){appearance=old.appearance;console.error(error);setStatus('NÃO FOI POSSÍVEL CARREGAR ESTA APARÊNCIA','error');return;}
 }
 player.setPalette(palette);
 $('creatorPreviewLabel').textContent=(appearance==='female'?'AVENTUREIRA':'AVENTUREIRO')+' · '+(appearance==='female'?'FEMININO':'MASCULINO');
}
async function init(){
 const p=profileFromForm();
 appearance=p.appearance==='female'?'female':'male';
 palette={skin:p.skin,hair:p.hair,eye:p.eye,outfit:p.outfit};
 setStatus('CARREGANDO ARTE ORIGINAL…');
 renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:true,powerPreference:'low-power',failIfMajorPerformanceCaveat:false});
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.setClearColor(0x000000,0);
 fit();
 await manager.loadManifest();
 player=await AdventurerBillboard.create(manager,{appearance,sequence:'idle',heightMeters:1.78,palette,contactShadow:false,billboardYOnly:false});
 scene.add(player.root);
 player.root.position.set(0,0,0);
 setStatus('ARTE ORIGINAL RGBA · 12 QUADROS · PIVÔ NOS PÉS','ready');
 if(typeof ResizeObserver!=='undefined'){resizeObserver=new ResizeObserver(fit);resizeObserver.observe(canvas.parentElement);}
 renderer.setAnimationLoop(()=>{
  if(disposed || $('creatorModal')?.hidden)return;
  const dt=Math.min(clock.getDelta(),.05);
  player?.update(dt,camera);
  renderer.render(scene,camera);
 });
}
canvas.addEventListener('pointerdown',event=>{dragPointer=event.pointerId;lastX=event.clientX;dragDistance=0;canvas.setPointerCapture?.(event.pointerId);});
canvas.addEventListener('pointermove',event=>{
 if(dragPointer!==event.pointerId)return;
 const dx=event.clientX-lastX;lastX=event.clientX;dragDistance+=dx;
 if(Math.abs(dragDistance)>34){const step=dragDistance>0?1:-1;dragDistance=0;setDirection(turn+step);}
});
const endDrag=event=>{if(dragPointer===event.pointerId)dragPointer=null;};
canvas.addEventListener('pointerup',endDrag);
canvas.addEventListener('pointercancel',()=>{dragPointer=null;});
window.addEventListener('aether:creator-preview-change',()=>sync().catch(error=>{console.error(error);setStatus('FALHA AO ATUALIZAR A APARÊNCIA','error');}));
window.addEventListener('pagehide',()=>{
 disposed=true;renderer?.setAnimationLoop(null);resizeObserver?.disconnect();
 player?.dispose();manager.dispose();renderer?.dispose();
},{once:true});
init().catch(error=>{console.error('[Aether creator preview]',error);setStatus('FALHA AO CARREGAR ARTE RGBA · VERIFIQUE WEBGL E CONEXÃO','error');});
