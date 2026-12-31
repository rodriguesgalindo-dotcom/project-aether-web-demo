import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';

const Y = new THREE.Vector3(0, 1, 0);
const material = (color, roughness = .88, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, ...extra });

function ellipsoid(parent, name, position, scale, mat, segments = 16) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segments, Math.max(10, segments - 2)), mat);
  mesh.name = name;
  mesh.position.copy(position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function capsuleBetween(parent, name, start, end, radius, mat) {
  const direction = end.clone().sub(start);
  const length = direction.length();
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(.025, length - radius * 2), 4, 10), mat);
  mesh.name = name;
  mesh.position.copy(start).add(end).multiplyScalar(.5);
  mesh.quaternion.setFromUnitVectors(Y, direction.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function boneSegment(parentBone, childBone, name, radius, mat, taper = 1) {
  const end = childBone.position.clone();
  const direction = end.clone();
  const length = direction.length();
  const group = new THREE.Group();
  group.name = name;
  parentBone.add(group);
  capsuleBetween(group, name + ':volume', new THREE.Vector3(), end, radius, mat);
  ellipsoid(group, name + ':joint', end, [radius * taper, radius * taper, radius * taper], mat, 12);
  return group;
}

/**
 * Saelen's canonical skin is the identity/design reference. Runtime geometry is
 * genuinely volumetric and attached to the articulated humanoid bone hierarchy.
 * Front is +Z; feet stay anchored at y=0.
 */
export function createSaelenVolumetricBody({ id = 'saelen-veyrath', texture, height = 3 }) {
  if (!texture?.isTexture) throw new TypeError('A skin canônica de Saelen é obrigatória como referência.');
  const root = new THREE.Group();
  root.name = 'saelen-volumetric-root:' + id;
  const bones = {};
  const rootBone = new THREE.Bone();
  rootBone.name = 'root';
  root.add(rootBone);
  const B = (name, parent, x, y, z = 0) => {
    const bone = new THREE.Bone();
    bone.name = name;
    bone.position.set(x, y, z);
    parent.add(bone);
    bones[name] = bone;
    return bone;
  };

  const s = height / 3;
  const pelvis = B('pelvis', rootBone, 0, .91*s, 0);
  const spine = B('spine', pelvis, 0, .18*s, 0);
  const chest = B('chest', spine, 0, .34*s, .015*s);
  const neck = B('neck', chest, 0, .38*s, .015*s);
  const head = B('head', neck, 0, .19*s, .025*s);

  const skin = material(0xc99570, .82);
  const skinLight = material(0xd9a47d, .8);
  const tunic = material(0x34483b, .94);
  const leather = material(0x493426, .92);
  const darkLeather = material(0x28251f, .94);
  const clothTrim = material(0x9a7848, .82, { metalness: .12 });
  const hair = material(0xe8e5d7, .76);
  const hairShadow = material(0xb8b8ad, .86);
  const eye = material(0x252b2a, .5);
  const iris = material(0x78918c, .42);
  const mouth = material(0x754b43, .9);

  // Pelvis, rib cage, chest and shoulder mass: overlapping volumes avoid the
  // thin-card silhouette and preserve a readable torso from oblique angles.
  ellipsoid(pelvis, 'pelvis-volume', new THREE.Vector3(0, -.005*s, 0), [.31*s, .24*s, .22*s], leather);
  ellipsoid(spine, 'abdomen-volume', new THREE.Vector3(0, .12*s, 0), [.265*s, .28*s, .19*s], tunic);
  ellipsoid(chest, 'ribcage-volume', new THREE.Vector3(0, .16*s, 0), [.39*s, .31*s, .235*s], tunic, 20);
  ellipsoid(chest, 'upper-chest-overlay', new THREE.Vector3(0, .16*s, .19*s), [.30*s, .22*s, .075*s], tunic);
  ellipsoid(chest, 'collar', new THREE.Vector3(0, .34*s, .015*s), [.17*s, .085*s, .17*s], leather);
  ellipsoid(neck, 'neck-volume', new THREE.Vector3(0, .06*s, 0), [.105*s, .17*s, .11*s], skin);
  ellipsoid(head, 'head-volume', new THREE.Vector3(0, .035*s, 0), [.205*s, .255*s, .19*s], skin, 20);
  ellipsoid(head, 'jaw-volume', new THREE.Vector3(0, -.095*s, .045*s), [.145*s, .115*s, .155*s], skinLight);

  // Face facing the campfire camera (+Z): eyes, lids, brows, nose and mouth.
  for (const side of [-1, 1]) {
    ellipsoid(head, 'ear-' + side, new THREE.Vector3(side*.198*s, .015*s, -.005*s), [.052*s,.09*s,.065*s], skin);
    ellipsoid(head, 'eye-white-' + side, new THREE.Vector3(side*.078*s,.075*s,.169*s), [.043*s,.027*s,.018*s], material(0xe7dfcf,.48), 12);
    ellipsoid(head, 'iris-' + side, new THREE.Vector3(side*.078*s,.074*s,.186*s), [.016*s,.019*s,.009*s], iris, 12);
    ellipsoid(head, 'pupil-' + side, new THREE.Vector3(side*.078*s,.074*s,.193*s), [.008*s,.013*s,.006*s], eye, 10);
    const brow = ellipsoid(head, 'brow-' + side, new THREE.Vector3(side*.078*s,.119*s,.17*s), [.052*s,.012*s,.018*s], hairShadow, 12);
    brow.rotation.z = side * -.08;
  }
  ellipsoid(head, 'nose-bridge', new THREE.Vector3(0,.035*s,.178*s), [.027*s,.065*s,.038*s], skinLight, 12);
  ellipsoid(head, 'nose-tip', new THREE.Vector3(0,.005*s,.207*s), [.038*s,.025*s,.03*s], skin, 12);
  ellipsoid(head, 'mouth', new THREE.Vector3(0,-.067*s,.181*s), [.047*s,.009*s,.012*s], mouth, 12);
  ellipsoid(head, 'upper-lip', new THREE.Vector3(0,-.057*s,.184*s), [.052*s,.008*s,.012*s], skinLight, 12);

  // Distinctive white hair, sculpted as a cap and layered locks, not a flat card.
  ellipsoid(head, 'white-hair-cap', new THREE.Vector3(0,.205*s,-.005*s), [.222*s,.145*s,.205*s], hair, 18);
  ellipsoid(head, 'hair-back', new THREE.Vector3(0,.055*s,-.12*s), [.205*s,.20*s,.12*s], hairShadow, 16);
  for (const side of [-1,1]) {
    const lock = ellipsoid(head, 'temple-lock-' + side, new THREE.Vector3(side*.17*s,.045*s,.045*s), [.055*s,.19*s,.065*s], hair, 12);
    lock.rotation.z = side*.14;
    const fringe = ellipsoid(head, 'fringe-' + side, new THREE.Vector3(side*.075*s,.145*s,.14*s), [.075*s,.09*s,.075*s], hair, 12);
    fringe.rotation.z = side*.2;
  }
  const rearLock = ellipsoid(head, 'rear-hair-lock', new THREE.Vector3(0,-.08*s,-.14*s), [.10*s,.22*s,.09*s], hair, 12);
  rearLock.rotation.z = -.08;

  // Ranger shoulder mantles, leather belt and diagonal strap.
  for (const side of [-1,1]) {
    ellipsoid(chest, 'shoulder-mantle-' + side, new THREE.Vector3(side*.30*s,.30*s,0), [.16*s,.13*s,.20*s], leather);
    ellipsoid(chest, 'shoulder-trim-' + side, new THREE.Vector3(side*.30*s,.31*s,.13*s), [.13*s,.035*s,.055*s], clothTrim);
  }
  ellipsoid(pelvis, 'belt', new THREE.Vector3(0,.10*s,.012*s), [.30*s,.055*s,.215*s], darkLeather);
  ellipsoid(pelvis, 'belt-buckle', new THREE.Vector3(0,.10*s,.226*s), [.055*s,.06*s,.018*s], clothTrim, 12);
  const strap = new THREE.Mesh(new THREE.BoxGeometry(.075*s,.54*s,.045*s), leather);
  strap.name = 'cross-body-ranger-strap';
  strap.position.set(-.08*s,.22*s,.22*s);
  strap.rotation.z = -.38;
  chest.add(strap);

  const limbMaterials = { upper: tunic, lower: leather, skin };
  for (const [side, sign] of [['L',-1],['R',1]]) {
    const shoulder = B('shoulder.'+side, chest, sign*.34*s, .28*s, 0);
    const upperArm = B('upperArm.'+side, shoulder, sign*.035*s, -.22*s, 0);
    const forearm = B('forearm.'+side, upperArm, sign*.012*s, -.22*s, .015*s);
    const hand = B('hand.'+side, forearm, sign*.008*s, -.14*s, .025*s);
    boneSegment(shoulder, upperArm, 'upper-arm-'+side, .105*s, limbMaterials.upper);
    boneSegment(upperArm, forearm, 'forearm-'+side, .078*s, limbMaterials.lower);
    ellipsoid(hand, 'hand-volume-'+side, new THREE.Vector3(0,0,0), [.075*s,.105*s,.065*s], skin);
    for (let finger=0; finger<3; finger++) {
      ellipsoid(hand, 'finger-'+side+'-'+finger, new THREE.Vector3(sign*(finger-1)*.035*s,-.09*s,.025*s), [.018*s,.065*s,.022*s], skin, 10);
    }
    ellipsoid(shoulder, 'shoulder-joint-'+side, new THREE.Vector3(0,0,0), [.13*s,.14*s,.13*s], leather);

    const thigh = B('thigh.'+side, pelvis, sign*.145*s, -.10*s, 0);
    const shin = B('shin.'+side, thigh, 0, -.43*s, .005*s);
    const foot = B('foot.'+side, shin, 0, -.42*s, .075*s);
    boneSegment(thigh, shin, 'thigh-volume-'+side, .125*s, tunic);
    boneSegment(shin, foot, 'shin-volume-'+side, .085*s, leather);
    ellipsoid(foot, 'boot-'+side, new THREE.Vector3(0,-.015*s,.085*s), [.105*s,.075*s,.19*s], darkLeather);
    ellipsoid(thigh, 'knee-'+side, new THREE.Vector3(0,-.40*s,.015*s), [.095*s,.09*s,.10*s], leather);
  }

  // Add a subtle face rig: brows and mouth are separate meshes for expression
  // poses; all volumes remain attached to the head bone.
  const setPose = (state, time, speed = 1) => {
    const moving = state === 'walk' || state === 'run';
    const phase = moving ? time * (state === 'run' ? 9.2 : 6.1) * Math.max(.35,speed) : 0;
    const amp = state === 'run' ? .42 : .27;
    const swing = moving ? Math.sin(phase)*amp : 0;
    const counter = -swing;
    bones['thigh.L'].rotation.x = swing;
    bones['thigh.R'].rotation.x = counter;
    bones['shin.L'].rotation.x = Math.max(0,-swing)*.78;
    bones['shin.R'].rotation.x = Math.max(0,-counter)*.78;
    bones['foot.L'].rotation.x = -Math.max(0,swing)*.28;
    bones['foot.R'].rotation.x = -Math.max(0,counter)*.28;
    bones['upperArm.L'].rotation.x = counter*.72;
    bones['upperArm.R'].rotation.x = swing*.72;
    bones['forearm.L'].rotation.x = -.12 + Math.max(0, swing)*.22;
    bones['forearm.R'].rotation.x = -.12 + Math.max(0, counter)*.22;
    bones['shoulder.L'].rotation.z = Math.sin(phase)*.045;
    bones['shoulder.R'].rotation.z = -Math.sin(phase)*.045;
    bones['hand.L'].rotation.z = 0;
    bones['hand.R'].rotation.z = 0;
    bones.spine.rotation.x = state === 'idle' ? Math.sin(time*1.6)*.012 : moving ? Math.sin(phase*2)*.018 : 0;
    bones.chest.rotation.x = state === 'idle' ? Math.sin(time*1.6)*.006 : 0;
    bones.head.rotation.x = state === 'idle' ? Math.sin(time*.8)*.018 : 0;
    bones.head.rotation.y = state === 'idle' ? Math.sin(time*.55)*.035 : 0;
    if (state === 'greet') {
      // Braço direito sobe acima do ombro; antebraço e mão fazem o aceno.
      bones['shoulder.R'].rotation.z = 2.18;
      bones['upperArm.R'].rotation.z = -.10;
      bones['forearm.R'].rotation.z = -.22 + Math.sin(time*7.2)*.48;
      bones['hand.R'].rotation.z = Math.sin(time*9.5)*.22;
      bones['upperArm.L'].rotation.x = -.08;
      bones['forearm.L'].rotation.x = -.18;
      bones.spine.rotation.x = Math.sin(time*2.1)*.018;
      bones.head.rotation.y = Math.sin(time*1.2)*.025;
    } else if (state === 'attack') {
      bones['upperArm.R'].rotation.x = -1.05;
      bones['forearm.R'].rotation.x = -.72;
      bones.spine.rotation.x = -.10;
    } else if (state === 'hurt') {
      bones.spine.rotation.x = .13;
      bones.chest.rotation.x = -.08;
    } else if (state === 'death') {
      bones.spine.rotation.x = .8;
      bones['thigh.L'].rotation.x = -.55;
      bones['thigh.R'].rotation.x = -.55;
    }
    root.updateMatrixWorld(true);
    skeleton.update();
  };

  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(Object.values(bones));
  skeleton.calculateInverses();
  return {
    root, bones, skeleton, setPose, height,
    dispose() {
      root.removeFromParent();
      root.traverse(object => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        if (Array.isArray(object.material)) object.material.forEach(m => m.dispose());
        else object.material.dispose();
      });
      skeleton.dispose();
      [skin,skinLight,tunic,leather,darkLeather,clothTrim,hair,hairShadow,eye,iris,mouth].forEach(m=>m.dispose());
    }
  };
}
