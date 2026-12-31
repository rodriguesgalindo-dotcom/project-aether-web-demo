import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { createSaelenVolumetricBody } from './saelen-volumetric.js';

const ROOT='https://raw.githubusercontent.com/rodriguesgalindo-dotcom/project-aether-web-demo/main/';
const stage=document.querySelector('#aether-campfire-stage');
const canvas=document.querySelector('#aether-campfire-webgl');
const status=document.querySelector('#campfire-render-status');
const dialogueRoot=document.querySelector('#campfire-dialogues');
const stamp=document.querySelector('#campfire-data-stamp');
if(!stage||!canvas)throw new Error('Elementos da cena da fogueira não encontrados no documento.');

const MAX_PIXEL_RATIO=1.75;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,MAX_PIXEL_RATIO));
renderer.setClearColor(0x000000,0);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x0b1210);
scene.fog=new THREE.FogExp2(0x0b1210,0.045);
const camera=new THREE.OrthographicCamera(-9,9,5.65,-5.65,.1,80);
const cameraLook=new THREE.Vector3(0,0,0),cameraLookTarget=new THREE.Vector3(0,0,0);
let cameraViewH=10.2,cameraViewTarget=10.2;
camera.position.set(0,9.2,15.5);
camera.lookAt(0,0,0);
const ambient=new THREE.HemisphereLight(0x3a5a78,0x0d1510,.62);scene.add(ambient);
const moon=new THREE.DirectionalLight(0x8ba9c0,.48);moon.position.set(-5,9,5);moon.castShadow=false;scene.add(moon);
const sun=new THREE.DirectionalLight(0xffd6a0,0);sun.position.set(7,10,-5);sun.castShadow=false;scene.add(sun);
const daySky=new THREE.Color(0x8daeb7),nightSky=new THREE.Color(0x07101b),skyColor=new THREE.Color();
const dayFog=new THREE.Color(0x829b91),nightFog=new THREE.Color(0x0b1210),fogColor=new THREE.Color();
const dayGround=new THREE.Color(0xaaa58a),nightGround=new THREE.Color(0x777e69),groundColor=new THREE.Color();
const worldClock=document.querySelector('#campfire-world-clock');
const fireLight=new THREE.PointLight(0xff6b1a,3.2,14,1.5);
fireLight.position.set(0,1.1,0);
fireLight.castShadow=true;
fireLight.shadow.mapSize.set(512,512);
fireLight.shadow.bias=-0.002;
fireLight.shadow.camera.near=.5;
fireLight.shadow.camera.far=18;
scene.add(fireLight);

const mat=(color,roughness=.9)=>new THREE.MeshStandardMaterial({color,roughness});
function makeGroundTexture(){
 const size=128,data=new Uint8Array(size*size*4);
 let seed=0xA37E21;
 const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,grain= Math.floor(92+rand()*62);
  const patch= Math.sin(x*.17)*7+Math.cos(y*.13)*6;
  const v=Math.max(0,Math.min(255,grain+patch));
  data[i]=v;data[i+1]=Math.max(0,v-7);data[i+2]=Math.max(0,v-17);data[i+3]=255;
 }
 const tex=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(5,5);
 tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
