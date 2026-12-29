// node tests/friendships.cjs [游戏页面或网址] [截图目录]
// BROWSER=chrome|webkit，REDUCED=1 可复测减少动态。每次从空白浏览器开始，只读存档，所有操作都通过界面。
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')
const {BROWSER='chrome',REDUCED,EVIDENCE}=process.env
const wk=BROWSER==='webkit',reduced=REDUCED==='1'
const [, ,source=path.join(__dirname,'../桃夭/半两米铺.html'),out=EVIDENCE]=process.argv
const url=/^(file:|https?:)/.test(source)?source:pathToFileURL(path.resolve(source)).href
const dir=out&&path.resolve(out,BROWSER,reduced?'静态':'动画')
async function run(){
 const browser=await(wk?webkit.launch():chromium.launch({channel:'chrome'}))
 const p=await browser.newPage({
  viewport:wk?{width:320,height:568}:{width:390,height:844},
  isMobile:true,hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'
 })
 const one=q=>p.locator(q),tap=q=>one(q).tap(),wait=q=>one(q).waitFor({state:'attached'})
 const phase=n=>wait('#dining[data-phase="'+n+'"]')
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
 const shot=label=>dir&&p.screenshot({path:path.join(dir,label+'.png')})
 const errors=[]
 const pair=(s,key)=>s.friendships.pairs[key]||{talk:0,share:0,dates:0}
 const reload=async n=>{await p.reload({waitUntil:'domcontentloaded'});await phase(n)}
 const guestIDs=async()=>{
  const s=await state()
  assert.equal(s.dining.seats.length,1)
  return [s.dining.seats[0].guest,Number(await one('.dnQueue').getAttribute('data-guest'))]
 }
 // 先看到说话的街坊，等另一位接话。刷新、来回切换和连续点击都不应算下一轮。
 const exchange=async (kind,onFirst)=>{
  const bubble='#dining[data-friends="'+kind+'"] .dnChat'
  await wait(bubble+'[data-side]')
  const side=Number(await one(bubble).getAttribute('data-side'))
  const first=await one(bubble+' b').textContent()
  if(onFirst)await onFirst(await state())
  await wait(bubble+'[data-side="'+(1-side)+'"]')
  assert.notEqual(await one(bubble+' b').textContent(),first)
 }
 async function order(keepHalf=false){
  await tap('#dnAct');await phase('prep')
  const hint=await one('#dnHint').innerText()
  const foods=(await one('#dnPrep button').allTextContents()).map(x=>x.trim()).filter(x=>hint.includes(x))
  assert.equal(foods.length,2,hint)
  const item=k=>one('#dnPrep button').filter({hasText:k})
  await item(foods[0]).tap()
  if(keepHalf){
   const half=await state()
   await reload('prep')
   assert.ok(await item(foods[0]).isDisabled())
   const again=await state()
   assert.deepEqual(again.dining.seats,half.dining.seats)
   assert.deepEqual(again.friendships,half.friendships)
  }
  await item(foods[1]).tap()
  await phase('ready')
  await tap('#dnAct')
  await phase('bill')
 }
 async function pay(){
  const before=await state()
  await tap('#dnAct')
  await phase('order')
  const after=await state()
  assert.equal(after.coins,before.coins+18)
  assert.equal(after.dining.served,before.dining.served+1)
  assert.deepEqual(after.farm.favor,before.farm.favor)
 }
 async function story(label,chapter){
  const before=await state()
  await tap('#bondLink')
  await wait('#bondBook')
  await shot(label+'关系簿')
  const cards=one('#bondBook [data-bond]')
  assert.equal(await cards.count(),6)
  // 320px 小屏也要一眼看清每对街坊的名字和好感，防止全局按钮样式把文字挤成竖排。
  const fit=await cards.evaluateAll(list=>list.every(card=>{
   const box=card.getBoundingClientRect()
   return [...card.querySelectorAll('strong,small')].every(el=>{
    const r=el.getBoundingClientRect()
    return r.left>=box.left-1&&r.right<=box.right+1&&r.height<parseFloat(getComputedStyle(el).fontSize)*2
   })
  }))
  assert.ok(fit,'关系卡文字挤到邻卡或纵向折行')
  if(chapter==='上'){
   await tap('[data-bond="03"]')
   assert.ok(await one('#bondRead').isDisabled(),'未见面的两人不能读故事')
   await tap('#bondBack')
  }
  await tap('[data-bond="12"]')
  await wait('#bondPage')
  await shot(label+'详情')
  assert.match(await one('#bondRead').innerText(),new RegExp(chapter+'篇'))
  await tap('#bondRead')
  const lines=new Set()
  for(let n=1;n<=4;n++){
   const step=await one('#bondText small').innerText()
   assert.ok(step.includes(chapter+'篇 '+n+' / 4'),step)
   lines.add(await one('#bondText p').innerText())
   if(chapter==='下'&&n===3)await wait('.bondScene[data-play="12"]')
   if(n===3)await shot(label+'故事')
   await tap('#bondNext')
  }
  assert.equal(lines.size,4)
  await wait('#bondRead')
  if(chapter==='下'){
   await tap('#bondEarlier')
   assert.match(await one('#bondText small').innerText(),/上篇/)
  }
  await tap('#bondBack')
  await wait('#bondBook')
  await tap('#bondClose')
  await one('#dialog').waitFor({state:'hidden'})
  const after=await state()
  assert.deepEqual(after.friendships,before.friendships)
  assert.deepEqual(after.dining,before.dining)
 }
 try{
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(e.message))
  if(dir)fs.mkdirSync(dir,{recursive:true})
  await p.goto(url,{timeout:90000})
  await phase('order')
  const initial=await state()
  const firstSeven=['12','23','03','01','12','23','13']
  for(const [n,tag] of firstSeven.entries()){
   const guests=await guestIDs()
   const key=guests.sort().join('')
   assert.equal(key,tag,'第 '+(n+1)+' 单')
   const before=await state()
   const a=pair(before,key)
   await exchange('meet',s=>{
    assert.deepEqual(pair(s,key),a,'听完头一句还不能加分')
    assert.equal(s.friendships.meeting.key,key)
    assert.equal(s.friendships.meeting.served,n)
   })
   const greeted=await state(),b=pair(greeted,key)
   assert.equal(b.talk,a.talk+1,key+' 两位都开口后才算一次')
   assert.equal(b.share,a.share)
   assert.equal(greeted.coins,before.coins)
   if(!n){
    await tap('.dnQueue');await exchange('chat')
    await reload('order');await exchange('meet')
    await tap('#dnHome');await tap('#restoreYard')
    await phase('order');await exchange('meet')
    assert.deepEqual((await state()).friendships,greeted.friendships)
    await shot('同轮重逢')
   }
   await order(!n)
   const bill=await state(),c=pair(bill,key)
   assert.equal(c.share,b.share+1)
   assert.equal(c.talk,b.talk)
   assert.equal(bill.coins,before.coins)
   if(!n){
    await reload('bill')
    assert.deepEqual((await state()).friendships,bill.friendships)
    await story('初识','上')
   }
   if(n===4){
    assert.equal(c.talk+2*c.share,6)
    assert.deepEqual(bill.friendships.line,[{key:'12',due:6}])
    await shot('第一次约饭')
   }
   if(n===5){
    assert.deepEqual(bill.friendships.line,[{key:'12',due:6},{key:'23',due:7}])
    await reload('bill')
    assert.deepEqual((await state()).friendships,bill.friendships)
   }
   await pay()
   console.log('已结单',n+1,key,c.talk,c.share)
  }
  await wait('#dining[data-date="12"]')
  assert.deepEqual((await guestIDs()).sort(),[1,2])
  const visit=await state()
  assert.equal(pair(visit,'12').dates,1)
  assert.equal(visit.friendships.meeting.date,true)
  assert.deepEqual(visit.friendships.line,[{key:'23',due:7}])
  await shot('两人赴约')
  assert.equal(visit.coins,initial.coins+7*18)
  await reload('order')
  await wait('#dining[data-date="12"]')
  const resumed=await state()
  assert.deepEqual(resumed.dining.seats,visit.dining.seats)
  assert.equal(pair(resumed,'12').dates,1)
  assert.deepEqual(resumed.friendships.line,visit.friendships.line)
  await exchange('meet')
  await wait('.bondToken[data-item="12"]')
  await shot('赴约对白')
  await story('赴约','下')
  await order()
  await pay()
  await wait('#dining[data-date="23"]')
  const end=await state()
  assert.equal(pair(end,'23').dates,1)
  assert.deepEqual(end.friendships.line,[])
  assert.equal(pair(end,'12').dates,1)
  assert.equal(end.coins,initial.coins+8*18)
  assert.equal(end.dining.served,8)
  await tap('#dnEvents');await tap('#dnBonds');await wait('#bondBook')
  await shot('入口回访')
  await tap('#bondClose')
  assert.deepEqual(errors,[])
  console.log('PASS',BROWSER,reduced?'减少动态':'普通动画','同轮防刷、半单续玩、分食、预约排队、赴约和故事')
 }catch(error){
  await shot('失败现场')
  const s=await state().catch(()=>null)
  console.error('进度',JSON.stringify(s?.friendships),JSON.stringify(s?.dining))
  throw error
 }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
