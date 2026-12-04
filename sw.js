'use strict';
const ROOT=new URL(self.registration.scope);
const PREFIX='myri-registro-estatico:'+ROOT.pathname+':';
const CACHE=PREFIX+'31ff0c75b493';
const STATIC=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(STATIC)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==ROOT.origin)return;
 if(e.request.mode==='navigate'){
  if(u.pathname!==ROOT.pathname&&u.pathname!==new URL(STATIC[0]).pathname)return;
  const fallback=()=>caches.open(CACHE).then(cache=>cache.match(STATIC[0]));
  e.respondWith(fetch(e.request).then(r=>r.ok?r:fallback()).catch(fallback));
  return;
 }
 if(STATIC.includes(u.href)) e.respondWith(caches.open(CACHE).then(cache=>cache.match(e.request)).then(r=>r||fetch(e.request)));
});
