// node tests/rain-upgrade.cjs [1.55 单文件] [证据目录]。需要 303f09d 历史，仓库外用 MIPU_REPO。
// 每例独立浏览器上下文。只在 1.50 首开时预置关数和经营进度，半单与棋盘通过旧版 UI 实玩生成。
// 切换同一地址的响应后重载，1.55 不写入测试夹具，按同一张订单接着玩。
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const {execFileSync}=require('node:child_process')
const {fileURLToPath}=require('node:url')
const {chromium,webkit}=require('playwright-core')
const repo=process.env.MIPU_REPO||path.resolve(__dirname,'..')
const file='桃夭/半两米铺.html',target=process.argv[2]||path.join(repo,file)
const out=process.argv[3]||process.env.EVIDENCE
const wk=process.env.BROWSER==='webkit',agent=wk?'WebKit':'Chrome'
const ref='303f09dadccd996b6351e18928959384685d499d'
const site='http://127.0.0.1/banliangmipu/'
const source=execFileSync('git',['show',ref+':'+file],{cwd:repo,maxBuffer:90*1024*1024})
function seed(cursor){
 const frontier=Math.min(300,cursor),stars=Array.from({length:cursor},(_,i)=>i%3+1)
 return {orders:cursor,coins:384,owned:[0],match:{},merge:{},fish:{},sound:false,
  route:{edition:4,span:300,cursor,frontier,stars,best:stars.slice(0,frontier),start:0},
  mido:{joined:true,job:'counter',lili:'guard',level:0,bond:28,wear:1,owned:[0,1]},
  merchant:{who:1,xp:[0,12,0,0,0,0],auto:true,stock:[[5],[5],[3]],hold:[null,null],rank:1,net:36,last:{guest:1,recipe:0,k:0,who:1,paid:5,extra:8}},
  cozyRoom:{items:[[0,17,68],[1,46,28],[2,82,67],[3,80,23],[5,46,74]],visits:[1,2,1,1],last:[0,1,2,3],play:[1,2],guest:null},
  seasons:{wear:4,stories:[1,3,2,1],achieved:15,played:0}}
}
async function check(browser,html,cursor,active){
 const tag=active?'已交'+cursor+'单-半盘':'300关刚通关'
 const ctx=await browser.newContext({isMobile:true,hasTouch:true,reducedMotion:'reduce',viewport:wk?{width:320,height:568}:{width:390,height:844}})
 const p=await ctx.newPage(),errors=[]
 const one=q=>p.locator(q),tap=q=>one(q).tap(),text=q=>one(q).innerText()
 const wait=q=>one(q).waitFor()
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
 const queued=()=>one('.dnQueue').getAttribute('data-guest')
 const wind='#dining .fcCharm[aria-label="四季风铃"]'
 const shot=async name=>{if(out)await p.screenshot({path:path.join(out,agent+'-'+tag+'-'+name+'.png')})}
 const cells=()=>one('#square .mb-tile').evaluateAll(a=>a.map(b=>[b.dataset.key,b.dataset.power,b.dataset.barrier||'']))
 const reload=()=>p.reload({waitUntil:'domcontentloaded',timeout:90000})
 p.setDefaultTimeout(9500)
 p.on('pageerror',e=>errors.push(e.message))
 let body=source
 await ctx.route('**/*',route=>route.request().url()===site?
  route.fulfill({body,contentType:'text/html; charset=utf-8',headers:{'cache-control':'no-store'}}):route.abort())
 async function exchange(){
  await tap('#hint')
  const ids=await one('#square .mb-tile[data-move]').evaluateAll(a=>a.map(e=>e.dataset.i))
  assert.equal(ids.length,2,tag+' 提示')
  for(const id of ids)await tap('#square .mb-tile[data-i="'+id+'"]')
  await one('#square [aria-busy="true"]').waitFor({state:'detached'})
 }
 try{
  // 在空的同源文档里一次性置入起点。重载旧版和新版时没有拦截 localStorage 的脚本。
  body=Buffer.from('<!doctype html><title>Fixture</title>')
  await p.goto(site)
  await p.evaluate(data=>{
   localStorage.setItem('miban-shop.v1',JSON.stringify(data))
   localStorage.setItem('miban-school.v1',JSON.stringify({match:true,taken:true,explained:true}))
  },seed(cursor))
  body=source
  await reload();await wait('#dining[data-phase="order"]');await wait(wind)
  await tap('#dnAct');await wait('#dining[data-phase="prep"]')
  const hint=await text('#dnHint')
  const foods=(await one('#dnPrep button').allTextContents()).map(s=>s.trim()).filter(x=>hint.includes(x))
  assert.equal(foods.length,2)
  await one('#dnPrep button').filter({hasText:foods[0]}).tap()
  const guest=await queued()
  assert.match(guest,/^[0-3]$/)
  await tap('#dnPlay');await wait('#route')
  if(active)await exchange()
  const old=await state(),meter=await text('#moveMeter'),grid=await cells(),order=await text('#order')
  assert.equal(old.route.span,300);assert.equal(old.route.cursor,cursor)
  assert.equal(old.route.best.length,Math.min(300,cursor))
  assert.equal(old.challenge.used,Number(active))
  assert.equal(grid.length,25)
  assert.ok(old.dining.seats[0].picked>0)
  assert.equal(old.merchant.hold[0].who,1)
  assert.equal(old.merchant.xp[1],12)
  assert.equal(old.mido.job,'counter');assert.equal(old.mido.lili,'guard');assert.ok(old.mido.joined)
  assert.equal(old.cozyRoom.items[1][1],46)
  assert.equal(old.seasons.wear,4)
  await shot('150')
  body=html
  await reload();await wait('#dining[data-phase="prep"]')
  assert.equal(p.url(),site)
  await wait(wind);assert.equal(await queued(),guest)
  const upgraded=await state()
  assert.ok(upgraded.umbrella&&upgraded.rainHome,'未载入雨季终版')
  const hold=active&&cursor>=300
  assert.equal(upgraded.route.span,hold?300:400)
  for(const key of ['coins','orders','dining','merchant','mido','regulars','dispatch','cozyRoom','seasons','match','progress','home','daybook']){
   assert.deepEqual(upgraded[key],old[key],tag+' 迁移 '+key)
  }
  // 采集顺序在重载后会被关表顺序替代。对比格号集合，仍能发现任一格丢失或重复。
  for(const key of ['picked','touched','cleared']){
   const sorted=a=>a.slice().sort((x,y)=>x-y)
   assert.deepEqual(sorted(upgraded.route[key]),sorted(old.route[key]),tag+' 迁移 '+key)
  }
  for(const key of ['frontier','cursor','stars','best','help']){
   assert.deepEqual(upgraded.route[key],old.route[key],tag+' 迁移 '+key)
  }
  await shot('155-堂食')
  await tap('#townEntry');await tap('#townHome');await wait('#czScene')
  assert.equal(await one('.czPiece[data-item="1"]').evaluate(e=>parseInt(e.style.left)),46)
  await tap('#czExit');await tap('#townExit')
  await tap('#dnPlay');await wait('#route')
  const live=await state()
  if(active){
   assert.deepEqual(live.challenge,old.challenge)
   assert.deepEqual(live.route.mission,old.route.mission)
   assert.equal(await text('#moveMeter'),meter)
   assert.equal(await text('#order'),order)
   assert.deepEqual(await cells(),grid)
  }else {
   assert.equal(await one('#square .rainKnob').count(),1)
   assert.equal(live.route.cursor,300)
   assert.equal(live.challenge.used,0)
   assert.match(await text('#route'),/301/)
  }
  await shot('155-续盘')
  await exchange()
  const progressed=await state()
  assert.equal(progressed.challenge.used,old.challenge.used+1)
  assert.notDeepEqual(progressed.match.board,old.match.board)
  assert.deepEqual(progressed.route.best,old.route.best)
  // 完成原单，确认 300 后的旧循环交单时接第一个未玩关。偶发失败按界面提供的免费重试继续。
  for(let n=0;n<85;n++){
   if(await one('#more').isVisible())break
   if(await one('#retryOrder').isVisible())await tap('#retryOrder')
   await exchange()
  }
  await wait('#more')
  const paid=await state()
  assert.equal(paid.orders,cursor+1)
  assert.equal(paid.route.span,400)
  assert.equal(paid.route.cursor,hold?300:cursor+1)
  assert.equal(paid.route.frontier,paid.route.cursor)
  for(let i=0;i<old.route.best.length;i++)assert.ok(paid.route.best[i]>=old.route.best[i])
  await tap('#more')
  if(paid.route.cursor===300)assert.equal(await one('#square .rainKnob').count(),1)
  await shot('155-交单')
  await reload();await wait('#dining[data-phase="prep"]');await wait(wind)
  const kept=await state()
  assert.deepEqual(kept.route.best,paid.route.best)
  assert.deepEqual(kept.dining,old.dining)
  assert.equal(await queued(),guest)
  await one('#dnPrep button').filter({hasText:foods[1]}).tap()
  await wait('#dining[data-phase="ready"]');await tap('#dnAct');await wait('#dining[data-phase="bill"]');await tap('#dnAct')
  await wait('#dining[data-phase="order"]')
  const done=await state()
  assert.equal(done.dining.served,old.dining.served+1)
  assert.equal(done.dining.seats[0].guest,Number(guest))
  assert.equal(done.merchant.hold[0],null)
  assert.equal(done.merchant.xp[1],13)
  assert.deepEqual(done.cozyRoom,old.cozyRoom);assert.deepEqual(done.seasons,old.seasons)
  assert.deepEqual(errors,[])
  console.log('PASS',agent,tag,meter.trim(),'→ 第'+(paid.route.cursor+1)+'关，候位入座，暖阁、帮手、风铃保留')
 }catch(e){
  await shot('失败')
  console.error(tag,errors)
  throw e
 }finally{await ctx.close()}
}
async function run(){
 const html=fs.readFileSync(target.startsWith('file:')?fileURLToPath(target):target)
 if(out)fs.mkdirSync(out,{recursive:true})
 const browser=await(wk?webkit.launch({headless:true}):chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']}))
 try{
  for(const [cursor,active] of [[249,true],[299,true],[300,false],[304,true]])await check(browser,html,cursor,active)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
