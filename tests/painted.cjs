// 运行 node tests/painted.cjs 或 BROWSER=webkit node tests/painted.cjs。
// 检查图鉴、同屏图源复用、角色独立导出和减少动态模式，不依赖外网。
'use strict'
const {chromium,webkit}=require('playwright-core')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const repo=path.resolve(__dirname,'..')
const root=fs.existsSync(path.join(repo,'桃夭/打包.cjs'))?path.join(repo,'桃夭'):repo
const wk=process.env.BROWSER==='webkit'
async function run(){
 const browser=await(wk?webkit.launch():chromium.launch({channel:'chrome'}))
 try{
  const p=await browser.newPage({viewport:{width:wk?320:390,height:wk?615:844},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(path.join(root,'美术/米香原画/街坊图鉴.html')).href)
  const actors=p.locator('#book section button')
  const review=async()=>{
   assert.equal(await actors.count(),11)
   assert.equal(await p.locator('section .miPaint').count(),11)
   assert.equal(await p.locator('section image').count(),0,'图鉴不应重复内嵌原画')
   assert.equal(await p.locator('svg image').count(),3)
   assert(await p.evaluate(()=>{
    const ids=[...document.querySelectorAll('[id]')].map(el=>el.id)
    return ids.length===new Set(ids).size&&[...document.querySelectorAll('use')].every(u=>document.getElementById(u.href.baseVal.slice(1)))
   }),'图鉴 ID 冲突或原画引用失效')
  }
  await review()
  for(let i=0;i<11;i++){
   const a=actors.nth(i)
   await a.tap()
   assert(await a.evaluate(el=>el.classList.contains('rxHappy')), '未回应 '+i)
  }
  await p.locator('#fest').tap()
  await review()
  assert.equal(await p.locator('.rxFest').count(),2)
  await p.locator('#fest').tap()
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.waitForTimeout(240)
  assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
  const counts=await p.evaluate(async()=>{
   // 模拟街景合影将每幅画作为独立图像交给 canvas，父页面中的原画引用不可用。
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=160
   const ctx=canvas.getContext('2d',{willReadFrequently:true})
   const result=[]
   for(let i=0;i<13;i++){
    const svg=i<4?paintedGuest(i,{standalone:true}):i<9?riverActor(i-4,{standalone:true}):
      i<11?windowActor(i===9?'kid':'wood',true,true):riverActor(i-10,{standalone:true,fest:true})
    const img=new Image()
    img.src=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
    try{
     await img.decode()
     ctx.clearRect(0,0,160,160)
     ctx.drawImage(img,0,0,160,160)
     const pixels=ctx.getImageData(0,0,160,160).data
     let opaque=0
     for(let j=3;j<pixels.length;j+=4)if(pixels[j]>192)opaque++
     result.push(opaque)
    }finally{URL.revokeObjectURL(img.src)}
   }
   return result
  })
  counts.forEach((n,i)=>assert(n>5500&&n<23000,'检查独立角色 '+i+' 的有效像素数 '+n))
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome','11 位招呼、2 套节服、原画复用、减少动态、13 张独立图解码',counts.join(' '))
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
