// 在独立浏览器上下文录制游戏原速画面。需要 playwright-core、Chrome、ffmpeg。
// 单桌从新档开始，双桌使用两盘刚出锅的演示档。仅在此临时上下文写入。
const {chromium}=require('playwright-core')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const path=require('node:path'),{pathToFileURL}=require('node:url')
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 const file=name=>path.join(__dirname,name)
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const act=()=>p.tap('#dnAct'), wait=t=>p.waitForTimeout(t)
 const phase=name=>p.locator('#dining[data-phase="'+name+'"]').waitFor()
 const client=await p.context().newCDPSession(p)
 const frames=[]
 client.on('Page.screencastFrame',({data,metadata,sessionId})=>{
  client.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
  frames.push({t:metadata.timestamp,pixels:Buffer.from(data,'base64')})
 })
 const record=()=>client.send('Page.startScreencast',{format:'jpeg',quality:96,maxWidth:390,maxHeight:844,everyNthFrame:1})
 const ff=spawn('ffmpeg',['-v','error','-y','-f','mjpeg','-framerate','30','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart','-an',file('来啦，趁热吃.mp4')],{stdio:['pipe','inherit','inherit']})
 const finish=once(ff,'exit')
 async function saveClip(){
  await client.send('Page.stopScreencast')
  const clip=frames.splice(0)
  const first=clip[0].t,last=clip[clip.length-1].t
  let i=0
  for(let t=first;t<=last;t+=1/30){
   while(i+1<clip.length&&clip[i+1].t<=t)i++
   if(!ff.stdin.write(clip[i].pixels))await once(ff.stdin,'drain')
  }
  console.log('实录',clip.length,'帧，时长',(last-first).toFixed(2))
 }
 try{
  await p.goto(pathToFileURL(file('../../半两米铺.html')).href,{waitUntil:'domcontentloaded'})
  await p.locator('#dnHost .lopLive').waitFor()
  await record()
  await phase('order');await wait(850)
  await p.tap('.dnSeat.current .dnGuest');await wait(1640)
  await act();await phase('prep');await wait(700)
  for(const item of ['蜜桃','米粉']){
   await p.locator('#dnPrep button').filter({hasText:item}).tap()
   await wait(440)
  }
  await phase('ready');await wait(600)
  await act();await phase('serve');await wait(1280)
  await p.screenshot({path:file('桃夭上菜.png')})
  await phase('bill');await wait(1340)
  await act();await phase('order');await wait(760)
  await saveClip()
  await p.evaluate(()=>{
   const key='miban-shop.v1',s=JSON.parse(localStorage[key])
   s.orders=30
   Object.assign(s.mido,{joined:true,level:1,job:'runner',wear:1,bond:23,owned:[0,1,2,3,4]})
   const seat=(guest,recipe)=>({guest,recipe,step:3,picked:0,miss:0,wrong:0})
   Object.assign(s.dining,{active:0,seats:[seat(1,0),seat(2,3)],next:3})
   localStorage[key]=JSON.stringify(s)
  })
  await p.reload();await phase('ready');await wait(600)
  await record();await wait(410)
  await p.tap('.side0 .dnGuest');await wait(1600)
  await p.tap('#dnRun');await phase('serve');await wait(1260)
  await p.screenshot({path:file('双桌联送.png')})
  await phase('bill');await wait(500)
  await p.screenshot({path:file('合爪道谢.png')})
  await wait(1170)
  await saveClip()
 }finally{
  ff.stdin.end()
  await browser.close()
  if((await finish)[0])throw Error('录制失败')
 }
}
run().catch(error=>{console.error(error);process.exitCode=1})
