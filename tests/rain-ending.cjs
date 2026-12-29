// 用于完整主线验收。传入已过三次接力、捣糕、试摊与接雨首题的米铺浏览器页。
// await require('./rain-ending.cjs')(page,截图目录)。走真实触屏、浏览器下载和原墙，不写测试存档。
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
module.exports=async (p,dir=process.env.EVIDENCE)=>{
 const one=q=>p.locator(q),tap=q=>one(q).tap(),wait=q=>one(q).waitFor(),pause=n=>p.waitForTimeout(n)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const enter=async()=>{await tap('#dnUmbrella');await tap('#rainHome');await tap('#rhFinal')}
 const shot=async label=>{
  if(!dir)return
  fs.mkdirSync(dir,{recursive:true});await pause(380)
  await p.screenshot({path:path.join(dir,label+'.png')})
 }
 const before=await state(),first=before.umbrella.first===3?1:0
 const images=before.mido.walls
 assert(before.rainHome.done>=1)
 await enter();await shot('01打烊')
 await tap('#rhClose')
 await tap('#rhTurn');await shot('02偏伞')
 await tap('#rhRest')
 await p.reload({waitUntil:'domcontentloaded'})
 await wait('#dnUmbrella')
 assert.deepEqual((await state()).rainHome.story,{path:first,step:1})
 await enter()
 await tap('#rhTurn');await tap('#rhTurn')
 const checkPic=async(i,key)=>{
  await wait('#savePic:enabled')
  assert.equal(await one('.print img').getAttribute('data-gathering'),String(13+i))
  assert.equal(await one('.print img').evaluate(img=>img.naturalWidth),1200)
  assert.equal((await state()).rainHome.photos[i],before.suit)
  await shot('留影'+i)
  const [download]=await Promise.all([p.waitForEvent('download'),tap('#savePic')])
  assert.equal(await download.failure(),null)
  assert(download.suggestedFilename().endsWith('.png'))
  if(dir){
   const name=path.join(dir,'保存'+i+'.png')
   await download.saveAs(name)
   assert.equal(fs.readFileSync(name).toString('hex',0,8),'89504e470d0a1a0a')
  }
  const n=images[key].findIndex(c=>!c)
  assert(n>=0,'准备一个有空位的照片墙')
  await tap('[data-hang="'+key+'"]')
  await tap('[data-style="1"]')
  await tap('[data-cell="'+n+'"]')
  await tap('[data-style="2"]')
  assert.deepEqual((await state()).mido.walls[key][n],{id:13+i,style:2})
  images[key][n]={id:13+i,style:2}
  await shot('换框'+key)
  await tap('#wallDone')
 }
 await checkPic(first,'shop')
 await enter()
 await tap('#rhReplay'+(1-first))
 await tap('#rhTurn');await shot('03另一条路')
 await tap('#rhTurn');await tap('#rhTurn')
 await checkPic(1-first,'home')
 await p.reload();await wait('#dnUmbrella')
 const after=await state()
 assert.equal(after.umbrella.first,before.umbrella.first)
 assert.deepEqual(after.mido.walls,images)
 assert.deepEqual(after.dining,before.dining)
 assert.equal(after.coins,before.coins)
 await enter();await tap('#rhPic'+first);await wait('#savePic:enabled')
 await tap('#picDone')
 console.log('PASS 两条回家路、暂停重载、两张原图保存、两面墙各自摆位与换框、旧照和订单保留')
}
