// 先运行出图.cjs。需要 playwright-core、Chrome 和 ffmpeg。
const {chromium}=require('playwright-core')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const dest=name=>path.join(__dirname,name)
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:840,height:1240}})
  await p.goto(pathToFileURL(dest('街坊图鉴.html')).href)
  await p.addStyleTag({content:'footer{display:none}'})
  await p.evaluate(()=>document.fonts.ready)
  const end=Math.ceil((await p.locator('#book').boundingBox()).height/2)*2
  const clip={x:0,y:0,width:840,height:end}
  const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart','-an',dest('街坊招呼.mp4')],{stdio:['pipe','inherit','inherit']})
  const exit=once(ff,'exit')
  try{
   for(let frame=0;frame<204;frame++){
    await p.evaluate(frame=>{
     const buttons=[...document.querySelectorAll('section button')]
     const starts=[14,24,34,44,70,80,90,100,132,142,152]
     buttons.forEach((e,i)=>e.classList.toggle('rxHappy',frame>=starts[i]&&frame<starts[i]+30))
     const start=window.timing||(window.timing=new WeakMap())
     for(const anim of document.getAnimations()){
      if(!start.has(anim))start.set(anim,frame)
      anim.pause()
      anim.currentTime=(frame-start.get(anim))*1000/24
     }
    },frame)
    if(frame===2)await p.screenshot({clip,path:dest('街坊图鉴.png')})
    const img=await p.screenshot({clip,type:'jpeg',quality:96})
    if(!ff.stdin.write(img))await once(ff.stdin,'drain')
   }
  }finally{ff.stdin.end()}
  if((await exit)[0])throw Error('街坊动画录制失败')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
