// 在独立浏览器上下文录制游戏原速画面。需要 playwright-core、Chrome、ffmpeg。
// 单桌从新档开始。水巷和庭院用两份已扩建演示档，复现熟客聊天和联送。仅在此临时上下文写入。
const {chromium}=require('playwright-core')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const path=require('node:path'),{pathToFileURL}=require('node:url')
async function run(){
 const browser=await chromium.launch({channel:'chrome'})
 const file=name=>path.join(__dirname,name)
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 const act=()=>p.tap('#dnAct'), wait=t=>p.waitForTimeout(t)
 const phase=name=>p.locator('#dining[data-phase="'+name+'"]').waitFor()
 const client=await p.context().newCDPSession(p)
 const frames=[]
 client.on('Page.screencastFrame',({data,metadata,sessionId})=>{
  client.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
  frames.push({t:metadata.timestamp,pixels:Buffer.from(data,'base64')})
 })
 const record=()=>client.send('Page.startScreencast',{format:'jpeg',quality:96,maxWidth:780,maxHeight:1688,everyNthFrame:1})
 const ff=spawn('ffmpeg',['-v','error','-y','-f','mjpeg','-framerate','30','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','veryfast','-movflags','+faststart','-an',file('一起坐吧.mp4')],{stdio:['pipe','inherit','inherit']})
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
  const friends=beat=>p.locator('#dining[data-friends="'+beat+'"]').waitFor()
  const shot=title=>p.screenshot({path:file(title+'.png')})
  await record()
  await friends('meet');await wait(860)
  await shot('船靠岸啦')
  await wait(3600)
  await act();await phase('prep');await wait(550)
  for(const item of ['蜜桃','米粉']){
   await p.locator('#dnPrep button').filter({hasText:item}).tap()
   await wait(340)
  }
  await phase('ready');await wait(280)
  await act();await friends('share');await wait(645)
  await shot('桃花糕分你一口')
  await phase('bill');await wait(1250)
  await act();await phase('order');await wait(1500)
  await saveClip()
  async function demo(level,orders){
   await p.evaluate(({level,orders})=>{
    const key='miban-shop.v1',s=JSON.parse(localStorage[key])
    s.orders=30
    Object.assign(s.mido,{joined:true,level,job:'runner',wear:1,bond:23,owned:[0,1,2,3,4]})
    const seats=orders.map(([guest,recipe,step])=>({guest,recipe,step,picked:0,miss:0,wrong:0}))
    Object.assign(s.dining,{active:0,seats,next:4})
    localStorage[key]=JSON.stringify(s)
   },{level,orders})
   await p.reload({waitUntil:'domcontentloaded'})
   await p.locator('#dnHost .lopLive').waitFor()
   await record()
   await friends('meet')
  }
  await demo(1,[[0,2,1],[3,4,1]])
  await wait(950);await shot('阿婆有家书')
  await wait(5640)
  await saveClip()
  await demo(2,[[1,6,3],[2,7,3]])
  await wait(750);await p.tap('.side1 .dnGuest');await friends('chat')
  await wait(4960)
  await p.tap('#dnRun');await phase('serve')
  await friends('toast');await wait(645)
  await shot('碰爪开动')
  await phase('bill');await wait(1270)
  await saveClip()
 }finally{
  ff.stdin.end()
  await browser.close()
  if((await finish)[0])throw Error('录制失败')
 }
}
run().catch(error=>{console.error(error);process.exitCode=1})
