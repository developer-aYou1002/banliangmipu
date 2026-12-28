// Each project under github.io shares the same origin. Only touch this game's cache.
const root = self.registration.scope
const prefix = 'mipu:'+root+':'
const cacheId = prefix+'77ef8ac34303910d'
const entries = ["index.html","icon180.png","icon192.png","icon512.png","manifest.webmanifest"].map(name => new URL(name,root).href)
const entry = new URL('index.html',root).href
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheId)
  await cache.addAll(entries.map(url => new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys()
  await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheId).map(k => caches.delete(k)))
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  if(event.request.method!=='GET') return
  const url = new URL(event.request.url)
  url.search = ''; url.hash = ''
  const key = url.href===root ? entry : url.href
  if(!entries.includes(key))return
  event.respondWith((async () => {
    const cache = await caches.open(cacheId)
    const hit = await cache.match(key)
    return hit || fetch(event.request)
  })())
})
