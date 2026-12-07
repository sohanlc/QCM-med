/* Increment CACHE on each published app-shell update. IndexedDB is independent. */
const CACHE='qcm-medecine-shell-v1';
const FILES=['./','./index.html','./style.css','./core.js','./app.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./exemple-banque.json','./FORMAT-JSON.md'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES);})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('qcm-medecine-shell-')&&name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;event.respondWith((async()=>{const cache=await caches.open(CACHE);if(r.mode==='navigate'){return (await cache.match('./index.html'))||fetch(r);}const cached=await cache.match(r);if(cached)return cached;return fetch(r);})());});
