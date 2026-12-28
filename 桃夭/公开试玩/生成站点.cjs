// From the repository root: node 桃夭/公开试玩/生成站点.cjs
// Keep the standalone game and the original hosted build intact.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const src = path.resolve(__dirname,'..','手机版','dist')
const repo = path.resolve(__dirname,'..','..')
const verifyLive = process.argv[2] === '--verify-live'
const out = !verifyLive && process.argv[2] ? path.resolve(process.argv[2]) : path.join(repo,'docs')
if (!process.argv[2] && !fs.existsSync(path.join(repo,'.git'))) throw Error('请在仓库工作副本中运行，或传入目标目录。')
const origin = 'https://developer-ayou1002.github.io/banliangmipu/'
const read = name => fs.readFileSync(path.join(src,name))
const title = '半两米铺 · 和桃夭一起开店'
const intro = '和桃夭一起开米铺，扩建后同时招待两桌街坊。趁一桌烹饪时为另一桌备料，叫米兜来帮忙收钱。'
let html = read('index.html').toString()
if (!html.includes('<title>半两米铺 · 桃夭</title>') || !html.includes('navigator.serviceWorker.register("./sw.js")')) throw Error('游戏入口不完整')
html = html.replace('<title>半两米铺 · 桃夭</title>', () => `<title>${title}</title>
<link rel="canonical" href="${origin}">
<meta property="og:type" content="website">
<meta property="og:locale" content="zh_CN">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${intro}">
<meta property="og:url" content="${origin}">
<meta property="og:image" content="${origin}icon512.png">
<meta property="og:image:alt" content="穿着粉色古装的白兔桃夭">
<meta property="og:image:width" content="512">
<meta property="og:image:height" content="512">
<meta name="twitter:card" content="summary">`)
const files = new Map([['index.html',Buffer.from(html)]])
for(const name of ['icon180.png','icon192.png','icon512.png','manifest.webmanifest']) files.set(name,read(name))
// 资源即使没变，也要替换旧策略下可能混入上版网页的缓存。
const hash = crypto.createHash('sha256').update('checked-v1')
const sums = [...files.values()].map(buf=>'sha256-'+crypto.createHash('sha256').update(buf).digest('base64'))
for (const [name,buf] of files) hash.update(name).update(buf)
const id = hash.digest('hex').slice(0,16)
const sw = `// Each project under github.io shares the same origin. Only touch this game's cache.
const root = self.registration.scope
const prefix = 'mipu:'+root+':'
const cacheId = prefix+'${id}'
const entries = ${JSON.stringify([...files.keys()])}.map(name => new URL(name,root).href)
const entry = new URL('index.html',root).href
const integrity = ${JSON.stringify(sums)}
async function load(url,i) {
  // A Pages edge can still have yesterday's HTML when it already has today's worker.
  // Only the private cache requests carry a revision. The shared URL stays the same.
  for(const target of [url, url+'?mipu=${id}']){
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
`
files.set('sw.js',Buffer.from(sw))
files.set('.nojekyll',Buffer.from(''))
// The published QR code was decoded and checked against this exact URL.
// Pin both together so neither can drift on a routine release.
const qr = fs.readFileSync(path.join(__dirname,'试玩二维码.png'))
const entryId = crypto.createHash('sha256').update(origin).update(qr).digest('hex')
if (entryId !== '5c4ec5e194061ce7741141a9532d4aaf926a08150ad06877193f4ae54e2e8f7a') {
  throw Error('固定试玩网址或二维码已变化，请恢复已发布的原件。')
}
files.set('qr.png',qr)
files.set('invite.png',fs.readFileSync(path.join(__dirname,'试玩邀请卡.png')))

async function checkPublished() {
  const targets = [['',files.get('index.html')], ...files].filter(([name]) => name !== '.nojekyll')
  await Promise.all(targets.map(async ([name,expected]) => {
    const url = new URL(name,origin)
    const response = await fetch(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(30000)})
    if (response.status !== 200) throw Error(url+' HTTP '+response.status)
    if (!Buffer.from(await response.arrayBuffer()).equals(expected)) {
      throw Error('在线文件与本次构建不一致，待发布完成后复查 '+url)
    }
  }))
  console.log('线上试玩入口和资源已核对',id,origin)
}

if (verifyLive) {
  checkPublished().catch(err => {console.error(err);process.exitCode=1})
} else {
  fs.mkdirSync(out,{recursive:true})
  for (const [name,buf] of files) fs.writeFileSync(path.join(out,name),buf)
  console.log('Pages',id,files.size,origin)
}
