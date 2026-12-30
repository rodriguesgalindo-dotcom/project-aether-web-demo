import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const ROOT='https://raw.githubusercontent.com/rodriguesgalindo-dotcom/project-aether-web-demo/main/';
const stage=document.querySelector('#aether-campfire-stage');
const canvas=document.querySelector('#aether-campfire-webgl');
const status=document.querySelector('#campfire-render-status');
const dialogueRoot=document.querySelector('#campfire-dialogues');
const stamp=document.querySelector('#campfire-data-stamp');
if(!stage||!canvas)throw new Error('Elementos da cena da fogueira não encontrados no documento.');

const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));
renderer.setClearColor(0x000000,0);
renderer.shadowMap.enabled=false; // Sombras dinâmicas desativadas no perfil mobile; contato do personagem é simulado no chão.
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;

const scene=new THREE.Scene();
scene.background=null;
scene.fog=new THREE.FogExp2(0x14211d,0.032);
const camera=new THREE.OrthographicCamera(-9,9,5.65,-5.65,.1,80);
camera.position.set(0,9.2,15.5);
camera.lookAt(0,0,0);
const ambient=new THREE.HemisphereLight(0x9fb8c8,0x20291f,1.05);scene.add(ambient);
const moon=new THREE.DirectionalLight(0x8ba9c0,.62);moon.position.set(-5,9,5);scene.add(moon);
const fireLight=new THREE.PointLight(0xff7628,2.65,12,1.65);fireLight.position.set(0,1.3,0);scene.add(fireLight);

const mat=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
const ground=new THREE.Mesh(new THREE.CircleGeometry(11.5,64),mat(0x29372c));ground.rotation.x=-Math.PI/2;ground.position.y=-.08;scene.add(ground);
const clearing=new THREE.Mesh(new THREE.CircleGeometry(7.1,48),mat(0x35402f));clearing.rotation.x=-Math.PI/2;clearing.position.y=-.065;scene.add(clearing);
function box(name,x,y,z,sx,sy,sz,color,rz=0){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.name=name;m.position.set(x,y,z);m.rotation.z=rz;scene.add(m);return m}
function cylinder(name,x,y,z,r1,r2,h,color,segments=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat(color));m.name=name;m.position.set(x,y,z);scene.add(m);return m}
// Silhuetas simples do cenário são geometria 3D, não arte rasterizada em canvas.
const pineTops=[];
for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const x=Math.cos(a)*9.4,z=Math.sin(a)*7.8;const h=1.8+(i%3)*.55;cylinder('pine-trunk',x,.35,z,.13,.18,.7,0x443b2b,6);const pine=new THREE.Group();pine.position.set(x,.55,z);const shade=i%2?0x1b3028:0x24392e;for(let tier=0;tier<3;tier++){const r=.72*(1-tier*.19),th=h*(.62-tier*.12);const crown=new THREE.Mesh(new THREE.ConeGeometry(r,th,7),mat(shade));crown.position.y=tier*.42;pine.add(crown)}scene.add(pine);pineTops.push({group:pine,phase:i*.83})}
// Troncos e pedras ao redor da clareira.
for(const [x,z,rot] of [[-3.35,1.5,-.23],[3.35,1.5,.23],[-3.15,-1.9,.28],[3.15,-1.9,-.28]]){const log=cylinder('camp-log',x,.24,z,.22,.22,1.45,0x76543a,9);log.rotation.z=Math.PI/2;log.rotation.y=rot}
for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.19+(i%3)*.04,0),mat(0x59604a));rock.position.set(Math.cos(a)*1.1,.08,Math.sin(a)*.8);rock.scale.y=.55;scene.add(rock)}
// Fogueira 3D com lenha, chamas animadas e brasas em partículas.
for(let i=0;i<3;i++){const log=cylinder('firewood',0,.18,0,.12,.12,1.15,0x553822,8);log.rotation.z=Math.PI/2;log.rotation.y=i*Math.PI/3}
const flameMat=new THREE.MeshBasicMaterial({color:0xff8b32,transparent:true,opacity:.9,side:THREE.DoubleSide});
const flameCoreMat=new THREE.MeshBasicMaterial({color:0xffe49a,transparent:true,opacity:.95,side:THREE.DoubleSide});
const flames=[];
for(let i=0;i<3;i++){const flame=new THREE.Mesh(new THREE.ConeGeometry(.34-i*.065,1.25-i*.18,9),i===2?flameCoreMat:flameMat);flame.position.set((i-1)*.12,.75+i*.08,0);scene.add(flame);flames.push(flame)}
const emberCount=52,positions=new Float32Array(emberCount*3),velocities=[];
for(let i=0;i<emberCount;i++){positions[i*3]=(Math.random()-.5)*.85;positions[i*3+1]=Math.random()*1.6+.2;positions[i*3+2]=(Math.random()-.5)*.75;velocities.push(.25+Math.random()*.65)}
const emberGeo=new THREE.BufferGeometry();emberGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
const embers=new THREE.Points(emberGeo,new THREE.PointsMaterial({color:0xffa94f,size:.045,transparent:true,opacity:.82,depthWrite:false}));scene.add(embers);
// Fumaça econômica: buffer fixo, sem alocação por quadro.
const smokeCount=22,smokePositions=new Float32Array(smokeCount*3),smokeSpeeds=new Float32Array(smokeCount),smokePhases=new Float32Array(smokeCount);
for(let i=0;i<smokeCount;i++){smokePositions[i*3]=(Math.random()-.5)*.38;smokePositions[i*3+1]=Math.random()*1.7+.25;smokePositions[i*3+2]=(Math.random()-.5)*.32;smokeSpeeds[i]=.18+Math.random()*.2;smokePhases[i]=Math.random()*Math.PI*2}
const smokeGeo=new THREE.BufferGeometry();smokeGeo.setAttribute('position',new THREE.BufferAttribute(smokePositions,3));
const smoke=new THREE.Points(smokeGeo,new THREE.PointsMaterial({color:0x84908a,size:.105,transparent:true,opacity:.16,depthWrite:false}));scene.add(smoke);

