// 实际点按摆摊，试三种价格、打烊后复读、日界和堂食双限额。
'use strict'
const assert=require('node:assert/strict'),pw=require('playwright-core'),play=require('./umbrella.cjs')
async function mochi(p,ui){
 const {tap,state,rack}=ui
 await rack();await tap('#rainPound');await tap('#pdPlay');await tap('#pdMode')
 for(let i=0;i<3;i++){await tap('[data-pd-ball="0"]');await tap('#pdHit')}
 await p.locator('#pdPrize').waitFor()
 await tap('#pdExit');assert.deepEqual((await state()).pound.box,[1,0])
}
async function run(){
 const wk=process.env.BROWSER==='webkit',b=await(wk?pw.webkit.launch({headless:true}):pw.chromium.launch({channel:'chrome',headless:true}))
 try{
 const p=await b.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},reducedMotion:process.env.REDUCED==='1'?'reduce':'no-preference',hasTouch:true,isMobile:true})
 p.setDefaultTimeout(12500)
 const ui=play(p,process.env.EVIDENCE),{go,tap,q,txt,snap,state,rack,serve,phase,start,fill,closeMeal,errors}=ui
 const stall=async()=>{await rack();await tap('#rainStall')}
 const shoot=async label=>{
  const dims=await q('#page').evaluate(e=>[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])
  console.log(label,dims)
  await snap(label);assert(dims[0]<=1)
 }
 const finish=async (n=6,from=0)=>{for(let i=from;i<n;i++)await tap('#rsFill'+(i<4?i%2:1));await tap('#rsServe')}
 await go()
 await tap('#townEntry');await tap('#townBusiness');await tap('#mcTab2');await shoot('掌柜')
 await tap('#mcStall');assert(await q('#rsCheck').isDisabled());await tap('#rsBack');await tap('#mcExit')
 await stall();await tap('#rsG1');await tap('#rsG2');await shoot('预订')
 const empty=await state()
 for(const k of [0,2,1]){
  await tap('#rsP'+k);await tap('#rsTrial');await tap('#rsH1');await tap('#rsStart')
  await tap('#rsFill1');assert.equal((await state()).rainStall.open.step,0)
  for(let i=0;i<(k?6:4);i++)await tap('#rsFill'+(i<4?i%2:k-1))
  await tap('#rsServe')
  await tap(k===1?'#rsStaff':'#rsSettle')
  assert.match(await txt('#rsNet'),new RegExp('净赚 '+[16,10,24][k]+' 文'))
  assert.equal((await state()).coins,empty.coins)
  if(k===1)await shoot('余货')
  await tap('#rsEdit')
 }
 await tap('#rsExit')
 await mochi(p,ui)
 await serve();await start();await fill(true)
 const before=await state()
 await stall();await tap('#rsG2');await tap('#rsP2');await tap('#rsCheck');await tap('#rsTaste0')
 await shoot('备料');await tap('#rsEdit');assert.deepEqual(await state(),before)
 await tap('#rsCheck');await tap('#rsTaste0');await tap('#rsStart');await shoot('招待')
 await tap('#rsFill0');await tap('#rsFill1');await tap('#rsExit')
 const paid=await state()
 assert.equal(paid.coins,before.coins-14);assert.deepEqual(paid.pound.box,[0,0])
 await p.reload({timeout:90000});await phase('prep')
 await stall();assert.deepEqual((await state()).rainStall,paid.rainStall)
 await shoot('接摊');await finish(6,2);await tap('#rsExit')
 await p.reload({timeout:90000});await phase('prep');await stall();await tap('#rsSettle')
 await shoot('实账')
 const done=await state()
 assert.equal(done.coins,before.coins+24)
 for(const f of ['dining','market','merchant','daybook'])assert.deepEqual(done[f],before[f])
 await tap('#rsEdit');assert(await q('#rsCheck').isDisabled());await tap('#rsBook');await tap('#rsExit')
 assert.equal((await state()).coins,done.coins)
 await tap('#townEntry')
 for(let i=0;i<4;i++)await tap('#townRest')
 await tap('#townExit');await stall()
 assert(await q('#rsCheck').isDisabled());assert.match(await txt('#rs'),/先结清/)
 await tap('#rsExit');await fill();await closeMeal()
 await stall();assert(await q('#rsCheck').isEnabled());await tap('#rsExit')
 await tap('#dnEvents');await tap('#dnMarket');await tap('#mdBack')
 // 再用已扩建的专用测试档交错摆两种摊。不改玩家存档。
 if(process.env.BOTH){
  const old=await state()
  const reopen=async data=>{await p.evaluate(d=>localStorage.setItem('miban-shop.v1',JSON.stringify(d)),data);await p.reload();await phase('order')}
  await reopen({...old,orders:5,coins:5,mido:{...old.mido,level:1,job:'counter',joined:true}})
  await stall();assert.match(await txt('#rs'),/还差 5 文/);await tap('#rsExit')
  await reopen({...await state(),coins:180});await start();await fill(true)
  await tap('#dnEvents');await tap('#dnMarket');await tap('#nmPlay');await p.waitForTimeout(370);await tap('#nmPause');await tap('#nmBack')
  const locked=await state()
  assert(locked.market.run);assert.equal(locked.dining.seats.length,2)
  await stall();await tap('#rsP2');await tap('#rsCheck');await tap('#rsH2');await tap('#rsStart')
  for(let j=0;j<3;j++)await tap('#rsHelp')
  await tap('#rsServe');await tap('#rsHome');await shoot('送到小家');await tap('#rsExit')
  const end=await state()
  for(const field of ['dining','market','merchant','mido'])assert.deepEqual(locked[field],end[field])
  assert.equal(end.coins,198)
  await tap('#dnEvents');await tap('#dnMarket');await q('#nmMarket[data-mode="pause"]').waitFor();await tap('#nmBack')
  console.log('PASS 余额不足、两桌锁单、复开晚市、米兜装盒、余货带回小家')
 }
 assert.deepEqual(errors,[])
 console.log('PASS 小摊三次试算 16、24、10，食盒、半份堂食、装盒和收钱前重开、歇到明天、菜单与晚市')
 }finally{await b.close()}
}
module.exports=mochi
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
