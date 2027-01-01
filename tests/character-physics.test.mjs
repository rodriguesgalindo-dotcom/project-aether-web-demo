import test from 'node:test';
import assert from 'node:assert/strict';
import { createCharacterPhysics } from '../src/gameplay/character-physics.mjs';
test('movimento acelera progressivamente e normaliza diagonal',()=>{
 const p=createCharacterPhysics(),s={x:0,y:0,vx:0,vy:0,stamina:100};
 const a=p.step(s,{x:1,y:1},1/60);assert.ok(a.vx>0&&a.vy>0);assert.ok(Math.hypot(a.vx,a.vy)<=178+1e-6);
});
test('freio reduz velocidade quando o jogador solta o controle',()=>{
 const p=createCharacterPhysics(),s={x:0,y:0,vx:170,vy:0,stamina:100};
 const a=p.step(s,{x:0,y:0},1/60);assert.ok(a.vx<170&&a.vx>0);
});
test('corrida consome vigor e repouso recupera',()=>{
 const p=createCharacterPhysics(),s={x:0,y:0,vx:0,vy:0,stamina:100};
 const run=p.step(s,{x:1,y:0,sprint:true},.5);assert.ok(run.stamina<100);const rest=p.step({...run},{x:0,y:0},.5);assert.ok(rest.stamina>run.stamina);
});
test('esquiva consome vigor, mantém impulso e respeita limites',()=>{
 const p=createCharacterPhysics(),s={x:895,y:0,vx:0,vy:0,stamina:100};
 assert.equal(p.beginDodge(s,0),true);const a=p.step(s,{x:0,y:0},.05);assert.equal(a.x,900);assert.ok(a.stamina<100);
 const tired={stamina:10};assert.equal(p.beginDodge(tired,0),false);
});
test('passo de física limita dt para evitar saltos após travamento',()=>{
 const p=createCharacterPhysics(),a=p.step({x:0,y:0,vx:0,vy:0,stamina:100},{x:1,y:0},1);
 assert.ok(a.x<10);
});
