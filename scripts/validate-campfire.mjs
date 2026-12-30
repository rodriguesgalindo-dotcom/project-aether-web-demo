import { readFileSync } from 'node:fs';

const html = readFileSync('progresso/index.html', 'utf8');
const js = readFileSync('progresso/campfire.js', 'utf8');

for (const token of ['campfire-fallback', 'fallback-fire', 'aether-campfire-webgl']) {
  if (!html.includes(token)) throw new Error('Campfire fallback missing: ' + token);
}
if (!js.includes('alpha:true')) throw new Error('Campfire renderer must preserve transparent WebGL.');
if (!js.includes("map.validation?.pivots!=='validated_by_visual_foot_contact_review'")) {
  throw new Error('Saelen pivot validation gate is missing.');
}
if (js.includes('createSeatedPlayer') || js.includes('loadSequence(appearance')) {
  throw new Error('Unvalidated player sprites must not be rendered at the campfire.');
}
if (!js.includes("frameFor(map,'unarmed','S')")) {
  throw new Error('The campfire must use Saelen approved directional frames.');
}
console.log('Campfire fallback and Saelen-only validated sprite policy verified.');
