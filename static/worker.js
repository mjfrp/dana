'use strict';
// A separate scope for this game, even when other apps are hosted on the same origin.
const prefix='dana-island-'+self.registration.scope+'-';
const cacheName=prefix+'v4-100';
const files=['./','./index.html','./style.css','./quest.css','./quest.js','./journey.js','./award.js','./curriculum.js','./science.js','./math.js','./draw.js','./app.js','./surf.js','./surf-view.js','./surf.css','./daily.js','./gate.css','./gate.js','./profile.js','./vazirmatn.woff2','./dana.webmanifest',...['apple.png','icon.png','small.png','island.svg','dana.svg','flight.svg','horizon.svg','pico.svg','hazel.svg','noora.svg','tila.svg','madar.svg'].map(x=>'./art/'+x)];
const urls=new Set(files.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for (const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!urls.has(event.request.url))return;
  event.respondWith((async()=>{
    const store=await caches.open(cacheName);
    return (await store.match(event.request))||fetch(event.request);
  })());
});
