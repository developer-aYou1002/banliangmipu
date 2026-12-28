// 桃夭的实时分层骨架。以 680 × 680 为画布，脚底在 y=640。
// 原画负责脸、衣装与头饰。耳根随头转，耳尖与耳弯分别用阻尼弹簧跟随。
;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const TAU=2*Math.PI,clamp=x=>Math.min(1,Math.max(0,x))
 const smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const images=new Map()
 function load(n){
  if(!images.has(n)){
   const img=new Image()
   img.src=ART['part'+n]
   images.set(n,img.decode().then(()=>img))
  }
  return images.get(n)
 }
 function spring(freq){
  let x=0,v=0
  return (target,dt)=>{
   // 高刷新率和偶发掉帧下保持相同的回弹时间。
   for(let t=dt;t>0;t-=1/120){
    const h=Math.min(t,1/120)
    v+=((target-x)*freq*freq-1.26*freq*v)*h
    x+=h*v
   }
   return x
  }
 }
 const face=new Path2D('M106 201 L100 110 L184 44 L407 43 Q430 110 448 182 Q464 232 467 267 C468 324 412 355 327 355 C255 355 177 340 184 263 L196 204 L149 245 L95 230 Z')
 function ink(c,d,color,width){
  c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))
 }
 function eyes(c,blink,joy,sleep){
  if(blink<.015)return
  for(const x of [258,394]){
   const y=237
   c.save();c.translate(x,y)
   const g=c.createRadialGradient(0,0,30,0,0,49)
   g.addColorStop(0,'#ffeddd');g.addColorStop(.22,'#ffead9');g.addColorStop(1,'rgba(255,235,217,0)')
   c.fillStyle=g;c.fillRect(-49,-49,98,98)
   const cheek=c.createRadialGradient(x<300?-31:31,39,0,x<300?-31:31,39,42)
   cheek.addColorStop(0,'#ff969576');cheek.addColorStop(1,'#ff969500')
   c.fillStyle=cheek;c.fillRect(-50,-10,100,65)
   const opening=30*(1-blink)
   if(opening>2){
    c.save();c.beginPath();c.ellipse(0,0,29,opening,0,0,TAU);c.clip()
    c.drawImage(c.head,x-66-32,y-57-32,64,64,-32,-32,64,64);c.restore()
   }
   const bend=blink*(18+sleep*8-joy*48)
   c.globalAlpha=blink
   ink(c,'M-27 '+(-opening)+' Q0 '+(bend-opening)+' 27 '+(-opening),'#743628',6+blink*3)
   c.restore()
  }
 }
 function mouth(c,joy){
  if(joy<.03)return
  c.save();c.translate(327,254);c.scale(1,joy)
  c.fillStyle='#8d382e';c.beginPath();c.ellipse(0,21,20,26,0,0,TAU);c.fill()
  c.fillStyle='#ff9c98';c.beginPath();c.ellipse(0,30,15,12,0,0,TAU);c.fill()
  ink(c,'M-25 1 Q-16 14 0 1 Q14 14 25 1','#af493d',5);c.restore()
 }
 // 四段轮廓沿耳根、外弯、耳尖、内弯排列。收耳时耳尖逐渐绕到脸前。
 function ear(c,side,bend,lift,shy,sleep,follow,front=false){
  c.save();c.scale(side,1)
  const h=clamp(lift),q=clamp(shy)*(1-h)
  const mix=(a,b,d)=>a*(1-h-q)+b*h+d*q
  const sway=follow*(1-q*.76-h*.58)+sleep*17
  const x=mix(171,213,90)+sway,y=mix(304,9,140)-sleep*40+bend
  const d=new Path2D()
  d.moveTo(36,-129)
  d.bezierCurveTo(152,-127,mix(189,133,241)+sway*.45,mix(44,20,64),mix(221,169,209)+sway*.86,mix(167,-32,147)+bend*.44)
  d.bezierCurveTo(mix(236,189,194)+sway,y+mix(-80,-100,59),x+mix(90,75,45),y+mix(-36,-93,116),x+mix(80,74,-22),y+mix(14,-11,73))
  d.bezierCurveTo(x+mix(62,68,-100),y+mix(119,146,27),x+mix(-99,-74,-89),y+mix(95,126,-46),x+mix(-77,-127,-42),y+mix(0,83,-66))
  d.bezierCurveTo(x+mix(-56,-182,21),y+mix(-86,58,-95),mix(94,93,153),mix(78,19,158),56,-48)
  d.closePath()
  if(front){
   const clip=new Path2D()
   clip.moveTo(-50,y-90);clip.lineTo(x+9,y-90);clip.lineTo(x+9,y-68)
   clip.quadraticCurveTo(x+71,y+3,x+135,y+6)
   clip.lineTo(350,500);clip.lineTo(-50,500);clip.closePath()
   c.clip(clip)
  }
  const col=c.createLinearGradient(85,-106,x,y+61)
  col.addColorStop(0,'#f9d0ae');col.addColorStop(.34,'#fff0d8')
  col.addColorStop(.74,'#ffd4c0');col.addColorStop(1,'#ff9d98')
  c.fillStyle=col;c.fill(d);c.strokeStyle='#91422e';c.lineWidth=5;c.stroke(d)
  c.clip(d)
  const blush=c.createRadialGradient(x-25,y+6,3,x-25,y+6,105)
  blush.addColorStop(0,'#ffb2a7');blush.addColorStop(1,'#ffa39c00')
  c.fillStyle=blush;c.fillRect(x-120,y-110,240,240)
  // 耳尖卷边高光
  c.save();c.translate(x,y);c.rotate(.22-.5*h)
  ink(c,'M-61 36 Q-49 56 -27 59','#ffe9d781',6)
  c.restore()
  if(side===1){
   c.translate(x+9,y+9);c.rotate(-.16+follow*.009)
   c.fillStyle='#f78e8a';const peach=new Path2D('M0 -24 C5 -13 24 -14 24 3 C24 26 -23 26 -23 3 C-23 -12 -6 -15 0 -24')
   c.fill(peach);c.strokeStyle='#d26455';c.lineWidth=3;c.stroke(peach)
   c.fillStyle='#fff1ca';c.beginPath();c.arc(-9,-6,3,0,TAU);c.fill()
   for(const sign of [-1,1]){
    c.fillStyle='#97ac58';c.beginPath();c.ellipse(12*sign,19,13,5,-.5*sign,0,TAU);c.fill()
   }
  }
  c.restore()
 }
 function create(host){
  const canvas=document.createElement('canvas')
  canvas.className='lopLive';canvas.setAttribute('aria-hidden','true')
  canvas.width=canvas.height=host.id==='pet'?420:host.closest('.large')?600:280
  const c=canvas.getContext('2d')
  let phase=0,id=-1,pose='',assets,last=0,stamp=0,frame,life=0,nextBlink=1.8,second=false
  const joy=spring(18),shyness=spring(16),doze=spring(9)
  const ears=[-1,1].map(side=>({side,follow:spring(11),bounce:spring(13),up:spring(side===1?13:15),inward:spring(side===1?15:13)}))
  function update(index,mood,trigger){
   if(pose!==mood||trigger)stamp=life
   pose=mood
   if(id===index)return
   id=index;assets=null;host.classList.remove('lopReady')
   Promise.all([load(0),load(4+id),id>=24?load(10+id):null]).then(parts=>{
    if(index!==id)return
    assets=parts;last=0
   }).catch(()=>{canvas.remove();host.classList.remove('lopReady')})
  }
  function loop(now){
   if(!host.isConnected||!canvas.isConnected){active.delete(host);return}
   frame=requestAnimationFrame(loop)
   if(!assets||document.hidden||now-last<32)return
   if(!host.getClientRects().length||(!host.closest('dialog')&&document.querySelector('dialog[open]'))){last=now;return}
   const dt=last?Math.min(.06,(now-last)/1000):.033
   last=now;life+=dt
   const age=life-stamp,happy=pose==='happy',shy=pose==='shy',sleep=pose==='sleep'
   const j=clamp(joy(+happy,dt)),q=clamp(shyness(+shy,dt)),z=clamp(doze(+sleep,dt))
   phase+=dt*TAU/(3.35+z*1.25)
   const breathe=Math.sin(phase-.6)+.16*Math.sin(phase*2)
   const hop=happy?clamp((age-.13)/.44):0
   const jump=4*hop*(1-hop)
   const compress=happy?Math.max(0,1-Math.abs(age-.11)/.11)+.78*Math.max(0,1-Math.abs(age-.61)/.10):0
   let blink=0
   if(life>=nextBlink){
    const b=life-nextBlink
    blink=smooth(b/.083)*(1-smooth((b-.11)/.116))
    if(b>.23){
     second=!second&&Math.random()<.19
     nextBlink=life+(second?.105:2.1+Math.random()*3.2)
    }
   }
   const [head,body,pin]=assets
   c.head=head
   c.setTransform(canvas.width/680,0,0,canvas.height/680,0,0)
   c.clearRect(0,0,680,680)
   const rise=breathe*(6+z*3)-compress*21-q*7-z*13
   const lean=.022*Math.sin(life*2)+q*.072+z*.094-j*.045
   // 只有跳起才移动脚底，胸口的呼吸和落地缓冲以脚为支点。
   const dy=jump*35
   function headSpace(){
    c.save();c.translate(340,210-rise-dy);c.rotate(lean);c.scale(1.06,1.06)
   }
   const bones=ears.map(o=>{
    const side=o.side
    const twitch=Math.max(0,1-Math.abs((life+(side>0?4:0))%8-3.3)/.28)
    const sway=18*twitch+Math.sin(2.4*life+side*.53)*12+Math.sin(4.8*life)*3
    const offset=o.follow(side*(sway+lean*180)*(1-z*.58)+j*4,dt)
    return [side,o.bounce(rise*.65+dy*.55+side*5*Math.sin(life*2.4),dt),o.up(j,dt),o.inward(q,dt),z,offset]
   })
   headSpace();for(const bone of bones)ear(c,...bone);c.restore()
   c.save();c.translate(340,640-dy);c.scale(1+compress*.036,1+rise/316)
   const width=id>=27?370:328
   c.drawImage(body,-width/2,-316,width,316);c.restore()
   headSpace();c.save();c.translate(-327,-205);c.clip(face)
   c.drawImage(head,66,57)
   eyes(c,Math.max(blink,j,z),j,z);mouth(c,j)
   c.restore()
   if(pin){
    const w=[155,189,160,165,202,218][id-24]
    c.save();c.translate(134,-80);c.rotate(.03*Math.sin(life*2.4-.7));c.drawImage(pin,-w/2,-61,w,w*pin.height/pin.width);c.restore()
   }
   if(q>.18){
    // 收耳时只让耳尖越过脸颊，根部仍留在头后。
    for(const bone of bones){
     c.save();c.globalAlpha=smooth((q-.18)/.54);ear(c,...bone,true);c.restore()
    }
   }
   c.restore()
   if(!host.classList.contains('lopReady'))host.classList.add('lopReady')
  }
  host.after(canvas);frame=requestAnimationFrame(loop)
  return {update,stop(){cancelAnimationFrame(frame);canvas.remove();host.classList.remove('lopReady')}}
 }
 const active=new Map()
 window.lopPose=(el,id,pose,trigger=false)=>{
  if(!el||!ART.part0||!el.isConnected)return
  el.dataset.lopId=id;el.dataset.lopMood=pose
  if(reduced.matches)return
  for(const [node,rig] of active)if(!node.isConnected||node.parentNode===el.parentNode&&node!==el){rig.stop();active.delete(node)}
  if(!active.has(el))active.set(el,create(el))
  active.get(el).update(id,pose,trigger)
 }
 reduced.addEventListener('change',()=>{
  for(const [el,rig] of active){rig.stop();active.delete(el)}
  if(!reduced.matches)for(const el of document.querySelectorAll('[data-lop-id]'))window.lopPose(el,+el.dataset.lopId,el.dataset.lopMood)
 })
})()
