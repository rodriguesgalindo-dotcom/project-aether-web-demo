import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import { AdventurerSpriteSheetManager } from './adventurerSprites.js';
import { AdventurerBillboard } from './AdventurerBillboard.js';

const DIRECTION_SEQUENCES = [
  { angle: -Math.PI / 4, sequence: 'northeast_east' },
  { angle: Math.PI / 4, sequence: 'south_southeast' },
  { angle: 3 * Math.PI / 4, sequence: 'west_northwest' },
  { angle: -3 * Math.PI / 4, sequence: 'north' }
];

function movementSequence(face) {
  const angle = Math.atan2(Math.sin(Number(face) || 0), Math.cos(Number(face) || 0));
  let best = DIRECTION_SEQUENCES[0];
  let distance = Infinity;
  for (const candidate of DIRECTION_SEQUENCES) {
    const d = Math.abs(Math.atan2(Math.sin(angle - candidate.angle), Math.cos(angle - candidate.angle)));
    if (d < distance) { best = candidate; distance = d; }
  }
  return best.sequence;
}

export async function createMainCharacterLayer({ pixelScale = 50, onStatus = null } = {}) {
  const canvas = document.createElement('canvas');
  canvas.id = 'aether-three-character-layer';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position:'fixed', inset:'0', width:'100vw', height:'100dvh', display:'block', pointerEvents:'none', zIndex:'1' });
  document.body.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({
    canvas, alpha:true, antialias:true, depth:true, stencil:false,
    premultipliedAlpha:false, powerPreference:'low-power'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,500);
  camera.position.set(0,0,120);
  camera.lookAt(0,0,0);

  const shadowMaterial = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, toneMapped:false,
    vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec2 vUv; void main(){vec2 p=(vUv-0.5)*2.0;float d=dot(p,p);float a=(1.0-smoothstep(0.12,1.0,d))*0.28;gl_FragColor=vec4(0.008,0.014,0.011,a);}'
  });
  const contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(76,22),shadowMaterial);
  contactShadow.position.z = -0.1;
  contactShadow.renderOrder = 1;
  scene.add(contactShadow);

  const manager = new AdventurerSpriteSheetManager();
  let actor = null, actorKey = '', pendingKey = '', requestedToken = 0;
  let disposed = false, width = 0, height = 0;

  function resize() {
    const w = Math.max(1,window.innerWidth), h = Math.max(1,window.innerHeight);
    if (w === width && h === height) return;
    width = w; height = h;
    renderer.setSize(w,h,false);
    camera.left = -w/2; camera.right = w/2;
    camera.top = h/2; camera.bottom = -h/2;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize',resize,{passive:true});
  resize();

  async function replaceActor(appearance, sequence, palette = {}) {
    const variant = appearance === 'female' ? 'female' : 'male';
    const key = variant + ':' + sequence;
    if (key === actorKey || key === pendingKey) return;
    const token = ++requestedToken;
    pendingKey = key;
    try {
      const record = await manager.loadSequence(variant,sequence);
      const next = new AdventurerBillboard(manager,record,{
        heightMeters:1.72,pixelScale,palette,contactShadow:false,billboardYOnly:false
      });
      if (disposed || token !== requestedToken) { next.dispose(); return; }
      const previous = actor;
      actor = next;
      actorKey = key;
      pendingKey = '';
      scene.add(actor.root);
      if (previous) { scene.remove(previous.root); previous.dispose(); }
      onStatus?.({state:'ready',appearance:variant,sequence,renderer:'threejs-rgba-adventurer'});
    } catch(error) {
      if (token === requestedToken) pendingKey = '';
      throw error;
    }
  }

  try {
    await replaceActor('male','idle');
  } catch(error) {
    window.removeEventListener('resize',resize);
    manager.dispose(); renderer.dispose(); canvas.remove();
    throw error;
  }

  return {
    get ready(){return Boolean(actor);},
    update(state,deltaSeconds) {
      if (disposed) return;
      resize();
      const appearance = state.appearance === 'female' ? 'female' : 'male';
      const sequence = state.moving ? movementSequence(state.face) : 'idle';
      if (actorKey !== appearance + ':' + sequence && pendingKey !== appearance + ':' + sequence) {
        replaceActor(appearance,sequence,state.palette||{}).catch(error=>{
          onStatus?.({state:'error',error});
          console.error('[Aether RGBA adventurer]',error);
        });
      }
      if (!actor) return;
      if (state.palette) actor.setPalette(state.palette);
      const screenX = Number.isFinite(state.screenX) ? state.screenX : width*.5;
      const screenY = Number.isFinite(state.screenY) ? state.screenY : height*.53;
      actor.root.position.set(
        screenX-width*.5+(Number(state.shakeX)||0),
        height*.5-screenY-(Number(state.shakeY)||0),
        0
      );
      contactShadow.position.x = actor.root.position.x;
      contactShadow.position.y = actor.root.position.y-3;
      actor.update(Math.min(.05,Math.max(0,deltaSeconds||0)),camera);
      renderer.render(scene,camera);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      requestedToken++;
      window.removeEventListener('resize',resize);
      if (actor) { scene.remove(actor.root); actor.dispose(); }
      scene.remove(contactShadow);
      contactShadow.geometry.dispose();
      shadowMaterial.dispose();
      manager.dispose();
      renderer.dispose();
      canvas.remove();
    }
  };
}
