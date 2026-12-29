// Each project under github.io shares the same origin. Only touch this game's cache.
const root = self.registration.scope
const prefix = 'mipu:'+root+':'
const cacheId = prefix+'f891fb47a4404da7'
const entries = ["index.html","icon180.png","icon192.png","icon512.png","manifest.webmanifest"].map(name => new URL(name,root).href)
const entry = new URL('index.html',root).href
const integrity = ["sha256-G6Qyh+2kmQsLAacQK/Tf25OTScXuitWJLpwcxRZX89k=","sha256-X88+ybvSAGB4ad6YFmI/jSZVYQgF6N9JRpY6EMzvgFU=","sha256-shv46YRBi1eRzV6NZI46tEHjMPVi2aV0nIO6KO+mC+4=","sha256-Mt6VdkXKY/wUQ296+zEz5ZheoJrP5WMk0N+Lu3gfnP4=","sha256-PbUQK1cOPiVhdgC84ALkE3xZpiVoH985kbQ6pw4jT+0="]
async function load(url,i) {
  // A Pages edge can still have yesterday's HTML when it already has today's worker.
  // Only the private cache requests carry a revision. The shared URL stays the same.
  for(const target of [url, url+'?mipu=f891fb47a4404da7']){
    try{
      const response = await fetch(target,{cache:'no-store',redirect:'error',integrity:integrity[i]})
      if(response.ok)return response
    }catch{}
  }
  throw Error('未取到本版资源 '+url)
}
self.addEventListener('install', event => event.waitUntil((async () => {
  const responses = await Promise.all(entries.map(load))
  const cache = await caches.open(cacheId)
  await Promise.all(entries.map((url,i)=>cache.put(url,responses[i])))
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
