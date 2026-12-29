// 从空档开店，只读存档作结算断言。node tests/merchant.cjs [页面路径或网址]。
// BROWSER=webkit 复验窄屏，MOTION=full 保留动画，LONG=1 做到 24 单金穗老字号。
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')
const input=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html')
const url=/^(file:|https?:)/.test(input)?input:pathToFileURL(path.resolve(input)).href
async function run(){
 const wk=process.env.BROWSER==='webkit',full=process.env.MOTION==='full',long=process.env.LONG==='1'
 const b=await(wk?webkit.launch({headless:true}):chromium.launch({channel:'chrome',headless:true}))
 const dir=process.env.EVIDENCE
 const p=await b.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:full?'no-preference':'reduce'})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.setDefaultTimeout(17000)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const el=q=>p.locator(q),tap=q=>el(q).tap(),act=()=>tap('#dnAct')
 const shot=async id=>{
  if(dir){
   fs.mkdirSync(dir,{recursive:true})
   await p.waitForTimeout(280)
   await p.screenshot({path:path.join(dir,id+'.png')})
  }
 }
 const phase=n=>el('#dining[data-phase="'+n+'"]').waitFor()
 const merchant=async()=>{await tap('#townEntry');await tap('#townBusiness');await el('#mc').waitFor()}
 const close=()=>tap('#mcExit')
 const fit=async()=>{
  await p.waitForTimeout(90)
  const size=await el('#page').evaluate(n=>[n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight])
  assert(size.every(x=>x<3),'窄屏页面溢出 '+size)
 }
 const buy=async(k,n=1)=>{
  await tap('#mcKind'+k)
  const s=await state()
  await tap(n===1?'#mcBuy':'#mcMulti')
  assert.deepEqual((await state()).merchant,s.merchant)
  await tap('#mcSpend')
  const a=await state(),shelf=a.merchant.stock[k]
  assert.equal(shelf.length,s.merchant.stock[k].length+n)
  assert.equal(a.coins,s.coins-n*shelf[shelf.length-1])
  assert.deepEqual(a.dining.seats,s.dining.seats)
  return a
 }
 const fill=async keep=>{
  await phase('prep')
  const h=await p.innerText('#dnHint')
  const choices=(await el('#dnPrep button').allTextContents()).map(x=>x.trim()).filter(x=>h.includes(x))
  assert(choices.length>0,h)
  for(const x of choices){
   await el('#dnPrep button').filter({hasText:x}).tap()
   if(keep)break
  }
 }
 const bill=async()=>{
  await phase('ready');await act();await phase('bill')
 }
 const charge=async()=>{
  const s=await state(),i=s.dining.active,r=s.merchant.hold[i],extra=r?.extra||0
  const amount=18+s.mido.level*2+extra
  assert((await p.innerText('#dnHint')).includes(amount+' 文'))
  await act();await phase('order')
  const a=await state()
  assert.equal(a.coins-s.coins,amount)
  assert.equal(a.dining.served,s.dining.served+1)
  assert.equal(a.merchant.hold[i],null)
  assert.equal(a.merchant.net-s.merchant.net,r?r.extra-r.paid:0)
  assert.equal(a.merchant.xp[1]-s.merchant.xp[1],r?1:0)
  assert.deepEqual(a.merchant.stock,s.merchant.stock)
  console.log('堂食',a.dining.served,'添香',a.merchant.xp[1],'餐费',amount,'余额',a.coins)
 }
 const upgrade=async n=>{
  await merchant();await tap('#mcTab2')
  const before=await state()
  await tap('#mcBuild');await tap('#mcCancel')
  assert.deepEqual((await state()).merchant,before.merchant)
  await tap('#mcBuild');await tap('#mcSpend')
  const a=await state()
  assert.equal(a.merchant.rank,n)
  assert.equal(before.coins-a.coins,[0,24,80,180][n])
  await fit();await shot('升级'+n);await close()
  assert.equal(await el('#dining .dnTop strong').getAttribute('data-merch'),String(n))
  await shot('门头'+n)
 }
 try{
  await p.goto(url,{timeout:90000});await phase('order');await merchant();await fit()
  const start=await state()
  assert.equal(start.coins,6)
  await shot('开张');await tap('#mcTab1');await fit();await shot('带徒')
  await tap('#mcWho1');await tap('#mcTab0');await tap('#mcBuy');await tap('#mcCancel')
  assert.equal((await state()).coins,start.coins)
  await buy(0);await fit();await shot('首单进货')
  assert(await el('#mcMulti').isDisabled())
  await tap('#mcBack');await tap('#townRest');await tap('#townBusiness')
  await tap('#mcReturn');await tap('#mcSpend')
  assert.equal((await state()).coins,6,'退货按原价，时辰变化不套利')
  await buy(0);await close();await act();await fill(true)
  const locked=await state()
  assert.equal(locked.merchant.hold[0].extra,8)
  assert.equal(locked.merchant.stock[0].length,0)
  await p.reload();await phase('prep')
  assert.deepEqual((await state()).merchant,locked.merchant,'半份食材重开不改价')
  await merchant();await tap('#mcAuto');await close()
  await act();await tap('#frBack')
  await fill(false);await bill();await shot('锁单')
  await p.reload();await phase('bill')
  assert.deepEqual((await state()).merchant.hold,locked.merchant.hold)
  await charge()
  await merchant();await buy(2,3)
  assert(await el('#mcBuy').isDisabled())
  await close();await act();await fill(false);await bill();await charge()
  assert.equal((await state()).merchant.stock[2].length,3,'暂停不耗货')
  await merchant();await tap('#mcAuto');await close()
  for(let i=0;i<2;i++){await act();await fill(false);await bill();await charge()}
  await upgrade(1)
  await merchant();await tap('#mcTab1');assert.match(await el('#mcWho1').innerText(),/熟手/);await close()
  await act();await fill(false);await bill();await charge()
  await merchant();await buy(2,3);await close()
  await act();await fill(false);await bill();await charge()
  await act();await fill(true)
  const half=await state()
  assert.equal(half.merchant.hold[0].extra,7)
  await tap('#dnShop');await tap('#mdExpand');await tap('#mdBack')
  await tap('[data-seat="1"]');await phase('order');await act();await fill(false);await bill()
  const dual=await state()
  assert.deepEqual(dual.merchant.hold[0],half.merchant.hold[0])
  assert.equal(dual.merchant.hold[1].extra,7)
  await p.reload();await phase('bill')
  assert.deepEqual((await state()).merchant,dual.merchant)
  await charge()
  await tap('[data-seat="0"]');await phase('prep')
  assert.deepEqual((await state()).merchant.hold[0],half.merchant.hold[0])
  await fill(false);await bill();await charge()
  assert.equal((await state()).merchant.xp[1],7)
  if(long){
   for(let n=8;n<=24;n++){
    await merchant();await buy(2);await close()
    await act();await fill(false);await bill();await charge()
    if(n===10||n===24)await upgrade(n===10?2:3)
   }
  }
  await tap('#dnHome');await tap('#restoreYard');await phase('order')
  assert.equal((await state()).merchant.xp[1],long?24:7)
  await merchant();await tap('#mcTab2');await shot('账本')
  if(!long)assert.match(await el('#mcBuild').innerText(),/3 单添香.*17 文/)
  await close()
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome',full?'完整动画':'减少动态','进退货、换时辰、带徒、锁价、加菜、扩建、双桌错峰收钱、续玩')
 }catch(err){
  await shot('失败位置')
  console.error(errors,err)
  process.exitCode=1
 }finally{await b.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
