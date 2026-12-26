// 从离线单文件实机渲染游园页面，不替换游戏界面或存档。
const {chromium}=require('playwright-core'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const file=n=>path.join(__dirname,n)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'zh-CN'})
  p.setDefaultTimeout(5000)
  const tap=q=>p.locator(q).tap(),shots=[]
  await p.goto(pathToFileURL(file('半两米铺.html')).href+'#garden')
  await p.waitForSelector('.fg-map')
  async function snap(name){
   await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode())))
   const frame=await p.screenshot({animations:'disabled'})
   if(name)fs.writeFileSync(file(name+'.png'),frame)
   shots.push('data:image/png;base64,'+frame.toString('base64'))
  }
  await snap('游园地图')
  await tap('[data-fair="0"]')
  await snap()
  await tap('#fairBack');await tap('[data-fair="1"]');await tap('#ct-play')
  await p.waitForFunction(()=>document.querySelector('.ct-drop.ct-berry')&&document.querySelectorAll('.ct-drop').length>1)
  await p.waitForTimeout(396)
  await snap()
  await tap('#fairBack');await tap('[data-fair="2"]')
  for(const i of [4,4,1])await tap('.bm-cell[data-i="'+i+'"]')
  await p.waitForTimeout(400);await snap()
  await tap('#fairBack');await tap('#fairPass');await snap('游园集章册')
  const sheet=await browser.newPage({viewport:{width:1660,height:920}})
  await sheet.setContent('<!doctype html><style>body{margin:0;display:flex;place-content:center;align-items:center;gap:16px;background:linear-gradient(120deg,#bedfc6,#fff1c9,#ffd0a2);height:100vh}img{width:390px;height:844px;border-radius:24px;box-shadow:0 0 0 3px #8b4622,0 8px 0 #a96938,0 10px 10px #74392177}</style>'+shots.slice(0,4).map(i=>'<img src="'+i+'">').join(''))
  await sheet.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  await sheet.screenshot({path:file('花朝游园会.png')})
 }finally{await browser.close()}
})()
