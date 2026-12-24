/* Increment CACHE on each published app-shell update. IndexedDB is independent. */
const CACHE='qcm-medecine-shell-v8';
const IMAGE_CACHE='qcm-medecine-images-v1';
const FILES=['./','./index.html','./style.css','./core.js','./app.js','./shared-bank.js','./manifest.webmanifest','./Icons/icon-192.png','./Icons/icon-512.png','./exemple-banque.json','./FORMAT-JSON.md'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})));await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith('qcm-medecine-shell-')&&name!==CACHE)await caches.delete(name);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;event.respondWith((async()=>{const relative=u.pathname.slice(new URL(self.registration.scope).pathname.length);
if(relative.startsWith('images/')&&r.mode!=='navigate'&&!u.search&&!u.hash&&/^images\/(?:[A-Za-z0-9_-][A-Za-z0-9_.-]*\/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:jpe?g|png|webp)$/i.test(relative)&&!relative.includes('..')&&!/http/i.test(relative)){
  const images=await caches.open(IMAGE_CACHE),cached=await images.match(r);if(cached)return cached;
  try{const response=await fetch(r,{redirect:'error'});if(!response.ok)return response;
    if(!/^image\/(jpeg|png|webp)(?:\s*;|$)/i.test(response.headers.get('content-type')||''))return new Response('',{status:415,statusText:'Unsupported image'});
    try{await images.put(r,response.clone());}catch(e){/* Quota or cache error must not prevent display. */}return response;
  }catch(e){return new Response('',{status:503,statusText:'Image unavailable'});}
}const cache=await caches.open(CACHE);if(r.mode==='navigate'){return (await cache.match('./index.html'))||fetch(r);}const cached=await cache.match(r);if(cached)return cached;return fetch(r);})());});
