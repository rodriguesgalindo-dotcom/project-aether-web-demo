const CACHE_NAME='aether-web-v081';
const APP_SHELL=[
  './','./index.html','./arena/','./manifest.webmanifest','./assets/aether-icon.svg',
  './assets/sprites/title_screen/1798422238288.jpg',
  './src/effects/hitstop.js','./src/effects/particles.js','./src/effects/performance_governor.js',
  './src/debug/frame_profiler.js','./src/effects/screen_shake.js','./src/render/damage_numbers.js',
  './src/render/depth_sorter.js','./src/render/shadows.js','./src/render/lighting.js',
  './src/three/dungeon-model-runtime.js','./assets/data/player-appearance.v1.json','./assets/data/dungeon-creatures.v1.json','./assets/data/dungeon-lootables.v1.json',
  './assets/glb/humanoids-player_male.glb','./assets/glb/humanoids-player_female.glb',
  './assets/glb/monsters-goblin.glb','./assets/glb/monsters-hobgoblin.glb','./assets/glb/animals-dungeon_rat.glb',
  './assets/glb/animals/dungeon_bat.glb','./assets/glb/animals/dungeon_spider.glb',
  './assets/glb/lootables/wooden_chest.glb','./assets/glb/lootables/adventurer_remains.glb',
  './src/gameplay/weapon-skill-console.mjs',
  './src/gameplay/weapon-skill-loadout.mjs','./src/gameplay/world-clock.mjs','./src/gameplay/loot-runtime.mjs','./src/gameplay/canonical-prologue.mjs','./assets/data/loot-tables.v1.json',
  './three-npc-preview.html','./src/three/main.js','./src/three/npc-runtime.js',
  './src/three/npcSprites.js','./src/three/NpcBillboard.js',
  './three-adventurer-preview.html','./adventurer-preview.js','./creator-adventurer-preview.js',
  './src/three/adventurerSprites.js','./src/three/AdventurerBillboard.js','./src/three/main-character-layer.js',
  './assets/sprites/characters/adventurer/adventurer_manifest.json',
  './assets/sprites/characters/adventurer/male/idle/idle.png',
  './assets/sprites/characters/adventurer/female/idle/idle.png',
  './assets/sprites/characters/adventurer/male/directional/north.png','./assets/sprites/characters/adventurer/male/directional/northeast_east.png','./assets/sprites/characters/adventurer/male/directional/south_southeast.png','./assets/sprites/characters/adventurer/male/directional/west_northwest.png',
  './assets/sprites/characters/adventurer/female/directional/north.png','./assets/sprites/characters/adventurer/female/directional/northeast_east.png','./assets/sprites/characters/adventurer/female/directional/south_southeast.png','./assets/sprites/characters/adventurer/female/directional/west_northwest.png',
  './assets/sprites/characters/adventurer/male/actions/run.png','./assets/sprites/characters/adventurer/female/actions/run.png',
  './assets/sprites/characters/adventurer/male/portrait/neutral.png',
  './assets/sprites/characters/adventurer/female/portrait/neutral.png',
  './assets/sprites/characters/adventurer/male/portrait/injured.png',
  './assets/sprites/characters/adventurer/female/portrait/injured.png'
];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const staged=await Promise.all(APP_SHELL.map(async path=>{
   const url=new URL(path,self.registration.scope).href;
   const response=await fetch(url,{cache:'reload'});
   if(!response.ok)throw new Error('Falha ao preparar recurso offline: '+path+' ('+response.status+')');
   return [url,response];
  }));
  for(const [url,response] of staged)await cache.put(url,response);
  await self.skipWaiting();
 })().catch(async error=>{
  await caches.delete(CACHE_NAME);
  console.warn('[Aether SW] Atualização incompleta; mantendo o worker anterior.',error);
  throw error;
 }));
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('aether-web-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE_NAME);
   try{
    const response=await fetch(request);
    if(response.ok)await cache.put(request,response.clone());
    return response;
   }catch(error){
    const cached=await cache.match(request)
      ||await cache.match(new URL('./index.html',self.registration.scope).href)
      ||await cache.match(new URL('./',self.registration.scope).href);
    if(cached)return cached;
    return new Response('Project Aether está sem conexão e ainda não foi aberto neste aparelho. Conecte-se à internet e tente novamente.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
  })());
  return;
 }
 if(!/\.(?:png|svg|webmanifest|js|mjs|json|glb)$/i.test(url.pathname))return;
 event.respondWith((async()=>{
  const cached=await caches.match(request);
  const isModule=/\.(?:js|mjs)$/.test(url.pathname);
  try{
   const response=await fetch(request,{cache:isModule?'no-cache':'default'});
   if(response.ok){
    const length=Number(response.headers.get('content-length')||0);
    if(!length||length<=8*1024*1024){const cache=await caches.open(CACHE_NAME);await cache.put(request,response.clone())}
   }
   return response;
  }catch(error){
   if(cached)return cached;
   return new Response('',{status:504,statusText:'Recurso ainda não armazenado neste aparelho'});
  }
 })());
});
