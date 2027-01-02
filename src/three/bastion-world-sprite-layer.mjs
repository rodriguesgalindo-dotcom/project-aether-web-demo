/**
 * Render the approved Bastion RGBA atlas crops in the Three.js world.
 * No primitive world stand-ins are created: every visible surface/structure
 * in this layer is textured from an approved extracted PNG.
 */
const ASSETS = Object.freeze({
  dirt: 'terrain/bastion_ground_compacted_dirt_a.png',
  gravel: 'terrain/bastion_ground_gravel_a.png',
  pavers: 'terrain/bastion_ground_stone_pavers_a.png',
  plaza: 'terrain/bastion_ground_irregular_slab_a.png',
  earth: 'terrain/bastion_ground_pebble_earth_a.png',
  timberHouse: 'structures/bastion_house_timber_a.png',
  thatchHouse: 'structures/bastion_house_thatch_a.png',
  shed: 'structures/bastion_storage_shed_a.png',
  palisade: 'structures/bastion_wooden_palisade_segment_a.png',
  tower: 'structures/bastion_watchtower_wooden_a.png',
  tents: 'structures/bastion_refugee_tent_camp_a.png'
});

const SERVICE_ASSETS = Object.freeze({
  inn: 'timberHouse',
  infirmary: 'tents',
  supply_depot: 'shed',
  frontier_camp: 'tents',
  stable: 'thatchHouse'
});

function finitePositive(value, label) {
  if (!Number.isFinite(value) || value <= 0) throw new TypeError(label + ' precisa ser positivo.');
  return value;
}
function distanceToSegment(px,pz,ax,az,bx,bz) {
  const dx=bx-ax, dz=bz-az, length2=dx*dx+dz*dz;
  const t=length2 ? Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/length2)) : 0;
  const x=ax+t*dx, z=az+t*dz;
  return Math.hypot(px-x,pz-z);
}
function hashCell(x,z) {
  let h=Math.imul((x|0)^0x45d9f3b,(z|0)^0x119de1f3);
  h^=h>>>16; h=Math.imul(h,0x45d9f3b); h^=h>>>16;
  return (h>>>0)/4294967296;
}
function textureMaterial(THREE, texture) {
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.magFilter=THREE.NearestFilter;
  texture.minFilter=THREE.NearestFilter;
  texture.generateMipmaps=false;
  texture.needsUpdate=true;
  return new THREE.MeshBasicMaterial({map:texture,alphaTest:0.06,side:THREE.DoubleSide,toneMapped:false});
}

/**
 * @param {object} options
 * @param {object} options.THREE Three.js namespace (injected for browser/CDN use).
 * @param {object} options.scene Target scene.
 * @param {object} options.model BASTION_WORLD_MODEL.
 * @param {object} options.textureLoader Loader with loadAsync(url).
 * @param {string} [options.assetRoot] Public root of extracted RGBA crops.
 * @param {number} [options.worldUnitsPerPixel] Calibrated world scale.
 */
