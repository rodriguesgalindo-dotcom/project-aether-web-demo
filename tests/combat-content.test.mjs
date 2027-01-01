import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const catalog=JSON.parse(await readFile(new URL('../assets/data/skill-aura-progression.v1.json',import.meta.url),'utf8'));
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
test('catalogo tem tecnicas individuais de cada arma e classe',()=>{
 const ids=new Set(catalog.skills.map(s=>s.id));
 for(const id of ['sword_shield_bash','bow_piercing_shot','staff_arcane_burst','stick_sweeping_strike','warrior_riposte','ranger_pin','arcanist_flame_wave','cleric_radiant_smite'])assert.ok(ids.has(id),id);
});
test('cada arma possui trilha de maestria e escolhas de evolucao',()=>{
 for(const id of ['stick','sword','bow','staff'])assert.match(html,new RegExp(id+':\\[\\['));
 assert.match(html,/function weaponMasteryGain/);
 assert.match(html,/function chooseWeaponEvolution/);
});
test('tecnicas diferenciam armas e classes, sem Golpe Concentrado universal',()=>{
 assert.match(html,/VARREDURA/);
 assert.match(html,/IMPACTO DE ESCUDO/);
 assert.match(html,/DISPARO PERFURANTE/);
 assert.match(html,/ONDA ÍGNEA/);
 assert.match(html,/PUNIÇÃO RADIANTE/);
 assert.doesNotMatch(html,/recordProgressSkill\('focused_strike'\);player\.skillCd/);
});
test('Auras equipadas treinam por uso das Skills compatíveis',()=>{
 assert.match(html,/spec\?\.requiresSkills\?\.includes\(id\)/);
 assert.ok(catalog.auras.length>=30);
});

test('magias e Auras possuem evolucoes escolhidas por maestria',()=>{
 assert.match(html,/const SKILL_EVOLUTIONS=/);
 assert.match(html,/function chooseSkillEvolution/);
 assert.match(html,/const AURA_EVOLUTION_CHOICES=/);
 assert.match(html,/function chooseAuraEvolution/);
 assert.match(html,/mastery\.skillEvolutions\.fire_bolt==='searing'/);
 assert.match(html,/m\.evolution==='potency'\?1\.2/);
});

test('Arcanista e Clerigo treinam linhas magicas distintas',()=>{
 assert.match(html,/playerProfile\.classId==='cleric'\?'cleric_radiant_smite':'fire_bolt'/);
 assert.match(html,/holy\?'lightDamage':'fireDamage'/);
 assert.match(html,/function defense\(e\).*RIPOSTA/);
});
