'use strict'
const cacheName='qcmed-pages-shell-48'
const files=['ui/ical.mjs','ui/calendar.mjs','ui/catalog.mjs','engine/index.mjs','store/index.mjs','ui/index.mjs','ui/style.css','planning.js?v=3','planning.css?v=2','./','index.html','qcmed-core.js?v=16','engine.js?v=17','study.js?v=25','storage.js?v=21','features.js?v=27','notions.js?v=16','tutor.js?v=16','atelier.js?v=16','connexion.js','compte.js?v=23','sync.js?v=24','account.css?v=22','ui.js?v=49','ui.css?v=23','qc.svg','manifest.webmanifest','icon-192.png','icon-512.png','banque-p2-index.json']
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

