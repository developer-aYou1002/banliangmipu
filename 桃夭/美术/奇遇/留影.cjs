// 在桃夭目录执行 MAKE_ALBUM=1 node 打包.cjs，再运行本脚本和 node 打包.cjs。
// 逐帧播放游戏自己的动画，导出静态姿势，无玩家存档。
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage({viewport:{width:800,height:440}})
  p.on('pageerror',e=>console.error(e))
  const html=fs.readFileSync('半两米铺.html','utf8').replace('window.shopFriends={','window.captureRig={atlas,draw,cape,pin};window.shopFriends={').replace("host.closest('.large')?600:280","680")
  await p.setContent(html)
  const [mouse,rabbit]=await p.evaluate(async()=>{
   const {atlas,draw,cape,pin}=captureRig
   await Promise.all([atlas(0),atlas(1),pin,cape].map(i=>i.decode()))
   const el=document.createElement('canvas');el.width=el.height=640
   const c=el.getContext('2d');c.scale(2,2);c.lineCap=c.lineJoin='round'
   const pen=draw(c)
   pen.hamster(5,160,305,0,0,0,0,0)
   for(const s of [-1,1])pen.arm(160+s*61,211,160+s*23,239,'#237f97')
   document.body.insertAdjacentHTML('beforeend','<div class="large"><img id="stand"></div>')
   const img=document.querySelector('#stand')
   lopPose(img,30,'suit')
   await new Promise(r=>setTimeout(r,600))
   return [el.toDataURL(),img.parentElement.querySelector('canvas').toDataURL()]
  })
  for(const [k,data] of Object.entries({starMouse:mouse,suit30:rabbit}))fs.writeFileSync(path.join(__dirname,k+'.png'),Buffer.from(data.split(',')[1],'base64'))
  await p.evaluate(()=>{
   const dialog=document.querySelector('dialog')
   dialog.showModal()
   document.head.insertAdjacentHTML('beforeend','<style>dialog[open]{animation:none!important;margin:0!important;border:none!important;padding:0!important;inset:0!important;max-height:none!important;width:800px!important;max-width:none!important;height:440px!important;border-radius:0!important} .friends{width:800px!important;height:440px!important;border:0!important;border-radius:0!important;box-shadow:none!important}.friends small{display:none!important}</style>')
   let time=500,seq=0
   const queue=new Map()
   requestAnimationFrame=f=>{queue.set(++seq,f);return seq}
   cancelAnimationFrame=i=>queue.delete(i)
   performance.now=()=>time
   window.capture=async i=>{
    const id=shopFriends.duets[i][0]
    dialog.innerHTML=shopFriends.stage('duet',id)
    shopFriends.play(dialog.querySelector('.friends'),id,i)
    await new Promise(r=>setTimeout(r,300))
    for(let n=0;n<[38,40,54,60,53][i];n++){
     time+=1000/24
     const tasks=[...queue.values()];queue.clear();tasks.forEach(fn=>fn(time))
    }
    if(!dialog.querySelector('.lopReady'))throw Error('角色未就绪')
   }
  })
  for(let i=0;i<5;i++){
   await p.evaluate(i=>capture(i),i)
   await p.screenshot({path:path.join(__dirname,'photo'+i+'.jpeg'),type:'jpeg',quality:94})
  }
 }finally{await browser.close()}
})()
