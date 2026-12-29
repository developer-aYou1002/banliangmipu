// 两位角色共享 800 × 440 舞台。动作以交杯、落掌等接触点定位。
;(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=x=>Math.min(1,Math.max(x,0)),mix=(a,b,k)=>a+(b-a)*k
const art=[]
function atlas(id){
 const n=Number(id>0&&id!==5)
 if(!art[n]){
  const img=new Image()
  img.src=n?ART.midouCostumes:ART.midou
  art[n]=img
 }
 return art[n]
}
const cape=new Image(),pin=new Image()
cape.src=ART.cape;pin.src=ART.part41
const roles=[
 [335,47,1,'#f8b540',[[286,209],[425,176]]],
 [338,29,1,'#eb8062',[[282,193],[421,170]]],
 [990,31,1.03,'#4c907d',[[955,193],[1077,174]]],
 [321,646,1.13,'#d74443',[[277,812]]],
 [951,645,1.12,'#9777bd',[]],
 [335,47,1,'#237f97',[[286,209],[425,176]]]
]
// 按耳廓和腮帮裁切，避开各套衣服本来持有的道具。
const heads=[
 'M186 166C121 137 202 26 273 99Q323 65 372 89C409 6 530 56 466 139Q490 160 496 175C575 190 603 336 491 365Q334 402 180 364C76 353 92 216 186 166Z',
 'M118 211L95 77L212 26L311 64L356 67L381 22H486L480 138L523 170Q600 237 534 326Q361 407 147 342Q66 289 118 211Z',
 'M777 227L790 89L901 15L1010 28H1121L1134 152Q1239 183 1191 299Q1178 336 1076 332L876 329L783 242Z',
 'M83 873L69 675L293 628H462L464 745Q566 800 510 892Q395 981 165 924L103 886Z',
 'M737 865L757 628H1110L1100 781Q1182 825 1139 928Q1110 977 947 973L799 961Q736 948 737 865Z'
].map(d=>new Path2D(d))
// 原图坐标。按衣襟裁开双爪原本抱着的器物，留下腰带、绣花和鞋履。
let originalCut
const clothes=[
 [340,565,.51,'M70 365L200 365L218 412L302 421L435 415L493 433L544 460V587H70Z'],
 [332,602,.49,'M54 353L191 363L242 445L310 448L318 396L465 397L487 444L543 451V610H54Z'],
 [932,604,.47,'M676 317L843 307L853 402L981 432L963 475L1011 507L1084 492L1103 602L977 621L676 589Z'],
 [272,1229,.44,'M25 964L135 975L156 927L225 952L302 959L369 984L448 927L439 1054L476 1149L464 1236H25Z'],
 [953,1230,.41,'M656 853L756 853L816 955L938 988L874 1087L890 1237H656ZM1040 976L1149 880L1234 869V1232H1025L1056 1097L1012 1066Z']
].map(([x,y,s,d])=>({x,y,s,mask:new Path2D(d)}))
// 铰点位于珠链上端，流苏的延迟大于衣摆。
const jewels=[[],[[154,186,'M108 181L168 188L178 254L104 244Z']],
 [],[[157,822,'M92 866L143 820L183 822L188 890L124 894Z']],
 [[955,752,'M945 747H968L980 789H947Z'],[775,811,'M737 854L771 806L784 815L764 868Z']]
].map(list=>list.map(([x,y,d])=>[x,y,new Path2D(d)]))
const specials=['捏饭团','分桂糕','展家书','点鱼灯','拉年糕','连星河']
// 每组用米兜衣装编号作固定索引。角色穿搭和已收录的回忆分开保存。
const duets=[
 [12,'杏香翻翻乐','接住这张小杏饼！','嘿，翻了个面！','第一张留给你。'],
 [0,'桃花与桂香','桃花落进茶里啦。','叮！敬小掌柜。','也敬我的好搭档！'],
 [2,'锦鲤送福','网里有动静！','哇，金色的锦鲤！','游回家吧，小锦鲤。'],
 [23,'灯火寄愿','悄悄许个愿吧。','三、二、一，放手！','明年也一起开店！'],
 [27,'月上双影','对着月亮比一比？','小兔子遇到小仓鼠。','原来是我俩呀！']
]
function paired(suit,wear){return duets[wear]?.[0]===suit}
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
  const fabric=typeof color==='object'?color:null
  if(fabric)color=fabric.color
  const l=Math.hypot(x-ax,y-ay),r=Math.atan2(y-ay,x-ax)
  at(ax,ay,r,()=>{
   const end=Math.max(6,l-14)
   if(fabric&&l<12)return
   c.scale(1,fabric ? .77 : .82)
   if(fabric)c.globalAlpha=clamp((l-12)/15)
   path('M-14 -26 Q'+l*.38+' -16 '+end+' -30L'+end+' 29 Q'+l*.35+' 46 -18 24 Q-39 -2 -14 -26Z',gradient(-29,62,color,'#fff1ce'))
   if(fabric){
    c.save()
    const img=fabric.img
    c.clip(new Path2D('M-14 -26 Q'+l*.38+' -16 '+end+' -30L'+end+' 29 Q'+l*.35+' 46 -18 24 Q-39 -2 -14 -26Z'))
    c.drawImage(img,img.width*.785,img.height*.31,img.width*.11,img.height*.27,-26,-32,end+28,72)
    c.restore()
   }
   path('M-11 19 Q'+l*.5+' 38 '+end+' 19',null,'#ffe999',4)
   oval(end,0,12,30,'#ffecbd','#a35630')
   if(!fabric){
    const id=roles.findIndex(r=>r[3]===color)
    const swatch=[[242,447,54,45],[332,500,73,42],[847,432,54,31],[255,1091,71,58],[767,1063,56,67]][id]
    if(swatch){
     c.save()
     c.clip(new Path2D('M-13 -25 Q'+l*.38+' -15 '+end+' -28L'+end+' 27 Q'+l*.35+' 44 -17 23 Q-37 -2 -13 -25Z'))
     c.globalAlpha=.8
     c.drawImage(atlas(id),...swatch,-25,-30,end+26,72)
     c.restore()
    }
    const trim=color==='#4c907d'?'#623d2b':'#f8c45d'
    path('M'+(end-9)+' -23q-8 20 0 46',null,trim,4)
    if(l>40)path('M'+(end-16)+' -22q-7 20 0 45',null,'#fff8dc',2)
   }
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
 function hamster(id,x,y,lean,eyes,bob,cloth,dangle){
  const [cx,cy,scale,color,coords]=roles[id],img=atlas(id)
  const star=id===5
  if(star)id=0
  at(x,y,0,()=>{
   const {x:u,y:v,s,mask}=clothes[id]
   // 保持脚底固定，弹跳和急停时腰部与下摆反向回弹。
   at(0,0,0,()=>{
    c.transform(1,0,cloth,1-bob*.003,0,0)
    if(star){
     for(const side of [-1,1])oval(34*side,-13,19,12,'#ffeed9','#995330')
     if(cape.naturalWidth)c.drawImage(cape,-108,-146,216,144)
     return
    }
    c.scale(-s,s);c.translate(-u,-v)
    c.save();c.clip(mask)
    if(!id)c.clip(originalCut ||= new Path2D(document.querySelector('#mdShape path').getAttribute('d')))
    c.drawImage(img,0,0)
    c.restore()
    if(id===4){
     // 捣米官起身后，用两侧原画的星纹布补齐原本被石臼遮挡的下摆。
     path('M839 1082L960 952L1067 1098L1027 1207Q938 1232 883 1206Z',gradient(978,220,'#ba9cd7','#795796'),'#935684',5)
     path('M870 1173Q951 1218 1053 1172M875 1188Q951 1232 1035 1191',null,'#ffe6ac',7)
     flower(955,1138,19)
    }
   })
   // 衣领藏在头的后面，抬手时仍能露出交领和扣子。
   at(-cloth*80,-91,cloth,()=>{
    path('M-55 -43L52 -41L58 9Q0 21 -58 9Z',gradient(-38,55,color,['#f2a32d','#dc6846','#345d51','#bc3431','#9565ad'][id]))
    path('M-37 -28L9 7L44 -29',null,'#ffe5a3',6)
    flower(5,4,5)
   })
   at(0,-116,lean,()=>{
    // 用同款原画的头部，遮住原来的工具，给下颌补上暖色绒毛。
    c.scale(-.565*scale,.565*scale);c.translate(-cx,-cy-301/scale)
    oval(cx,cy+236/scale,212/scale,87/scale,'#ffebd7','#ac5c37')
    c.save();c.clip(heads[id])
    // 让脸颊和下巴沿同一条弧线收口，裁掉衣领、卷轴与茶盘的边缘。
    const jaw=cy+284/scale
    c.beginPath();c.moveTo(cx-256,cy-4);c.lineTo(cx+256,cy-4)
    c.lineTo(cx+247,cy+220);c.bezierCurveTo(cx+214,jaw+81,cx-182,jaw+85,cx-244,cy+217);c.closePath();c.clip()
    for(const [, ,part] of jewels[id]){
     const region=new Path2D();region.rect(0,0,1254,1254);region.addPath(part)
     c.clip(region,'evenodd')
    }
    c.drawImage(img,0,0)
    c.restore()
    c.save()
    for(const [px,py,part] of jewels[id]){
     oval(px,py+11,8,15,'#ffdeb1')
     at(px,py,dangle,()=>{c.translate(-px,-py);c.clip(part);c.drawImage(img,0,0)})
    }
    c.restore()
    const top=[239,222,251,855,873][id],base=cy+284/scale
    const left=cx-194/scale,right=cx+194/scale
    const g=gradient(top-4,base-top+44,'#ffecdb00','#ffd3ae')
    g.addColorStop(.23,'#ffecd9');g.addColorStop(.75,'#ffe8d2')
    const line='M'+left+' '+base+' C'+(left+44)+' '+(base+54)+' '+(right-44)+' '+(base+54)+' '+right+' '+base
    path(line+' Q'+(right+13)+' '+(base-22)+' '+(right-16)+' '+top+' H'+(left+23)+' Q'+(left-9)+' '+(base-25)+' '+left+' '+base,g,null)
    path(line,null,'#ad623b',4)
    if(id===2||id===4){
     at(cx,base+30,0,()=>{
      path('M-118 -11 Q0 24 118 -11 Q110 34 0 35 Q-104 34 -118 -11Z',color,'#85482d',4)
      path('M-98 3Q0 36 98 3',null,'#ffdc96',5)
     })
    }
    if(star&&pin.naturalWidth)at(196,172,dangle-.55,()=>c.drawImage(pin,-86,-69,172,133))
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
  // 两爪的世界坐标也是道具的支点，拉伸和展开时不脱手。
 function gift(id,x,y,gap,u,t,suit){
  at(x,y,0,()=>{
   if(id===0){
    c.scale(1+.14*u,1-.15*u)
    path('M-56 18Q-55 -8 -21 -43Q0 -65 22 -43Q60 -4 56 20Q56 44 0 42Q-55 45 -56 18Z',gradient(-44,88,'#fffefa','#ffdfb5'))
    path('M-21 41V9Q0 3 21 9V41Z','#39594a')
    flower(1,-16,10)
   }else if(id===1){
    for(const side of [-1,1])at(side*(gap-17),-12*u,side*.26*u,()=>{
     c.scale(side,1)
     path('M-23 -29Q30 -33 25 -6L25 21Q13 34 -23 30L-18 12L-24 4L-18 -9Z',gradient(-31,64,'#fff9b7','#ed962b'))
     path('M-21 -10Q5 2 25 -9',null,'#d88332')
     flower(0,-18,10)
    })
   }else if(id===2){
    c.fillStyle=gradient(-38,76,'#ffe19d','#fff8dc');c.fillRect(-gap,-38,gap*2,76)
    c.strokeStyle='#b76634';c.strokeRect(-gap,-38,gap*2,76)
    for(const side of [-1,1])at(side*gap,0,0,()=>path('M-8 -46H8V46H-8Z','#ad5132'))
    c.fillStyle='#973c2d';c.font='bold 34px serif';c.textAlign='center'
    c.fillText('平安',0,13,gap*1.45)
   }else if(id===3){
    path('M'+(-gap)+' 0L0 -10L'+gap+' 0',null,'#8c4b24',6)
    at(0,-10,.24*Math.sin(5*t),()=>{
     if(u){
      const g=c.createRadialGradient(0,62,6,0,62,103)
      g.addColorStop(0,'#fff382');g.addColorStop(1,'#ffad1700')
      c.save();c.globalAlpha=u;oval(0,62,103,103,g);c.restore()
     }
     c.save();c.scale(.6,.6);c.translate(-546,-900)
     c.clip(new Path2D('M534 906H558V946Q615 944 615 1021Q678 1014 629 1131L566 1111L549 1184H477L502 1067Q464 1044 470 980L509 947L533 947Z'))
     c.drawImage(atlas(3),0,0);c.restore()
    })
   }else{
    const h=32-23*u
    path('M'+(-gap)+' -19Q0 '+(27-h)+' '+gap+' -19v40Q0 '+(41+h)+' '+(-gap)+' 21Z',gradient(-20,74,'#fffef6','#ffdfa8'))
    oval(0,17,11,8,'#ffa4a0')
    for(const n of [-1,1])oval(n*15,10,3,4,'#773b32')
   }
  })
  // 衣橱里的月、花、水、火纹样回应米兜，成对的主题额外点亮一圈。
  const matched=[[12,21,24],[0,1,26],[2,5,14,25],[3,15,23,29],[4,17,27,28]][id].includes(suit)
  for(let i=0;i<(matched?10:5);i++){
   const a=i*2.4+t*.56,r=gap+30+u*27
   at(x+Math.cos(a)*r,y+Math.sin(a)*r*.6-18,a,()=>{
    c.globalAlpha=u
    if([4,17,27].includes(suit))path('M-2 -12A12 12 0 1 0 12 1Q-4 6 -2 -12Z','#ffe072','#fff9df',2)
    else if([2,13,15,18,22,25,28].includes(suit))oval(0,0,8,8,'#8adce4','#fffceb')
    else if([3,16,23,29].includes(suit))path('M0 -15Q17 9 0 10Q-10 10 0 -15Z','#ff8f43','#ffe592',2)
    else flower(0,0,6)
   })
  }
 }
 // 双人道具以两只手的位置为锚点。抛饼、放灯和鱼跃离手后各走自己的轨迹。
 function scene(i,t,hold,ease,hand){
  const ready=hold(.18,1,3.6,4.43),raise=hold(.82,1.58,2.98,3.65)
  const arc=(start,end)=>Math.sin(Math.PI*clamp((t-start)/(end-start)))
  const x=379
  if(i===5){
   const high=hold(1.06,2.12,2.7,3.48)
   const y=288-high*75
   for(const side of [-1,1])hand(side===1,x+side*(40+high*54),y,ready)
   c.save();c.globalAlpha=ready
   c.beginPath()
   for(let n=-2;n<=2;n++){
    const a=x+n*(20+high*27),b=y-high*(4-n*n)*26
    c.lineTo(a,b)
   }
   c.strokeStyle='#fff5af';c.lineWidth=5;c.stroke()
   for(let n=-2;n<=2;n++)at(x+n*(20+high*27),y-high*(4-n*n)*26,t+n,()=>{
    oval(0,0,27,27,'#ffd24850')
    path('M0 -22L7 -6L21 0L7 6L0 22L-7 6L-21 0L-7 -6Z','#ffe463','#cd7538')
    oval(0,0,5,5,'white')
   })
   c.restore()
   spark(x,135,(t-2)/1.32,true)
  }else if(i===0){
   const pass=ease(1.2,2.15)-ease(2.53,3.48)
   const air=arc(1.2,2.15)+arc(2.53,3.48)
   const pans=[1.2,2.53].map((time,k)=>299-35*arc(time-.29,time+.26)+14*arc(time+.81,time+1.26))
   for(const k of [0,1]){
    const side=k?1:-1,y=pans[k]
    hand(k,x+side*105,y-1,ready)
    at(x+side*52,y,0,()=>{
     c.globalAlpha=ready
     path('M0 0h'+side*54,null,'#894629',10)
     path('M-46 -5Q0 49 46 -5Z','#744543')
     oval(0,-6,46,9,'#bb7761','#6e3929')
    })
   }
   at(x+52-104*pass,mix(pans[1],pans[0],pass)-17-148*air,Math.PI*2*pass,()=>{
    c.globalAlpha=ready
    oval(0,0,37,13,'#ffc457','#a94e1f');oval(0,-5,35,10,'#ffe698','#c77723');flower(0,-6,5)
   })
   spark(x-52,245,(t-2.12)/.49,false)
  }else if(i===1){
   const toast=hold(.9,1.66,2.03,2.78),sip=hold(2.46,2.99,3.29,3.75)
   for(const k of [0,1]){
    const side=k?1:-1,px=x+side*(77-37*toast+41*sip),py=270-61*toast-76*sip
    hand(k,px+side*24,py+32,ready)
    c.save();c.globalAlpha=ready;cup(px,py,-side*(.18*sip+.06*toast),t,ready*(1-sip));c.restore()
   }
   spark(x,209,(t-1.6)/.78,false)
   for(let n=0;n<9;n++)at(x+Math.sin(n*4+t)*125,32+((t*.39+.23*n)%1)*230,t+n,()=>{
    c.globalAlpha=ready;oval(0,0,6,10,'#ff9eaa','#ffede2')
   })
  }else if(i===2){
   const y=326-60*raise,jump=arc(1.52,3.17)
   for(const k of [0,1])hand(k,x+(k?89:-89),y,ready)
   at(x,y,0,()=>{
    c.globalAlpha=ready
    path('M-85 0Q0 133 85 0Z','#8ed3cebf','#34797b')
    for(let n=-2;n<=2;n++)path('M'+n*26+' 0l'+(-n*10)+' '+(57-n*n*6),null,'#efffff',3)
    oval(0,0,86,11,'#9ae0e4','#92502c')
   })
   at(x+66*(ease(1.52,3.17)-.5),y-3-151*jump,-1.1*Math.cos(Math.PI*clamp((t-1.52)/1.65)),()=>{
    c.globalAlpha=ready*(1-ease(3.16,3.41))
    path('M-23 0Q-65 -45 -53 3Q-64 41 -23 0Z','#ffb437')
    oval(0,0,36,23,'#ff8736','#a93f26');oval(-3,-3,9,20,'#fff1c0')
    oval(19,-4,6,6,'#633624');oval(20,-6,2,2,'white')
   })
   for(let n=-3;n<=3;n++)oval(x+n*23,y+8-(85-n*n*4)*arc(3.08,3.69),4*ready,7*ready,'#65cdde')
  }else if(i===3){
   const fly=ease(2,4.1),y=286-62*raise-270*fly-62*fly*(1-raise)
   for(const k of [0,1])hand(k,x+(k?44:-44)*(1+fly),286-62*raise,ready)
   at(x+fly*24,y,.1*Math.sin(5*t),()=>{
    c.globalAlpha=ready*(1-fly**4)
    oval(0,-32,82,83,'#ffcc5540')
    path('M-42 5L-56 -76Q0 -99 56 -76L42 5Z',gradient(-84,89,'#ed5040','#ffe065'))
    path('M-44 4H44M-17 -82L-13 2M17 -82L13 2',null,'#c54e2a',4)
    flower(0,-40,14);oval(0,3,14,8,'#fffad8')
   })
   spark(x,137,(t-2.17)/1.2,true)
  }else{
   const y=221-54*raise
   at(x,y,0,()=>{
    c.globalAlpha=ready
    oval(0,0,93,93,'#fff88557');oval(0,0,79,79,gradient(-79,158,'#fffde2','#ffce68'),'#fff8b4')
    for(const k of [0,1]){
     const shade='#81505a',side=k?1:-1
     at(side*(51-24*raise),22-10*arc(1.6+k*.4,2.48+k*.4),-side*.17,()=>{
      for(const n of [-1,1])oval(n*12,-19,n===1&&k?10:9,k?10:26,shade,null,n*.2)
      oval(0,0,26,22,shade);oval(-side*12,-3,3,3,'#ffe496')
     })
    }
   })
   for(const k of [0,1])hand(k,x+(k?51:-51),y+57,ready)
   spark(x,y-17,(t-1.68)/1.45,true)
  }
 }
 return {scene,arm,hamster,cup,spark,oval,gift}
}
const titles={duet:"双人奇遇",special:'衣装小剧场',tea:'米兜奉茶',pat:'摸摸米兜',five:'击掌庆祝'}
function stage(key,suit){
 return '<button class="friends" data-act="'+key+'" aria-label="'+titles[key]+'，点击重播"><span class="friendBunny"><img alt="" src="'+ART['suit'+suit]+'"></span><canvas width="800" height="440" aria-hidden="true"></canvas><small></small></button>'
}
function play(root,suit,wear){
 if(!root)return
 const host=root.querySelector('img'),bunny=host.parentElement,label=root.querySelector('small')
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d'),pen=draw(c)
 c.lineCap=c.lineJoin='round'
 let key,origin,frame=0,last=0,loadId=0
 const durations={duet:4.5,special:4.5,tea:5.4,pat:4.1,five:2.8}
 function pose(t){
  const ease=(a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
  const hold=(a,b,d,e)=>ease(a,b)*(1-ease(d,e))
  const duet=key==='duet',special=duet||key==='special',tea=key==='tea',pat=key==='pat'
  const near=special?hold(.1,.96,3.58,4.46):tea?hold(.15,1.18,4.18,5.2):pat?hold(.06,.94,3.18,4):hold(.05,.66,1.8,2.68)
  const sip=tea?hold(1.47,2.29,3.12,3.85):0
  const rub=pat?hold(.97,1.22,2.75,3.08):0
  const clap=key==='five'?hold(.35,.76,1.02,1.54):0
  const bounce=clap*Math.sin(Math.PI*clamp((t-.5)/.89))
  const stroke=rub*Math.cos((t-1.22)*8.4)
  const lift=pat?hold(.45,1.06,2.85,3.44):0
  const hop=near*(1-near)*Math.sin(15*t)*25
  const rx=211+near*(duet?26:pat?87:48),ry=14-27*bounce+8*sip+4*stroke
  const mx=588-near*(duet?60:pat?133:tea?104:87),my=409+hop+8*rub+5*stroke-33*bounce
  const reach=tea?hold(.45,1.42,3.93,4.91):0
  const delighted=special?hold(1.76,1.95,2.76,2.99):tea?hold(2.16,2.43,3.1,3.55):pat?rub:clap
  bunny.style.transform='translate('+((rx-210)/420*100)+'%,'+(ry/420*100)+'%)'
  const swing=dt=>{
   const u=Math.max(0,t-dt)
   const wave=(a,b)=>Math.sin(Math.PI*clamp((u-a)/b))
   return (wave(.06,.89)-wave(special?3.58:tea?4.18:pat?3.18:1.8,.79))*.14+
    (special ? .095*Math.sin(u*5)*near:pat ? .075*rub*Math.sin((u-1)*8.4):tea ? .09*(wave(1.43,.8)-wave(3.1,.8)):.17*(wave(.42,.55)-wave(.97,.56)))
  }
  host.partner={wind:swing(.09),lean:.12*near+.035*stroke,smile:delighted,lift:clap}
  c.clearRect(0,0,800,440)
  pen.oval(mx,409,92,12,'#8a432137')
  pen.hamster(wear,mx,my,-near*.105+stroke*.075+clap*.08,Math.max(rub,clap,sip*.97,delighted),hop,swing(.13),swing(.21)*2.15)
  const color=roles[wear][3],sleeve=host.cuff||'#f3a58e'
  const ax=rx+29,ay=ry+257,bx=mx-54,by=my-99
  pen.arm(mx+49,by,mx+32,my-73,color)
  if(duet||(special&&wear===5)){
   pen.scene(wear,t,hold,ease,(k,x,y,u)=>{
    if(k)pen.arm(bx,by,mix(bx+6,x,u),mix(by+18,y,u),color)
    else pen.arm(ax,ay,mix(ax,x,u),mix(ay,y,u),sleeve)
   })
  }else if(special){
   const open=hold(.28,1.08,3.55,4.36)
   const pulse=hold(1,1.54,1.62,2.18)+hold(2.18,2.72,2.84,3.4)
   const long=hold(1.06,2,2.78,3.51)
   const u=[pulse,long,long,long,pulse][wear]
   const gap=[63-15*u,40+41*u,24+52*u,54,34+56*u][wear]
   const cx=mix(mx-63,379,open)
   const cy=my-88-open*([19+14*u,24+10*u,32,52+51*u,24+15*u][wear])
   c.save();c.globalAlpha=clamp((open-.22)*2)
   pen.gift(wear,cx,cy,gap,u,t,suit)
   c.restore()
   pen.arm(bx,by,mix(bx+8,cx+gap,open),mix(by+20,cy+6,open),color)
   pen.arm(ax,ay,mix(ax,cx-gap,open),mix(ay,cy+6,open),sleeve)
  }else if(tea){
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
  const line=special&&wear===5?(t<1.6?'一张合照一颗星！':t<3.4?'连成星桥啦！':'我们还有好多明天。'):duet?duets[wear][t<1.53?2:t<3.39?3:4]:special?(t>3.6?'再玩一次吧！':t<1.6?['一起捏个饭团！','桂花糕，掰一半？','来信啦，快打开！','一起点亮它吧！','一人拉一边哦！'][wear]:['捏得和米兜一样圆！','大的那块给你。','家里一切都好。','小鱼游起来啦！','哇，还能拉好长！'][wear]):tea?(t<1.55?'掌柜的，喝口热茶吧。':t<3.6?'唔，好香呀！':'给米兜也留一杯。'):pat?(t<1?'今天辛苦啦。':'嘿嘿，再摸一下嘛！'):(t<.8?'来，击个掌！':'好搭档！')
  if(label.textContent!==line)label.textContent=line
 }
 function tick(now){
  if(!root.isConnected||(!root.classList.contains('atCounter')&&!root.closest('dialog[open]')))return
  if(reduced.matches){pose({duet:2.15,special:2.68,tea:2.6,pat:1.8,five:.91}[key]);return}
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
  const action=suit===30&&wear===5?"special":paired(suit,wear)&&Math.random()<.7?'duet':wear===1?'tea':'pat'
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
// 让堂食也能使用奇遇里的空手原画、袖子与挂饰。只给出当前衣装的画笔。
function diningBrush(c,id){
 const {hamster,arm,oval}=draw(c),img=atlas(id)
 const assets=id===5?[img,cape,pin]:[img]
 return {hamster,arm,oval,img,color:roles[id][3],assets}
}
window.shopFriends={duets,paired,specials,play,stage,visit,diningBrush}
})()