const spriteLoader=new THREE.TextureLoader();spriteLoader.setCrossOrigin('anonymous');
const sprites=[];
function addSpritePlane(texture,frames,opts={}){
 const group=new THREE.Group();group.position.set(opts.x||0,0,opts.z||0);group.scale.setScalar(opts.scale||1);
 const map=texture.clone();map.colorSpace=THREE.SRGBColorSpace;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearFilter;map.generateMipmaps=false;map.needsUpdate=true;
 const material=new THREE.MeshStandardMaterial({map,transparent:true,alphaTest:.08,side:THREE.DoubleSide,depthWrite:false,roughness:.92,metalness:0,emissive:0x1b2020,emissiveIntensity:.42,toneMapped:false});
 const frame=frames[0];const height=opts.height||2.05;const aspect=frame.width/frame.height;
 const geometry=new THREE.PlaneGeometry(1,1);
 const mesh=new THREE.Mesh(geometry,material);mesh.position.z=.03;group.add(mesh);const shadowGeo=new THREE.CircleGeometry(.52,24);const shadowMat=new THREE.MeshBasicMaterial({color:0x050806,transparent:true,opacity:.32,depthWrite:false,toneMapped:false});const contactShadow=new THREE.Mesh(shadowGeo,shadowMat);contactShadow.rotation.x=-Math.PI/2;contactShadow.position.y=.012;contactShadow.scale.set(.9,.34,1);group.add(contactShadow);scene.add(group);
 const actor={group,mesh,map,material,frames,index:0,elapsed:0,fps:opts.fps||3,phase:opts.phase||0,baseY:0,animate:opts.animate!==false,dispose(){geometry.dispose();material.dispose();map.dispose();shadowGeo.dispose();shadowMat.dispose();scene.remove(group)}};
 function setFrame(f){const w=f.width/texture.image.width,h=f.height/texture.image.height;map.repeat.set(w,h);map.offset.set(f.x/texture.image.width,1-f.y/texture.image.height-h);map.needsUpdate=true;const scale=(opts.height||2.05)/Math.max(...frames.map(item=>item.height));mesh.scale.set(f.width*scale,f.height*scale,1);actor.baseScaleY=mesh.scale.y;mesh.position.set((f.width*.5-f.pivotX)*scale,(f.pivotY-f.height*.5)*scale,.03)}
 actor.setFrame=setFrame;setFrame(frame);sprites.push(actor);return actor
}
function addCampProp(x,z,color=0x5c4936){const seat=box('stool-seat',x,.45,z,.85,.16,.62,color);for(const dx of [-.3,.3])for(const dz of [-.2,.2])box('stool-leg',x+dx,.2,z+dz,.09,.45,.09,0x493522);return seat}
addCampProp(-3.35,2.1,0x654a34);addCampProp(3.35,2.1,0x654a34);

