// 从全新浏览器存档领取开阁礼并实际十连，截图记录抽取、揭晓和试衣。
const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,locale:'zh-CN',viewport:{width:390,height:844},reducedMotion:'reduce',deviceScaleFactor:2})
  p.setDefaultTimeout(5000)
  await p.goto(pathToFileURL(path.join(__dirname,'半两米铺.html')).href)
  const shots=[],tap=s=>p.locator(s).tap()
  async function capture(){
   await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode())))
   await p.waitForTimeout(120)
   shots.push('data:image/png;base64,'+(await p.screenshot({animations:'disabled'})).toString('base64'))
  }
  await tap('#openDraw');await tap('#welcome');await capture()
  await tap('[data-n="10"]');await capture()
  await tap('#wearDrawn');await tap('.toLook');await capture()
  const doc=await b.newPage({viewport:{width:1266,height:916},deviceScaleFactor:1.25})
  await doc.setContent('<!doctype html><style>body{display:flex;align-items:center;justify-content:center;gap:21px;background:linear-gradient(125deg,#94cdb6,#fff0c9 40%,#ffc499);margin:0;height:100vh}img{width:390px;border-radius:23px;box-shadow:0 0 0 3px #82391f,0 6px #aa6636,0 10px 10px #5c332456}</style>'+shots.map(s=>'<img src="'+s+'">').join(''))
  await doc.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  await doc.screenshot({path:path.join(__dirname,'抽卡与换装.png')})
 }finally{await b.close()}
})()
