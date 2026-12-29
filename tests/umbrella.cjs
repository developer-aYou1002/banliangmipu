// node tests/umbrella.cjs [页面路径或网址]。独立空档，仅点界面，读档作断言。
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),pw=require('playwright-core')
const file=process.argv[2]||path.resolve(__dirname,'../桃夭/半两米铺.html')
const url=/^https?:/.test(file)?file:pathToFileURL(path.resolve(file)).href
function play(p,dir){
 p.setDefaultTimeout(12000)
 const errors=[],q=x=>p.locator(x),tap=x=>q(x).tap(),txt=x=>q(x).innerText()
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const snap=async name=>{if(dir){fs.mkdirSync(dir,{recursive:true});await p.waitForTimeout(620);await p.screenshot({path:path.join(dir,name+'.png')})}}
 const phase=x=>q('#dining[data-phase="'+x+'"]').waitFor()
 const go=async()=>{await p.goto(url,{timeout:100000});await phase('order')}
 const act=()=>tap('#dnAct'),start=async()=>{await act();await phase('prep')}
 const rack=()=>tap('#dnUmbrella')
 async function fill(half=false){
  const need=await txt('#dnHint')
  for(const title of await q('#dnPrep button').allTextContents()){
   const item=q('#dnPrep button').filter({hasText:title.trim()})
   if(need.includes(title.trim())&&await item.isEnabled()){
    await item.tap()
    if(half)return
   }
  }
  await phase('ready')
 }
 async function closeMeal(){await act();await phase('bill');await act();await phase('order')}
 async function serve(){await start();await fill();await closeMeal()}
 async function borrow(i=1){
  await rack();await tap(i===1?'#ysCat':'#ysBird');await tap('#ysGive');await tap('#ysExit')
 }
 return {q,tap,txt,state,snap,phase,go,act,start,rack,fill,closeMeal,serve,borrow,errors}
}
async function run(){
 const wk=process.env.BROWSER==='webkit'
 const b=await(wk?pw.webkit.launch({headless:true}):pw.chromium.launch({channel:'chrome',headless:true}))
 try{
  for(const i of process.env.BOTH?[1,3]:[wk?3:1]){
   const p=await b.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},reducedMotion:process.env.REDUCED==='1'?'reduce':'no-preference',hasTouch:true,isMobile:true})
   const {q,tap,txt,state,snap,phase,go,start,rack,fill,closeMeal,serve,errors}=play(p,process.env.EVIDENCE)
   await go();await snap('开门');await rack();assert.equal(await q('#ysCat').count(),0)
   await tap('#ysExit');await serve();await start();await fill(true)
   const old=await state(),queued=await q('.dnQueue').getAttribute('data-guest')
   await snap('半单');await rack();await snap('借给谁');await tap('#ysExit')
   await rack();await tap('#ysCat');await tap('#ysBack');assert.equal((await state()).umbrella.first,-1)
   await tap(i===1?'#ysCat':'#ysBird');await snap('确认');await tap('#ysGive');await snap('等回信')
   assert.equal((await state()).umbrella.first,i)
   await tap('#ysTry');const knob=q('.rainKnob').first()
   const was=await knob.innerText();await knob.tap();assert.notEqual(await knob.innerText(),was)
   await snap('转向');await tap('#rBack');await tap('#ysExit')
   await p.reload({timeout:90000});await phase('prep')
   const back=await state()
   assert.deepEqual(back.dining,old.dining);assert.deepEqual(back.route,old.route)
   assert.equal(back.coins,old.coins);assert.equal(await q('.dnQueue').getAttribute('data-guest'),queued)
   await fill();await closeMeal();await snap('探头');await rack();await tap('#ysRead');await snap('捎话')
   await tap('#ysBack');await tap('#ysAlt');await tap('#ysExit');await p.reload({timeout:90000});await phase('order')
   const now=await state()
   assert.deepEqual(now.umbrella,{first:i,start:1,seen:3})
   assert.equal(now.dining.served,2);assert.equal(now.coins,42)
   assert.equal(now.dining.seats[0].guest,Number(queued))
   await tap('#townEntry');await tap('#townExit')
   assert.deepEqual(errors,[]);await p.close()
   console.log('PASS',wk?'WebKit':'Chrome',i===1?'小满':'阿翎','首单、暂缓、半单借伞、转向试学、续做、候位、回信、两条回看与首次选择')
  }
 }finally{await b.close()}
}
module.exports=play
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