const groundTexture=makeGroundTexture();
const groundMaterial=new THREE.MeshStandardMaterial({color:0x777e69,map:groundTexture,roughness:.98});
const ground=new THREE.Mesh(new THREE.CircleGeometry(11.5,96),groundMaterial);
ground.rotation.x=-Math.PI/2;ground.position.y=-.08;ground.receiveShadow=true;scene.add(ground);
const clearingMaterial=new THREE.MeshStandardMaterial({color:0x77765c,map:groundTexture,roughness:1});
const clearing=new THREE.Mesh(new THREE.CircleGeometry(7.1,96),clearingMaterial);
clearing.rotation.x=-Math.PI/2;clearing.position.y=-.065;clearing.receiveShadow=true;scene.add(clearing);
function box(name,x,y,z,sx,sy,sz,color,rz=0){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.name=name;m.position.set(x,y,z);m.rotation.z=rz;m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function cylinder(name,x,y,z,r1,r2,h,color,segments=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,Math.max(segments,16),2),mat(color));m.name=name;m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
// Silhuetas simples do cenário são geometria 3D, não arte rasterizada em canvas.
const pineTops=[];
const pineBoughGeometry=new THREE.IcosahedronGeometry(.48,2);
const pineBoughMaterials=[
 new THREE.MeshStandardMaterial({color:0x1b3027,roughness:.97}),
 new THREE.MeshStandardMaterial({color:0x24392e,roughness:.96}),
 new THREE.MeshStandardMaterial({color:0x2b4032,roughness:.96})
];
const pineTrunkMaterial=new THREE.MeshStandardMaterial({color:0x493927,roughness:.99});
const pineDummy=new THREE.Object3D();
for(let i=0;i<12;i++){
 const a=i/12*Math.PI*2,x=Math.cos(a)*9.4,z=Math.sin(a)*7.8,h=1.95+(i%4)*.32;
 const pine=new THREE.Group();pine.position.set(x,0,z);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.105,.19,h*.78,12,4),pineTrunkMaterial);
 trunk.position.y=h*.39;trunk.castShadow=true;trunk.receiveShadow=true;pine.add(trunk);
 const foliage=new THREE.InstancedMesh(pineBoughGeometry,pineBoughMaterials[i%pineBoughMaterials.length],30);
 foliage.castShadow=true;foliage.receiveShadow=true;
 let index=0;
 for(let tier=0;tier<5;tier++){
  const tierT=tier/4,ringRadius=.72*(1-tierT*.76),centerY=.48+tierT*h*.66;
  const clumpScale=.74-tierT*.25;
  for(let branch=0;branch<6;branch++){
   const angle=branch/6*Math.PI*2+tier*.29+i*.41;
   pineDummy.position.set(Math.cos(angle)*ringRadius*.57,centerY+Math.sin(angle*2+i)*.045,Math.sin(angle)*ringRadius*.57);
   pineDummy.rotation.set(Math.sin(angle)*.08,angle,Math.cos(angle)*.08);
   pineDummy.scale.set(clumpScale*(.92+(branch%3)*.08),clumpScale*.72,clumpScale*(.88+((branch+1)%3)*.07));
   pineDummy.updateMatrix();foliage.setMatrixAt(index++,pineDummy.matrix);
  }
 }
 foliage.instanceMatrix.needsUpdate=true;pine.add(foliage);scene.add(pine);pineTops.push({group:pine,phase:i*.83});
}
// Troncos e pedras ao redor da clareira.
for(const [x,z,rot] of [[-3.35,1.5,-.23],[3.35,1.5,.23],[-3.15,-1.9,.28],[3.15,-1.9,-.28]]){const log=cylinder('camp-log',x,.24,z,.22,.22,1.45,0x76543a,9);log.rotation.z=Math.PI/2;log.rotation.y=rot}
for(let i=0;i<9;i++){const a=i/9*Math.PI*2;const rock=new THREE.Mesh(new THREE.IcosahedronGeometry(.19+(i%3)*.04,1),mat(0x59604a));rock.position.set(Math.cos(a)*1.1,.08,Math.sin(a)*.8);rock.scale.y=.55;rock.rotation.set((i%3)*.12, a*.2, (i%2?-.13:.1));rock.castShadow=true;rock.receiveShadow=true;scene.add(rock)}
// Fogueira 3D com lenha, chamas animadas e brasas em partículas.
for(let i=0;i<3;i++){const log=cylinder('firewood',0,.18,0,.12,.12,1.15,0x553822,8);log.rotation.z=Math.PI/2;log.rotation.y=i*Math.PI/3}
const flameShader=new THREE.ShaderMaterial({
 transparent:true,depthWrite:false,side:THREE.DoubleSide,
 uniforms:{uTime:{value:0},uColor:{value:new THREE.Color(0xff7628)},uCore:{value:0}},
 vertexShader:`varying vec2 vUv; uniform float uTime;
 void main(){vUv=uv;vec3 p=position;float wave=sin(uv.y*8.0+uTime*5.0)*0.045+sin(uv.y*13.0-uTime*3.2)*0.022;p.x+=wave*uv.y; p.y+=sin(uTime*4.0+uv.x*5.0)*0.018*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
 fragmentShader:`varying vec2 vUv;uniform float uTime;uniform vec3 uColor;uniform float uCore;
 void main(){float edge=1.0-smoothstep(0.12,0.5,abs(vUv.x-0.5));float taper=smoothstep(0.0,0.22,vUv.y)*(1.0-smoothstep(0.68,1.0,vUv.y));float noise=0.82+0.18*sin(vUv.y*19.0+uTime*7.0+sin(vUv.x*12.0));float a=edge*taper*noise;if(a<0.025)discard;vec3 hot=mix(uColor,vec3(1.0,0.82,0.43),smoothstep(.48,.92,vUv.y)*.72);gl_FragColor=vec4(hot,a*(.82-uCore*.12));}`
});
const flames=[];
for(let i=0;i<4;i++){
 const material=flameShader.clone();material.uniforms.uColor.value=new THREE.Color(i===3?0xffd27a:0xff6422);material.uniforms.uCore.value=i===3?1:0;
 const flame=new THREE.Mesh(new THREE.PlaneGeometry(.72-i*.08,1.35-i*.12),material);
 flame.position.set((i-1.5)*.1,.78+i*.035,(i%2?-.13:.13));flame.rotation.y=i*Math.PI/4;scene.add(flame);flames.push(flame);
}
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
 const mesh=new THREE.Mesh(geometry,material);mesh.position.z=.03;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);const shadowGeo=new THREE.CircleGeometry(.52,24);const shadowMat=new THREE.MeshBasicMaterial({color:0x050806,transparent:true,opacity:.32,depthWrite:false,toneMapped:false});const contactShadow=new THREE.Mesh(shadowGeo,shadowMat);contactShadow.rotation.x=-Math.PI/2;contactShadow.position.y=.012;contactShadow.scale.set(.9,.34,1);group.add(contactShadow);scene.add(group);
 const actor={group,mesh,map,material,frames,index:0,elapsed:0,fps:opts.fps||3,phase:opts.phase||0,baseY:0,animate:opts.animate!==false,dispose(){geometry.dispose();material.dispose();map.dispose();shadowGeo.dispose();shadowMat.dispose();scene.remove(group)}};
 function setFrame(f){const w=f.width/texture.image.width,h=f.height/texture.image.height;map.repeat.set(w,h);map.offset.set(f.x/texture.image.width,1-f.y/texture.image.height-h);map.needsUpdate=true;const scale=(opts.height||2.05)/Math.max(...frames.map(item=>item.height));mesh.scale.set(f.width*scale,f.height*scale,1);actor.baseScaleY=mesh.scale.y;mesh.position.set((f.width*.5-f.pivotX)*scale,(f.pivotY-f.height*.5)*scale,.03)}
 actor.setFrame=setFrame;setFrame(frame);sprites.push(actor);return actor
}
function addCampProp(x,z,color=0x5c4936){const seat=box('stool-seat',x,.45,z,.85,.16,.62,color);for(const dx of [-.3,.3])for(const dz of [-.2,.2])box('stool-leg',x+dx,.2,z+dz,.09,.45,.09,0x493522);return seat}
addCampProp(-3.35,2.1,0x654a34);addCampProp(3.35,2.1,0x654a34);

let saelen=null,disposed=false,raf=0;
// Patrulha contorna os quatro bancos de tronco; nenhum waypoint cruza os assentos.
// Patrulha contorna os quatro bancos de tronco; nenhum waypoint cruza os assentos.
const saelenRoute=[{x:2,z:5.05},{x:4.8,z:2.9},{x:4.9,z:-.7},{x:4.8,z:-3.7},{x:2.5,z:-4.9},{x:0,z:-5.0},{x:-2.5,z:-4.9},{x:-4.8,z:-3.8},{x:-4.9,z:-.7},{x:-4.8,z:2.9},{x:-2.8,z:4.8},{x:0,z:4.45}];
let saelenGreetingTimer=0,saelenAtVisitor=false,lastWorldClockTick=0,daylight=0;
async function initialize(){
 try{
  const tex=await spriteLoader.loadAsync(ROOT+'assets/sprites/skins/humanoids/npcs/saelen_veyrath/saelen_skin_humanoidrig.png');
  if(disposed){tex.dispose();return}
  const map=tex.clone();tex.dispose();map.colorSpace=THREE.SRGBColorSpace;map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearFilter;map.generateMipmaps=false;map.wrapS=map.wrapT=THREE.ClampToEdgeWrapping;map.repeat.set(1,1);map.offset.set(0,0);map.needsUpdate=true;
  const rig=createSaelenVolumetricBody({id:'saelen-veyrath',texture:map,height:3.0});
  rig.root.position.set(saelenRoute[0].x,0,saelenRoute[0].z);
  const shadowGeo=new THREE.CircleGeometry(.62,28),shadowMat=new THREE.MeshBasicMaterial({color:0x050806,transparent:true,opacity:.42,depthWrite:false,toneMapped:false});
  const shadow=new THREE.Mesh(shadowGeo,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.014;shadow.scale.set(1.05,.38,1);rig.root.add(shadow);scene.add(rig.root);
  saelen={...rig,group:rig.root,routeIndex:1,wait:0,velocity:0,dispose(){scene.remove(rig.root);rig.dispose();map.dispose();shadowGeo.dispose();shadowMat.dispose()}};
  sprites.push(saelen);if(status)status.textContent='Saelen entrou no acampamento com corpo 3D volumétrico e esqueleto articulado.';
 }catch(error){console.warn('[Aether] Skin canônica de Saelen não carregada.',error);if(status)status.textContent='Saelen aguarda o carregamento da skin canônica.'}
}
function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight),aspect=w/h;camera.left=-cameraViewH*aspect/2;camera.right=cameraViewH*aspect/2;camera.top=cameraViewH/2;camera.bottom=-cameraViewH/2;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,MAX_PIXEL_RATIO));renderer.setSize(w,h,false)}
const clock=new THREE.Clock();
function animate(){if(disposed)return;raf=requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
 // Ciclo sincronizado ao relógio local real do dispositivo: amanhecer 06h, anoitecer 18h. Atualiza uma vez por segundo para poupar o Galaxy A15.
 const wallNow=Date.now();if(wallNow-lastWorldClockTick>=1000){lastWorldClockTick=wallNow;const now=new Date(wallNow),hour=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600;daylight=THREE.MathUtils.clamp((Math.sin((hour-6)/12*Math.PI)+.12)/1.12,0,1);const solarAngle=(hour-6)/12*Math.PI;sun.position.set(Math.cos(solarAngle)*8,Math.max(1,Math.sin(solarAngle)*10),Math.sin(solarAngle)*8);moon.position.copy(sun.position).multiplyScalar(-1);ambient.intensity=.20+daylight*.62;moon.intensity=.58*(1-daylight);sun.intensity=daylight*.95;skyColor.copy(nightSky).lerp(daySky,daylight);fogColor.copy(nightFog).lerp(dayFog,daylight);groundColor.copy(nightGround).lerp(dayGround,daylight);scene.background.copy(skyColor);scene.fog.color.copy(fogColor);groundMaterial.color.copy(groundColor);clearingMaterial.color.copy(groundColor).multiplyScalar(.94);if(worldClock)worldClock.textContent=now.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' · '+(daylight>.72?'Dia':daylight>.22?'Crepúsculo':'Noite');}
 for(const [i,f] of flames.entries()){f.material.uniforms.uTime.value=t;f.scale.set(1+Math.sin(t*8+i)*.07,1+Math.sin(t*9+i*1.7)*.1,1);f.rotation.z=Math.sin(t*2.4+i)*.045}
 fireLight.intensity=3.2+Math.sin(t*7.3)*.25+Math.sin(t*13.7)*.15+Math.sin(t*2.1)*.2;fireLight.position.x=Math.sin(t*5)*.06;fireLight.position.z=Math.cos(t*4.3)*.06;
 for(const pine of pineTops){pine.group.rotation.z=Math.sin(t*.72+pine.phase)*.012;pine.group.rotation.x=Math.cos(t*.61+pine.phase)*.009}
 const p=emberGeo.attributes.position;for(let i=0;i<emberCount;i++){let y=p.getY(i)+velocities[i]*dt;if(y>2.8){y=.18+Math.random()*.25;p.setX(i,(Math.random()-.5)*.7);p.setZ(i,(Math.random()-.5)*.65)}p.setY(i,y)}p.needsUpdate=true;
 const sp=smokeGeo.attributes.position;for(let i=0;i<smokeCount;i++){const y=sp.getY(i)+smokeSpeeds[i]*dt;if(y>2.75){sp.setXYZ(i,(Math.random()-.5)*.28,.35,(Math.random()-.5)*.25)}else{sp.setY(i,y);sp.setX(i,sp.getX(i)+Math.sin(t*.8+smokePhases[i])*.0018);sp.setZ(i,sp.getZ(i)+Math.cos(t*.7+smokePhases[i])*.0015)}}sp.needsUpdate=true;
 if(saelen){
 if(saelenAtVisitor&&saelen.routeIndex!==saelenRoute.length-1){saelenAtVisitor=false;showSaelenGreeting(false)}
 const target=saelenRoute[saelen.routeIndex],dx=target.x-saelen.group.position.x,dz=target.z-saelen.group.position.z,dist=Math.hypot(dx,dz);
 const arriving=dist<.10;
 if(arriving){
  saelen.velocity=0;
  saelen.setPose(saelenAtVisitor?'greet':'idle',t,0);
  if(saelen.wait<=0){saelen.wait=saelen.routeIndex===saelenRoute.length-1?7:.35;if(saelen.routeIndex===saelenRoute.length-1){saelenAtVisitor=true;showSaelenGreeting(true)}else if(saelenAtVisitor){saelenAtVisitor=false;showSaelenGreeting(false)}}
  saelen.wait-=dt;if(saelen.wait<=0)saelen.routeIndex=(saelen.routeIndex+1)%saelenRoute.length;
 }else{
  const desired=Math.min(1.18,Math.sqrt(dist)*1.35);
  saelen.velocity=THREE.MathUtils.damp(saelen.velocity||0,desired,3.8,dt);
  const step=Math.min(dist,saelen.velocity*dt);
  saelen.group.position.x+=dx/dist*step;saelen.group.position.z+=dz/dist*step;
  // Saelen mantém o rosto voltado à câmera durante a patrulha; braços e pernas articulam no rig.
  saelen.group.rotation.y=0;
  saelen.setPose('walk',t,saelen.velocity);
  // A pose idle is restored below when the route waypoint is reached.
 }
 const visitor=saelenAtVisitor;
 cameraViewTarget=visitor?7.6:10.2;
 cameraLookTarget.set(visitor?0:0,0,visitor?2.55:0);
 }
 cameraViewH=THREE.MathUtils.damp(cameraViewH,cameraViewTarget,2.2,dt);
 cameraLook.lerp(cameraLookTarget,1-Math.exp(-2.2*dt));
 const aspect=Math.max(.1,stage.clientWidth/Math.max(1,stage.clientHeight));
 camera.left=-cameraViewH*aspect/2;camera.right=cameraViewH*aspect/2;camera.top=cameraViewH/2;camera.bottom=-cameraViewH/2;camera.updateProjectionMatrix();
 camera.position.set(cameraLook.x,9.2+cameraLook.y,cameraLook.z+15.5);camera.lookAt(cameraLook);
 renderer.render(scene,camera)}
window.addEventListener('resize',resize,{passive:true});window.addEventListener('pagehide',cleanup,{once:true});
function cleanup(){if(disposed)return;disposed=true;if(saelenGreetingTimer)window.clearTimeout(saelenGreetingTimer);cancelAnimationFrame(raf);window.removeEventListener('resize',resize);for(const s of sprites)s.dispose();renderer.dispose()}
resize();initialize().catch(e=>{console.error('[Aether campfire WebGL]',e);if(status)status.textContent='Não foi possível carregar um sprite validado. Veja o console.'});animate();

// Conversa direta com o visitante. Somente Saelen está presente nesta cena.
const greeting=document.querySelector('#saelen-greeting'),chatLog=document.querySelector('#campfire-chat-log'),chatForm=document.querySelector('#campfire-chat-form'),chatInput=document.querySelector('#campfire-chat-input'),audio=document.querySelector('#campfire-music'),audioButton=document.querySelector('#campfire-music-toggle');
function showSaelenGreeting(visible){if(!greeting)return;greeting.hidden=!visible;if(visible)greeting.textContent='Saelen para diante de você, olha diretamente para fora da cena e sorri: “Ei, viajante! Sim, estou falando com você. Bem-vindo ao Bastião de Aether. Tem um instante para conversar?”'}
function appendChat(who,message){if(!chatLog)return;const item=document.createElement('div');item.className='camp-chat-message '+(who==='Você'?'from-visitor':'from-npc');const name=document.createElement('b');name.textContent=who;const body=document.createElement('p');body.textContent=message;item.append(name,body);chatLog.append(item);chatLog.scrollTop=chatLog.scrollHeight}
function answerSaelen(raw){const q=raw.toLocaleLowerCase('pt-BR');if(/miss[aã]o|ajud|fazer|come[cç]/.test(q))return'Se quiser ajudar, posso orientar sua primeira prova. Sou patrulheiro: conheço as trilhas além dos portões e posso ensinar você a observar antes de avançar.';if(/basti[aã]o|acamp|cidade|lugar/.test(q))return'Este é nosso abrigo enquanto reunimos forças. Há sobreviventes se recuperando, guardas nas paliçadas e caminhos sendo preparados para as próximas expedições.';if(/quem|voc[eê]|saelen/.test(q))return'Sou Saelen Veyrath, patrulheiro do Bastião. Costumo observar quem chega antes de me apresentar… mas hoje resolvi falar diretamente com você.';if(/perigo|monstro|amea[cç]|fora|trilha/.test(q))return'Além das pontes, mantenha os olhos no terreno. Nem todo rastro pertence a uma criatura hostil, mas nenhum deve ser ignorado.';if(/m[uú]sica|som/.test(q))return'A música acompanha nossas noites ao redor do fogo. Você pode ligá-la no controle logo acima da conversa.';if(/ol[aá]|oi|bom dia|boa tarde|boa noite|e a[ií]/.test(q))return'Saudações, viajante! É bom ter companhia nesta noite. O que gostaria de saber sobre o Bastião?';return'Entendo. Conte-me um pouco mais. Posso falar sobre o Bastião, as trilhas, as ameaças além dos portões ou sua primeira missão.'}
function startCampMusic(){if(!audio)return;audio.volume=.38;audio.loop=true;const play=audio.play();if(play&&typeof play.then==='function')play.then(()=>{if(audioButton){audioButton.textContent='♫ Música ativa';audioButton.setAttribute('aria-pressed','true')}}).catch(e=>{console.warn('[Aether] Música indisponível; a conversa continua.',e);if(audioButton){audioButton.textContent='♫ Ouvir música';audioButton.setAttribute('aria-pressed','false')}})}
if(chatForm&&chatInput)chatForm.addEventListener('submit',e=>{e.preventDefault();const value=chatInput.value.trim();if(!value)return;appendChat('Você',value);chatInput.value='';window.setTimeout(()=>appendChat('Saelen',answerSaelen(value)),380);/* A música só começa quando o visitante toca no controle dedicado. */});
if(audioButton)audioButton.addEventListener('click',()=>{if(!audio)return;if(!audio.paused){audio.pause();audioButton.textContent='♫ Ouvir música';audioButton.setAttribute('aria-pressed','false')}else startCampMusic()});
if(audio)audio.addEventListener('error',()=>{if(audioButton){audioButton.textContent='♫ Música indisponível';audioButton.setAttribute('aria-pressed','false')}});


