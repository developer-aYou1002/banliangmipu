// From the repository root: node 桃夭/公开试玩/生成站点.cjs
// Keep the standalone game and the original hosted build intact.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const src = path.resolve(__dirname,'..','手机版','dist')
const repo = path.resolve(__dirname,'..','..')
const out = process.argv[2] ? path.resolve(process.argv[2]) : path.join(repo,'docs')
if (!process.argv[2] && !fs.existsSync(path.join(repo,'.git'))) throw Error('请在仓库工作副本中运行，或传入目标目录。')
const origin = 'https://developer-ayou1002.github.io/banliangmipu/'
const read = name => fs.readFileSync(path.join(src,name))
const title = '半两米铺 · 和桃夭一起开店'
const intro = '来江南小铺做米糕、钓锦鲤，逛花朝游园会。收集 24 套古装，给白兔桃夭换上新衣。'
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
const hash = crypto.createHash('sha256')
for (const [name,buf] of files) hash.update(name).update(buf)
const id = hash.digest('hex').slice(0,16)
const sw = `// Each project under github.io shares the same origin. Only touch this game's cache.
const root = self.registration.scope
const prefix = 'mipu:'+root+':'
const cacheId = prefix+'${id}'
const entries = ${JSON.stringify([...files.keys()])}.map(name => new URL(name,root).href)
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
`
files.set('sw.js',Buffer.from(sw))
files.set('.nojekyll',Buffer.from(''))
for (const [asset,name] of [['试玩二维码.png','qr.png'],['试玩邀请卡.png','invite.png']]) {
  const p=path.join(__dirname,asset)
  if(fs.existsSync(p)) files.set(name,fs.readFileSync(p))
}
fs.mkdirSync(out,{recursive:true})
for (const [name,buf] of files) fs.writeFileSync(path.join(out,name),buf)
console.log('Pages',id,files.size,origin)
