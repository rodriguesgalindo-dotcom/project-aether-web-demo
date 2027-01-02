import test from 'node:test';
import assert from 'node:assert/strict';
import { createCanonicalPrologue, transitionCanonicalPrologue } from '../src/gameplay/canonical-prologue.mjs';
import { BASTION_ARRIVAL_POSITION, BASTION_METERS_PER_LEGACY_UNIT, toLegacyWorldPosition, CAMPAIGN_SAVE_KEYS, commitBastionArrival, restoreBastionArrival, markBastionArrivalSeen } from '../src/gameplay/campaign-save-runtime.mjs';

function storageMock() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
}
function completedPrologue(appearance='male') {
  let state=createCanonicalPrologue({appearance,playerName:'Aventureiro'});
  for (const event of ['free_sibling','face_hobgoblin','player_defeated','rescuers_arrive','rescue_complete','wake_up']) {
    state=transitionCanonicalPrologue(state,event);
  }
  return state;
}

test('despertar grava checkpoint na posição da enfermaria definida pela planta oficial',()=>{
  const storage=storageMock();
  const checkpoint=commitBastionArrival(storage,{
    prologue:completedPrologue('female'),
    playerProfile:{name:'Aventureira',appearance:'female'},
    progression:{level:3,xp:45,next:140}
  });
  assert.equal(storage.getItem(CAMPAIGN_SAVE_KEYS.completed),'true');
  assert.equal(checkpoint.location,'bastion_medical_tent');
  assert.equal(checkpoint.world,'bastion_of_aether');
  assert.deepEqual(checkpoint.player.position,BASTION_ARRIVAL_POSITION);
  assert.deepEqual(BASTION_ARRIVAL_POSITION,{x:-44,y:30});
  assert.deepEqual(checkpoint.player.runtimePosition,{x:-176,y:120});
  assert.equal(BASTION_METERS_PER_LEGACY_UNIT,.25);
  assert.deepEqual(toLegacyWorldPosition({x:-44,y:30}),{x:-176,y:120});
  assert.equal(checkpoint.player.name,'Aventureira');
  assert.equal(checkpoint.progression.level,3);
  assert.equal(restoreBastionArrival(storage).prologue.phase,'complete');
});

test('retorno restaura a mesma chegada mesmo depois de a apresentação ser vista',()=>{
  const storage=storageMock();
  commitBastionArrival(storage,{prologue:completedPrologue(),playerProfile:{name:'Aventureiro'}});
  assert.equal(markBastionArrivalSeen(storage),true);
  const restored=restoreBastionArrival(storage);
  assert.equal(restored.arrivalSeen,true);
  assert.equal(restored.checkpoint.location,'bastion_medical_tent');
  assert.equal(restored.checkpoint.player.hpRatio,.68);
});

test('não aceita campanha concluída sem estado canônico selado na tenda médica',()=>{
  const storage=storageMock();
  const incomplete=createCanonicalPrologue({appearance:'male'});
  assert.throws(()=>commitBastionArrival(storage,{prologue:incomplete}),/despertar canônico/);
  assert.equal(storage.getItem(CAMPAIGN_SAVE_KEYS.completed),null);
});

test('ignora marcador legado ou checkpoint ausente/corrompido em vez de teleportar o personagem',()=>{
  const storage=storageMock();
  storage.setItem(CAMPAIGN_SAVE_KEYS.completed,'true');
  assert.equal(restoreBastionArrival(storage),null);
  commitBastionArrival(storage,{prologue:completedPrologue()});
  storage.setItem(CAMPAIGN_SAVE_KEYS.checkpoint,'{broken');
  assert.equal(restoreBastionArrival(storage),null);

  // A valid completed prologue must not cause malformed checkpoint data to be
  // mistaken for a legacy save with no checkpoint.
  storage.setItem(CAMPAIGN_SAVE_KEYS.prologue,JSON.stringify(completedPrologue()));
  assert.equal(restoreBastionArrival(storage),null);
});

test('migra campanha concluída antiga sem repetir a apresentação já reconhecida',()=>{
  const storage=storageMock();
  storage.setItem(CAMPAIGN_SAVE_KEYS.completed,'true');
  storage.setItem(CAMPAIGN_SAVE_KEYS.prologue,JSON.stringify(completedPrologue()));
  storage.setItem(CAMPAIGN_SAVE_KEYS.arrivalSeen,'true');
  const restored=restoreBastionArrival(storage);
  assert.ok(restored);
  assert.equal(restored.arrivalSeen,true);
  assert.equal(restored.checkpoint.status,'bastion_arrival');
});
