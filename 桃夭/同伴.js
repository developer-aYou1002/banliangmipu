// 两位角色共享 800 × 440 舞台。动作以交杯、落掌等接触点定位。
;(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=x=>Math.min(1,Math.max(x,0)),mix=(a,b,k)=>a+(b-a)*k
const art=[]
function atlas(id){
 const n=Number(id>0)
 if(!art[n]){
  const img=new Image()
  img.src=n?ART.midouCostumes:ART.midou
  art[n]=img
 }
 return art[n]
}
const roles=[
 [335,47,1,'#f8b540',[[286,209],[425,176]]],
 [338,29,1,'#eb8062',[[282,193],[421,170]]],
 [990,31,1.03,'#4c907d',[[955,193],[1077,174]]],
 [321,646,1.13,'#d74443',[[277,812]]],
 [951,645,1.12,'#9777bd',[]]
]
// 按耳廓和腮帮裁切，避开各套衣服本来持有的道具。
const heads=[
 'M186 166C121 137 202 26 273 99Q323 65 372 89C409 6 530 56 466 139Q490 160 496 175C575 190 603 336 491 365Q334 402 180 364C76 353 92 216 186 166Z',
 'M118 211L95 77L212 26L311 64L356 67L381 22H486L480 138L523 170Q600 237 534 326Q361 407 147 342Q66 289 118 211Z',
 'M777 227L790 89L901 15L1010 28H1121L1134 152Q1239 183 1191 299Q1178 336 1076 332L876 329L783 242Z',
 'M83 873L69 675L293 628H462L464 745Q566 800 510 892Q395 981 165 924L103 886Z',
 'M737 865L757 628H1110L1100 781Q1182 825 1139 928Q1110 977 947 973L799 961Q736 948 737 865Z'
].map(d=>new Path2D(d))
function draw(c){
 function path(d,fill,edge='#904624',w=3){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
 }
 function oval(x,y,a,b,color,edge=null,angle=0){
  c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fillStyle=color;c.fill()
  if(edge){c.lineWidth=3;c.strokeStyle=edge;c.stroke()}
 }
 function at(x,y,r,fn){c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
 function gradient(y,h,a,b){
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function flower(x,y,r){
  for(let i=0;i<5;i++)oval(x+r*Math.sin(i*1.257),y+r*Math.cos(i*1.257),r*.7,r*.7,'#fff2bc')
  oval(x,y,r*.6,r*.6,'#f29c3b')
 }
 function arm(ax,ay,x,y,color,up=0){
  const l=Math.hypot(x-ax,y-ay),r=Math.atan2(y-ay,x-ax)
  at(ax,ay,r,()=>{
   const end=Math.max(6,l-14)
   path('M-14 -26 Q'+l*.38+' -16 '+end+' -30L'+end+' 29 Q'+l*.35+' 46 -18 24 Q-39 -2 -14 -26Z',gradient(-29,62,color,'#fff1ce'))
   path('M-11 19 Q'+l*.5+' 38 '+end+' 19',null,'#ffe999',4)
   oval(end,0,12,30,'#ffecbd','#a35630')
   if(l>46){
    path('M'+(end-12)+' -24q-8 21 0 49',null,'#bb7945',3)
    flower(end-27,1,6)
   }
   oval(l,0,up?19:23,up?26:19,gradient(-18,38,'#fffef6','#ffd9b5'),'#a5532f',up?-r:0)
   if(up)at(l,0,-r,()=>{
    oval(0,6,9,7,'#f69992')
    for(let n=-1;n<=1;n++)oval(n*9,-7+Math.abs(n)*3,3,4,'#faa09b')
   })
  })
 }
 function hamster(id,x,y,lean,eyes,bob){
  const [cx,cy,scale,color,coords]=roles[id],img=atlas(id)
  at(x,y,0,()=>{
   for(const n of [-1,1])oval(36*n,-10+n*bob,23,11,'#ffdeb8','#a45b35')
   path('M-62 -120 Q-74 -66 -89 -33 Q-35 -3 0 -20 Q41 -6 88 -33 L58 -118Z',gradient(-120,115,'#ffdb8f',color))
   path('M-80 -40 Q0 -11 80 -40M-70 -83Q0 -61 70 -83',null,'#ffecae',6)
   path('M-43 -110L33 -49M42 -110L-32 -49',null,'#fff3d0',10)
   flower(0,-57,9)
   for(let n of [-1,1])flower(n*46,-42,5)
   at(0,-116,lean,()=>{
    // 用同款原画的头部，遮住原来的工具，给下颌补上暖色绒毛。
    c.scale(-.565*scale,.565*scale);c.translate(-cx,-cy-301/scale)
    c.save();c.clip(heads[id])
    // 让脸颊和下巴沿同一条弧线收口，裁掉衣领、卷轴与茶盘的边缘。
    const jaw=cy+284/scale
    c.beginPath();c.moveTo(cx-256,cy-4);c.lineTo(cx+256,cy-4)
    c.lineTo(cx+247,cy+220);c.bezierCurveTo(cx+214,jaw+81,cx-182,jaw+85,cx-244,cy+217);c.closePath();c.clip()
    if(img.naturalWidth)c.drawImage(img,0,0)
    c.restore()
    const top=[244,228,255,859,877][id],base=cy+284/scale
    const left=cx-194/scale,right=cx+194/scale
    const g=gradient(top-12,base-top+54,'#ffeedd00','#ffe2c7')
    g.addColorStop(.19,'#ffebd8');g.addColorStop(.72,'#ffe6cd')
    const line='M'+left+' '+base+' C'+(left+34)+' '+(base+53)+' '+(right-34)+' '+(base+53)+' '+right+' '+base
    path(line+' Q'+(cx+115)+' '+(base-39)+' '+(cx+91)+' '+top+' L'+(cx-73)+' '+top+'Z',g,null)
    path(line,null,'#ad623b',4)
    if(id===2||id===4){
     path('M'+(cx-163)+' '+(base-5)+'Q'+cx+' '+(base+55)+' '+(cx+157)+' '+(base-7)+'L'+(cx+137)+' '+(base+18)+'Q'+cx+' '+(base+91)+' '+(cx-157)+' '+(base+15)+'Z',color,'#7c5034',4)
    }
    if(eyes>0)for(const [a,b] of coords){
     at(a,b,-.14,()=>{
      c.globalAlpha=eyes
      const f=c.createRadialGradient(0,0,26,0,0,46);f.addColorStop(0,'#fff0e0');f.addColorStop(1,'#fff0e000')
      oval(0,0,46,46,f)
      path('M-21 4Q0 -17 21 4',null,'#823f27',8)
     })
    }
   })
  })
 }
 function cup(x,y,r,t,alpha){
  at(x,y,r,()=>{
   oval(0,39,23,6,'#88b99c','#7b4828')
   path('M-40 0 Q-34 54 0 38 Q35 49 40 0Z',gradient(0,38,'#ecffdf','#69b49c'))
   oval(0,0,40,10,'#eaffdb','#7b4828')
   oval(0,1,33,6,'#e89b42')
   flower(0,23,6)
   for(let n=0;n<2;n++){
    const v=(t*.91+n*.5)%1
    c.globalAlpha=Math.sin(v*Math.PI)*alpha
    at(17*n-9,-14-v*48,0,()=>path('M0 0Q-13 -10 0 -21Q10 -31 0 -39',null,'#fffaf1',6))
   }
  })
 }
 function spark(x,y,v,heart){
  if(v<=0||v>=1)return
  c.save();c.globalAlpha=Math.sin(Math.PI*v)**.55
  for(let k=0;k<(heart?3:8);k++){
   const angle=k*Math.PI/4,len=30+v*80
   at(heart?x+(k-1)*52:x+Math.cos(angle)*len,heart?y-v*78+Math.abs(k-1)*20:y+Math.sin(angle)*len,heart?(k-1)*.2:angle,()=>{
    path(heart?'M0 15 C-47 -10 -9 -29 0 -11 C11 -29 45 -9 0 15Z':'M-9 0Q0 -3 0 -13Q3 0 10 0Q0 2 0 13Q-1 0 -9 0Z',heart?'#ff7887':'#ffda56','#fff8de',3)
   })
  }
  c.restore()
 }
 return {arm,hamster,cup,spark,oval}
}
const titles={tea:'米兜奉茶',pat:'摸摸米兜',five:'击掌庆祝'}
function stage(key,suit){
 return '<button class="friends" data-act="'+key+'" aria-label="'+titles[key]+'，点击重播"><span class="friendBunny"><img alt="" src="'+ART['suit'+suit]+'"></span><canvas width="800" height="440" aria-hidden="true"></canvas><small></small></button>'
}
function play(root,suit,wear){
 if(!root)return
 const host=root.querySelector('img'),bunny=host.parentElement,label=root.querySelector('small')
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),pen=draw(c)
 c.lineCap=c.lineJoin='round'
 let key,origin,frame=0,last=0,loadId=0
 const durations={tea:5.4,pat:4.1,five:2.8}
 function pose(t){
  const ease=(a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
  const hold=(a,b,d,e)=>ease(a,b)*(1-ease(d,e))
  const tea=key==='tea',pat=key==='pat'
  const near=tea?hold(.15,1.18,4.18,5.2):pat?hold(.06,.94,3.18,4):hold(.05,.66,1.8,2.68)
  const sip=tea?hold(1.47,2.29,3.12,3.85):0
  const rub=pat?hold(.97,1.22,2.75,3.08):0
  const clap=key==='five'?hold(.35,.76,1.02,1.54):0
  const bounce=clap*Math.sin(Math.PI*clamp((t-.5)/.89))
  const stroke=rub*Math.cos((t-1.22)*8.4)
  const lift=pat?hold(.45,1.06,2.85,3.44):0
  const hop=near*(1-near)*Math.sin(15*t)*25
  const rx=211+near*(pat?87:48),ry=14-27*bounce+8*sip+4*stroke
  const mx=588-near*(pat?133:tea?104:87),my=409+hop+8*rub+5*stroke-33*bounce
  const reach=tea?hold(.45,1.42,3.93,4.91):0
  const delighted=tea?hold(2.16,2.43,3.1,3.55):pat?rub:clap
  bunny.style.transform='translate('+((rx-210)/420*100)+'%,'+(ry/420*100)+'%)'
  host.partner={lean:.12*near+.035*stroke,smile:delighted,lift:clap}
  c.clearRect(0,0,800,440)
  pen.oval(mx,409,92,12,'#8a432137')
  pen.hamster(wear,mx,my,-near*.105+stroke*.075+clap*.08,Math.max(rub,clap,sip*.97),hop)
  const color=roles[wear][3],sleeve=host.cuff||'#f3a58e'
  const ax=rx+45,ay=ry+254,bx=mx-54,by=my-99
  pen.arm(mx+49,by,mx+32,my-73,color)
  if(tea){
   // 杯子先随米兜走，再落在两爪之间，交接后只跟桃夭走。
   const cx=mix(mix(mx-84,368,reach),rx+2,sip),cy=mix(my-126-47*reach,ry+174,sip)
   const take=hold(.73,1.45,4,4.59)
   pen.arm(bx,by,mix(mix(mx-55,397,reach),mx-34,sip),mix(cy+25,by+12,sip),color)
   pen.arm(ax,ay,mix(ax-10,cx-22,take),mix(ay+8,cy+28,take),sleeve)
   pen.cup(cx,cy,-.22*sip,t,1-sip)
   pen.spark(rx+81,92,(t-2.7)/1.3,true)
  }else if(pat){
   const tx=mx-66+rub*Math.sin((t-1.22)*8.4)*15,ty=my-254+4*stroke
   pen.arm(bx,by,mx-40,by+21,color)
   pen.arm(ax+8*lift,ay-14*lift,mix(ax-5,tx,lift),mix(ay+7,ty,lift)-24*Math.sin(lift*Math.PI),sleeve)
   pen.spark(mx+89,161,(t-1)/1.9,true)
  }else{
   const y=256-29*clap-24*bounce
   pen.arm(ax,ay,mix(ax-5,366,clap),mix(ay+6,y,clap),sleeve,clap>.25)
   pen.arm(bx,by,mix(bx+5,404,clap),mix(by+14,y,clap),color,clap>.25)
   pen.spark(385,184,(t-.74)/.8,false)
  }
  const line=tea?(t<1.55?'掌柜的，喝口热茶吧。':t<3.6?'唔，好香呀！':'给米兜也留一杯。'):pat?(t<1?'今天辛苦啦。':'嘿嘿，再摸一下嘛！'):(t<.8?'来，击个掌！':'好搭档！')
  if(label.textContent!==line)label.textContent=line
 }
 function tick(now){
  if(!root.isConnected||!root.closest('dialog[open]'))return
  if(reduced.matches){pose({tea:2.6,pat:1.8,five:.91}[key]);return}
  if(!origin)origin=now
  const t=(now-origin)/1000
  if(now-last>=32){last=now;pose(Math.min(t,durations[key]))}
  if(t<durations[key])frame=requestAnimationFrame(tick)
  else pose(durations[key])
 }
 function start(action){
  cancelAnimationFrame(frame);key=action;origin=0;last=0
  root.dataset.act=key;root.setAttribute('aria-label',titles[key]+'，点击重播')
  for(const b of root.parentElement.querySelectorAll('[data-play]'))b.setAttribute('aria-pressed',b.dataset.play===key)
  const id=++loadId,img=atlas(wear)
  if(img.naturalWidth)tick(performance.now())
  else img.decode().then(()=>{if(root.isConnected&&!origin&&id===loadId)tick(performance.now())}).catch(()=>{})
 }
 window.lopPose(host,suit,'suit')
 root.onclick=()=>start(key)
 for(const b of root.parentElement.querySelectorAll('[data-play]'))b.onclick=()=>start(b.dataset.play)
 start(root.dataset.act)
}
// 设置变更时重新对齐茶杯和爪子，关闭弹窗后不再刷新舞台。
reduced.addEventListener('change',()=>document.querySelectorAll('dialog[open] .friends').forEach(node=>node.click()))
function visit(room,suit,wear){
 if(reduced.matches)return
 const show=()=>{
  if(!room.isConnected||!room.closest('dialog[open]')||reduced.matches||document.hidden)return
  const action=wear===1?'tea':'pat'
  room.insertAdjacentHTML('afterend',stage(action,suit))
  const node=room.nextElementSibling
  node.classList.add('dropIn');room.hidden=true
  play(node,suit,wear)
  let timer
  const reset=()=>{clearTimeout(timer);timer=setTimeout(()=>{node.remove();room.hidden=false},action==='tea'?5900:4700)}
  node.addEventListener('click',reset);reset()
 }
 setTimeout(show,6500)
}
window.shopFriends={play,stage,visit}
})()
