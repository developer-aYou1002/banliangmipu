// node tests/stroll.cjs [游戏入口或网址] [截图目录]。BROWSER=webkit、REDUCED=1 可换内核和动画偏好。
// 只读进度，开新档按实际界面进行一次中途离店、同一时段重进、四家帮忙和下一时段再访。
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),{chromium,webkit}=require('playwright-core')
async function run(){
 const wk=process.env.BROWSER==='webkit',low=process.env.REDUCED==='1'
 const file=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html')
 const dest=process.argv[3]||process.env.EVIDENCE
 if(dest)fs.mkdirSync(dest,{recursive:true})
 const b=await(wk?webkit.launch():chromium.launch({channel:'chrome'}))
 const page=await b.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:low?'reduce':'no-preference'})
 const errors=[],at=q=>page.locator(q),tap=q=>at(q).tap(),txt=q=>at(q).innerText()
 const state=()=>page.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const phase=n=>at('#dining[data-phase="'+n+'"]').waitFor()
 const open=async()=>{await tap('#townEntry');await tap('#townStroll');await at('#swLane').waitFor()}
 const shot=async name=>{
  await page.waitForTimeout(low?80:760)
  assert.ok(await at('#swLane').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'巷子内容超宽')
  if(dest)await page.screenshot({path:path.join(dest,name+'.png')})
 }
 const go=i=>tap('#swStops [data-stop="'+i+'"]')
 const card=i=>tap('[data-card="'+i+'"]')
 async function complete(i){
  await tap('#swWork')
  const title=await txt('.swPrompt')
  const options=await at('[data-card]').allTextContents()
  let seq
  if(i===2){
   const goal=Number(title.match(/(\d+) 斤/)[1])
   seq=goal===3?[0,1]:goal===4?[0,2]:[1,2]
  }else{
   seq=options.map((label,index)=>[title.indexOf(label),index]).filter(row=>row[0]!==-1).sort((a,b)=>a[0]-b[0]).map(row=>row[1])
  }
  assert.equal(seq.length,2)
  if(i===0){
   await card(seq[1]);await card(seq[0])
   assert.match(await txt('.swHelp'),/再来/)
   assert.equal((await state()).stroll.done,0)
   await card(seq[1]);await tap('#swUndo')
  }
  await card(seq[0]);await card(seq[1])
  await at('.swAgain').waitFor()
 }
 try{
  page.setDefaultTimeout(13000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(/^(https?:|file:)/.test(file)?file:pathToFileURL(path.resolve(file)).href,{timeout:90000})
  await phase('order');await tap('#dnAct');await phase('prep')
  const picks=(await at('#dnPrep button').allTextContents()).map(x=>x.trim())
  const hint=await txt('#dnHint'),foods=picks.filter(x=>hint.includes(x))
  assert.equal(foods.length,2)
  const add=x=>at('#dnPrep button').filter({hasText:x}).tap()
  await add(foods[0])
  const half=await state()
  await open();await shot('花铺')
  await complete(0);await shot('首章')
  await tap('#swFind');assert.equal(await at('.swFresh').count(),2);await shot('巷口偶遇');await tap('[data-answer="1"]')
  const met=await state()
  assert.ok(met.stroll.album>0)
  await tap('#swResume');await tap('#swHome')
  await page.reload({timeout:90000});await phase('prep');await open()
  assert.deepEqual((await state()).stroll,met.stroll)
  assert.equal(await at('#swWork').count(),0)
  await tap('#swFind');assert.equal(await at('[data-answer]').count(),0)
  for(const i of [1,2,3]){await go(i);await complete(i);await shot('盖章'+i)}
  await tap('#swAlbum');await shot('逛巷簿')
  assert.equal(await at('.swMissing').count(),0)
  const end=await state()
  assert.deepEqual(end.stroll.visits,[1,1,1,1])
  assert.deepEqual(end.dining.seats,half.dining.seats)
  assert.equal(end.coins,half.coins)
  assert.deepEqual(end.farm.favor,half.farm.favor.map(n=>n+1))
  for(const [k,n] of Object.entries({rice:1,yam:2,leaf:1}))assert.equal(end.farm.produce[k],half.farm.produce[k]+n)
  await tap('#swResume');await tap('#swBack');await tap('#townRest');await tap('#townStroll')
  await shot('再访')
  assert.equal((await state()).stroll.tick,end.stroll.tick+1)
  assert.equal((await state()).stroll.done,0)
  await complete(3)
  const again=await state()
  assert.deepEqual(again.stroll.visits,[1,1,1,2])
  assert.deepEqual(again.farm,end.farm)
  await tap('#swBack');await tap('#townExit')
  assert.deepEqual((await state()).dining.seats,half.dining.seats)
  await add(foods[1]);await phase('ready');await tap('#dnAct');await phase('bill')
  await tap('#dnAct');await phase('order')
  assert.equal((await state()).dining.served,half.dining.served+1)
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome',low?'减少动态':'全动画','半单离店、四章、偶遇、换时辰、重访不刷奖励、续单收款')
 }catch(e){
  if(dest)await page.screenshot({path:path.join(dest,'失败.png')})
  throw e
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
