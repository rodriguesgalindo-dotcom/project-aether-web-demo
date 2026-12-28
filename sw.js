const CACHE_NAME='aether-web-v047';
const APP_SHELL=['./','./index.html','./manifest.webmanifest','./assets/aether-icon.svg','./assets/sprites/title_screen/1798422238288.jpg','./src/effects/hitstop.js','./src/effects/particles.js','./src/effects/performance_governor.js','./src/debug/frame_profiler.js','./src/effects/screen_shake.js','./src/render/damage_numbers.js','./src/render/depth_sorter.js','./src/render/shadows.js','./src/render/lighting.js'];
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  const staged=await Promise.all(APP_SHELL.map(async path=>{
   const response=await fetch(path,{cache:'reload'});
   if(!response.ok)throw new Error('Falha ao preparar recurso offline: '+path+' ('+response.status+')');
   return [path,response];
  }));
  for(const [path,response] of staged)await cache.put(path,response);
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
   try{
    const response=await fetch(request);
    if(response.ok){const cache=await caches.open(CACHE_NAME);await cache.put(new URL('./index.html',self.location.href).href,response.clone())}
    return response;
   }catch(error){
    const cached=await caches.match(new URL('./index.html',self.location.href).href)||await caches.match('./');
    if(cached)return cached;
    return new Response('Project Aether está sem conexão e ainda não foi aberto neste aparelho. Conecte-se à internet e tente novamente.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
   }
  })());
  return;
 }
 if(!/\.(?:png|svg|webmanifest|js)$/i.test(url.pathname))return;
 event.respondWith((async()=>{
  const cached=await caches.match(request);
  if(cached)return cached;
  try{
   const response=await fetch(request);
   if(response.ok){
    const length=Number(response.headers.get('content-length')||0);
    if(!length||length<=8*1024*1024){const cache=await caches.open(CACHE_NAME);await cache.put(request,response.clone())}
   }
   return response;
  }catch(error){
   return new Response('',{status:504,statusText:'Recurso ainda não armazenado neste aparelho'});
  }
 })());
});