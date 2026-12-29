// 全新隔离游戏，从首桌到两份留影。传入 HTML 路径或试玩地址，不预置故事进度。
'use strict'
const pw=require('playwright-core'),assert=require('node:assert/strict')
const play=require('./umbrella.cjs'),relay=require('./relay.cjs'),pound=require('./rain-stall.cjs')
async function run(){
 const wk=process.env.BROWSER==='webkit'
 const b=await(wk?pw.webkit.launch({headless:true}):pw.chromium.launch({headless:true,channel:'chrome'}))
 const dir=process.env.EVIDENCE
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,acceptDownloads:true,viewport:wk?{width:320,height:568}:{width:390,height:844},reducedMotion:wk||process.env.REDUCED?'reduce':'no-preference'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await relay(p,null,wk?3:1)
  const ui=play(p,dir),{tap,rack,snap,state}=ui
  const original=await state()
  await pound(p,ui)
  await rack();await tap('#rainStall')
  await tap('#rsP0');await tap('#rsTrial');await tap('#rsH1');await tap('#rsStart')
  for(let i=0;i<4;i++)await tap('#rsFill'+i%2)
  await tap('#rsServe');await tap('#rsSettle');await tap('#rsExit')
  await rack();await snap('00三个心愿')
  assert.match(await ui.txt('#ysMsg'),/接第一场雨/)
  await tap('#rainHome');await tap('#rhFinal')
  for(const i of [0,1,2])assert(await ui.q('#rhTask'+i).isDisabled())
  await tap('#rhTask3');await tap('#rhStart')
  await tap('[data-basin="0"]');await tap('[data-basin="1"]')
  await tap('#rhBack');await tap('#rhExit');await tap('#ysExit')
  await require('./rain-ending.cjs')(p,dir)
  const final=await state()
  for(const k of ['coins','dining','friendships','route','umbrella','relay'])assert.deepEqual(final[k],original[k],k)
  assert.deepEqual(errors,[])
  console.log('PASS 从第一桌到传伞、捣糕、试摊、接雨、打烊、双结局、保存 PNG 和两面墙')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