export async function createBastionSpriteLayer({
  THREE, scene, model, textureLoader,
  assetRoot='./assets/sprites/world/extracted/',
  worldUnitsPerPixel=0.018,
  tileMeters=2
}={}) {
  if (!THREE || !scene?.add || !model?.bounds || !textureLoader?.loadAsync) {
    throw new TypeError('Three.js, scene, modelo do Bastião e textureLoader são obrigatórios.');
  }
  const pixelScale=finitePositive(worldUnitsPerPixel,'worldUnitsPerPixel');
  const tile=finitePositive(tileMeters,'tileMeters');
  const root=new THREE.Group();
  root.name='bastion-approved-rgba-world';
  root.userData.renderer='threejs';
  root.userData.artSource='approved-world-atlas-regions';
  const textures=new Map();
  const materials=new Map();
  const groundMeshes=[];
  const structures=[];
  let disposed=false;

  async function load(key) {
    if (textures.has(key)) return textures.get(key);
    const path=ASSETS[key];
    if (!path) throw new Error('Asset RGBA não aprovado: '+key);
    const url=assetRoot.replace(/\/$/,'')+'/'+path;
    const texture=await textureLoader.loadAsync(url);
    if (!texture?.isTexture) throw new Error('Textura inválida: '+url);
    textures.set(key,texture);
    materials.set(key,textureMaterial(THREE,texture));
    return texture;
  }

  const keys=Object.keys(ASSETS);
  await Promise.all(keys.map(load));
  if (disposed) throw new Error('Camada descartada durante o carregamento.');

  // 2m grid; each tile is an instanced RGBA plane, not procedural terrain.
  const minX=Math.ceil(model.bounds.minX/tile)*tile;
  const maxX=Math.floor(model.bounds.maxX/tile)*tile;
  const minZ=Math.ceil(model.bounds.minZ/tile)*tile;
  const maxZ=Math.floor(model.bounds.maxZ/tile)*tile;
  const buckets=new Map(['dirt','gravel','pavers','plaza','earth'].map(k=>[k,[]]));
  const route=model.centralArea?.position;
  const routePoints=[model.perimeter.gate.center, ...(model.centralArea.path||[]), route].filter(Boolean);
  for(let z=minZ;z<=maxZ;z+=tile) for(let x=minX;x<=maxX;x+=tile) {
    let key='dirt';
    const plazaRadius=model.centralArea?.clearRadiusMeters||14;
    const centerDistance=Math.hypot(x-route.x,z-route.z);
    if(centerDistance<=plazaRadius) key='plaza';
    else {
      let nearRoute=false;
      for(let i=0;i<routePoints.length-1;i++) {
        const a=routePoints[i],b=routePoints[i+1];
        if(distanceToSegment(x,z,a.x??a[0],a.z??a[1],b.x??b[0],b.z??b[1])<=4.2){nearRoute=true;break;}
      }
      if(nearRoute) key='pavers';
      else if(centerDistance<36) key='gravel';
      else if(hashCell(x/tile,z/tile)<0.18) key='earth';
    }
    buckets.get(key).push([x,z]);
  }
  const plane=new THREE.PlaneGeometry(tile,tile);
  plane.rotateX(-Math.PI/2);
  const matrix=new THREE.Matrix4();
  for(const [key,positions] of buckets) {
    if(!positions.length) continue;
    const mesh=new THREE.InstancedMesh(plane,materials.get(key),positions.length);
    mesh.name='bastion-ground:'+key;
    positions.forEach(([x,z],i)=>{
      matrix.makeTranslation(x,0,z);
      mesh.setMatrixAt(i,matrix);
    });
    mesh.instanceMatrix.needsUpdate=true;
    mesh.frustumCulled=false;
    mesh.renderOrder=0;
    root.add(mesh); groundMeshes.push(mesh);
  }

  function addBillboard(key,id,position,{heightMeters,rotation=0}={}) {
    const texture=textures.get(key);
    const image=texture.image||{};
    const widthPx=Number(image.width)||1, heightPx=Number(image.height)||1;
    const height=finitePositive(heightMeters??heightPx*pixelScale,'altura do sprite');
    const width=height*widthPx/heightPx;
    const material=new THREE.SpriteMaterial({map:texture,transparent:true,alphaTest:0.04,depthWrite:true,toneMapped:false});
    const sprite=new THREE.Sprite(material);
    sprite.name='bastion:'+id;
    sprite.center.set(0.5,0);
    sprite.scale.set(width,height,1);
    sprite.position.set(position.x,position.y||0,position.z);
    sprite.rotation.y=rotation;
    sprite.renderOrder=10+Math.round(model.depthKey(position)*10);
    sprite.userData={id,asset:key,pivot:'bottom-center',worldUnitsPerPixel:pixelScale};
    root.add(sprite); structures.push(sprite);
    return sprite;
  }

  // Four canonical towers, at their exact map anchors.
  for(const tower of model.perimeter.watchtowers) {
    addBillboard('tower',tower.id,tower.position,{heightMeters:172*pixelScale});
  }
  // The approved palisade module is repeated along the five canonical wall
  // segments; the southwest gate opening is already absent from the map data.
  for(const wall of model.perimeter.wallSegments) {
    const dx=wall.to.x-wall.from.x, dz=wall.to.z-wall.from.z;
    const length=Math.hypot(dx,dz), count=Math.max(1,Math.ceil(length/1.7));
    const angle=Math.atan2(dx,dz);
    for(let i=0;i<count;i++) {
      const t=(i+0.5)/count;
      addBillboard('palisade',wall.id+':'+i,{
        x:wall.from.x+dx*t,y:0,z:wall.from.z+dz*t
      },{heightMeters:96*pixelScale,rotation:angle});
    }
  }

  // Place only service buildings whose visual form is supported by an
  // approved crop; all other service anchors remain available to gameplay.
  for(const location of model.locations) {
    const asset=SERVICE_ASSETS[location.id];
    if(!asset) continue;
    const key=asset==='timberHouse'?'timberHouse':asset==='thatchHouse'?'thatchHouse':asset==='shed'?'shed':'tents';
    const heightPx=key==='timberHouse'?153:key==='thatchHouse'?180:key==='shed'?110:188;
    addBillboard(key,location.id,location.position,{heightMeters:heightPx*pixelScale});
  }

  scene.add(root);
  return {
    root,
    groundMeshes,
    structures,
    get disposed(){return disposed;},
    dispose(){
      if(disposed)return;
      disposed=true;
      scene.remove(root);
      for(const mesh of groundMeshes){root.remove(mesh);mesh.dispose?.();}
      for(const sprite of structures){root.remove(sprite);sprite.material.dispose();}
      plane.dispose();
      for(const material of materials.values())material.dispose();
      for(const texture of textures.values())texture.dispose();
      groundMeshes.length=0;structures.length=0;textures.clear();materials.clear();
    }
  };
}
