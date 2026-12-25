'use strict'
const cacheName='qcmed-pages-shell-1'
const files=['./','index.html','qcmed-core.js?v=15','engine.js?v=15','study.js?v=15','storage.js?v=15','features.js?v=15','notions.js?v=15','tutor.js?v=15','atelier.js?v=15','ui.js?v=15','ui.css?v=15','qc.svg','manifest.webmanifest','icon-192.png','icon-512.png','banque-p2-index.json']
const url=x=>new URL(x,self.registration.scope).href
const assets=new Set(files.map(url))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const store=await caches.open(cacheName)
 await store.addAll(files.map(f=>new Request(url(f),{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('qcmed-pages-shell-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||r.cache==='no-store'||!r.url.startsWith(self.registration.scope))return
 const part=r.url.slice(self.registration.scope.length)
 const home=r.mode==='navigate'&&/^(index\.html)?(\?.*)?$/.test(part)
 if(!assets.has(r.url)&&!home)return
 e.respondWith((async()=>{
  try{
   const cached=await (await caches.open(cacheName)).match(home?url('index.html'):r)
   if(cached)return cached
  }catch{}
  return fetch(r)
 })())
})
