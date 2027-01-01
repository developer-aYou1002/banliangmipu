// node 打包.cjs 生成本地单文件和静态手机版。美术资源已内嵌，无需依赖包。
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const file=n=>path.join(__dirname,n)
const dist='手机版/dist/'
fs.mkdirSync(file(dist),{recursive:true})
const get=n=>fs.readFileSync(file(n),'utf8'),put=(n,s)=>fs.writeFileSync(file(n),s)
// 可选的角色包目录包含角色.json、suit0.png 至 suit29.png，允许另附 ending.png。
// 提供角色包时在构建阶段整体替换。游戏只持有稳定的服装编号。
const rolePath=process.argv[2]?path.resolve(process.argv[2]):null
const role=JSON.parse(fs.readFileSync(rolePath?path.join(rolePath,'角色.json'):file('角色.json'),'utf8'))
if(!role.name||!role.species||!role.sayings?.length||role.tales?.length!==4||role.outfits?.length!==30||!role.promise)throw Error('请检查角色配置和 30 套造型')
const art=JSON.parse(get('美术/游戏图包.json'))
if(rolePath)for(let i=0;i<=30;i++){
 const key=i===30?'ending':'suit'+i
 const fn=path.join(rolePath,key+'.png')
 if(i===30&&!fs.existsSync(fn))continue
 if(i<30)for(const pose of ['happy','sleep','shy'])delete art[pose+i]
 art[key]='data:image/png;base64,'+fs.readFileSync(fn).toString('base64')
}
for(let i=0;i<30;i++)if(!art['suit'+i])throw Error('缺少套装 '+i)
art.riverFriends='data:image/jpeg;base64,'+fs.readFileSync(file('美术/河畔四邻.jpg')).toString('base64')
art.route='data:image/jpeg;base64,'+fs.readFileSync(file('美术/街坊合影.jpg')).toString('base64')
for(const [key,fileName] of [['paintedGuest','堂食'],['paintedWindow','开窗']]){
 art[key]='data:image/webp;base64,'+fs.readFileSync(file('美术/米香原画/'+fileName+'.webp')).toString('base64')
}
art.midou='data:image/png;base64,'+fs.readFileSync(file('美术/米兜原画.png')).toString('base64')
art.midouCostumes='data:image/png;base64,'+fs.readFileSync(file('美术/米兜四衣.png')).toString('base64')
role.outfits.push(['星桥仙子','把五次奇遇绣成星星，和米兜共赴星河。'])
Object.assign(art,require('./美术/奇遇/星衣.cjs'))
for(const key of ['suit30','starMouse','photo0','photo1','photo2','photo3','photo4']){
 const png=key.startsWith('photo')?'jpeg':'png'
 const fn=file('美术/奇遇/'+key+'.'+png)
 if(!fs.existsSync(fn)&&process.env.MAKE_ALBUM)continue
 art[key]='data:image/'+png+';base64,'+fs.readFileSync(fn).toString('base64')
}
for(let i=0;i<3;i++)art['dining'+i]='data:image/jpeg;base64,'+fs.readFileSync(file('美术/经营/'+i+'.jpg')).toString('base64')
role.outfits.push(['花窗春衫','绵绵用小窗余布缝了青绿春衫，怀里藏着一扇花窗。'])
require('./春衫.cjs')(art)
const pack=JSON.stringify(art)
const safeRole=JSON.stringify(role).replaceAll('<','\\u003c')

if(rolePath)delete art.part0
const parts=['节服','赴宴','水巷明信片','兔兔动作','同伴','照片墙','画架','摆渡','河畔','量窗','新关','来信','早市','街景','百窗','羊咩','裁衣','花房','笼仔','矮窗','长桌','航线','绣坊','刺绣','雪花','小摊','蒸笼','match','馅料','百味','点心柜','merge','fish','外送','花签','锦衣阁','pairs','bamboo','catch','garden','街坊','家具','农趣图','小家','田园','教学','分工','米兜','餐点','招牌','自家菜','晚市','铺装','招牌铺','迎客','同桌','信物','约饭','时辰','漫游','暖居','掌柜','四季','借伞','捣糕','传伞','雨摊','听雨','经营','米铺']
const block=s=>(s==='js'?parts:['画架','摆渡','河畔','量窗','新关','来信','早市','街景','百窗','羊咩','裁衣','花房','笼仔','矮窗','长桌','航线','绣坊','刺绣','雪花','小摊','蒸笼','match','merge','fish','外送','米铺','锦衣阁','pairs','bamboo','catch','garden','教学','街坊','小家','田园','米兜','经营','招牌','自家菜','分工','晚市','铺装','招牌铺','迎客','同桌','约饭','时辰','漫游','暖居','掌柜','四季','借伞','捣糕','传伞','雨摊','听雨','平板','百味','点心柜']).map(n=>get(n+'.'+s)).join('\n')
const js='const ROLE='+safeRole+';\n'+block('js')
new Function(js)
const html=get('米铺模板.html').replaceAll('{{name}}',()=>role.name).replaceAll('{{species}}',()=>role.species).replace('/*styles*/',()=>block('css')).replace('/*art*/{}',()=>pack).replace('/*logic*/',()=>js)
const iconFile=n=>{
 if(!rolePath)return file('美术/icon'+n+'.png')
 const supplied=path.join(rolePath,'icon'+n+'.png')
 return fs.existsSync(supplied)?supplied:path.join(rolePath,'suit0.png')
}
const icon=fs.readFileSync(iconFile(180)).toString('base64')
put('半两米铺.html',html.replace('<!--install-->','<link rel="icon" href="data:image/png;base64,'+icon+'">').replace('<!--worker-->',''))
for(const n of [180,192,512]) fs.copyFileSync(iconFile(n),file(dist+'icon'+n+'.png'))
const manifest={name:'半两米铺',short_name:'半两米铺',description:'和'+role.name+'一起打理江南小铺',lang:'zh-CN',display:'standalone',orientation:'any',start_url:'./',scope:'./',theme_color:'#813919',background_color:'#f7c07a',icons:[192,512].map(n=>({src:'icon'+n+'.png',sizes:n+'x'+n,type:'image/png'}))}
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

