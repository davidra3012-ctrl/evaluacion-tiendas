// Kárdex: funciona sin internet y recibe el Excel desde "Compartir". Nunca envía datos.
const C='kardex-v2',F=['./','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kardex-')&&x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
const guardar=f=>new Promise((ok,no)=>{const r=indexedDB.open('kardex_local',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onerror=()=>no(r.error);
  r.onsuccess=()=>{const db=r.result,t=db.transaction('s','readwrite');t.objectStore('s').put(f,'entrante');t.oncomplete=()=>{db.close();ok()};t.onerror=()=>{db.close();no(t.error)}}});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method==='POST'&&u.pathname.endsWith('/compartir')){e.respondWith((async()=>{try{const f=(await e.request.formData()).get('kardex');if(f)await guardar(f)}catch(x){}return Response.redirect('./',303)})());return}
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
