// node tests/rainy-view.cjs [页面]。使用独立的 299/300/399/400 关档，不应在已有游戏进度的上下文内运行。
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')
const wk=process.env.BROWSER==='webkit'
const file=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html'),dir=process.env.EVIDENCE
const url=/^(file:|https?:)/.test(file)?file:pathToFileURL(path.resolve(file)).href
async function run(){
 const b=await(wk?webkit.launch({headless:true}):chromium.launch({headless:true,channel:'chrome'}))
 const p=await b.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:wk?'reduce':'no-preference'})
 p.setDefaultTimeout(9200)
 const errors=[]
 p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
 const one=q=>p.locator(q),tap=q=>one(q).tap(),wait=q=>one(q).first().waitFor(),pause=n=>p.waitForTimeout(n)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const menu=()=>tap('#dnEvents'),rack=()=>tap('#dnUmbrella'),select=n=>tap('[data-bz="'+n+'"]')
 const shot=async label=>{
  if(dir){await pause(290);await p.screenshot({path:path.join(dir,label+'.png')})}
 }
 async function restore(n,street=false,sunny=false){
  await p.evaluate(({n,street,sunny})=>{
   const k='miban-shop.v1',s=JSON.parse(localStorage[k])
   s.orders=n;s.bazaar.street=street
   if(sunny)s.bazaar.sunny=true
   else delete s.bazaar.sunny
   Object.assign(s.route,{edition:4,span:400,cursor:n,frontier:n,best:Array(n).fill(3),stars:Array(n).fill(3),mission:null})
   localStorage[k]=JSON.stringify(s)
  },{n,street,sunny})
  await reload()
  assert.equal((await state()).route.frontier,n)
 }
 async function reload(){await p.reload({waitUntil:'domcontentloaded',timeout:90000});await wait('#dnUmbrella')}
 try{
  if(dir)fs.mkdirSync(dir,{recursive:true})
  await p.goto(url,{timeout:90000});await wait('#dining[data-phase=order]')
  await tap('#dnAct');await tap('#dnPrep button:has-text("蜜桃")')
  const pending=await state()
  await rack();await tap('#ysLessons');await shot('试学册')
  for(const n of [301,321,341,361,381,400]){
   await tap('#ysLevel'+n);await wait('#rBoard');await tap('#rBack')
  }
  await tap('#ysShelf')
  assert.deepEqual((await state()).dining,pending.dining)
  assert.deepEqual((await state()).route,pending.route)
  await tap('#ysLast');await wait('#rBoard');await shot('试学')
  assert(await one('#rBoard .rainKnob').count())
  await tap('#rBack');await tap('#ysExit')
  const base=await state()
  assert.equal(base.route.frontier,0);assert.equal(base.bazaar.sunny,undefined)
  await restore(299)
  await rack();assert.equal(await one('#ysLane').count(),0);await tap('#ysExit')
  await restore(300,true)
  await wait('.laneStrip .laneOn')
  await menu();await tap('#bzLane');assert.equal(await one('[data-bz=sunny]').count(),0)
  await select('toggle');assert.equal((await state()).bazaar.street,false)
  await restore(399,false,true)
  await rack();await tap('#ysLane')
  assert.equal(await one('[data-bz=sunny]').count(),0)
  await select('toggle');assert.equal((await state()).bazaar.street,true)
  assert.equal((await state()).bazaar.sunny,undefined)
  await restore(400,true,true)
  assert.equal(await one('.laneStrip .laneSunny').count(),0)
  await rack();await shot('伞架');await tap('#ysLane');await select('sunny')
  assert.equal(await one('#bz .laneSunny .lanePane').count(),100)
  await shot('预览');await select('back');await tap('#ysExit')
  assert.equal((await state()).bazaar.street,true)
  await menu();await tap('#bzLane');await select('sunny');await select('hang')
  await wait('.laneStrip .laneSunny')
  await reload();await wait('.laneStrip .laneSunny')
  await shot('店内')
  assert.equal((await state()).bazaar.street,false)
  assert.equal((await state()).bazaar.sunny,true)
  await rack();await tap('#ysLane');await select('night');await pause(2300);await shot('换夜景');await select('hang')
  await reload();await wait('.laneStrip .laneOn')
  assert.equal(await one('.laneStrip .laneSunny').count(),0)
  await rack();await tap('#ysLane');await select('day')
  await reload();assert.equal(await one('.laneStrip').count(),0)
  const final=await state()
  assert.equal(final.bazaar.street,false);assert.equal(final.bazaar.sunny,undefined)
  assert.equal(final.coins,base.coins);assert.deepEqual(final.dining,base.dining);assert.equal(final.route.frontier,400)
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome','末关试学、299/300/399/400 解锁、白天/夜景/雨过桃花巷切换、重开与半单')
 }catch(e){
  if(dir)await p.screenshot({path:path.join(dir,'失败.png')}).catch(()=>{})
  throw e
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
