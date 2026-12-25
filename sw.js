const C='chemlab-v4';
const ITEMS=["balance.png", "beaker.png", "burette.png", "burner.png", "conical.png", "cyl.png", "electrolysis.png", "flask_distill.png", "funnel.png", "oven.png", "pipette.png", "round.png", "sepfun.png", "stand_clamp.png", "stand_ring.png", "thermometer.png", "tongs.png", "tube.png", "washbottle.png"];
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'].concat(ITEMS.map(function(f){return './items/'+f;}));
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
    const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res;
  }).catch(()=>caches.match('./index.html'))));
});
