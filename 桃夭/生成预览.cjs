// 用实际游戏页面生成四个活动的手机截图。需要 Chrome 和 playwright-core。
const {chromium}=require('playwright-core')
const path=require('path'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const file=n=>path.join(__dirname,n)
  const p=await b.newPage({isMobile:true,hasTouch:true,locale:'zh-CN',viewport:{width:390,height:844},deviceScaleFactor:1.5})
  p.setDefaultTimeout(5000)
  await p.goto(pathToFileURL(file('半两米铺.html')).href)
  const imgs=[],errors=[]
  p.on('pageerror',err=>errors.push(err))
  const tap=sel=>p.locator(sel).tap()
  for(let i=0;i<4;i++){
   await p.locator('#tabs button[data-game="'+i+'"]').tap()
   if(i===1){
    await tap('.mg-cell[data-i="0"]');await tap('#ham')
    await p.waitForFunction(()=>!document.querySelector('#toast.show'))
   }
   if(i===2){
    await tap('#cast');await p.waitForSelector('.mb-lake[data-phase="bite"]')
    await p.waitForTimeout(2200)
   }
   if(i===3){await tap('[data-select="HR"]');await tap('.look[data-id="18"]')}
   await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode())))
   const shot=await p.screenshot({animations:'disabled'})
   if(i===0)fs.writeFileSync(file('米铺首页.png'),shot)
   imgs.push('data:image/png;base64,'+shot.toString('base64'))
  }
  if(errors.length)throw errors[0]
  const sheet=await b.newPage({viewport:{width:1660,height:920}})
  await sheet.setContent('<style>body{margin:0;display:flex;align-items:center;justify-content:center;gap:16px;background:linear-gradient(#f6d49f,#f9ebc7);height:100%}img{width:390px;height:844px;border-radius:26px;box-shadow:0 0 0 3px #8b4622,0 10px 0 #a96938,0 12px 10px #74392177}</style>'+imgs.map(i=>'<img src="'+i+'">').join(''))
  await sheet.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  await sheet.screenshot({path:file('四种玩法.png')})
 }finally{await b.close()}
})()

