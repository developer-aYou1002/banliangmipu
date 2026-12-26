// node 打包.cjs 生成本地单文件和静态手机版。美术资源已内嵌，无需依赖包。
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const file=n=>path.join(__dirname,n)
const dist='手机版/dist/'
fs.mkdirSync(file(dist),{recursive:true})
const get=n=>fs.readFileSync(file(n),'utf8'),put=(n,s)=>fs.writeFileSync(file(n),s)
const pack=get('美术/游戏图包.json')
const parts=['match','merge','fish','米铺']
const block=s=>parts.map(n=>get(n+'.'+s)).join('\n')
const js=block('js')
new Function(js)
const html=get('米铺模板.html').replace('/*styles*/',()=>block('css')).replace('/*art*/{}',()=>pack).replace('/*logic*/',()=>js)
const icon=fs.readFileSync(file('美术/icon180.png')).toString('base64')
put('半两米铺.html',html.replace('<!--install-->','<link rel="icon" href="data:image/png;base64,'+icon+'">').replace('<!--worker-->',''))
for(const n of [180,192,512]) fs.copyFileSync(file('美术/icon'+n+'.png'),file(dist+'icon'+n+'.png'))
const manifest={name:'半两米铺',short_name:'半两米铺',description:'和米半两一起打理江南小铺',lang:'zh-CN',display:'standalone',orientation:'portrait',start_url:'./',scope:'./',theme_color:'#813919',background_color:'#f7c07a',icons:[192,512].map(n=>({src:'icon'+n+'.png',sizes:n+'x'+n,type:'image/png'}))}
put(dist+'manifest.webmanifest',JSON.stringify(manifest,null,2))
const web=html.replace('<!--install-->','<link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icon192.png"><link rel="apple-touch-icon" href="./icon180.png">').replace('<!--worker-->','<script>if("serviceWorker" in navigator && /^https?:$/.test(location.protocol))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))</script>')
put(dist+'index.html',web)
const version=crypto.createHash('sha256').update(web).digest('hex').slice(0,12)
put(dist+'sw.js',`const version='mipu-${version}'
const files=['./','./index.html','./manifest.webmanifest','./icon180.png','./icon192.png','./icon512.png'].map(n=>new URL(n,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mipu-')&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!files.includes(e.request.url))return
 e.respondWith(fetch(e.request).catch(()=>caches.open(version).then(c=>c.match(e.request))))
})`)
console.log('打包成功',version)

