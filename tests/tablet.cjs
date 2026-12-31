// node tests/tablet.cjs [试玩网址或单文件]。默认 WebKit，BROWSER=chrome 可再测全屏。仅用新存档。
'use strict'
const assert=require('node:assert/strict')
const {webkit,chromium,devices}=require('playwright-core')
const play=require('./umbrella.cjs')
const portrait={width:744,height:1030},landscape={width:1194,height:834}

async function run(){
 const chrome=process.env.BROWSER==='chrome'
 const browser=chrome?await chromium.launch({channel:'chrome',headless:true}):await webkit.launch({headless:true})
 try{
  const p=await browser.newPage({...devices['iPad Pro 11'],viewport:portrait,deviceScaleFactor:1,reducedMotion:'reduce'})
  const {go,q,tap,start,fill,closeMeal,state,errors}=play(p)
  async function check(size,dining){
   await p.setViewportSize(size)
   await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
   const failures=await p.evaluate(inShop=>{
    const bad=[]
    for(const sel of inShop?['#counter','#dining']:['#counter']){
     const {left,top,width,height}=document.querySelector(sel).getBoundingClientRect()
     if([left,top,width-innerWidth,height-innerHeight].some(v=>Math.abs(v)>1))
      bad.push([sel,left,top,width,height])
    }
    const buttons=inShop?'.dnDock button,#dnPrep button':'#skipLesson,.mb-tile,#tools button,#tabs button'
    for(const el of document.querySelectorAll(buttons)){
     const {x,y,width:w,height:h}=el.getBoundingClientRect()
     if(!w||!h||x< -1||y< -1||x+w>innerWidth+1||y+h>innerHeight+1||
       !el.contains(document.elementFromPoint(x+w/2,y+h/2)))
      bad.push([el.id||el.className,x,y,w,h])
    }
    return bad
   },dining)
   assert.deepEqual(failures,[],JSON.stringify({size,failures}))
  }
  await go();await check(portrait,true)
  await start();await fill(true)
  const half=(await state()).dining
  await check(landscape,true)
  await tap('#dnSettings')
  if(await q('#screenMode').isVisible()){
   await tap('#screenMode')
   await p.waitForFunction(()=>!!(document.fullscreenElement||document.webkitFullscreenElement))
   await tap('#dnSettings')
   assert.equal(await q('#screenMode').innerText(),'退出全屏')
   await tap('#screenMode')
   await p.waitForFunction(()=>!(document.fullscreenElement||document.webkitFullscreenElement))
   await check(landscape,true)
  }else{
   if(await p.evaluate(()=> 'standalone' in navigator))assert.match(await q('#page').innerText(),/添加到主屏幕/)
   await tap('#dialog .close')
  }
  assert.deepEqual((await state()).dining,half)
  await fill();await closeMeal()
  assert.equal((await state()).dining.served,1)
  await tap('#dnPlay')
  const first=q('.mb-tile[data-step="1"]')
  await first.waitFor()
  await check(landscape,false)
  const chosen=await first.getAttribute('data-i')
  await first.tap()
  await check(portrait,false)
  assert.equal(await q('.mb-tile[aria-pressed=true]').getAttribute('data-i'),chosen)
  await tap('.mb-tile[data-step="2"]')
  await q('.mb-grid[aria-busy=true]').waitFor({state:'hidden'})
  const after=await state()
  assert(after.challenge.used===1||after.orders===1)
  assert.deepEqual(errors,[])
  console.log('PASS',browser.browserType().name(),'竖屏接单、横屏续料结账、横屏选格、竖屏完成交换')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
