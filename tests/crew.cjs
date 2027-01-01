// node tests/crew.cjs [网页版、App 内的 game.html 或试玩网址]。只使用浏览器隔离存档。
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')

global.window={}
require('../桃夭/百味.js')
require('../桃夭/招牌铺.js');global.shopIdentity=window.shopIdentity
require('../桃夭/晚市.js');global.nightMarket=window.nightMarket
require('../桃夭/招牌.js')
global.specials=window.specials
new Function('window',fs.readFileSync(path.join(__dirname,'../桃夭/App/共享/backup.js'),'utf8')
  .replace('  const byId = id','  window.decode=decode;const byId = id'))(window)
const decode=data=>window.decode(JSON.stringify({game:'miban-shop',version:1,data}))

async function main(){
 const {BROWSER='chrome',MOTION,EVIDENCE}=process.env
 const input=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html')
 const url=/^(file:|https?:)/.test(input)?input:pathToFileURL(path.resolve(input)).href
 const browser=BROWSER==='webkit'?await webkit.launch():await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({
   viewport:BROWSER==='webkit'?{width:320,height:568}:{width:390,height:844},
   isMobile:true,hasTouch:true,reducedMotion:MOTION==='full'?'no-preference':'reduce'
  })
  p.setDefaultTimeout(9000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const snapshot=async(name,ms=330)=>{
   if(!EVIDENCE)return
   await p.waitForTimeout(ms)
   await p.screenshot({path:path.join(EVIDENCE,name+'.png')})
  }
  const state=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
  const restore=async s=>{
   await p.evaluate(v=>localStorage['miban-shop.v1']=JSON.stringify(v),s)
   await p.reload({timeout:60000})
  }
  const tap=q=>p.tap(q),phase=k=>p.waitForSelector('#dining[data-phase="'+k+'"]')
  const pick=k=>p.locator('#dnPrep button').filter({hasText:k}).tap()
  const act=()=>tap('#dnAct')
  const table=(i,k)=>p.waitForSelector('[data-seat="'+i+'"][data-phase="'+k+'"]')
  async function plan(post,lili){
   await tap('#dnShop')
   await tap('#mdCrew')
   if(post)await tap('[data-post="'+post+'"]')
   if(lili)await tap('[data-lili="'+lili+'"]')
   assert.ok(await p.locator('#page').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  }
  async function assign(post,lili){
   await plan(post,lili)
   await tap('#crApply')
   const m=(await state()).mido
   if(post)assert.equal(m.job,post)
   if(lili)assert.equal(m.lili,lili)
  }
  await p.goto(url,{timeout:60000})
  await phase('order')
  const old=await state()
  delete old.mido.lili
  await restore(decode(old))
  await phase('order')
  assert.equal((await state()).mido.lili,'rest')
  await plan(null,'guard')
  await tap('#crBack')
  await tap('#mdBack')
  assert.equal((await state()).mido.lili,'rest')
  await assign(null,'pick')
  await act()
  await phase('prep')
  await tap('button.crFruit')
  assert.equal((await state()).dining.seats[0].picked,1)
  await snapshot('栗栗备菜')
  await restore(decode(await state()))
  await phase('prep')
  assert.ok(await p.isDisabled('button.crFruit'))
  await pick('米粉')
  await phase('ready')
  await act()
  await phase('bill')
  await act()
  await phase('order')
  const duo=await state()
  assert.equal(duo.coins,old.coins+18)
  duo.orders=5
  duo.dispatch={sent:[1,2,1,1],pick:0}
  Object.assign(duo.mido,{joined:true,level:1,job:'help'})
  duo.dining.seats=[{guest:1,recipe:0,step:1,picked:0,miss:0,wrong:0},{guest:2,recipe:3,step:1,picked:0,miss:0,wrong:0}]
  duo.dining.next=3
  duo.regulars.special=0
  duo.creel.blue=1
  await restore(decode(duo))
  await phase('order')
  await plan('runner','guard')
  await snapshot('伙计分工')
  await tap('#crApply')
  await act()
  await phase('prep')
  await pick('蜜桃')
  await pick('茶叶')
  assert.match(await p.innerText('#dnHint'),/不扣星/)
  assert.equal((await state()).dining.seats[0].miss,0)
  await snapshot('栗栗验菜')
  const saved=await state()
  for(const k of ['inPlay','job','lili'])assert.throws(()=>decode({...saved,mido:{...saved.mido,[k]:'?'}}))
  await restore(decode(saved))
  await phase('prep')
  assert.ok(await p.locator('#dnPrep button').filter({hasText:'茶叶'}).isDisabled())
  await pick('红果')
  assert.equal((await state()).dining.seats[0].miss,1)
  await act()
  await tap('[data-fresh=blue]')
  await tap('#frOK')
  await pick('米粉')
  await tap('[data-seat="1"]')
  await act()
  await phase('prep')
  await pick('香米')
  await pick('鲜虾')
  await table(0,'ready')
  await table(1,'ready')
  assert.equal(await p.innerText('#dnRun'),'帮送 2 桌')
  await snapshot('两桌出锅')
  await tap('#dnRun')
  await p.waitForSelector('#dnHelper[data-welcome="pass"][data-toward="left"]')
  await p.waitForSelector('#dnHost[data-welcome="pass"][data-toward="right"]')
  if(MOTION==='full')await snapshot('合力送菜',1250)
  await table(0,'bill')
  await table(1,'bill')
  assert.match(await p.innerText('.side0 .dnTalk'),/谢谢米兜/)
  assert.doesNotMatch(await p.innerText('.side1 .dnTalk'),/米兜/)
  const justServed=await state()
  assert.equal(justServed.coins,duo.coins)
  assert.equal(justServed.creel.blue,0)
  await assign('counter','rest')
  assert.equal(await p.innerText('#dnCollect'),'代收 44 文')
  await tap('#dnCollect')
  await p.locator('#dnCollect').evaluate(btn=>btn.click())
  await phase('order')
  const paid=await state()
  assert.equal(paid.coins,duo.coins+44)
  assert.equal(paid.dining.served,duo.dining.served+2)
  assert.equal(paid.regulars.stamps[1],1)
  assert.equal(paid.farm.favor[1],duo.farm.favor[1]+1)
  await restore(decode(justServed))
  await phase('bill')
  await assign('rest','rest')
  assert.equal(await p.locator('#dnRun,#dnCollect,#dnHelper').count(),0)
  await act()
  assert.equal((await state()).coins,duo.coins+20)
  await tap('[data-seat="0"]')
  await act()
  assert.equal((await state()).coins,duo.coins+44)
  // 闯关已有进度时，堂食立即换班，闯关不能在清障后叠加另一份守柜收益。
  duo.progress={rice:1}
  await restore(decode(duo))
  await phase('order')
  await assign('counter','guard')
  assert.equal((await state()).mido.inPlay,'help')
  await restore(decode(await state()))
  await phase('order')
  assert.equal((await state()).mido.inPlay,'help')
  await assign('help','rest')
  assert.equal((await state()).mido.inPlay,undefined)
  const solo=await state()
  Object.assign(solo.mido,{level:0,job:'runner'})
  solo.dining.seats=[{guest:1,recipe:0,step:3,picked:0,miss:0,wrong:0}]
  solo.dining.active=0
  await restore(decode(solo))
  await phase('ready');await tap('#dnRun')
  if(MOTION==='full')await snapshot('早铺跑堂',620)
  await phase('bill');assert.equal((await state()).coins,solo.coins)
  await act();assert.equal((await state()).coins,solo.coins+18)
  assert.deepEqual(errors,[])
  console.log(BROWSER,'PASS 排班取消、栗栗帮拣与防错、加菜、双桌联送、代收与手动收款、停工、闯关锁岗、备份')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
