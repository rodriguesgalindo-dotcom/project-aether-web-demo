import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createBastionSpriteLayer } from '../src/three/bastion-world-sprite-layer.mjs';

const model={
 bounds:{minX:-4,maxX:4,minZ:-4,maxZ:4},
 centralArea:{position:{x:0,z:0},clearRadiusMeters:2},
 perimeter:{
  gate:{center:{x:-4,z:0}},
  wallSegments:[{id:'north',from:{x:-4,z:-4},to:{x:4,z:-4}}],
  watchtowers:[{id:'nw',position:{x:-4,z:-4}},{id:'ne',position:{x:4,z:-4}},{id:'se',position:{x:4,z:4}},{id:'sw',position:{x:-4,z:4}}]
 },
 locations:[
  {id:'inn',position:{x:-2,y:0,z:-2}},
  {id:'infirmary',position:{x:-2,y:0,z:2}},
  {id:'supply_depot',position:{x:2,y:0,z:2}},
  {id:'frontier_camp',position:{x:3,y:0,z:3}},
  {id:'stable',position:{x:2,y:0,z:-2}},
  {id:'forge',position:{x:0,y:0,z:-3}}
 ],
 depthKey:p=>p.x+p.z
};
test('builds an instanced textured ground and canonical Bastion structures',async()=>{
 const loaded=[];
 const loader={async loadAsync(url){
  loaded.push(url);
  const texture=new THREE.Texture({width:111,height:111});
  texture.isTexture=true;
  return texture;
 }};
 const scene=new THREE.Scene();
 const layer=await createBastionSpriteLayer({THREE,scene,model,textureLoader:loader,assetRoot:'/assets',worldUnitsPerPixel:0.018,tileMeters:2});
 assert.equal(scene.children.includes(layer.root),true);
 assert.equal(layer.groundMeshes.length>0,true);
 assert.equal(layer.structures.filter(s=>s.name.startsWith('bastion:nw')).length,1);
 assert.equal(layer.structures.filter(s=>s.name.startsWith('bastion:')).length,14); // 4 towers + 5 wall modules + 5 supported service sprites
 assert.equal(loaded.length,11);
 assert.equal(layer.structures.every(s=>s.userData.pivot==='bottom-center'),true);
 layer.dispose();
 assert.equal(layer.disposed,true);
 assert.equal(scene.children.includes(layer.root),false);
});
test('rejects missing Three.js dependencies before creating scene content',async()=>{
 await assert.rejects(()=>createBastionSpriteLayer({scene:new THREE.Scene()}),/obrigatórios/);
});
