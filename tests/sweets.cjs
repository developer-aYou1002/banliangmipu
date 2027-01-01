// node tests/sweets.cjs [试玩网址或单文件]。BROWSER=webkit 测窄屏，EVIDENCE 可保存截图。
'use strict'
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright-core')
const play=require('./umbrella.cjs')

async function run(){
 const wk=process.env.BROWSER==='webkit'
 const browser=await(wk?webkit.launch():chromium.launch({channel:'chrome',headless:true}))
 try{
  const page=await browser.newPage({
   viewport:wk?{width:320,height:568}:{width:390,height:844},
   isMobile:true,hasTouch:true,reducedMotion:'reduce'
  })
  const {go,q,tap,state,snap,errors}=play(page,process.env.EVIDENCE)
  const enter=async()=>{await go();await tap('#dnPlay');await tap('[data-game="1"]')}
  const pick=k=>q('.mg-cell[data-key="'+k+'"]:not([aria-pressed=true])').first().tap()
  const mix=async(a,b=a)=>{await pick(a);await pick(b)}
  async function batch(key,price,result){
   const before=await state()
   await tap('#mgShelf [data-buy="'+key+'"]')
   const paid=await state()
   assert.equal(paid.coins,before.coins-price,key+' 进货')
   assert.equal(paid.merge.board.filter(k=>k===key).length,2)
   if(key==='leaf'){
    await tap('#mgShelf [data-buy="leaf"]')
    assert.equal((await state()).coins,paid.coins,'重复点配料只定位现货')
    await pick(key)
   }else await mix(key)
   const after=await state()
   assert.equal(after.coins,paid.coins)
   assert.equal(after.merge.board.includes(key),false)
   assert.equal(after.merge.board.filter(k=>k===result).length,1)
  }
  async function serve(id,a,b,fee){
   const before=await state()
   await mix(a,b)
   await q('#mgAgain').waitFor()
   const s=await state()
   assert.equal(s.coins,before.coins+fee,id+' 收款')
   assert.equal(s.sweets.sold[id],1)
   assert.equal(s.merge.board.some(k=>k===a||k===b),false)
   assert.equal(s.cakes,before.cakes)
   assert.equal(s.orders,0)
  }

  await enter()
  assert.equal((await state()).coins,6)
  await tap('#recipe');await snap('百味食谱');await tap('[data-dish="green"]')
  await batch('leaf',3,'teaDust');await snap('茶粉和米粉')
  await serve('green','teaDust','flour',9);await snap('第一份青团')
  await tap('#mgBook');await tap('[data-dish="iced"]')
  await batch('peach',5,'peachJam')
  await pick('peachJam');await tap('#stash')
  const saved=await state()
  assert.equal(saved.merge.pocket,'peachJam')
  assert.equal(saved.sweets.focus,'iced')
  await enter()
  const back=await state()
  assert.deepEqual(back.sweets,saved.sweets)
  assert.deepEqual(back.merge,saved.merge)
  assert.equal(back.coins,saved.coins)
  await tap('#stash')
  assert.equal((await state()).merge.pocket,null)
  await batch('leaf',3,'teaDust')
  await serve('iced','teaDust','peachJam',10);await tap('#mgAgain')
  await tap('#recipe');await tap('[data-dish="swirl"]')
  await batch('yam',4,'yamMash');await batch('berry',4,'rubyJam')
  await serve('swirl','rubyJam','yamMash',10);await snap('红果薯泥')
  await tap('#mgAgain')
  const assorted=await state()
  assert.equal(assorted.coins,16)

  // 开局的一份米粉已做了青团，把剩下的四束稻穗和两袋米磨成两份米粉。
  await tap('#recipe');await tap('[data-dish="cake"]')
  for(const key of ['rice','rice','bag','bag','flour','mochi'])await mix(key)
  const sold=await state()
  assert.equal(sold.cakes,1)
  assert.equal(sold.coins,36)
  assert.deepEqual(sold.sweets.sold,assorted.sweets.sold)
  // 做完原方后从空盘磨粉，余下三种都走不同搭配，最后从食谱直达手账。
  const flour=async()=>{
   for(let i=0;i<2;i++){await tap('#add');await mix('rice')}
   await mix('bag')
  }
  for(const [id,raw,price,paste,fee] of [
   ['violet','yam',4,'yamMash',10],
   ['cherry','berry',4,'rubyJam',10],
   ['blossom','peach',5,'peachJam',16]
  ]){
   await tap('#recipe');await tap('[data-dish="'+id+'"]')
   await batch(raw,price,paste);await flour()
   if(id==='blossom'){await flour();await mix('flour')}
   await serve(id,id==='blossom'?'mochi':'flour',paste,fee)
   if(id!=='blossom')await tap('#mgAgain')
  }
  const complete=await state()
  assert.equal(complete.coins,43)
  await tap('#mgReward')
  await tap('[data-task="12"]');await tap('[data-task="13"]')
  const claimed=await state()
  assert.equal(claimed.coins,79)
  assert.equal(claimed.claimed.includes(11),false)
  await enter()
  assert.equal((await state()).coins,79)
  assert.deepEqual((await state()).sweets,complete.sweets)
  // 同一页选择重学后，在操作食材之前就离开，回来也应继续显示原方教学。
  await tap('#settings');await tap('#learnMerge')
  assert.equal((await state()).sweets.focus,'cake')
  await enter()
  assert.equal(await q('#lesson').isVisible(),true)
  assert.deepEqual((await state()).sweets.sold,complete.sweets.sold)
  assert.equal((await state()).coins,79)
  await tap('#recipe');await tap('[data-dish="iced"]')
  assert.equal(await q('#mgShelf').isVisible(),true)
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome','六种新品、重取保护、袖袋重开、原方结算、两笔手账奖励、重学后续玩')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
