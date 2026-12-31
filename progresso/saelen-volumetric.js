import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const Y = new THREE.Vector3(0, 1, 0);
const material = (color, roughness = .88, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const makeMaterial = (color, roughness=.86, extra={}) =>
  new THREE.MeshStandardMaterial({color,roughness,metalness:0,...extra});

function ellipsoid(parent, name, position, scale, mat, segments = 16) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segments, Math.max(10, segments - 2)), mat);
  mesh.name = name; mesh.position.copy(position); mesh.scale.set(...scale);
  mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}

function addTube(parent,name,points,radius,mat,segments=18){
  const curve=new THREE.CatmullRomCurve3(points);
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,segments,radius,8,false),mat);
  mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}

function createWeightedLoft({root,skeleton,parentBone,childBone,name,profile,radial=20,material,offset=new THREE.Vector3()}){
  root.updateWorldMatrix(true,true);
  const inverseRoot=new THREE.Matrix4().copy(root.matrixWorld).invert();
  const a=parentBone.getWorldPosition(new THREE.Vector3()).applyMatrix4(inverseRoot);
  const b=childBone.getWorldPosition(new THREE.Vector3()).applyMatrix4(inverseRoot);
  const axis=b.clone().sub(a).normalize();
  const ref=Math.abs(axis.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0);
  const u=new THREE.Vector3().crossVectors(axis,ref).normalize();
  const v=new THREE.Vector3().crossVectors(axis,u).normalize();
  const vertices=[],indices=[],skinIndices=[],skinWeights=[],uv=[];
  for(let r=0;r<profile.length;r++){
    const [t,rx,rz]=profile[r],center=a.clone().lerp(b,t).add(offset);
    for(let j=0;j<radial;j++){
      const angle=j/radial*Math.PI*2,cs=Math.cos(angle),sn=Math.sin(angle);
      const point=center.clone().addScaledVector(u,cs*rx).addScaledVector(v,sn*rz);
      vertices.push(point.x,point.y,point.z);
      skinIndices.push(skeleton.bones.indexOf(parentBone),skeleton.bones.indexOf(childBone),0,0);
      skinWeights.push(1-t,t,0,0);uv.push(j/radial,t);
    }
  }
  for(let r=0;r<profile.length-1;r++)for(let j=0;j<radial;j++){
    const a0=r*radial+j,b0=r*radial+(j+1)%radial,c0=(r+1)*radial+(j+1)%radial,d0=(r+1)*radial+j;
    indices.push(a0,b0,d0,b0,c0,d0);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIndices,4));
  g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(skinWeights,4));
  g.setIndex(indices);g.computeVertexNormals();
  const mesh=new THREE.SkinnedMesh(g,material);
  mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
  root.add(mesh);mesh.bind(skeleton);mesh.normalizeSkinWeights();return mesh;
}

/**
 * Saelen Veyrath: volumetric ranger, with layered garments and a deformable
 * skeleton. The approved canonical skin remains the design reference; it is
 * never stretched as a flat card over the body.
 */
