const version='mipu-53497d62f575'
const files=['./','./index.html','./manifest.webmanifest','./icon180.png','./icon192.png','./icon512.png'].map(n=>new URL(n,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mipu-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!files.includes(e.request.url))return
 e.respondWith(fetch(e.request).catch(()=>caches.open(version).then(c=>c.match(e.request))))
})