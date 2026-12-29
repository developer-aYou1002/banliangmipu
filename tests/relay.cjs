// 从开铺到三次交伞，全程使用普通触屏入口。node tests/relay.cjs [页面或网址]
'use strict'
const pw=require('playwright-core'),assert=require('node:assert/strict')
const play=require('./umbrella.cjs')
async function relay(p,dir,who=1){
 const {go,tap,q,state,errors,snap,serve,rack,borrow,phase,txt}=play(p,dir)
 await go();await serve();await borrow(who)
 await rack();await tap('#rainRelay');assert(await q('[data-relay="0"]').isDisabled())
 await tap('#ryBack');await tap('#ysExit');await serve()
 await rack();await tap('#ysRead');await tap('#ysBack')
 for(let j=0;j<3;j++){
  if(j===1){
   await tap('#ysExit');await tap('#bondLink');await tap('#ryBond')
   await tap('#ryBack');await tap('#ryBond')
  }else await tap('#rainRelay')
  const stop='[data-relay="'+j+'"]'
  await tap(stop);await snap(j+'上篇')
  const choice=(j+(who===1?0:1))%2
  await tap(choice?'#ryB':'#ryA');await tap('#ryClose')
  const before=await state()
  assert.equal(before.relay.path[j],choice)
  await p.reload({timeout:90000});await phase('order')
  await rack();await tap('#rainRelay');await tap(stop)
  assert.equal(await q('#ryDone').count(),0)
  await tap('#ryClose')
  if(!j){await tap('#townEntry');await tap('#townRest');await tap('#townExit')}
  await serve()
  const paid=await state()
  await rack();await tap('#rainRelay');await tap(stop)
  await q('.ryWho').first().tap();await snap(j+'下篇')
  if(j===1){
   await tap('#ryClose');await rack();await tap('#rainRelay');await tap(stop)
  }
  await tap('#ryDone');await snap(j+'交伞')
  await tap(stop);const original=await txt('#ryText')
  await tap('#rySwap');assert.notEqual(original,await txt('#ryText'))
  await tap('#ryFlip');await tap('#ryList');await tap('#ryClose')
  const now=await state()
  assert.equal(now.relay.finished,j+1);assert.equal(now.relay.path[j],choice)
  assert.deepEqual(now.friendships,paid.friendships);assert.equal(now.coins,paid.coins)
  assert.deepEqual(now.dining,paid.dining);assert.deepEqual(now.umbrella,before.umbrella)
  if(j<2)await rack()
 }
 await p.reload({timeout:90000});await phase('order')
 assert.equal((await state()).relay.finished,3)
 assert.deepEqual(errors,[])
 console.log('PASS 三站六幕、捎话待机、换时辰、同桌簿返回、重温分支、候位与好感保留')
}
async function run(){
 const wk=process.env.BROWSER==='webkit'
 const b=await(wk?pw.webkit.launch({headless:true}):pw.chromium.launch({channel:'chrome',headless:true}))
 try{
  const p=await b.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},reducedMotion:process.env.REDUCED==='1'?'reduce':'no-preference',hasTouch:true,isMobile:true})
  await relay(p,process.env.EVIDENCE,wk?3:1)
 }finally{await b.close()}
}
module.exports=relay
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