let saelen=null,disposed=false,raf=0;
function frameFor(map,state,direction){return map.frames.filter(f=>f.state===state&&f.direction===direction).sort((a,b)=>a.frame_index-b.frame_index).map(f=>({x:f.rect[0],y:f.rect[1],width:f.rect[2],height:f.rect[3],pivotX:f.pivot[0]-f.rect[0],pivotY:f.pivot[1]-f.rect[1]}))}
async function initialize(){
 if(status)status.textContent='Cena da fogueira ativa; carregando Saelen…';
 // Somente Saelen entra na cena: sua folha direcional atual possui retângulos
 // mapeados e pivôs aprovados. Os aventureiros aguardam validação própria.
 try{
  const [tex,map]=await Promise.all([
   spriteLoader.loadAsync(ROOT+'assets/sprites/characters/saelen/animations/saelen_directional_movement_atlas.png'),
   fetch(ROOT+'assets/sprites/characters/npc_frame_maps/current/saelen_directional_movement_atlas.json').then(r=>{if(!r.ok)throw Error('Mapa do Saelen indisponível');return r.json()})
  ]);
  if(disposed){tex.dispose();return}
  const frames=frameFor(map,'unarmed','S');
  if(!frames.length||map.validation?.pivots!=='validated_by_visual_foot_contact_review'||frames.some(f=>!Number.isFinite(f.pivotX)||!Number.isFinite(f.pivotY)))throw Error('O mapa do Saelen não possui pivôs aprovados para esta cena.');
  saelen=addSpritePlane(tex,frames,{x:0,z:-2.25,height:2.25,fps:3.1,phase:1.4});
  saelen.group.rotation.y=Math.PI;
  if(status)status.textContent='Cena 3D ativa; Saelen carregado com pivôs validados.';
 }catch(error){
  console.warn('[Aether] Saelen não carregado; nenhum personagem não validado será exibido.',error);
  if(status)status.textContent='Cena da fogueira ativa; Saelen aguarda a correção do carregamento.';
 }
}
function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight),aspect=w/h,viewH=11.3;camera.left=-viewH*aspect/2;camera.right=viewH*aspect/2;camera.top=viewH/2;camera.bottom=-viewH/2;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));renderer.setSize(w,h,false)}
const clock=new THREE.Clock();
function animate(){if(disposed)return;raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
 for(const [i,f] of flames.entries()){f.scale.set(1+Math.sin(t*8+i)*.1,1+Math.sin(t*9+i*1.7)*.16,1);f.rotation.y=t*.55+i*2.1}
 fireLight.intensity=2.65+Math.sin(t*7.3)*.28+Math.sin(t*13.7)*.17+Math.sin(t*2.1)*.12;fireLight.position.x=Math.sin(t*5)*.045;fireLight.position.z=Math.cos(t*4.3)*.045;
 for(const pine of pineTops){pine.group.rotation.z=Math.sin(t*.72+pine.phase)*.012;pine.group.rotation.x=Math.cos(t*.61+pine.phase)*.009}
 const p=emberGeo.attributes.position;for(let i=0;i<emberCount;i++){let y=p.getY(i)+velocities[i]*dt;if(y>2.8){y=.18+Math.random()*.25;p.setX(i,(Math.random()-.5)*.7);p.setZ(i,(Math.random()-.5)*.65)}p.setY(i,y)}p.needsUpdate=true;
 const sp=smokeGeo.attributes.position;for(let i=0;i<smokeCount;i++){const y=sp.getY(i)+smokeSpeeds[i]*dt;if(y>2.75){sp.setXYZ(i,(Math.random()-.5)*.28,.35,(Math.random()-.5)*.25)}else{sp.setY(i,y);sp.setX(i,sp.getX(i)+Math.sin(t*.8+smokePhases[i])*.0018);sp.setZ(i,sp.getZ(i)+Math.cos(t*.7+smokePhases[i])*.0015)}}sp.needsUpdate=true;
 if(saelen){saelen.elapsed+=dt;if(saelen.elapsed>1/saelen.fps){saelen.elapsed=0;saelen.index=(saelen.index+1)%saelen.frames.length;saelen.setFrame(saelen.frames[saelen.index])}saelen.group.position.y=Math.sin(t*1.2+saelen.phase)*.018;saelen.mesh.scale.y=saelen.baseScaleY*(1+Math.sin(t*2.2)*.008);saelen.group.rotation.z=Math.sin(t*.7+saelen.phase)*.012}
 renderer.render(scene,camera)}
