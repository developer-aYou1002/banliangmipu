// node play.cjs [页面文件] [webkit]。题册正常入口，用屏幕上能读到的提示，练习与真实仓库隔离。
const {chromium,webkit}=require('playwright-core'),{pathToFileURL}=require('url'),path=require('path')
const assert=require('node:assert/strict')
;(async()=>{
const args=process.argv.slice(2),width=process.env.BROWSER==="webkit"?320:390,h=width===320?568:844
const browser=width===320?await webkit.launch():await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage({viewport:{width,height:h},isMobile:true,hasTouch:true,offline:true,reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
 const shot=async n=>{if(!process.env.EVIDENCE)return;await page.waitForTimeout(180);await page.screenshot({path:path.join(process.env.EVIDENCE,'all'+width+n+'.png')})}
 const read=()=>page.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const tap=async q=>page.locator(q).first().tap({timeout:2600})
 const label=q=>page.locator(q).innerText({timeout:2000})
 await page.goto(pathToFileURL(path.resolve(args[0]||path.join(__dirname,'../桃夭/半两米铺.html'))).href)
 const enter=async()=>{await tap('#dnPlay');await tap('[data-game="1"]')}
 await enter()
 const first=await read()
 await tap('#ckSign')
 await tap('#ckStart')
 await tap('[data-turn="0"]')
 await tap('#ckUndo')
 await tap('#ckCheck')
 assert((await label('#ckHelp')).includes('处不同'))
 for(let n=1;n<=12;n++){
  if(n===2){
   await tap('[data-turn="0"]')
   await page.reload();await enter();await tap('#ckSign');await tap('#ckStart')
   assert.equal((await read()).cook.run.undo.length,1)
   await tap('#ckUndo')
  }
  if([4,7,11].includes(n))await shot('q'+n)
  assert((await label('.ckMini')).includes('第 '+n+' /'))
  assert(await page.evaluate(()=>document.querySelector('#page').scrollWidth<=document.querySelector('#page').clientWidth))
  let steps=0
  for(let k=0;k<5;k++){
   await tap('#ckHint')
   const hint=await label('#ckHelp')
   if(hint.includes('对齐'))break
   const m=hint.match(/第 (\d+) 枚糕模，再转 (\d+) 次/)
   assert(m,hint)
   for(let i=0;i<+m[2];i++){await tap('[data-turn="'+(+m[1]-1)+'"]');steps++}
  }
  assert(steps>0)
  await tap('#ckCheck')
  const state=await read()
  console.log(width,n,'步数',steps,'完成',state.cook.stars)
  assert.equal(state.cook.stars,n)
  if(n===1){await tap('#ckHire');await tap('#ckStart')}
  else if(n===12){await tap('#ckPlate');await tap('[data-ck-plate="3"]');await shot('plate');await tap('#ckHomeBack')}
  else await tap('#ckNext')
 }
 const all=await read()
 for(const k of ['coins','merge','bonus','cakes','found'])assert.deepEqual(all[k],first[k])
 assert.equal(all.cook.display,3)
 await tap('#ckTray')
 assert((await read()).cook.tray)
 await tap('#ckSign');await tap('#ckHire')
 assert.equal((await read()).cook.on,false)
 await tap('#ckTray')
 assert.equal((await read()).cook.tray,false)
 await shot('clean')
 assert.deepEqual(errors,[])
 console.log('全题、提示、撤销、重开、邀请、取存、样品盘正常',width)
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