export function createSaelenVolumetricBody({ id='saelen-veyrath', texture, height=3 }) {
  if(!texture?.isTexture) throw new TypeError('A skin canônica de Saelen é obrigatória.');
  const root=new THREE.Group();root.name='saelen-volumetric-root:'+id;
  const bones={};
  const rootBone=new THREE.Bone();rootBone.name='root';root.add(rootBone);
  const B=(name,parent,x,y,z=0)=>{const b=new THREE.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);bones[name]=b;return b;};
  const s=height/2.48;rootBone.position.y=.13*s;
  const pelvis=B('pelvis',rootBone,0,.91*s,0);
  const spine=B('spine',pelvis,0,.18*s,0);
  const chest=B('chest',spine,0,.34*s,.015*s);
  const neck=B('neck',chest,0,.38*s,.015*s);
  const head=B('head',neck,0,.19*s,.025*s);
  const skin=makeMaterial(0xc99570,.82),skinLight=makeMaterial(0xd9a47d,.8);
  const tunic=makeMaterial(0x34483b,.94),tunicShadow=makeMaterial(0x26372f,.96);
  const leather=makeMaterial(0x493426,.92),darkLeather=makeMaterial(0x28251f,.94);
  const trim=makeMaterial(0x9a7848,.82,{metalness:.12}),stitch=makeMaterial(0xb18b59,.88);
  const hair=makeMaterial(0xe8e5d7,.76),hairShadow=makeMaterial(0xb8b8ad,.86);
  const gloves=makeMaterial(0x3c3028,.9),boots=makeMaterial(0x29251f,.9);
  const eye=makeMaterial(0x252b2a,.5),iris=makeMaterial(0x78918c,.42);
  const eyeWhite=makeMaterial(0xe7dfcf,.48),mouthMat=makeMaterial(0x754b43,.9);

  // Torso anatomy and skin volumes.
  ellipsoid(pelvis,'pelvis-volume',new THREE.Vector3(0,-.005*s,0),[.31*s,.24*s,.22*s],leather);
  ellipsoid(spine,'abdomen-volume',new THREE.Vector3(0,.12*s,0),[.265*s,.28*s,.19*s],tunicShadow);
  ellipsoid(chest,'ribcage-volume',new THREE.Vector3(0,.16*s,0),[.39*s,.31*s,.235*s],tunic,24);
  ellipsoid(chest,'upper-chest-overlay',new THREE.Vector3(0,.16*s,.19*s),[.30*s,.22*s,.075*s],tunic);
  ellipsoid(neck,'neck-volume',new THREE.Vector3(0,.06*s,0),[.105*s,.17*s,.11*s],skin);
  ellipsoid(head,'head-volume',new THREE.Vector3(0,.035*s,0),[.195*s,.255*s,.18*s],skin,24);
  ellipsoid(head,'jaw-volume',new THREE.Vector3(0,-.105*s,.055*s),[.142*s,.105*s,.145*s],skin);
  ellipsoid(head,'cheek-left',new THREE.Vector3(-.095*s,-.025*s,.115*s),[.09*s,.09*s,.085*s],skinLight,16);
  ellipsoid(head,'cheek-right',new THREE.Vector3(.095*s,-.025*s,.115*s),[.09*s,.09*s,.085*s],skinLight,16);

  // Facial features are layered in depth, with sculpted sockets and eyelids.
  for(const side of [-1,1]){
    ellipsoid(head,'ear-'+side,new THREE.Vector3(side*.192*s,.005*s,.005*s),[.052*s,.092*s,.067*s],skin,16);
    ellipsoid(head,'ear-inner-'+side,new THREE.Vector3(side*.205*s,.008*s,.046*s),[.022*s,.052*s,.025*s],mouthMat,12);
    ellipsoid(head,'eye-socket-'+side,new THREE.Vector3(side*.078*s,.075*s,.151*s),[.056*s,.039*s,.025*s],skinLight,16);
    ellipsoid(head,'eye-white-'+side,new THREE.Vector3(side*.078*s,.075*s,.171*s),[.041*s,.024*s,.018*s],eyeWhite,16);
    ellipsoid(head,'iris-'+side,new THREE.Vector3(side*.078*s,.074*s,.187*s),[.017*s,.019*s,.010*s],iris,14);
    ellipsoid(head,'pupil-'+side,new THREE.Vector3(side*.078*s,.074*s,.195*s),[.008*s,.013*s,.006*s],eye,12);
    ellipsoid(head,'lower-eyelid-'+side,new THREE.Vector3(side*.078*s,.049*s,.174*s),[.047*s,.009*s,.012*s],skin,12);
    addTube(head,'eyebrow-'+side,[
      new THREE.Vector3(side*.125*s,.118*s,.158*s),
      new THREE.Vector3(side*.078*s,.132*s,.179*s),
      new THREE.Vector3(side*.035*s,.118*s,.163*s)],.012*s,hairShadow,10);
  }
  ellipsoid(head,'nose-bridge',new THREE.Vector3(0,.035*s,.178*s),[.027*s,.065*s,.038*s],skinLight,16);
  ellipsoid(head,'nose-tip',new THREE.Vector3(0,.005*s,.207*s),[.038*s,.025*s,.03*s],skin,16);
  ellipsoid(head,'nostril-left',new THREE.Vector3(-.021*s,-.008*s,.228*s),[.009*s,.006*s,.006*s],mouthMat,8);
  ellipsoid(head,'nostril-right',new THREE.Vector3(.021*s,-.008*s,.228*s),[.009*s,.006*s,.006*s],mouthMat,8);
  addTube(head,'upper-lip-line',[
    new THREE.Vector3(-.047*s,-.065*s,.18*s),new THREE.Vector3(0,-.057*s,.19*s),
    new THREE.Vector3(.047*s,-.065*s,.18*s)],.008*s,mouthMat,12);
  ellipsoid(head,'lower-lip',new THREE.Vector3(0,-.078*s,.178*s),[.035*s,.009*s,.012*s],skinLight,12);

  // White hair cap plus distinct tapered locks around temples, fringe and nape.
  ellipsoid(head,'white-hair-cap',new THREE.Vector3(0,.205*s,-.005*s),[.215*s,.13*s,.19*s],hair,24);
  ellipsoid(head,'hair-back-volume',new THREE.Vector3(0,.045*s,-.115*s),[.20*s,.19*s,.12*s],hairShadow,20);
  const locks=[
    [[-.17,.20,.015],[-.20,.07,.055],[-.18,-.10,.09]],
    [[-.11,.29,.035],[-.14,.20,.11],[-.12,.04,.16]],
    [[-.045,.32,.06],[-.07,.22,.15],[-.035,.11,.19]],
    [[.035,.32,.06],[.055,.22,.15],[.035,.10,.19]],
    [[.11,.29,.035],[.14,.19,.11],[.15,.02,.15]],
    [[.17,.20,.015],[.20,.06,.055],[.18,-.09,.08]],
    [[-.12,.13,-.13],[-.15,-.02,-.17],[-.12,-.19,-.12]],
    [[.10,.14,-.13],[.13,-.02,-.17],[.11,-.18,-.12]],
    [[0,.30,-.12],[.02,.16,-.19],[0,-.02,-.19]]
  ];
  locks.forEach((pts,i)=>addTube(head,'white-hair-strand-'+i,pts.map(p=>new THREE.Vector3(p[0]*s,p[1]*s,p[2]*s)),(.027+(i%3)*.004)*s,i%3===0?hairShadow:hair,18));

  // Shoulder mantles and padded collar.
  for(const side of [-1,1]){
    ellipsoid(chest,'shoulder-mantle-'+side,new THREE.Vector3(side*.30*s,.30*s,0),[.16*s,.13*s,.20*s],leather);
    const mantleTrim=ellipsoid(chest,'shoulder-mantle-edge-'+side,new THREE.Vector3(side*.30*s,.25*s,.025*s),[.15*s,.025*s,.18*s],trim);
  }
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.155*s,.065*s,12,28),leather);
  collar.name='thick-raised-ranger-collar';collar.rotation.x=Math.PI/2;collar.position.set(0,.30*s,.025*s);chest.add(collar);
  const collarSeam=new THREE.Mesh(new THREE.TorusGeometry(.16*s,.012*s,8,28),stitch);
  collarSeam.name='collar-raised-seam';collarSeam.rotation.x=Math.PI/2;collarSeam.position.copy(collar.position);chest.add(collarSeam);

  // Belt is a wrapped, thick leather band with buckle, inset, and utility pouch.
  const belt=new THREE.Mesh(new THREE.TorusGeometry(.255*s,.043*s,10,36),darkLeather);
  belt.name='thick-wrapped-leather-belt';belt.position.set(0,.10*s,0);belt.scale.set(1,.78,.88);pelvis.add(belt);
  const beltSeam=new THREE.Mesh(new THREE.TorusGeometry(.255*s,.009*s,6,36),stitch);
  beltSeam.name='belt-top-stitching';beltSeam.position.set(0,.14*s,0);beltSeam.scale.set(1,.78,.88);pelvis.add(beltSeam);
  const buckle=new THREE.Mesh(new THREE.BoxGeometry(.105*s,.09*s,.035*s),trim);
  buckle.name='belt-buckle-frame';buckle.position.set(0,.10*s,.215*s);pelvis.add(buckle);
  const buckleInset=new THREE.Mesh(new THREE.BoxGeometry(.064*s,.05*s,.018*s),darkLeather);
  buckleInset.position.set(0,.10*s,.237*s);pelvis.add(buckleInset);
  const pouch=new THREE.Mesh(new THREE.BoxGeometry(.15*s,.19*s,.11*s),leather);
  pouch.name='ranger-belt-pouch';pouch.position.set(-.24*s,.015*s,.06*s);pouch.rotation.z=-.12;pelvis.add(pouch);
  const pouchFlap=new THREE.Mesh(new THREE.BoxGeometry(.16*s,.07*s,.12*s),darkLeather);
  pouchFlap.position.set(-.24*s,.105*s,.065*s);pelvis.add(pouchFlap);

  // Diagonal strap is a real curved leather strip with raised stitched edge.
  addTube(chest,'cross-body-ranger-strap',[
    new THREE.Vector3(-.30*s,.43*s,.15*s),new THREE.Vector3(-.18*s,.27*s,.22*s),
    new THREE.Vector3(-.04*s,.08*s,.235*s),new THREE.Vector3(.09*s,-.10*s,.19*s)],.035*s,leather,24);
  addTube(chest,'strap-edge-stitching',[
    new THREE.Vector3(-.30*s,.43*s,.182*s),new THREE.Vector3(-.18*s,.27*s,.252*s),
    new THREE.Vector3(-.04*s,.08*s,.267*s),new THREE.Vector3(.09*s,-.10*s,.222*s)],.004*s,stitch,24);
  const strapBuckle=new THREE.Mesh(new THREE.BoxGeometry(.11*s,.09*s,.025*s),trim);
  strapBuckle.name='cross-body-strap-buckle';strapBuckle.position.set(-.10*s,.17*s,.245*s);strapBuckle.rotation.z=-.55;chest.add(strapBuckle);

  // Ranger's shoulder fur is layered with individual tufts.
  ellipsoid(chest,'left-shoulder-fur-base',new THREE.Vector3(-.30*s,.34*s,-.005*s),[.19*s,.13*s,.19*s],hairShadow,18);
  for(let i=0;i<11;i++){
    const a=i/11*Math.PI*2;
    const tuft=ellipsoid(chest,'left-shoulder-fur-tuft-'+i,
      new THREE.Vector3(-.30*s+Math.cos(a)*.12*s,.32*s+Math.sin(a)*.055*s,Math.sin(a)*.13*s),
      [.07*s,.05*s,.075*s],hair,12);
    tuft.rotation.z=Math.cos(a)*.38;
  }

  // Sword and scabbard remain separate, thick, readable pieces on the back.
  const swordRig=new THREE.Group();swordRig.name='saelen-back-sword-and-scabbard';
  swordRig.position.set(-.06*s,.12*s,-.245*s);swordRig.rotation.z=-.39;chest.add(swordRig);
  const sheath=new THREE.Mesh(new THREE.BoxGeometry(.105*s,1.18*s,.085*s),makeMaterial(0x28251f,.94));
  sheath.name='back-sword-scabbard';sheath.position.set(.13*s,-.02*s,0);sheath.rotation.z=-.08;swordRig.add(sheath);
  const sheathEdge=new THREE.Mesh(new THREE.BoxGeometry(.025*s,1.12*s,.018*s),trim);
  sheathEdge.position.set(.18*s,-.02*s,.047*s);sheathEdge.rotation.z=-.08;swordRig.add(sheathEdge);
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.035*s,.035*s,.34*s,10),leather);
  grip.name='sword-grip';grip.position.set(-.10*s,.69*s,0);grip.rotation.z=-.12;swordRig.add(grip);
  const pommel=new THREE.Mesh(new THREE.SphereGeometry(.055*s,12,10),trim);
  pommel.position.set(-.12*s,.87*s,0);swordRig.add(pommel);
  const guard=new THREE.Mesh(new THREE.BoxGeometry(.30*s,.045*s,.07*s),trim);
  guard.position.set(-.10*s,.51*s,0);guard.rotation.z=-.12;swordRig.add(guard);

  // Build complete bone hierarchy including shoulder, elbow, wrist, hip,
  // knee, ankle, toes, neck and spine articulation.
  const limbSegments=[];
  for(const [side,sign] of [['L',-1],['R',1]]){
    const shoulder=B('shoulder.'+side,chest,sign*.34*s,.28*s,0);
    const upperArm=B('upperArm.'+side,shoulder,sign*.035*s,-.22*s,0);
    const forearm=B('forearm.'+side,upperArm,sign*.012*s,-.22*s,.015*s);
    const hand=B('hand.'+side,forearm,sign*.008*s,-.14*s,.025*s);
    limbSegments.push({parent:shoulder,child:upperArm,name:'anatomical-upper-arm-'+side,radius:.105*s,mat:skin});
    limbSegments.push({parent:upperArm,child:forearm,name:'anatomical-forearm-'+side,radius:.078*s,mat:skin});
    ellipsoid(hand,'hand-volume-'+side,new THREE.Vector3(0,0,0),[.075*s,.105*s,.065*s],skin);
    for(let finger=0;finger<4;finger++){
      const x=(finger-1.5)*.028*s;
      ellipsoid(hand,'finger-'+side+'-'+finger,new THREE.Vector3(x,-.085*s,.028*s),[.014*s,.060*s,.018*s],skin,10);
    }
    const thumb=ellipsoid(hand,'thumb-'+side,new THREE.Vector3(sign*.065*s,-.025*s,.045*s),[.022*s,.052*s,.025*s],skin,10);
    thumb.rotation.z=sign*.55;
    ellipsoid(shoulder,'shoulder-joint-'+side,new THREE.Vector3(0,0,0),[.13*s,.14*s,.13*s],skin);
    ellipsoid(upperArm,'elbow-joint-'+side,new THREE.Vector3(0,0,0),[.082*s,.082*s,.082*s],skin,14);

    const thigh=B('thigh.'+side,pelvis,sign*.145*s,-.10*s,0);
    const shin=B('shin.'+side,thigh,0,-.43*s,.005*s);
    const foot=B('foot.'+side,shin,0,-.42*s,.075*s);
    const ankle=B('ankle.'+side,foot,0,-.01*s,.045*s);
    B('toe.'+side,ankle,0,-.015*s,.12*s);
    limbSegments.push({parent:thigh,child:shin,name:'anatomical-thigh-'+side,radius:.125*s,mat:skin});
    limbSegments.push({parent:shin,child:foot,name:'anatomical-calf-'+side,radius:.085*s,mat:skin});
    ellipsoid(thigh,'hip-joint-'+side,new THREE.Vector3(0,0,0),[.14*s,.15*s,.14*s],skin);
    ellipsoid(shin,'knee-volume-'+side,new THREE.Vector3(0,0,0),[.095*s,.095*s,.10*s],skin,14);
    ellipsoid(foot,'ankle-volume-'+side,new THREE.Vector3(0,0,0),[.075*s,.085*s,.08*s],skin,12);
  }

  root.updateWorldMatrix(true,true);
  const skeleton=new THREE.Skeleton([rootBone,...Object.values(bones)]);
  skeleton.calculateInverses();
  const boneIndex=b=>skeleton.bones.indexOf(b);
  for(const seg of limbSegments){
    const inverseRoot=new THREE.Matrix4().copy(root.matrixWorld).invert();
    const start=seg.parent.getWorldPosition(new THREE.Vector3()).applyMatrix4(inverseRoot);
    const end=seg.child.getWorldPosition(new THREE.Vector3()).applyMatrix4(inverseRoot);
    const axis=end.clone().sub(start),length=axis.length();axis.normalize();
    const ref=Math.abs(axis.y)<.92?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0);
    const tangent=new THREE.Vector3().crossVectors(axis,ref).normalize();
    const bitangent=new THREE.Vector3().crossVectors(axis,tangent).normalize();
    const ringT=[0,.08,.28,.55,.80,.94,1],ringR=[.55,.78,1,.96,.84,.68,.48];
    const radial=18,vertices=[],indices=[],skinIndices=[],skinWeights=[];
    for(let r=0;r<ringT.length;r++){
      const t=ringT[r],center=start.clone().addScaledVector(axis,length*t),radius=seg.radius*ringR[r];
      for(let j=0;j<radial;j++){
        const angle=j/radial*Math.PI*2;
        const point=center.clone().addScaledVector(tangent,Math.cos(angle)*radius).addScaledVector(bitangent,Math.sin(angle)*radius);
        vertices.push(point.x,point.y,point.z);
        skinIndices.push(boneIndex(seg.parent),boneIndex(seg.child),0,0);skinWeights.push(1-t,t,0,0);
      }
    }
    for(let r=0;r<ringT.length-1;r++)for(let j=0;j<radial;j++){
      const a=r*radial+j,b=r*radial+(j+1)%radial,c=(r+1)*radial+(j+1)%radial,d=(r+1)*radial+j;
      indices.push(a,b,d,b,c,d);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(skinIndices,4));
    g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(skinWeights,4));
    g.setIndex(indices);g.computeVertexNormals();
    const mesh=new THREE.SkinnedMesh(g,seg.mat);mesh.name=seg.name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;
    root.add(mesh);mesh.bind(skeleton);mesh.normalizeSkinWeights();
  }

  // Outer clothing shells: real thickness, overlapping panels, and skin weights.
  createWeightedLoft({root,skeleton,parentBone:pelvis,childBone:chest,name:'tailored-ranger-tunic-shell',
    profile:[[0,.315*s,.235*s],[.12,.33*s,.245*s],[.35,.305*s,.235*s],[.58,.37*s,.255*s],[.78,.395*s,.26*s],[.94,.34*s,.235*s],[1,.29*s,.205*s]],material:tunic,radial:28});
  createWeightedLoft({root,skeleton,parentBone:pelvis,childBone:spine,name:'overlapping-waist-tunic-layer',
    profile:[[0,.33*s,.245*s],[.18,.37*s,.255*s],[.42,.355*s,.245*s],[.72,.32*s,.225*s],[1,.30*s,.21*s]],material:tunicShadow,radial:28});
  createWeightedLoft({root,skeleton,parentBone:spine,childBone:chest,name:'inner-chest-gambeson',
    profile:[[0,.245*s,.18*s],[.2,.27*s,.19*s],[.5,.30*s,.20*s],[.8,.33*s,.21*s],[1,.31*s,.20*s]],material:tunicShadow,radial:24});
  const hem=new THREE.Mesh(new THREE.TorusGeometry(.31*s,.028*s,8,32),leather);
  hem.name='thick-double-tunic-hem';hem.position.set(0,.75*s,0);hem.scale.set(1,.72,.82);root.add(hem);
  const hemSeam=new THREE.Mesh(new THREE.TorusGeometry(.31*s,.008*s,6,32),stitch);
  hemSeam.name='hem-visible-stitching';hemSeam.position.set(0,.72*s,0);hemSeam.scale.set(1,.72,.82);root.add(hemSeam);

  for(const side of ['L','R']){
    createWeightedLoft({root,skeleton,parentBone:bones['shoulder.'+side],childBone:bones['upperArm.'+side],name:'padded-upper-sleeve-'+side,
      profile:[[0,.125*s,.125*s],[.12,.145*s,.14*s],[.42,.13*s,.125*s],[.78,.105*s,.105*s],[1,.10*s,.10*s]],material:tunic,radial:22});
    createWeightedLoft({root,skeleton,parentBone:bones['upperArm.'+side],childBone:bones['forearm.'+side],name:'layered-forearm-sleeve-'+side,
      profile:[[0,.105*s,.105*s],[.15,.112*s,.11*s],[.45,.095*s,.09*s],[.82,.082*s,.08*s],[1,.08*s,.078*s]],material:leather,radial:20});
    createWeightedLoft({root,skeleton,parentBone:bones['forearm.'+side],childBone:bones['hand.'+side],name:'ranger-glove-'+side,
      profile:[[0,.078*s,.078*s],[.2,.083*s,.08*s],[.62,.075*s,.07*s],[1,.068*s,.065*s]],material:gloves,radial:18});
    const cuff=new THREE.Mesh(new THREE.TorusGeometry(.083*s,.018*s,8,18),trim);
    cuff.name='raised-sleeve-cuff-'+side;cuff.position.set(0,-.035*s,.012*s);bones['forearm.'+side].add(cuff);
    createWeightedLoft({root,skeleton,parentBone:bones['thigh.'+side],childBone:bones['shin.'+side],name:'layered-trousers-'+side,
      profile:[[0,.145*s,.145*s],[.16,.15*s,.15*s],[.45,.13*s,.125*s],[.82,.105*s,.105*s],[1,.10*s,.10*s]],material:tunicShadow,radial:22});
    createWeightedLoft({root,skeleton,parentBone:bones['shin.'+side],childBone:bones['foot.'+side],name:'high-leather-boot-shaft-'+side,
      profile:[[0,.105*s,.105*s],[.12,.12*s,.12*s],[.42,.115*s,.11*s],[.78,.105*s,.10*s],[1,.10*s,.10*s]],material:boots,radial:20});
    ellipsoid(bones['foot.'+side],'reinforced-boot-toe-'+side,new THREE.Vector3(0,-.02*s,.12*s),[.112*s,.07*s,.16*s],boots,16);
    ellipsoid(bones['foot.'+side],'thick-boot-sole-'+side,new THREE.Vector3(0,-.075*s,.09*s),[.112*s,.028*s,.19*s],darkLeather,16);
    for(let k=0;k<2;k++){
      const strap=new THREE.Mesh(new THREE.TorusGeometry(.108*s,.012*s,6,18),leather);
      strap.name='boot-strap-'+side+'-'+k;strap.position.set(0,-(.02+k*.10)*s,.02*s);bones['shin.'+side].add(strap);
    }
    ellipsoid(bones['shin.'+side],'articulated-knee-pad-'+side,new THREE.Vector3(0,.015*s,.095*s),[.105*s,.10*s,.045*s],leather,14);
    const kneeRim=new THREE.Mesh(new THREE.TorusGeometry(.09*s,.009*s,6,18),stitch);
    kneeRim.name='knee-pad-stitch-'+side;kneeRim.position.set(0,.015*s,.126*s);bones['shin.'+side].add(kneeRim);
  }

  // Reinforced wrist guards and articulated palm armor.
  for(const side of ['L','R']){
    const wristGuard=new THREE.Mesh(new THREE.TorusGeometry(.076*s,.025*s,8,18),darkLeather);
    wristGuard.name='wrist-guard-'+side;wristGuard.rotation.x=Math.PI/2;wristGuard.position.set(0,-.11*s,.015*s);bones['forearm.'+side].add(wristGuard);
    const palmPlate=ellipsoid(bones['hand.'+side],'glove-knuckle-plate-'+side,new THREE.Vector3(0,-.025*s,.075*s),[.07*s,.055*s,.018*s],leather,14);
    for(let finger=0;finger<4;finger++){
      const rib=ellipsoid(bones['hand.'+side],'glove-finger-guard-'+side+'-'+finger,
        new THREE.Vector3((finger-1.5)*.028*s,-.075*s,.045*s),[.012*s,.045*s,.012*s],darkLeather,8);
    }
  }

  const setPose=(state,time,speed=1)=>{
    const moving=state==='walk'||state==='run';
    const phase=moving?time*(state==='run'?9.2:6.1)*Math.max(.35,speed):0;
    const amp=state==='run'?.42:.27,swing=moving?Math.sin(phase)*amp:0,counter=-swing;
    bones['thigh.L'].rotation.x=swing;bones['thigh.R'].rotation.x=counter;
    bones['shin.L'].rotation.x=Math.max(0,-swing)*.78;bones['shin.R'].rotation.x=Math.max(0,-counter)*.78;
    bones['foot.L'].rotation.x=-Math.max(0,swing)*.28;bones['foot.R'].rotation.x=-Math.max(0,counter)*.28;
    bones['toe.L'].rotation.x=Math.max(0,swing)*.16;bones['toe.R'].rotation.x=Math.max(0,counter)*.16;
    bones['upperArm.L'].rotation.x=counter*.72;bones['upperArm.R'].rotation.x=swing*.72;
    bones['forearm.L'].rotation.x=-.12+Math.max(0,swing)*.22;
    bones['forearm.R'].rotation.x=-.12+Math.max(0,counter)*.22;
    bones['shoulder.L'].rotation.z=Math.sin(phase)*.045;bones['shoulder.R'].rotation.z=-Math.sin(phase)*.045;
    bones['hand.L'].rotation.z=0;bones['hand.R'].rotation.z=0;
    bones.spine.rotation.x=state==='idle'?Math.sin(time*1.6)*.012:moving?Math.sin(phase*2)*.018:0;
    bones.chest.rotation.x=state==='idle'?Math.sin(time*1.6)*.006:0;
    bones.neck.rotation.x=state==='idle'?Math.sin(time*.9)*.012:0;
    bones.head.rotation.x=state==='idle'?Math.sin(time*.8)*.018:0;
    bones.head.rotation.y=state==='idle'?Math.sin(time*.55)*.035:0;
    if(state==='greet'){
      bones['shoulder.R'].rotation.z=2.18;
      bones['upperArm.R'].rotation.z=-.10;
      bones['forearm.R'].rotation.z=-.22+Math.sin(time*7.2)*.48;
      bones['hand.R'].rotation.z=Math.sin(time*9.5)*.22;
      bones['upperArm.L'].rotation.x=-.08;bones['forearm.L'].rotation.x=-.18;
      bones.spine.rotation.x=Math.sin(time*2.1)*.018;
      bones.head.rotation.y=Math.sin(time*1.2)*.025;
    }else if(state==='attack'){
      bones['upperArm.R'].rotation.x=-1.05;bones['forearm.R'].rotation.x=-.72;bones.spine.rotation.x=-.10;
    }else if(state==='hurt'){
      bones.spine.rotation.x=.13;bones.chest.rotation.x=-.08;
    }else if(state==='death'){
      bones.spine.rotation.x=.8;bones['thigh.L'].rotation.x=-.55;bones['thigh.R'].rotation.x=-.55;
    }
    root.updateMatrixWorld(true);skeleton.update();
  };
  root.updateMatrixWorld(true);
  return {
    root,bones,skeleton,setPose,height,skinTexture:texture,
    skinProjection:'canonical-design-reference-with-volumetric-layered-gear',
    dispose(){
      root.removeFromParent();
      root.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose()});
      skeleton.dispose();
      [skin,skinLight,tunic,tunicShadow,leather,darkLeather,trim,stitch,hair,hairShadow,gloves,boots,eye,iris,eyeWhite,mouthMat].forEach(m=>m.dispose());
    }
  };
}