window.addEventListener('resize',resize,{passive:true});window.addEventListener('pagehide',cleanup,{once:true});
function cleanup(){if(disposed)return;disposed=true;if(dialogueTimer)window.clearInterval(dialogueTimer);if(dialogueRequest)dialogueRequest.abort();cancelAnimationFrame(raf);window.removeEventListener('resize',resize);for(const s of sprites)s.dispose();renderer.dispose()}
resize();initialize().catch(e=>{console.error('[Aether campfire WebGL]',e);if(status)status.textContent='Não foi possível carregar um sprite validado. Veja o console.'});animate();

// Diálogo narrativo sincronizado com o progresso e as validações reais do repositório.
const API='https://api.github.com/repos/rodriguesgalindo-dotcom/project-aether-web-demo';
let dialogueTimer=0;
let dialogueRequest=null;
const makeTalk=(name,message,color)=>{
 const article=document.createElement('article');
 article.className='camp-talk';
 article.style.setProperty('--talk',color);
 const heading=document.createElement('b');
 heading.textContent=name;
 const paragraph=document.createElement('p');
 paragraph.textContent=message;
 article.append(heading,paragraph);
 return article;
};
async function syncDialogue(){
 if(disposed||!dialogueRoot)return;
 if(dialogueRequest)dialogueRequest.abort();
 dialogueRequest=new AbortController();
 const signal=dialogueRequest.signal;
 try{
  const [progress,commits,runs]=await Promise.all([
   fetch(ROOT+'artifacts/npc-frame-review/stage-9-progress.json?v='+Date.now(),{cache:'no-store',signal}).then(r=>{if(!r.ok)throw Error('Progresso indisponível');return r.json()}),
   fetch(API+'/commits?per_page=1',{cache:'no-store',signal}).then(r=>{if(!r.ok)throw Error('Commits indisponíveis');return r.json()}),
   fetch(API+'/actions/runs?per_page=10',{cache:'no-store',signal}).then(r=>{if(!r.ok)throw Error('Validações indisponíveis');return r.json()})
  ]);
  if(disposed||signal.aborted)return;
  const npcs=Object.fromEntries((progress.npcs||[]).map(n=>[n.id,n]));
  const saelen=npcs.saelen||{};
  const saelenMapped=Number(saelen.mapped_sheets)||0;
  const saelenTotal=Number(saelen.sheet_total)||3;
  const saelenPivots=Number(saelen.validated_pivots)||0;
  const saelenIdentity=Number(saelen.identity_verified_sheets)||0;
  const saelenText='Minha identidade visual foi conferida em '+saelenIdentity+' das '+saelenTotal+' folhas atuais. Tenho '+saelenMapped+' de '+saelenTotal+' folhas de animação mapeadas e '+saelenPivots+' pivôs validados. Ainda há trabalho antes de minha integração completa.';
  const messages=[
   makeTalk('Saelen · Patrulheiro do Bastião',saelenText, '#dce5d5'),
   makeTalk('Ilyria · Guerreira',npcs.ilyria?.mapped_sheets?'Minhas folhas já começaram a ser mapeadas; a revisão dos pivôs ainda precisa ser concluída.':'Minha identidade está separada do material de referência, mas o mapeamento das minhas folhas ainda não começou.','#d9b58b'),
   makeTalk('Celene · Clériga',npcs.celene?.mapped_sheets?'O mapeamento das minhas folhas começou; ainda falta validar os pontos de apoio e o alinhamento dos movimentos.':'Minhas folhas ainda aguardam o início do mapeamento. Quero que cada postura e cada passo sejam conferidos antes de entrar no jogo.','#b9c9e3'),
   makeTalk('Camile · Maga',npcs.camile?.mapped_sheets?'Minhas folhas já estão em revisão; a integração só será considerada pronta depois da validação dos frames e pivôs.':'O mapeamento das minhas folhas ainda não começou. Prefiro aguardar a integração correta, sem atalhos.','#d5a9d2')
  ];
  const run=(runs.workflow_runs||[]).find(r=>r.head_sha==='4d97c78e90b5cb9b3039eaddb7e25f4c230ca610')||(runs.workflow_runs||[])[0];
  let validation='As verificações automáticas ainda não têm um resultado recente disponível.';
  if(run?.status==='completed'){
   validation=run.conclusion==='success'
    ?'A última validação automatizada terminou com sucesso: os testes do HumanoidRig, a checagem de tipos e a auditoria estrutural das folhas PNG passaram.'
    :'A última validação automatizada encontrou algo que precisa ser corrigido antes de avançarmos.';
  }else if(run){
   validation='A validação automatizada mais recente ainda está em andamento; não vou tratá-la como aprovada antes do resultado final.';
  }
  const latest=Array.isArray(commits)?commits[0]?.commit?.message?.split(/\r?\n/)[0]:'';
  const playerText='O trabalho segue com cuidado: '+validation+(latest?' A última alteração registrada foi: “'+latest+'”.':'');
  messages.push(makeTalk("Faelen Aegisvale · Guardião","Cheguei para ajudar a proteger os sobreviventes. O pátio maior nos dará espaço para treinar e organizar a defesa.","#d9c59a"));
  messages.push(makeTalk("Rurik Vhal · Berserker","Com mais espaço, podemos treinar sem atrapalhar quem está se recuperando. Deixem a lenha perto do fogo.","#c78b72"));
  messages.push(makeTalk("Dame Ysoria Kest · Cavaleira de Guerra","A guarda precisa de turnos claros e um pátio livre. Vou organizar os exercícios junto à paliçada.","#a9bddb"));
  messages.push(makeTalk("Othmar Vale · Hierofante","Há mais rostos para acolher e mais feridos para amparar. Que este fogo mantenha a esperança acesa.","#e5d8ae"));
  messages.push(makeTalk("Taren Voss · Sentinela","Vou observar os acessos e reforçar a vigilância. O novo espaço melhora nossa circulação sem abrir brechas.","#b7c6a2"));
  messages.push(makeTalk("Maelis Dorn · Exorcista","Antes de avançarmos, quero examinar os sinais de corrupção trazidos das expedições. A proteção do acampamento vem primeiro.","#c9b9d6"));
  messages.push(makeTalk("Nym Ardel · Caçadora","Com mais espaço para guardar provisões, posso organizar as rotas de caça e rastrear trilhas seguras além do portão.","#b2c59b"));
  messages.push(makeTalk('Aventureiro · Jogador',playerText,'#a8c8dc'));
  dialogueRoot.replaceChildren(...messages);
  if(stamp)stamp.textContent='Atualizado em '+new Date().toLocaleTimeString('pt-BR');
  if(status)status.textContent='Cena WebGL inicializada; diálogo sincronizado com os dados do repositório.';
 }catch(error){
  if(error.name==='AbortError'||disposed)return;
  console.warn('[Aether campfire dialogue]',error);
  if(status)status.textContent='A cena permanece disponível; os dados do diálogo estão temporariamente indisponíveis.';
 }
}
syncDialogue();
dialogueTimer=window.setInterval(syncDialogue,60000);
