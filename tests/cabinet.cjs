// node tests/cabinet.cjs [试玩网址或单文件]。BROWSER=webkit 测窄屏，EVIDENCE 可保存截图。
// 全程在独立空档里点按，不改写存档或直接调用结算。
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright-core')
const play=require('./umbrella.cjs')

async function run(){
 const wk=process.env.BROWSER==='webkit'
 const browser=await(wk?webkit.launch({headless:true}):chromium.launch({channel:'chrome',headless:true}))
 try{
  const page=await browser.newPage({
   viewport:wk?{width:320,height:568}:{width:390,height:844},
   isMobile:true,hasTouch:true,reducedMotion:process.env.REDUCED==='0'?'no-preference':'reduce'
  })
  const {go,q,tap,state,snap,phase,act,errors}=play(page,process.env.EVIDENCE)
  const reopen=async step=>{await page.reload({timeout:100000});await phase(step)}
  const kitchen=async()=>{await tap('#dnPlay');await tap('[data-game="1"]')}
  const pick=k=>q('.mg-cell[data-key="'+k+'"]:not([aria-pressed=true])').first().tap()
  const mix=async(a,b=a)=>{await pick(a);await pick(b)}
  const batch=async k=>{await tap('#mgShelf [data-buy="'+k+'"]');await mix(k)}
  const plate=async()=>{await tap('#dnSnack');await tap('#snPlate');await phase('ready')}
  const pier=i=>tap('.rvMap [data-pier="'+i+'"]')
  const checkTray=async()=>{
   const s=await state()
   assert.equal(s.dining.seats[0].snack,'green')
   assert.equal(s.sweets.stock.green,0)
   assert.equal(s.sweets.sold.green,0)
   assert.equal(s.coins,3,'上菜前不能收钱')
  }

  await go();await kitchen()
  assert.equal((await state()).sweets.keep,false)
  await tap('#recipe');await tap('#mgKeep')
  assert.equal((await state()).sweets.keep,true)
  await snap('先存柜');await tap('[data-dish="green"]')
  await batch('leaf');await mix('teaDust','flour')
  await q('#mgShop').waitFor();await snap('青团入柜')
  const green=await state()
  assert.equal(green.coins,3)
  assert.equal(green.sweets.made.green,1)
  assert.equal(green.sweets.stock.green,1)
  assert.equal(green.sweets.sold.green,0)

  // 第一位客人小满。先退回再摆盘，在待上菜和待结账两个节点各重开一次。
  await tap('#mgShop');await phase('order');await snap('客人点单')
  await plate();await checkTray();await snap('青团上桌前')
  await tap('#snUndo');await phase('order')
  assert.deepEqual((await state()).sweets,green.sweets,'撤回只退一份')
  await plate();await reopen('ready');await checkTray()
  await act();await phase('bill');await snap('堂食结账')
  await reopen('bill')
  assert.equal((await state()).coins,3)
  await act();await phase('order')
  const settled=await state()
  assert.equal(settled.coins,24,'青团 9 文加堂食餐费 12 文')
  assert.equal(settled.dining.served,1)
  assert.equal(settled.sweets.stock.green,0)
  assert.equal(settled.sweets.served.green,1)
  assert.equal(settled.sweets.guests[1],1)
  assert.equal(settled.sweets.sold.green,0,'堂食不重复计给直接买家')

  // 出柜以后货物随船存储。撤单一次，再次装船后从已走到的码头续航。
  await kitchen();await tap('#recipe');await tap('[data-dish="iced"]')
  await batch('peach');await batch('leaf');await mix('peachJam','teaDust')
  await q('#mgShip').waitFor()
  const iced=await state()
  assert.equal(iced.coins,16)
  assert.equal(iced.sweets.made.iced,1)
  assert.equal(iced.sweets.stock.iced,1)
  assert.equal(iced.sweets.sold.iced,0)
  const sail=async()=>{
   await tap('[data-job="iced"]')
   assert.equal((await state()).sweets.stock.iced,1,'选单不扣库存')
   await tap('#dySail');await pier(3)
   const s=await state()
   assert.equal(s.ferry.packed,'iced')
   assert.equal(s.ferry.sailing,true)
   assert.deepEqual(s.ferry.path,[6,3])
   assert.equal(s.sweets.stock.iced,0)
   assert.equal(s.coins,16)
   return s.ferry
  }
  await tap('#mgShip');await snap('新品委托')
  const first=await sail()
  await tap('#dyPause');await tap('#dyRecall');await tap('#dyCancel')
  const returned=await state()
  assert.deepEqual(returned.sweets,iced.sweets,'撤单后冰茶回柜')
  assert.equal(returned.ferry.packed,'')
  assert.equal(returned.ferry.sent,0)
  assert.equal(returned.coins,16)
  await reopen('order');await kitchen();await tap('#dyDockButton')
  const second=await sail()
  assert.notEqual(second.nonce,first.nonce)
  await reopen('order');await kitchen();await tap('#dyDockButton')
  await tap('#dySail');await q('.rvHere[data-pier="3"]').waitFor()
  const resumed=await state()
  assert.deepEqual(resumed.ferry,second)
  assert.equal(resumed.sweets.stock.iced,0)
  assert.equal(resumed.coins,16)
  await snap('冰茶续航')
  for(const i of [4,7,8])await pier(i)
  await tap('.rvGo');await q('.dyReceipt').waitFor();await snap('冰茶送达')
  const paid=await state()
  assert.equal(paid.coins,30,'冰茶 10 文加外送 4 文')
  assert.equal(paid.ferry.sent,1)
  assert.equal(paid.ferry.packed,'')
  assert.equal(paid.ferry.order,'')
  assert.equal(paid.sweets.stock.iced,0)
  assert.equal(paid.sweets.sold.iced,1)
  assert.equal(paid.sweets.served.iced,0)
  assert.equal(paid.sweets.made.iced,1)
  assert.deepEqual(paid.dining.seats,settled.dining.seats,'送货不改原桌')
  await reopen('order')
  const back=await state()
  assert.deepEqual(back.sweets,paid.sweets)
  assert.equal(back.coins,paid.coins)
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome','青团入柜、摆盘撤回、堂食重开、冰茶退货、续航送达与收款')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
