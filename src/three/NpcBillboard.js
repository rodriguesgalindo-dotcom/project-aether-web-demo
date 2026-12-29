import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

export const FRAME_PRESETS = Object.freeze({
  portraitBase:0, portraitAlt:1, portraitExpression2:2, portraitExpression3:3,
  idleStart:4, idleEnd:7, actionStart:8, actionEnd:11
});

const CAMERA_WORLD = new THREE.Vector3();
const ROOT_WORLD = new THREE.Vector3();

export class NpcBillboard {
  constructor(sheetRecord,{
    pixelScale=1,
    heightMeters=sheetRecord?.meta?.heightMeters ?? 1.8,
    alphaTest=0.05,
    billboardYOnly=true
  }={}) {
    if (!sheetRecord?.texture?.isTexture) throw new Error('NpcBillboard requer uma THREE.Texture válida.');
    if (!Number.isInteger(sheetRecord.cols) || !Number.isInteger(sheetRecord.rows)) throw new Error('Metadados de grade ausentes.');
    if (!Number.isFinite(pixelScale) || pixelScale<=0 || !Number.isFinite(heightMeters) || heightMeters<=0) throw new Error('Escala ou altura física inválida.');

    this.sheetRecord=sheetRecord;
    this.cols=sheetRecord.cols;
    this.rows=sheetRecord.rows;
    this.totalFrames=this.cols*this.rows;
    this.imageWidth=sheetRecord.meta.width;
    this.imageHeight=sheetRecord.meta.height;
    this.frameWidth=sheetRecord.meta.frameWidth;
    this.frameHeight=sheetRecord.meta.frameHeight;
    this.height=heightMeters*pixelScale;
    this.width=this.height*(this.frameWidth/this.frameHeight);
    this.billboardYOnly=billboardYOnly;
    this.disposed=false;

    this.map=sheetRecord.texture.clone();
    this.map.needsUpdate=true;
    this.material=new THREE.MeshBasicMaterial({
      map:this.map, transparent:true, alphaTest,
      side:THREE.DoubleSide, depthWrite:false, toneMapped:false
    });

    const geometry=new THREE.PlaneGeometry(this.width,this.height);
    geometry.translate(0,this.height*0.5,0);
    this.mesh=new THREE.Mesh(geometry,this.material);

    this.root=new THREE.Group();
    this.root.name='npc:'+sheetRecord.npcId;
    this.root.userData.npcId=sheetRecord.npcId;
    this.root.userData.githubFolder=sheetRecord.meta.folder;
    this.root.userData.pivot='feet-center';
    this.root.add(this.mesh);

    const shadowGeometry=new THREE.CircleGeometry(this.height*0.15,24);
    shadowGeometry.rotateX(-Math.PI/2);
    this.shadowMaterial=new THREE.MeshBasicMaterial({
      color:0x080b09, transparent:true, opacity:0.24,
      depthWrite:false, toneMapped:false
    });
    this.shadow=new THREE.Mesh(shadowGeometry,this.shadowMaterial);
    this.shadow.position.y=0.012;
    this.shadow.renderOrder=1;
    this.root.add(this.shadow);

    this.currentFrame=FRAME_PRESETS.idleStart;
    this.animFrames=[];
    this.animIndex=0;
    this.fps=0;
    this.elapsed=0;
    this.loop=false;
    this.playing=false;
    this.setFrame(this.currentFrame);
  }

  setFrame(frameIndex) {
    if (!Number.isInteger(frameIndex) || frameIndex<0 || frameIndex>=this.totalFrames) {
      throw new RangeError('Quadro inválido para '+this.sheetRecord.npcId+': '+frameIndex);
    }
    this.currentFrame=frameIndex;
    const col=frameIndex%this.cols;
    const rowFromTop=Math.floor(frameIndex/this.cols);
    const halfU=0.5/this.imageWidth;
    const halfV=0.5/this.imageHeight;
    const cellU=1/this.cols;
    const cellV=1/this.rows;

    this.map.repeat.set(cellU-2*halfU,cellV-2*halfV);
    this.map.offset.set(
      col*cellU+halfU,
      1-(rowFromTop+1)*cellV+halfV
    );
    this.map.needsUpdate=true;
    return this;
  }

  playSequence(frames,{fps=6,loop=true}={}) {
    if (!Array.isArray(frames) || frames.length===0) throw new Error('A sequência precisa conter ao menos um quadro.');
    if (!Number.isFinite(fps) || fps<=0) throw new Error('FPS deve ser positivo.');
    for (const frame of frames) {
      if (!Number.isInteger(frame) || frame<0 || frame>=this.totalFrames) throw new RangeError('Quadro fora da folha: '+frame);
    }
    this.animFrames=[...frames];
    this.animIndex=0;
    this.fps=fps;
    this.loop=Boolean(loop);
    this.elapsed=0;
    this.playing=frames.length>1;
    this.setFrame(frames[0]);
    return this;
  }

  stopAnimation() { this.playing=false; this.elapsed=0; return this; }

  update(deltaSeconds,camera) {
    if (this.disposed) return;
    if (camera && this.billboardYOnly) {
      camera.getWorldPosition(CAMERA_WORLD);
      this.root.getWorldPosition(ROOT_WORLD);
      const dx=CAMERA_WORLD.x-ROOT_WORLD.x;
      const dz=CAMERA_WORLD.z-ROOT_WORLD.z;
      if (Math.abs(dx)+Math.abs(dz)>1e-7) this.root.rotation.y=Math.atan2(dx,dz);
    }
    if (!this.playing || this.fps<=0) return;
    this.elapsed+=Math.max(0,Math.min(Number(deltaSeconds)||0,0.25));
    const frameDuration=1/this.fps;
    while (this.elapsed>=frameDuration && this.playing) {
      this.elapsed-=frameDuration;
      if (this.animIndex<this.animFrames.length-1) this.animIndex++;
      else if (this.loop) this.animIndex=0;
      else { this.playing=false; break; }
      this.setFrame(this.animFrames[this.animIndex]);
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed=true;
    this.root.remove(this.mesh,this.shadow);
    this.mesh.geometry.dispose();
    this.material.dispose();
    this.map.dispose();
    this.shadow.geometry.dispose();
    this.shadowMaterial.dispose();
    this.animFrames.length=0;
  }
}
