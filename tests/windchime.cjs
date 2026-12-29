// node tests/windchime.cjs [入口 HTML 或网址] [截图目录]。空档走四季风铃全程，仅通过界面操作，读档核对。
// BROWSER=webkit 用 320 × 568，默认 Chrome 390 × 844。MOTION=full 保留完整动画。
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium,webkit}=require('playwright-core')
const file=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html')
const url=/^(https?:|file:)/.test(file)?file:pathToFileURL(path.resolve(file)).href
const dir=process.argv[3]||process.env.EVIDENCE
async function run(){
 const wk=process.env.BROWSER==='webkit'
 const b=await(wk?webkit.launch({headless:true}):chromium.launch({channel:'chrome',headless:true}))
 const p=await b.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:process.env.MOTION==='full'?'no-preference':'reduce'})
 p.setDefaultTimeout(14000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const el=q=>p.locator(q),tap=q=>el(q).tap(),state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
 const phase=n=>el('#dining[data-phase="'+n+'"]').waitFor(),act=()=>tap('#dnAct')
 const shot=async name=>{
  if(!dir)return
  fs.mkdirSync(dir,{recursive:true})
  await p.waitForTimeout(320)
  await p.screenshot({path:path.join(dir,name+'.png')})
 }
 const club=async()=>{await tap('#townEntry');await tap('#townSeasons');await tap('[data-fc-tab="2"]')}
 const skip=async()=>{await tap('#fcSkip');await tap('#fcGo')}
 const reload=async()=>{await p.reload({timeout:90000});await phase('order')}
 const wind=el('#dining .fcCharm[aria-label="四季风铃"]')
 async function order(n){
  // 首单回款后，每回买满三份荷叶盏，连续四轮。
  if(n%3===1&&n<=10){
   await tap('#townEntry');await tap('#townBusiness')
   await tap('#mcKind2');await tap('#mcMulti');await tap('#mcSpend')
   assert.equal((await state()).merchant.stock[2].length,3)
   await tap('#mcExit')
  }
  await act();await phase('prep')
  const foods=el('#dnPrep button'),hint=await el('#dnHint').innerText()
  const menu=(await foods.allTextContents()).map(f=>f.trim()).filter(f=>hint.includes(f))
  assert.equal(menu.length,2,hint)
  for(const f of menu)await foods.filter({hasText:f}).tap()
  await phase('ready');await act();await phase('bill')
  const before=await state(),extra=before.merchant.hold[before.dining.active]?.extra||0
  await act();await phase('order')
  const now=await state()
  assert.equal(now.dining.served,n+1)
  assert.equal(now.coins-before.coins,18+before.mido.level*2+extra)
  assert.equal(now.merchant.xp[1],Math.min(n,12))
  if((n+1)%3===0)console.log('结账',n+1,'添香',now.merchant.xp[1],'余额',now.coins)
 }
 async function visit(i){
  await tap('#swStops [data-stop="'+i+'"]');await tap('#swWork')
  const title=await el('.swPrompt').innerText(),options=await el('[data-card]').allTextContents()
  let seq
  if(i===2){
   const goal=Number(title.match(/(\d+) 斤/)[1])
   seq=goal===3?[0,1]:goal===4?[0,2]:[1,2]
  }else{
   seq=options.map((label,index)=>[title.indexOf(label),index]).filter(row=>row[0]!==-1).sort((a,b)=>a[0]-b[0]).map(row=>row[1])
  }
  assert.equal(seq.length,2,title)
  for(const n of seq)await tap('[data-card="'+n+'"]')
  await el('.swAgain').waitFor()
 }
 try{
  await p.goto(url,{timeout:90000});await phase('order')
  await club()
  assert.equal((await state()).seasons.achieved,0)
  assert.equal(await el('#fcWear').count(),0)
  await tap('#fcExit')
  for(let n=0;n<18;n++)await order(n)
  const meals=await state()
  await tap('#townEntry')
  for(let pass=0;pass<2;pass++){
   if(pass)await tap('#townRest')
   await tap('#townStroll')
   for(let i=0;i<4;i++)await visit(i)
   await tap('#swBack')
   assert.deepEqual((await state()).stroll.visits,Array(4).fill(pass+1))
   console.log('街坊帮忙',4*(pass+1))
  }
  await tap('#townExit')
  await tap('#dnHome')
  if(await el('#skipLesson').isVisible())await tap('#skipLesson')
  await tap('[data-room="0"]');await tap('[data-pick="1"]');await p.waitForTimeout(500);await tap('#build')
  assert.equal((await state()).home.level,1)
  await tap('#cozyDoor')
  for(let i=0;i<4;i++){
   await tap('#czInvite');await tap('[data-czinvite="'+i+'"]')
   await tap('#czBring');await tap('#czYes')
   assert.equal((await state()).cozyRoom.visits[i],1)
   await tap('#czBack')
  }
  await tap('#czExit');await tap('#restoreYard');await phase('order')
  const home=await state()
  assert.equal(home.home.invites,4)
  assert.equal(home.coins,meals.coins-20)
  console.log('暖阁请客',home.home.invites,'余额',home.coins)
  await club()
  assert.equal((await state()).seasons.achieved,15)
  assert.equal(await el('#fcWear').count(),0,'集齐四章，还缺节物')
  await shot('01四枚章')
  await tap('[data-fc-tab="0"]')
  const year=(Math.floor(home.daybook.tick/48)+1)*48
  for(let j=Math.floor(home.daybook.tick/12)*12;j<year;j+=12)await skip()
  for(let j=0;j<4;j++){
   if(j)await skip()
   assert.equal((await state()).daybook.tick,year+12*j)
   await tap('#fcStart')
   for(const n of [[1,0,2],[1,2,6,10,11],[0,2],[0,3]][j])await tap('[data-piece="'+n+'"]')
   await tap('[data-ending="0"]')
   assert.equal((await state()).seasons.stories[j],1)
   await tap('#fcShelf');await tap('[data-keepsake="'+j+'"]')
   await tap('#fcExit');await club()
   assert.equal(await el('#fcWear').count(),j===3?1:0)
   if(j<3)await tap('[data-fc-tab="0"]')
  }
  await shot('02解锁四季风铃')
  assert.equal(await el('#fcWear').innerText(),'挂上风铃')
  await tap('#fcWear');await tap('#fcExit')
  await wind.waitFor()
  const worn=await state()
  assert.equal(worn.seasons.wear,4)
  assert.deepEqual(worn.seasons.stories,[1,1,1,1])
  assert.equal(worn.coins,home.coins)
  assert.deepEqual(worn.dining.seats,meals.dining.seats)
  await shot('03挂在米铺')
  await reload();await wind.waitFor();await shot('04重载米铺')
  assert.deepEqual((await state()).seasons,worn.seasons)
  await club()
  assert.equal(await el('#fcWear').innerText(),'收起风铃')
  await tap('#fcWear');await tap('#fcExit')
  assert.equal(await el('.fcCharm').count(),0)
  await reload();await shot('05收起重载')
  assert.equal(await el('.fcCharm').count(),0)
  const final=await state()
  assert.deepEqual(final.seasons,{...worn.seasons,wear:-1})
  assert.equal(final.coins,home.coins)
  assert.deepEqual(final.dining.seats,meals.dining.seats)
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome','18 堂食、12 添香、8 助人、4 请客、4 节物，挂上及收起风铃分别重载通过')
 }catch(e){
  await shot('失败').catch(()=>{})
  console.error(errors)
  throw e
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
