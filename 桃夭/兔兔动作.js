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
 function eyes(c,closed,joy,sleep,wink){
  for(const x of [258,394]){
   const blink=Math.max(closed,Math.sign(wink)===(x<300?-1:1)?Math.abs(wink):0)
   if(blink<.015)continue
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
   const bend=blink*(18+sleep*8-joy*48-Math.abs(wink)*36)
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
 // 堂食沿用试穿的头发、耳朵和衣裙。衣身原图烘入了双爪及随身物，先把这
 // 一小块补成同色交领，再沿各自的肩关节画袖管。腾出的手可以招呼、托盘和作揖。
 const cloth=['f38c86','b2b679','bdc499','d64945','d4b6ef','d7cea5','cb4543','91b6d6',
  'ffa957','cfb2ec','955447','4b5c89','f7c173','bccc97','518653','de7049',
  'af5735','595094','56a9a1','a6badc','b84149','f49e8d','c3cf81','f6a1b4',
  'ab7152','526697','be82cd','387679','dbbdea','c5422a','337e9d','349a86']
 function fabric(c,id,y1,y2){
  const g=c.createLinearGradient(0,y1,0,y2)
  g.addColorStop(0,'#fff1d5');g.addColorStop(.42,'#'+cloth[id]);g.addColorStop(1,'#'+cloth[id])
  return g
 }
 const lapel=new Path2D('M-94 -285 Q0 -330 94 -285 L106 -226 Q100 -178 63 -172 Q0 -162 -63 -172 Q-100 -178 -106 -226Z')
 function collar(c,id){
  c.save()
  c.fillStyle=fabric(c,id,-307,-176)
  c.fill(lapel)
  c.clip(lapel)
  ink(c,'M-89 -299L44 -205 M97 -304L-34 -192','#975530',22)
  ink(c,'M-89 -299L44 -205 M97 -304L-34 -192','#ffefc6',15)
  ink(c,'M-100 -201Q0 -177 100 -201','#8a3e27',27)
  ink(c,'M-100 -201Q0 -177 100 -201','#f6ba67',19)
  ink(c,'M-100 -206Q0 -182 100 -206','#fff2cd',5)
  c.restore()
 }
 function serveGesture(room,now){
  const {welcome,toward,since}=room.dataset
  const t=now-Number(since),dir=toward==='right'?1:-1
  // 和托盘共用一只钟，切到另一桌、后台恢复或中间丢帧都能追上进度。
  const beat=(a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)))
  const g={dir,wave:0,swing:0,reach:0,carry:0,bow:0,smile:0,say:0,look:0,skip:0,lift:0}
  if(!welcome||!Number.isFinite(t)||t<0)return g
  if(welcome==='pass'){
   const hold=beat(0,500,1580,2000)
   g.carry=hold
   g.reach=dir*hold*(27+95*smooth((t-500)/700))
   g.bow=beat(25,170,195,385)*.5+beat(990,1300,1440,1810)
   g.look=beat(150,560,1550,1930)*dir
   g.smile=beat(1330,1460,1570,1720)
   g.say=beat(930,1070,1160,1340)*.75
   // 手腕跟住托盘，耳朵和衣摆随左右脚交替轻摆。
   const step=Math.max(0,Math.min(1,(t-500)/700))
   g.stride=Math.sin(step*Math.PI*2)*Math.sin(step*Math.PI)
   g.lift=.09*hold+.11*Math.abs(g.stride)
  }else if(welcome==='offer'){
   // 矮窗前站着递纸包，手肘只需越过台面。
   g.carry=beat(0,160,600,880)
   g.reach=dir*g.carry*(22+81*smooth((t-100)/410))
   g.look=dir*beat(0,170,1080,1400)
   g.bow=.87*beat(290,570,714,931)+.6*beat(905,1120,1190,1450)
   g.smile=beat(685,855,1180,1440)
   g.say=.65*beat(68,231,410,618)
  }else if(welcome==='thanks'){
   g.look=dir*beat(0,215,860,1280)
   g.bow=beat(90,434,568,905)+.19*beat(895,1010,1020,1220)
   g.smile=beat(120,255,750,915)
   g.say=.81*beat(4,126,260,412)
   g.lift=.32*beat(550,840,914,1190)
  }else if(welcome==='receive'){
   g.look=dir*beat(0,385,960,1340)
   g.bow=.67*beat(715,890,1000,1270)
   g.smile=beat(820,945,1090,1270)
   g.lift=.21*beat(80,310,600,970)
  }else if(welcome==='hello'||welcome==='cheer'){
   const cheer=welcome==='cheer'
   g.look=dir*beat(0,279,826,1290)
   g.wave=beat(45,347,847,1190)
   g.swing=Math.sin((t-320)*.021)*g.wave
   g.smile=beat(290,415,733,872)
   g.say=.91*beat(152,263,395,534)+.67*beat(506,595,688,800)
   g.skip=(cheer?19:12)*beat(96,339,356,584)
   g.lift=(cheer?.54:.35)*beat(152,388,463,1010)
   g.bow=.51*beat(0,120,126,269)+.35*beat(460,580,620,800)
  }
  return g
 }
 function serveSleeves(c,id,g,body,dy,rise){
  const opening=122
  for(const side of [-1,1]){
   const wave=side===g.dir?g.wave:0
   const swing=wave?g.swing:0
   const ax=340+side*88+g.look*8,ay=403-dy-rise*.74
   // 抓盘后腕部锁定盘沿，走路时让肩膀吸收起伏，避免盘子跟着呼吸上下飘。
   const restX=side*(53-g.bow*21+(g.wave-wave)*16)+g.look*8
   const restY=442-dy-rise*.69-g.bow*20-(g.wave-wave)*14
   const x=340+restX*(1-g.carry)+g.reach+side*(opening*g.carry+wave*129+swing*32)
   const y=restY+(480-restY)*g.carry-155*wave+swing*12
   const dx=x-ax,dyArm=y-ay
   const r=Math.atan2(dyArm,dx),len=Math.max(22,Math.hypot(dx,dyArm)-21)
   c.save();c.translate(ax,ay);c.rotate(r)
   // 手臂抬起时肘部朝外，袖口最后才翻转。
   c.scale(1,side===-1?1:-1)
   const bend=12+wave*20
   const sleeve=new Path2D()
   sleeve.moveTo(-23,-26)
   sleeve.quadraticCurveTo(len*.32,-38+bend,len,-40)
   sleeve.quadraticCurveTo(len+28,-6,len,40)
   sleeve.quadraticCurveTo(len*.51,62+bend,-17,31)
   sleeve.quadraticCurveTo(-46,5,-23,-26)
   c.fillStyle=fabric(c,id,-51,42);c.fill(sleeve)
   c.lineWidth=4;c.strokeStyle='#8a4332';c.stroke(sleeve)
   c.save();c.clip(sleeve)
   c.globalAlpha=.69
   c.drawImage(body,body.width*.765,body.height*.31,body.width*.102,body.height*.19,-38,-40,len+47,101)
   c.restore()
   c.translate(len,0)
   ink(c,'M-16 -37Q9 -3 -16 37','#85402f',19)
   ink(c,'M-16 -37Q9 -3 -16 37','#fff0d0',13)
   ink(c,'M-20 -37Q6 -3 -20 37','#efb267',3)
   c.restore()
   c.save();c.translate(x,y);c.rotate(.65*side*(1-wave)+swing*.42)
   const paw=c.createRadialGradient(-10,-13,1,0,3,39)
   paw.addColorStop(0,'#fff9ea');paw.addColorStop(.67,'#ffebda');paw.addColorStop(1,'#f6c3a9')
   c.beginPath();c.ellipse(0,0,31,36,0,0,TAU)
   c.fillStyle=paw;c.fill();c.strokeStyle='#883c29';c.lineWidth=4;c.stroke()
   if(wave>0){
    c.globalAlpha=wave;c.fillStyle='#fa9e8a'
    for(const [x,y,r] of [[-14,-10,5],[0,-15,5],[14,-10,5],[0,9,12]]){
     c.beginPath();c.ellipse(x,y,r,r*.91,0,0,TAU);c.fill()
    }
   }
   c.restore()
  }
 }
 function create(host){
  const room=host.parentElement?.matches('#dnHost,.bzHost,.kwBunny')?host.parentElement:null
  // 迎客未收爪就被玩家点到，或隔壁桌同时招手时，从上一帧的关节继续。
  let stampSeen,previous,bridge
  function diningPose(now){
   const next=serveGesture(room,now),since=room.dataset.since
   if(since!==stampSeen){
    if(previous)bridge={start:now,from:previous}
    stampSeen=since
   }
   if(bridge){
    const ease=smooth((now-bridge.start)/165)
    const old=bridge.from
    if(ease>=1)bridge=null
    else{
     for(const key of ['bow','smile','say','look','skip','lift'])next[key]=old[key]+(next[key]-old[key])*ease
     // 跨桌时先放下原来那只爪，再抬起对侧。
     const swap=old.dir!==next.dir
     for(const key of ['wave','swing']){
      next[key]=swap?(ease<.5?old[key]*(1-ease*2):next[key]*(ease*2-1)):old[key]+(next[key]-old[key])*ease
     }
     if(swap&&ease<.5)next.dir=old.dir
    }
   }
   previous=next
   return next
  }
  const canvas=document.createElement('canvas')
  canvas.className='lopLive';canvas.setAttribute('aria-hidden','true')
  const pixels=room?Math.round(2*(room.clientWidth||114)*devicePixelRatio):280
  canvas.width=canvas.height=host.id==='pet'?420:host.closest('.large')?600:Math.min(396,pixels)
  const c=canvas.getContext('2d')
  if(room)c.imageSmoothingQuality='high'
  let phase=0,id=-1,pose='',assets,last=0,stamp=0,frame,life=0,nextBlink=1.8,second=false
  // 触碰只叠加在当前表情上，松开后恢复原来的试穿姿态。
  let hand=null,released=-1
  const skirt=spring(10),jewel=spring(14),pendant=spring(9),tilt=spring(18)
  function touch(kind,gesture,x=0,y=0){
   if(kind==='start'){hand={kind:gesture.kind,side:gesture.side,time:life,x:0,y:0};released=-1}
   if(!hand)return
   if(kind==='move'){hand.x=x;hand.y=y}
   if(kind==='end')released=life
   if(kind==='cancel')hand=null
  }
  const joy=spring(18),shyness=spring(16),doze=spring(9)
  const ears=[-1,1].map(side=>({side,dx:spring(24),dy:spring(24),follow:spring(11),bounce:spring(13),up:spring(side===1?13:15),inward:spring(side===1?15:13)}))
  function update(index,mood,trigger){
   if(pose!==mood||trigger)stamp=life
   pose=mood
   if(id===index)return
   id=index;assets=null;host.classList.remove('lopReady')
   Promise.all([load(0),load(id===31?42:id===30?40:4+id),id>=24?load(id===31?43:id===30?41:10+id):null]).then(parts=>{
    if(index!==id)return
    assets=parts;last=0
   }).catch(()=>{canvas.remove();host.classList.remove('lopReady')})
  }
  function loop(now){
   if(!host.isConnected||!canvas.isConnected){active.delete(host);return}
   frame=requestAnimationFrame(loop)
   if(!assets||document.hidden||now-last<32)return
   if((host.closest('dialog')&&!host.closest('dialog[open]'))||!host.getClientRects().length||(!host.closest('dialog')&&document.querySelector('dialog[open]'))){last=now;return}
   const dt=last?Math.min(.06,(now-last)/1000):.033
   last=now;life+=dt
   const service=room?diningPose(now):null
   const age=life-stamp,happy=pose==='happy'&&!service?.carry,shy=pose==='shy',sleep=pose==='sleep'
   const elapsed=life-released
   if(released>=0&&elapsed>1.15)hand=null
   const held=hand&&released<0,side=hand?.side||0,t=hand?life-hand.time:0
   const strength=smooth(t/.12)*(held?1:1-smooth((elapsed-.32)/.38))
   const pat=hand?.kind==='pat'?strength:0,poke=hand?.kind==='poke'?strength:0
   const pulling=hand?.kind==='pull'
   const flick=pulling&&!held?Math.sin(elapsed*19)*Math.exp(-5*elapsed):0
   const j=clamp(joy(happy&&!hand?1:0,dt)),q=clamp(shyness(shy&&!hand?1:0,dt)),z=clamp(doze(sleep&&!hand?1:0,dt))
   const turn=tilt(pat*(.075*Math.sin(t*7)+.085*Math.tanh((hand?.x||0)/60))-poke*side*.14+(pulling?side*(strength*.043+flick*.035):0),dt)
   phase+=dt*TAU/(3.35+z*1.25)
   const breathe=Math.sin(phase-.6)+.16*Math.sin(phase*2)
   const hop=happy&&!hand?clamp((age-.13)/.44):0
   const jump=4*hop*(1-hop)
   const compress=happy&&!hand?Math.max(0,1-Math.abs(age-.11)/.11)+.78*Math.max(0,1-Math.abs(age-.61)/.10):0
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
   const rise=breathe*(6+z*3)-(service?.bow||0)*16-compress*21-q*7-z*13+pat*(5+6*Math.sin(t*8))-poke*8
   const shared=host.partner
   const lean=(shared?.lean||0)+(service?.look||0)*.073+turn+.022*Math.sin(life*2)+q*.072+z*.094-j*.045
   // 只有跳起才移动脚底，胸口的呼吸和落地缓冲以脚为支点。
   const dy=jump*35+(service?.skip||0)
   function headSpace(){
    c.save();c.translate(340+(service?.look||0)*19,210-rise-dy+(service?.bow||0)*10);c.rotate(lean);c.scale(1.06,1.06)
   }
   const momentum=(shared?.wind||0)*1.65+(service?.stride||0)*.27+lean*1.4+(rise+dy)*.005+.05*Math.sin(phase*1.6)
   const drift=skirt(momentum,dt),swing=jewel(momentum,dt),trail=pendant(swing,dt)
   const bones=ears.map(o=>{
    const side=o.side
    const twitch=Math.max(0,1-Math.abs((life+(side>0?4:0))%8-3.3)/.28)
    const sway=18*twitch+(service?.stride||0)*12+Math.sin(2.4*life+side*.53)*12+Math.sin(4.8*life)*3
    const offset=o.follow(side*(sway+lean*180)*(1-z*.58)+j*4,dt)
    const grabbed=pulling&&hand.side===side
    const dx=o.dx(grabbed?(held?Math.tanh(side*hand.x/60)*32:20*flick):0,dt)
    const lift=o.dy(grabbed?(held?Math.min(14,Math.max(-110,hand.y-16)):flick*40):0,dt)
    const bend=lift+o.bounce(rise*.65+dy*.55+side*5*Math.sin(life*2.4),dt)
    // 给耳尖留出圆弧半径和歪头时的垂直距离。
    const limit=39+(rise+dy)/1.06-Math.max(0,side*lean)*213
    return [side,Math.min(bend,limit),o.up(Math.max(j,(shared?.lift||0)*.78,(service?.lift||0)*(o.side===service?.dir?1:.58)),dt),o.inward(q,dt),z,Math.min(45,offset+dx)]
   })
   headSpace();for(const bone of bones)ear(c,...bone);c.restore()
   c.save();c.translate(340,640-dy);c.scale(1+compress*.036,1+rise/316)
   const width=id>=27?370:328
   // 腰带以下分段跟随，固定脚底。衣摆在转身时滞后半拍。
   const hem=drift*48
   for(let i=0;i<16;i++){
    const top=i/16,bottom=(i+1)/16
    const shift=u=>hem*Math.sin(Math.PI*u)*smooth((u-.2)*3)
    const a=shift(top),b=shift(bottom)
    c.save();c.translate(a,316*(top-1));c.transform(1,0,(b-a)*16/316,1,0,0)
    c.drawImage(body,0,top*body.height,body.width,body.height/16,-width/2,0,width,316/16+.45)
    c.restore()
   }
   if(service)collar(c,id)
   c.restore()
   if(shared&&!host.cuff){
    const a=canvas.width/680
    const rgb=c.getImageData(414*a,486*a,1,1).data
    host.cuff={img:body,color:rgb[3]>130?'rgb('+Array.from(rgb.slice(0,3)).join(',')+')':'#faaf99'}
   }
   headSpace();c.save();c.translate(-327,-205);c.clip(face)
   c.drawImage(head,66,57)
   const smile=Math.max(j,pat,shared?.smile||0,service?.smile||0)
   eyes(c,Math.max(blink,z,smile),smile,z,poke*side)
   mouth(c,Math.max(j,poke*.58,pulling?strength*.82:0,service?.say||0))
   if(poke){
    const x=327+side*103,g=c.createRadialGradient(x,279,0,x,279,46)
    g.addColorStop(0,'#ff6868');g.addColorStop(1,'#ff686800')
    c.globalAlpha=.72*poke;c.fillStyle=g;c.fillRect(x-46,233,92,92)
   }
   c.restore()
   // 桃花下的金链和玉坠分别绕各自的连接点摆动。
   c.save();c.translate(-151,-44);c.rotate(swing-lean)
   ink(c,'M0 0 L0 29','#ce8441',5)
   c.translate(0,29);c.rotate((trail-swing)*2)
   ink(c,'M0 0 L0 22','#ffc565',5)
   for(const [y,r,color] of [[0,7,'#ffe8a2'],[25,10,'#8dd2b5']]){
    c.beginPath();c.ellipse(0,y,r,r*1.2,0,0,TAU);c.fillStyle=color;c.fill()
    c.strokeStyle='#a65a33';c.lineWidth=2;c.stroke()
    c.fillStyle='white';c.beginPath();c.arc(-3,y-3,2,0,TAU);c.fill()
   }
   c.restore()
   if(pin){
    const w=[155,189,160,165,202,218,194,135][id-24]
    c.save();c.translate(134,-80);c.rotate(swing-lean*.85);c.drawImage(pin,-w/2,-61,w,w*pin.height/pin.width);c.restore()
   }
   if(q>.18){
    // 收耳时只让耳尖越过脸颊，根部仍留在头后。
    for(const bone of bones){
     c.save();c.globalAlpha=smooth((q-.18)/.54);ear(c,...bone,true);c.restore()
    }
   }
   c.restore()
   if(service)serveSleeves(c,id,service,body,dy,rise)
   if(hand&&t<1.05){
    c.save();c.translate(340+side*(hand.kind==='pat'?79:183)+12*Math.sin(t*6),hand.kind==='pat'?80-t*55:204-t*102)
    c.globalAlpha=smooth(t/.13)*(1-smooth((t-.58)/.45))
    c.scale(1+.16*Math.sin(t*10),1+.16*Math.sin(t*10))
    c.fillStyle='#fa7483';c.strokeStyle='#fff5db';c.lineWidth=4
    const heart=new Path2D('M0 18 C-47 -9 -12 -30 0 -12 C12 -30 47 -9 0 18Z')
    c.stroke(heart);c.fill(heart);c.restore()
   }
   if(!host.classList.contains('lopReady'))host.classList.add('lopReady')
  }
  host.after(canvas);frame=requestAnimationFrame(loop)
  return {update,touch,stop(){cancelAnimationFrame(frame);canvas.remove();host.classList.remove('lopReady')}}
 }
 const active=new Map()
 window.bindLopTouch=(enabled,feedback)=>{
  let drag,consumed
  document.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||drag)return
   consumed=null
   const root=e.target.closest('#ham,#yardBunny,#page .large')
   if(!root||!enabled(root))return
   const img=root.querySelector('img[data-lop-id]')
   if(!img)return
   const rect=(root.querySelector('.lopLive')||img).getBoundingClientRect()
   const size=Math.min(rect.width,rect.height),scale=680/size
   const x=(e.clientX-rect.left-rect.width/2)*scale
   const y=(e.clientY-rect.top-(rect.height-size)*(root.matches('.large')?.5:1))*scale
   const d=Math.abs(x)
   if(d>303||y<38||y>625)return
   const kind=d>146&&y>145?'pull':y<198&&d<162?'pat':y>=198&&y<363&&d>=38?'poke':null
   if(!kind)return
   root.setPointerCapture(e.pointerId)
   drag={root,id:e.pointerId,rig:active.get(img),kind,side:Math.sign(x)||1,scale,x:e.clientX,y:e.clientY}
   drag.rig?.touch('start',drag)
  },true)
  document.addEventListener('pointermove',e=>{
   if(drag?.id===e.pointerId)drag.rig?.touch('move',null,(e.clientX-drag.x)*drag.scale,(e.clientY-drag.y)*drag.scale)
  },true)
  function finish(e){
   if(drag?.id!==e.pointerId)return
   const {root,rig,kind}=drag
   drag=null
   rig?.touch(e.type==='pointerup'?'end':'cancel')
   if(e.type==='pointerup'){consumed=root;feedback(kind,root)}
  }
  window.addEventListener('blur',()=>{drag?.rig?.touch('cancel');drag=null})
  for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,finish,true)
  document.addEventListener('click',e=>{
   if(consumed?.contains(e.target)&&e.detail){consumed=null;e.stopImmediatePropagation();e.preventDefault()}
  },true)
 }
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
