// 在独立浏览器上下文录制游戏原速画面。需要 playwright-core、Chrome、ffmpeg。
// 新档依次接完七单，截取首单、第五单和第八单。只用游戏界面，自然积累同桌好感。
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
 // stop 后的末帧有时延迟送达，不能把两次录屏之间的等候时间留在成片里。
 const record=()=>{
  frames.length=0
  return client.send('Page.startScreencast',{format:'jpeg',quality:96,maxWidth:780,maxHeight:1688,everyNthFrame:1})
 }
 const ff=spawn('ffmpeg',['-v','error','-y','-f','mjpeg','-framerate','30','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','veryfast','-movflags','+faststart','-an',file('留两双筷子.mp4')],{stdio:['pipe','inherit','inherit']})
 const finish=once(ff,'exit')
 async function saveClip(){
  await client.send('Page.stopScreencast')
  const clip=frames.splice(0)
  while(clip.length>2&&clip[1].t-clip[0].t>1)clip.shift()
  if(!clip.length)throw Error('未收到画面')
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

  for(let n=1;n<=7;n++){
   await phase('order')
   const take=n===1||n===5
   if(n===1)await record()
   await p.waitForFunction(()=>JSON.parse(localStorage['miban-shop.v1']).friendships.meeting?.talk)
   await wait(600)
   if(n===1)await shot('说上话啦')
   await act();await phase('prep')
   const hint=await p.innerText('#dnHint')
   const picks=(await p.locator('#dnPrep button').allTextContents()).map(x=>x.trim()).filter(x=>hint.includes(x))
   if(picks.length!==2)throw Error(hint)
   for(const item of picks){
    await p.locator('#dnPrep button').filter({hasText:item}).tap()
    await wait(180)
   }
   await phase('ready')
   if(n===5)await record()
   await act();await friends('share')
   if(n===5){await wait(1540);await shot('下回我划船来接你')}
   await phase('bill')
   if(take){
    await wait(900)
    if(n===5){
     await p.tap('#bondLink');await wait(1800);await p.tap('#bondClose')
    }
   }
   if(take)await saveClip()
   await act()
  }
  await phase('order')
  await record()
  await p.locator('#dining[data-date="12"]').waitFor()
  await friends('meet');await wait(890);await shot('一起赴约')
  await wait(2700)
  await p.tap('#bondLink');await wait(900);await shot('同桌簿');await wait(1100)
  await p.tap('[data-bond="12"]');await wait(1800)
  await p.tap('#bondRead')
  for(let i=0;i<4;i++){
   if(i===2){await wait(740);await shot('薄荷小舟');await wait(1200)}
   else await wait(1700)
   await p.tap('#bondNext')
  }
  await wait(1200)
  await saveClip()
 }finally{
  ff.stdin.end()
  await browser.close()
  if((await finish)[0])throw Error('录制失败')
 }
}
run().catch(error=>{console.error(error);process.exitCode=1})
