// node tests/seasons.cjs [页面路径或网址]。独立新档从正常界面过四季，读取存档核对奖励。
'use strict'
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),pw=require('playwright-core')
const file=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html')
async function run(){
 const wk=process.env.BROWSER==='webkit',dir=process.env.EVIDENCE
 const b=await(wk?pw.webkit.launch({headless:true}):pw.chromium.launch({channel:'chrome',headless:true}))
 try{
  const p=await b.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:process.env.REDUCED==='1'?'reduce':'no-preference'})
  p.setDefaultTimeout(13000)
  const errors=[],one=q=>p.locator(q),tap=q=>one(q).tap(),text=q=>one(q).innerText()
  const snap=async n=>{if(dir){fs.mkdirSync(dir,{recursive:true});await p.waitForTimeout(365);await p.screenshot({path:path.join(dir,n+'.png')})}}
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
  const phase=n=>one('#dining[data-phase="'+n+'"]').waitFor(),action=()=>tap('#dnAct')
  const piece=n=>tap('[data-piece="'+n+'"]')
  const open=async()=>{await tap('#townEntry');await tap('#townSeasons')}
  const skip=async()=>{await tap('#fcSkip');await tap('#fcGo')}
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await p.goto(/^https?:/.test(file)?file:pathToFileURL(path.resolve(file)).href,{timeout:90000})
  await phase('order');await action();await phase('prep')
  const foods=one('#dnPrep button')
  await foods.filter({hasText:'蜜桃'}).tap()
  const mid=await state(),queued=await one('.dnQueue').getAttribute('data-guest')
  await tap('#townEntry');await snap('巷口');await tap('#townSeasons')
  await tap('#fcSkip');await tap('#fcCancel');assert.equal((await state()).daybook.tick,0)
  for(let j=0;j<4;j++){
   if(j)await skip()
   assert.equal((await state()).daybook.tick,j*12)
   await snap(j+'节会')
   await tap('#fcStart');await tap('#fcHint');await snap(j+'提示')
   if(j===0){await piece(0);assert.match(await text('#fcTip'),/树上/)}
   await tap('#fcAgain')
   const moves=[[1,0,2],[1,2,6,10,11],[0,2],[0,3]][j]
   for(const n of moves)await piece(n)
   assert.equal(await text('[data-ending="0"]'),['留在花铺','装一片荷叶','留给晚归的人','挂在桥头'][j])
   await tap('[data-ending="0"]');await snap(j+'故事')
   assert.match(await text('#fcEnding'),[/壶里/,/露珠/,/热的/,/爪印/][j])
   assert.equal((await state()).seasons.stories[j],1)
   await tap('#fcShelf');await tap('[data-keepsake="'+j+'"]')
   if(j>0)await tap('#fcWear')
   assert.equal((await state()).seasons.wear,j)
   await tap('#fcExit');await snap(j+'挂在米铺')
   await open();assert.match(await text('#fcStart'),/珍藏/)
  }
  await tap('[data-fc-tab="2"]');await snap('手账')
  await tap('[data-fc-tab="0"]');await skip()
  assert.equal((await state()).daybook.tick,48)
  for(let j=0;j<4;j++){
   if(j)await skip()
   await tap('#fcBack');await tap('#townRest');await tap('#townSeasons')
   await tap('#fcStart')
   const alt=[[2,1,0],[4,8,9,10,11],[1,2,4],[1,4]][j]
   for(const k of alt)await piece(k)
   assert.match(await text('[data-ending="0"]'),/✓/)
   await tap('[data-ending="1"]')
   assert.match(await text('#fcEnding'),[/喷嚏/,/护送/,/满月/,/贺年信/][j])
   await tap('#fcShelf');await tap('[data-keepsake="'+j+'"]')
   assert.doesNotMatch(await text('#fcPage'),/undefined|再来一次/)
   await tap('#fcBack')
  }
  await tap('[data-fc-tab="2"]');await snap('八篇齐了')
  await tap('#fcExit')
  await p.reload({waitUntil:'domcontentloaded'});await phase('prep')
  const resumed=await state()
  assert.deepEqual(resumed.seasons.stories,[3,3,3,3])
  assert.equal(resumed.seasons.wear,3);assert.equal(resumed.coins,mid.coins)
  assert.deepEqual(resumed.dining,mid.dining)
  assert.equal(await one('.dnQueue').getAttribute('data-guest'),queued)
  await foods.filter({hasText:'米粉'}).tap();await phase('ready');await action();await phase('bill');await action();await phase('order')
  assert.equal((await state()).coins,24)
  await tap('#townEntry');await tap('#townStroll');await tap('#swBack')
  await tap('#townHome');await one('#czBar').waitFor()
  assert.deepEqual(errors,[])
  console.log('通过',wk?'WebKit':'Chrome','四节八个结局、取消换季、挂取节物、同段防重复、跨年半单、收18文、逛巷与暖阁')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
