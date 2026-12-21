// Savdo Agent — dasturni telefonda saqlab, internetsiz ochish uchun
const V='sa-v2';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
const LIBS=['https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'];
const TILES='sa-tiles',MAXT=1500;
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);
  await c.addAll(CORE);for(const u of LIBS){try{c.put(u,await fetch(u,{mode:'no-cors'}))}catch(_){}}
  self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k!==TILES)await caches.delete(k);await self.clients.claim()})())});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.hostname.endsWith('supabase.co'))return;           // bazaga so'rovlar — keshlanmaydi
  if(r.mode==='navigate'){                                                   // sahifa: avval internet, bo'lmasa saqlangani
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('./index.html',c));return res})
      .catch(()=>caches.match('./index.html')));return}
  if(u.hostname.endsWith('tile.openstreetmap.org')){                         // xarita bo'laklari: ko'rilganlari saqlanadi
    e.respondWith((async()=>{const c=await caches.open(TILES),hit=await c.match(r);
      const net=fetch(r).then(async res=>{await c.put(r,res.clone());const k=await c.keys();if(k.length>MAXT)for(const x of k.slice(0,k.length-MAXT))c.delete(x);return res}).catch(()=>hit);
      return hit||net})());return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
