import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { loadDungeonModel } from './dungeon-model-runtime.js';

export async function createMainCharacterLayer({ pixelScale = 48, onStatus = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.id = 'aether-three-character-layer';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position:'fixed', inset:'0', width:'100vw', height:'100dvh', display:'block', pointerEvents:'none', zIndex:'1' });
  document.body.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha:true, antialias:true, depth:true, stencil:false, premultipliedAlpha:false, powerPreference:'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xe8dfc9, 0x202b25, 1.45));
  const key = new THREE.DirectionalLight(0xffdfb1, 2.25);
  key.position.set(-180, 260, 240); scene.add(key);
  const fill = new THREE.DirectionalLight(0x9db8d1, .95);
  fill.position.set(220, 80, 120); scene.add(fill);
  const rim = new THREE.DirectionalLight(0x7e9fc4, 1.2);
  rim.position.set(0, 160, -180); scene.add(rim);
  const shadowMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'varying vec2 vUv; void main(){vec2 p=(vUv-0.5)*2.0;float d=dot(p,p);float a=(1.0-smoothstep(0.12,1.0,d))*0.34;gl_FragColor=vec4(0.008,0.014,0.011,a);}'
  });
  const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(76, 22), shadowMaterial);
  contactShadow.position.set(0, -3, -0.2); contactShadow.renderOrder = 0; scene.add(contactShadow);
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,100);
  camera.position.set(0,1.15,7); camera.lookAt(0,.9,0);
  let actor=null, currentAppearance=null, pendingAppearance=null, requestedToken=0, disposed=false, width=0, height=0, currentAction='Idle', currentYaw=0;
  function resize(){
    const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight);
    if(w===width&&h===height)return;
    width=w;height=h;renderer.setSize(w,h,false);
    const viewHeight=h/pixelScale,aspect=w/h;
    camera.left=-viewHeight*aspect/2;camera.right=viewHeight*aspect/2;
    camera.top=viewHeight/2;camera.bottom=-viewHeight/2;camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',resize,{passive:true});resize();
  async function replaceActor(appearance){
    const token=++requestedToken;pendingAppearance=appearance;
    let next;
    try{next=await loadDungeonModel('./assets/glb/humanoids-player_'+appearance+'.glb',{heightMeters:1.72,clip:'Idle'});}
    catch(error){if(token===requestedToken)pendingAppearance=null;throw error;}
    if(disposed||token!==requestedToken){next.dispose();return;}
    actor?.dispose();actor=next;currentAppearance=appearance;pendingAppearance=null;currentAction='Idle';
    actor.root.scale.multiplyScalar(pixelScale);actor.root.position.set(width*.5,height*.47,0);actor.root.rotation.y=currentYaw;
    scene.add(actor.root);onStatus?.({state:'ready',appearance,renderer:'threejs-skinned-glb'});
  }
  try{await replaceActor('male');}
  catch(error){window.removeEventListener('resize',resize);renderer.dispose();canvas.remove();throw error;}
  return {
    get ready(){return Boolean(actor);},
    update(state,deltaSeconds){
      if(disposed)return;resize();
      const appearance=state.appearance==='female'?'female':'male';
      if(appearance!==currentAppearance&&appearance!==pendingAppearance)replaceActor(appearance).catch(error=>{onStatus?.({state:'error',error});console.error('[Aether Three.js rigged player]',error);});
      if(!actor)return;
      const moving=Boolean(state.moving),desiredAction=moving?'Walk':'Idle';
      if(desiredAction!==currentAction){actor.setAction(desiredAction,{fade:.18,repeat:true});currentAction=desiredAction;}
      const face=Number(state.face)||0;
      currentYaw=THREE.MathUtils.damp(currentYaw,-face,7,Math.max(0,deltaSeconds||0));
      actor.root.rotation.y=currentYaw;
      const screenX = Number.isFinite(state.screenX) ? state.screenX : width * .5;
      const screenY = Number.isFinite(state.screenY) ? state.screenY : height * .53;
      actor.root.position.set(screenX - width * .5 + (Number(state.shakeX)||0), height * .5 - screenY - (Number(state.shakeY)||0), 0);
      contactShadow.position.x = actor.root.position.x;
      contactShadow.position.y = actor.root.position.y - 3;
      actor.update(Math.min(.05,Math.max(0,deltaSeconds||0)));renderer.render(scene,camera);
    },
    dispose(){if(disposed)return;disposed=true;requestedToken++;window.removeEventListener('resize',resize);actor?.dispose();scene.remove(contactShadow);contactShadow.geometry.dispose();shadowMaterial.dispose();renderer.dispose();canvas.remove();}
  };
}
