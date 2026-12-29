// node tests/rainhome.cjs [页面文件或网址] [截图目录]。仅从触屏对话操作，用只读快照核对。
// BROWSER=webkit、REDUCED=1、PET=dog 可以复验小屏或另一只宠物。带剧情条件的旧档可另走两条回家路。
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')
const wk=process.env.BROWSER==='webkit',reduced=process.env.REDUCED==='1',pet=process.env.PET==='dog'?'dog':'cat'
const file=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html'),dir=process.argv[3]||process.env.EVIDENCE
const url=/^(file:|https?:)/.test(file)?file:pathToFileURL(path.resolve(file)).href
async function run(){
 const b=await(wk?webkit.launch({headless:true}):chromium.launch({headless:true,channel:'chrome'}))
 const p=await b.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:reduced?'reduce':'no-preference'})
 p.setDefaultTimeout(11000)
 const errors=[]
 p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
 const one=q=>p.locator(q),tap=q=>one(q).tap(),wait=q=>one(q).first().waitFor(),pause=n=>p.waitForTimeout(n)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const rain=async()=>(await state()).rainHome
 const btn=i=>'#rh'+i,act=i=>tap(btn(i)),pot=n=>'[data-basin="'+n+'"]'
 const shot=async label=>{
  if(dir){await pause(285);await p.screenshot({path:path.join(dir,label+'.png')})}
  if(await one('#rhPage').count())assert(await one('#page').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'横向溢出 '+label)
 }
 const yard=async()=>{
  await tap('#dnHome')
  if(await one('#skipLesson').isVisible())await tap('#skipLesson')
  await wait('#rainDoor')
 }
 const next=async()=>{
  await wait('#rhPots button:not(:disabled)')
  const mark=await one('.rhNow').innerText()
  if(mark==='歇')await act('Pause')
  else {assert.match(mark,/^[123]$/);await one('#rhPots button').nth(+mark-1).tap()}
 }
 try{
  if(dir)fs.mkdirSync(dir,{recursive:true})
  await p.goto(url,{timeout:90000})
  await wait('#dining[data-phase="order"]')
  await tap('#dnAct');await tap('#dnPrep button:has-text("蜜桃")')
  const queued=await state()
  await yard();await shot('00小家')
  await tap('#rainDoor');await shot('01没有宠物')
  await act('Final');await shot('02提示');await act('Task0')
  assert.match(await one('#rhLine').innerText(),/第一桌/)
  await act('Task1');await tap('#pdBack')
  await act('Task2');await tap('#rsBack')
  await act('Back')
  await act('Decor');await tap(pot(0));await tap(pot(2))
  await tap('[data-shelf="0"]');await tap('[data-shelf="3"]');await shot('03摆一摆');await act('Back')
  assert.deepEqual((await rain()).order,[0,1,2])
  await act('Decor');await tap(pot(0));await tap(pot(2))
  await tap('[data-shelf="0"]');await tap('[data-shelf="3"]');await act('Save')
  assert.deepEqual((await rain()).order,[2,1,0]);assert.deepEqual((await rain()).decor,[3,1,2,0])
  await act('Go');await pause(455);await shot('04看雨点')
  await act('Slow');await act('Mark');await act('Start')
  await tap(pot(2));assert.equal((await rain()).round.pos,0)
  await shot('05误触补救')
  await next();await act('Back');await act('Exit');await tap('#restoreYard')
  await p.reload();await wait('#dining[data-phase="prep"]')
  assert.deepEqual((await state()).dining,queued.dining)
  assert.equal((await rain()).round.pos,1)
  await yard();await tap('#cozyDoor');await tap('#czPet');await tap(pet==='dog'?'#czDog':'#czCat')
  await tap('#czBack');await tap('#czExit')
  await tap('#rainDoor');await shot('06宠物')
  await tap('[data-shelf="3"]');await pause(500);await shot('07小窝')
  await act('Go');await act('Slow');await act('Start')
  await next();await wait('#rhKeep');await act('Keep');await act('Back')
  await act('Window');await wait('#rhWindow:visible, #rhAgain:visible');await pause(720);await shot('08窗台留雨');await act('Back')
  await act('Levels');await shot('09雨声小笺');await tap('[data-rain="1"]')
  for(let i=1;i<12;i++){
   await act('Start')
   for(let turn=0;turn<10;turn++){
    await wait('#rhPots button:not(:disabled),#rhKeep')
    if(await one('#rhKeep').count())break
    await next()
   }
   await wait('#rhKeep')
   assert.equal((await rain()).done,i+1)
   if(i%4===3)await shot('通关'+(i+1))
   if(i!==11)await act('Next')
  }
  await act('Keep');await act('Decor')
  for(let i=0;i<3;i++)await act('Fav'+i)
  await shot('10三件新摆设');await act('Save')
  await act('Window');await pause(1570);await shot('11伙伴接雨');await act('Back')
  await act('Exit');await tap('#restoreYard');await p.reload()
  await wait('#dining[data-phase="prep"]')
  const after=await state()
  assert.deepEqual(after.dining,queued.dining);assert.equal(after.coins,queued.coins)
  assert.deepEqual(after.rainHome,{done:12,order:[2,1,0],decor:[3,1,2,0],styles:7,favorite:11,slow:false,marks:true,round:null,photos:[-1,-1],story:null})
  assert.equal(after.farm.pet,pet)
  await yard();await tap('#rainDoor');await shot('12重开')
  // 附加故事路线
  await act('Exit');await tap('#restoreYard')
  await tap('#dnPrep button:has-text("米粉")');await wait('#dining[data-phase="ready"]')
  await tap('#dnAct');await wait('#dining[data-phase="bill"]');await tap('#dnAct');await wait('#dining[data-phase="order"]')
  assert.equal((await state()).coins,queued.coins+18)
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome',pet,'接雨点 12 题、宠物、换位、窗台回放、摆设、半单与重开')
 }catch(e){
  if(dir)await p.screenshot({path:path.join(dir,'失败.png')}).catch(()=>{})
  throw e
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
