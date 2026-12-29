// 在本地重现 1.43.0 → 1.44.0 的 Pages 更新。FROM=1.40.0 至 1.42.0 复测旧档。
// BROWSER=chrome 或 webkit，EVIDENCE 可选。外部运行时用 MIPU_REPO 指定仓库，MIPU_DOCS 指定待测站点目录。
'use strict'
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {chromium,webkit}=require('playwright-core')
const repo=[process.env.MIPU_REPO,path.resolve(__dirname,'..'),process.cwd(),path.resolve('..'),process.env.g]
 .find(x=>x&&fs.existsSync(path.join(x,'.git'))&&fs.existsSync(path.join(x,'桃夭/打包.cjs')))
if(!repo)throw Error('请从仓库根目录或桃夭目录运行，或设置 MIPU_REPO')
const docs=process.env.MIPU_DOCS||(process.argv[2]&&fs.existsSync(path.join(process.argv[2],'sw.js'))?process.argv[2]:path.join(repo,'docs'))
const keys=['index.html','manifest.webmanifest','icon180.png','icon192.png','icon512.png','sw.js']
const legacy=process.env.FROM==='1.40.0'
const painted=!legacy&&process.env.FROM!=='1.41.0'
const welcome=painted&&process.env.FROM!=='1.42.0'
const oldRef=welcome?'b341a4adf1e3e1ea4d897a39daf7a945050db72a':painted?'cbc749ccc9c3559c28ed57319cca80b980733269':legacy?'b37248279ae166b841340229a17c009f494dfaaf':'0f0c3255abd38b99e8cae9432aadddc3db428017'
const previous=file=>execFileSync('git',['show',oldRef+':docs/'+file],{cwd:repo,maxBuffer:100*1024*1024})
const old=new Map(keys.map(k=>[k,previous(k)])),next=new Map(keys.map(k=>[k,fs.readFileSync(path.join(docs,k))]))
const version=m=>m.get('sw.js').toString().match(/const cacheId = prefix\+'([a-f0-9]+)'/)[1]
const from=version(old),to=version(next)
assert.equal(from,welcome?'9224360c3af3b0f9':painted?'98c0589d023f803b':legacy?'2614ab5e0ad60e63':'f1106480f8567ecd')
assert.notEqual(from,to,'更新前后版本相同，请先生成本版站点')
assert.equal(old.get('index.html').includes('peActor'),!legacy)
assert.equal(old.get('index.html').includes('miPaint'),painted)
assert.equal(old.get('index.html').includes('data-welcome'),welcome)
assert(next.get('index.html').includes('tableFriends'))
assert(next.get('index.html').includes('miPaint'),'本版站点缺少 miPaint')
assert(next.get('index.html').includes('peActor'),'本次页面缺少重绘角色')
const wk=process.env.BROWSER==='webkit'
const ev=process.env.EVIDENCE
if(ev)fs.mkdirSync(ev,{recursive:true})
async function run(){
 // 阶段一，边缘节点返回旧 HTML，带新版本的请求也取不到新文件。
 // 阶段二，只有带版本的内置重试能取到新版；分享地址及入口不变。
 let phase=0,offline=false
 const retries=[0,0,0]
 const scope='/banliangmipu/'
 const server=http.createServer((req,res)=>{
  if(offline){res.writeHead(503);res.end();return}
  const url=new URL(req.url,'http://localhost')
  const key=url.pathname.slice(scope.length)||'index.html'
  if(!url.pathname.startsWith(scope)||!old.has(key)){res.writeHead(404);res.end();return}
  const versioned=url.searchParams.get('mipu')===to
  if(versioned&&key==='index.html')retries[phase]++
  const source=!phase||(key==='index.html'&&(phase===1||!versioned))?old:next
  res.setHeader('cache-control','no-store')
  res.setHeader('content-type',key==='sw.js'?'text/javascript':key==='index.html'?'text/html; charset=utf-8':key.endsWith('.png')?'image/png':'application/manifest+json')
  res.end(source.get(key))
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 let browser
 try{
  browser=await(wk?webkit.launch():chromium.launch({channel:'chrome'}))
  const page=await browser.newPage({viewport:wk?{width:320,height:615}:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const base='http://127.0.0.1:'+server.address().port+scope
  const own=revision=>'mipu:'+base+':'+revision
  const other='mipu:'+new URL('/another-project/',base).href+':separate'
  const data=()=>page.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
  const ids=()=>page.evaluate(()=>caches.keys())
  const stage=n=>page.locator('#dining[data-phase="'+n+'"]').waitFor()
  const shot=async name=>{if(ev)await page.screenshot({path:path.join(ev,'paint-'+name+'.png')})}
  const offlineReload=async n=>{
    const result=await page.reload({timeout:60000})
    await stage(n)
    assert.equal(page.url(),base)
    assert.equal(result.status(),200)
    assert(await page.evaluate(()=>!!navigator.serviceWorker.controller))
  }
  const update=()=>page.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready
   return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('没有发现新的 Service Worker')),30000)
    function watch(){
     const candidate=reg.installing
     if(!candidate)return
     function check(){
      if(['redundant','activated'].includes(candidate.state)){
       clearTimeout(timeout);resolve(candidate.state)
      }
     }
     candidate.addEventListener('statechange',check)
     check()
    }
    reg.addEventListener('updatefound',watch,{once:true})
    reg.update().catch(reject)
   })
  })
  page.setDefaultTimeout(15000)
  await page.goto(base,{timeout:60000});await stage('order')
  assert.equal((await data()).route.span,300)
  const actor='.dnSeat.current .dnGuest .peActor'
  if(legacy)assert.equal(await page.locator(actor).count(),0)
  else await page.locator(actor).waitFor()
  const paint='.dnSeat.current .dnGuest .miPaint'
  if(painted)await page.locator(paint).first().waitFor()
  else assert.equal(await page.locator(paint).count(),0)
  const seePaint=()=>page.waitForFunction(selector=>[...document.querySelectorAll(selector)].some(el=>{
    const r=el.getBoundingClientRect(),cs=getComputedStyle(el)
    return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&Number(cs.opacity)>0
  }),paint)
  await page.tap('#dnAct');await page.tap('#dnPrep button:has-text("蜜桃")')
  const before=await data()
  assert.equal(before.dining.seats[0].picked,1)
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  await page.evaluate(async key=>{await (await caches.open(key)).put('/another-project/data',new Response('保留'))},other)
  assert((await ids()).includes(own(from)))
  await shot('旧版半单')
  phase=1
  assert.equal(await update(),'redundant')
  assert.equal(retries[1],1)
  assert((await ids()).includes(own(from)))
  assert(!(await ids()).includes(own(to)))
  // 失败时既要保留缓存，也要能通过原入口读到实际旧页面。
  offline=true
  const fallback=await page.evaluate(async()=>{
   const res=await fetch(location.href,{cache:'no-store'})
   return [res.status,(await res.arrayBuffer()).byteLength]
  })
  assert.deepEqual(fallback,[200,old.get('index.html').length])
  assert.deepEqual((await data()).dining,before.dining)
  offline=false
  phase=2
  assert.equal(await update(),'activated')
  assert.equal(retries[2],1)
  assert(!(await ids()).includes(own(from)))
  assert((await ids()).includes(own(to)))
  assert.equal(await page.evaluate(async key=>(await (await caches.open(key)).match('/another-project/data'))?.text(),other),'保留')
  // 双保险：禁用浏览器联网，服务器即使收到请求也只会返回 503。
  offline=true
  await page.context().setOffline(true)
  await offlineReload('prep')
  const after=await data()
  await page.locator('.dnQueue .peActor').waitFor()
  assert.equal(after.route.span,300)
  assert.deepEqual(after.dining,before.dining)
  assert.equal(after.coins,before.coins)
  assert.equal(after.suit,before.suit)
  assert.equal(after.mido.wear,before.mido.wear)
  assert.equal(after.route.frontier,before.route.frontier)
  await seePaint()
  await page.locator(actor).waitFor()
  assert(await page.locator('#dnPrep button:has-text("蜜桃")').isDisabled())
  const guest=page.locator('.dnSeat.current .dnGuest')
  const squint=()=>guest.locator('.peSquint').first().evaluate(el=>getComputedStyle(el).opacity)
  assert.equal(await squint(),'0')
  await guest.tap()
  await page.locator('.dnSeat.current .dnGuest.rxHappy').waitFor()
  assert.equal(await squint(),'1')
  await shot('离线招呼')
  await page.locator('.dnSeat.current .dnGuest.rxHappy').waitFor({state:'detached'})
  assert.equal(await squint(),'0')
  assert.deepEqual((await data()).dining,before.dining)
  await page.tap('#dnPrep button:has-text("米粉")');await stage('ready')
  await page.tap('#dnAct')
  await page.locator('#dnHost[data-welcome=pass]').waitFor({state:'attached',timeout:3800})
  await page.waitForTimeout(1290)
  await shot('离线递餐')
  await page.locator('#dining[data-friends=share] .dnQueue .peSample').waitFor({state:'attached'})
  await page.locator('.dnSeat.current[data-welcome=thanks]').waitFor({state:'attached',timeout:6400})
  await shot('离线道谢')
  await stage('bill');await page.tap('#dnAct');await stage('order')
  const paid=await data()
  assert.equal(paid.dining.served,1)
  assert.equal(paid.coins-before.coins,18)
  await offlineReload('order')
  assert.deepEqual((await data()).dining,paid.dining)
  assert.equal((await data()).coins,paid.coins)
  await page.locator(actor).waitFor()
  await seePaint()
  await page.waitForTimeout(580)
  await page.waitForFunction(()=>!document.querySelector('.dnSeat.current .rxHappy,#dnHost[data-welcome=hello]'))
  await guest.tap()
  await page.locator('#dnHost[data-welcome=cheer]').waitFor({state:'attached',timeout:3200})
  await shot('离线新客互答')
  assert.deepEqual((await data()).dining,paid.dining)
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome',oldRef.slice(0,7),from,'→',to,'旧页拒绝混装，重试切换，300 关，原址断网桃花糕续单，端菜、道谢、结账 18 文、再次离线重开和新客互答，保留其他应用缓存')
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
