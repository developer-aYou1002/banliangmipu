;(()=>{
const suits=[
 ['R','稻香伙计',0,0,'#318778','#13534d','#ffcc60','捧米献礼'],
 ['SR','桂花跑堂',3,0,'#f19738','#a74626','#fff3aa','奉茶'],
 ['SR','竹林镖师',8,0,'#447aa1','#243d69','#b6f2da','踏竹送货'],
 ['SSR','灯市锦衣',12,120,'#d74448','#862038','#ffdf76','提灯迎客'],
 ['典藏','月宫捣米官',20,260,'#8069bc','#44347c','#ffdd89','月下捣米'],
 ['隐藏','拾星使',-1,0,'#218497','#243652','#fff7ae','连星河']
]
// 原画按 1254 方形图集坐标取左上角，四套新衣使用另一张独立图集。
const ns='http://www.w3.org/2000/svg'
const sheet=document.createElementNS(ns,'svg')
sheet.style.cssText='position:absolute;width:0;height:0;overflow:hidden'
sheet.setAttribute('aria-hidden','true')
sheet.innerHTML='<defs><image id="mdOriginal" width="1254" height="1254"/>'+
 '<clipPath id="mdShape"><path d="M187 167C125 142 199 31 260 84L274 100Q323 69 373 89C399 14 522 53 468 140Q489 161 495 175C581 190 604 343 496 363Q517 392 501 416L507 439L490 451Q507 471 476 480Q486 520 420 523Q406 571 351 549L291 558Q242 583 218 554Q188 553 180 533Q148 525 155 472L136 501Q118 505 99 481L125 435C76 395 126 363 176 377L197 371Q144 373 116 321Q94 297 119 252L113 246Q126 222 143 214Q148 197 175 186Z"/></clipPath>'+
 '<image id="mdCostumes" width="1254" height="1254"/>'+
 '<radialGradient id="mdLight"><stop stop-color="#fff8b7" stop-opacity=".88"/><stop offset="1" stop-color="#ffae28" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="mdCream"><stop offset="55%" stop-color="#fff1df"/><stop offset="100%" stop-color="#fff1df" stop-opacity="0"/></radialGradient>'+
 '</defs>'
sheet.querySelector('#mdOriginal').setAttribute('href',ART.midou)
sheet.querySelector('#mdCostumes').setAttribute('href',ART.midouCostumes)
document.body.append(sheet)
// 每套原画各自取景，右下格与鱼灯尾部之间只留了几像素的透明边。
const frames=[
 ['58 12 555 590',[[286,209],[425,176]]],
 ['5 -14 637 670',[[282,193],[421,170]]],
 ['595 0 660 696',[[955,193],[1077,174]]],
 ['-8 602 738 778',[[277,812]]],
 ['622 590 642 676',[]]
]
function eyelids(eyes){
 return '<g class="mdLids">'+eyes.map(([x,y])=>'<g transform="translate('+x+' '+y+') rotate(-10)"><ellipse rx="43" ry="47" fill="url(#mdCream)"/><path d="M-20 2Q0 -16 20 2" fill="none" stroke="#803820" stroke-linecap="round" stroke-width="9"/></g>').join('')+'</g>'
}
const accents=[
 '',
 '<g fill="none" stroke="#fffef2" stroke-linecap="round" stroke-width="8"><path class="mdVapor" d="M429 284q-18 -12 0 -25t0 -23"/><path class="mdVapor" d="M451 276q15 -11 0 -27"/></g>',
 '<g fill="#91b352" stroke="#596b38" stroke-width="2"><path class="mdLeaf" d="M676 350q-1 -28 36 -28q-8 31 -36 28"/><path class="mdLeaf" d="M726 474q-36 -7 -39 21q29 2 39 -21"/></g>',
 '<ellipse class="mdGlow" cx="543" cy="1005" rx="102" ry="98" fill="url(#mdLight)"/>',
 '<g fill="#fff6ab" stroke="#cf932f" stroke-width="2">'+[[854,1036],[1089,1001],[1023,884]].map(([x,y])=>'<path class="mdTwinkle" d="M'+x+' '+y+'q13 -1 16 -22q2 21 16 22q-14 3 -16 22q-3 -19 -16 -22Z"/>').join('')+'</g>'
]
// 在原画坐标中定义关节和遮挡关系。所有实例共用同一组裁切路径。
const shapes={
 rice:'M204 390Q215 335 284 349L283 313L293 309Q329 244 427 305L461 311L461 329Q536 356 522 419L497 450Q470 440 440 408L319 410Q303 456 226 426Z',
 tea:'M214 386Q222 321 280 336C255 310 274 250 319 271L342 254Q359 220 380 253L405 268Q454 253 442 288L426 301Q498 278 499 320L533 331L556 426L505 450L466 418L457 399L343 399L314 426Q300 462 233 435Z',
 rear:'M727 574L731 479L790 473L809 464Q866 516 916 511L920 506L910 548Z',
 front:'M919 507L932 502L957 501L979 497Q1016 526 1035 483L1067 481L1095 508L1135 532L1110 620H958L925 529Z',
 scarf:'M624 127H787L797 204Q777 220 774 241Q814 286 880 292L806 336L764 313L637 324Z',
 roll:'M860 341Q926 286 977 336L995 368L1017 379L1084 286Q1123 282 1141 323L1125 352Q1162 382 1123 418L1093 429L1149 466L1114 495L1063 437L1025 501Q989 521 962 478L991 430L923 416Q842 420 860 341Z',
 lantern:'M534 898H571L572 936L632 957L644 1015V1193H479L479 1118L505 1082L459 1052L465 980L509 944L537 929Z',
 tassel:'M517 1083L542 1083L556 1190H479L479 1143L512 1112Z',
 rod:'M444 947L452 923L470 890L505 869L573 872L570 904L539 908L524 901L501 917L484 952L456 960Z',
 hammer:'M895 1055Q914 997 942 1014L987 950Q950 922 1008 874Q1039 849 1095 931Q1106 952 1058 989L1023 972L1006 992Q1026 991 1024 1043Q987 1047 974 1029L941 1076L919 1077L923 1065Z',
 mortar:'M865 1091Q867 1071 934 1071Q967 1044 998 1072Q1055 1076 1057 1099L1034 1190L1034 1240L890 1240L885 1183Z'
}
const defs=sheet.querySelector('defs')
const boxes=['M80 30H594V581H80Z','M43 9H582V614H43Z','M629 10H1216V613H629Z','M30 635H642V1237H30Z','M644 634H1230V1240H644Z']
function cut(id,d){
 if(!defs.querySelector('#mc'+id))defs.insertAdjacentHTML('beforeend','<clipPath id="mc'+id+'"><path clip-rule="evenodd" d="'+d+'"/></clipPath>')
}
for(const [k,path] of Object.entries(shapes))cut(k,path)
defs.insertAdjacentHTML('beforeend','<linearGradient id="mcFur" x2="0" y2="1"><stop stop-color="#fff4e6"/><stop offset="1" stop-color="#f9d4b6"/></linearGradient><linearGradient id="mcRobe"><stop stop-color="#8071b5"/><stop offset=".5" stop-color="#caa3d8"/><stop offset="1" stop-color="#735794"/></linearGradient>')
function joint(name,x,y,children){
 return '<g transform="translate('+x+' '+y+')"><g class="bone '+name+'"><g transform="translate('+(-x)+' '+(-y)+')">'+children+'</g></g></g>'
}
const cropped=(id,art)=>'<g clip-path="url(#mc'+id+')">'+art+'</g>'
function motion(i,art,eyes){
 const piece=k=>cropped(k,art)
 function rest(...keys){
  // 每个活动部件从底图扣除，移开后露出的脸颊、袖口、腰封由下面的底色补齐。
  let result=cropped('cell'+i,art)
  for(const k of keys){
   cut('no'+k,'M0 0H1254V1254H0Z'+shapes[k])
   result=cropped('no'+k,result)
  }
  return result+eyes
 }
 cut('cell'+i,boxes[i])
 if(i<2){
  const k=i?'tea':'rice'
  const cloth=i?'#e58963':'#fcd17e'
  const bib='<g stroke="#aa572d" stroke-width="3"><path fill="'+cloth+'" d="M242 350Q212 400 272 438Q358 450 465 425L459 345Z"/><path d="M291 398L442 388M280 431Q354 446 458 425" fill="none" stroke="#fff0bc" stroke-width="6"/>'+
    '<ellipse cx="262" cy="388" rx="52" ry="44" fill="url(#mcFur)"/><ellipse cx="'+(i?485:469)+'" cy="387" rx="36" ry="39" fill="url(#mcFur)"/></g>'
  const under='<ellipse cx="357" cy="312" rx="156" ry="77" fill="url(#mcFur)"/>'+bib
  const seam='<path fill="none" stroke="#a95125" stroke-width="3" d="M312 407Q381 415 448 400"/><path d="M326 412Q388 420 433 407" stroke="#fff4b4" stroke-width="4" stroke-dasharray="6 5" fill="none"/>'
  const gift=i?piece(k)+accents[i]:piece(k)+[0,1,2].map((v)=>'<ellipse class="grain g'+v+'" cx="'+(337+v*25)+'" cy="291" rx="6" ry="11" fill="#fffaf0" stroke="#eab982" stroke-width="1.8"/>').join('')
  return joint(i?'bow':'proud',342,554,under+rest(k)+seam+joint(i?'serve':'offer',361,379,gift))
 }
 if(i===2){
  const under='<path fill="#494155" stroke="#44303a" stroke-width="4" d="M811 447Q830 558 936 518Q1050 565 1055 465Z"/><path fill="#69867a" d="M736 248L877 261L1066 320L1040 448L861 409L840 326Z"/><ellipse cx="1020" cy="303" rx="111" ry="47" fill="url(#mcFur)"/>'
  return joint('stride',920,470,under+joint('backBoot',874,478,'<ellipse cx="859" cy="492" rx="59" ry="42" fill="#514857"/>'+piece('rear'))+joint('foreBoot',985,477,'<ellipse cx="987" cy="508" rx="66" ry="45" fill="#514857"/>'+piece('front'))+
   rest('rear','front','scarf','roll')+joint('silkTrail',820,289,piece('scarf'))+joint('parcel',998,401,piece('roll')))+accents[i]
 }
 if(i===3){
  cut('noFringe','M0 0H1254V1254H0Z'+shapes.tassel)
  const fish=cropped('noFringe',piece('lantern'))+joint('fringe',530,1090,cropped('lantern',piece('tassel')))+accents[i]
  const arm='<path stroke="#924528" stroke-width="7" d="M545 886L546 919"/><path d="M459 930Q474 912 492 932L455 963Z" fill="#ffddb2"/>'+piece('rod')+joint('fishLamp',546,903,fish)
  return joint('dance',288,1190,'<path d="M439 936Q490 890 494 918Q498 953 437 983Z" fill="#ffc47e"/>'+rest('rod','lantern')+joint('raiseLamp',441,960,arm))
 }
 // 挥杵时补上原先被遮住的脸颊、衣领与袖筒，手掌始终扣在杵柄上。
 const chest='<ellipse cx="974" cy="1028" rx="103" ry="85" fill="url(#mcRobe)"/><path fill="url(#mcFur)" d="M925 854H1104L1108 956Q1054 986 1019 981L972 965Z"/>'
 const patch='<path fill="url(#mcRobe)" stroke="#825581" stroke-width="3" d="M918 1025Q948 940 1038 963L1071 1044L1012 1091Z"/><path fill="none" stroke="#ffdfa2" stroke-width="10" d="M940 962L1031 1065M1041 970L940 1065"/>'+
  '<path fill="url(#mcFur)" d="M968 922Q980 896 1010 867Q1071 863 1099 945Q1082 972 1040 974L955 970Z"/>'+
  '<path d="M947 970Q1013 979 1074 969" fill="none" stroke="#b37d60" stroke-width="3"/>'
 cut('puffCheek','M960 942Q970 898 1012 868Q1060 862 1099 946Q1080 971 1040 974L942 969Z')
 const fur=cropped('puffCheek','<g transform="translate(1030 924) scale(3.8) translate(-919 -906)">'+art+'</g>')
 const grip='<g fill="url(#mcFur)" stroke="#99552f" stroke-width="3"><ellipse cx="924" cy="1039" rx="30" ry="27"/><ellipse cx="1000" cy="1017" rx="27" ry="27"/></g>'
 const sleeve='<path d="M-13 -27Q11 -35 64 -22L65 21Q6 40 -13 25Q-34 1 -13 -27Z" fill="url(#mcRobe)" stroke="#8a5471" stroke-width="3"/><path d="M37 -23Q27 0 37 25M46 -21Q36 0 46 24" fill="none" stroke="#fff0ab" stroke-width="4"/><path d="M-12 0Q0 -1 3 -16Q6 -1 18 0Q6 1 3 16Q0 1 -12 0Z" fill="#fff6b8" stroke="#dc9f43" stroke-width="1.5"/>'
 const arms='<g transform="translate(859 1044)"><g class="bone nearSleeve">'+sleeve+'</g></g><g transform="translate(1055 1022) scale(-1 1)"><g class="bone farSleeve">'+sleeve+'</g></g>'
 const tool=arms+joint('pound',940,1035,piece('hammer')+grip)
 const grains=[0,1,2,3].map(v=>'<ellipse class="puff p'+v+'" cx="'+(932+16*v)+'" cy="1076" rx="7" ry="10" fill="#fff9df" stroke="#deaf76" stroke-width="2"/>').join('')
 return joint('heave',946,1180,chest+rest('mortar','hammer')+patch+fur)+tool+joint('mochi',963,1216,piece('mortar'))+grains+accents[4]
}
// 堂食时沿用双人奇遇的衣、脸与袖口。原画中的随身物另画一层，接盘前先腾出双爪。
const counterProps=[
 [372,362,.55,'M289 316L320 306Q351 242 412 289L435 305L457 313L456 351Q423 366 450 391L362 410L326 397Q353 351 290 346Z'],
 [402,352,.49,'M286 354L286 339L304 329Q254 300 279 281Q291 263 321 280Q343 255 348 259Q351 233 375 255Q405 267 414 279L437 273L439 283L426 295L425 302Q486 290 492 324L518 344L511 368Q491 359 470 387L333 393Q320 364 287 363Z'],
 [1058,396,.5,'M966 472L998 432Q1050 424 1026 383L1082 294Q1100 277 1129 302L1139 319L1128 343Q1073 393 1135 459L1114 490L1086 449L1070 438L1024 500Q981 522 966 472Z'],
 [546,925,.50,shapes.lantern],
 [955,1104,.51,'M865 1091Q866 1072 906 1072Q953 1054 982 1068Q1055 1074 1054 1098L1032 1184L1034 1213Q950 1243 888 1211V1182Z'],
 [0,0,1,''],
 [973,994,.5,shapes.hammer]
].map(([x,y,s,d])=>({x,y,s,clip:new Path2D(d)}))
class DiningMouse extends HTMLElement{
 connectedCallback(){
  if(this.stop)this.stop()
  const id=Number(this.dataset.wear),parent=this.parentElement
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  // 根据实际显示宽度给近景留两倍采样，避免 495 像素直接压成几十像素的锯齿。
  canvas.width=Math.min(495,Math.round(2*(parent.clientWidth||68)*devicePixelRatio))
  canvas.height=Math.round(canvas.width*372/330)
  this.replaceChildren(canvas)
  c.scale(canvas.width/330,canvas.height/372)
  c.imageSmoothingQuality='high'
  c.lineJoin=c.lineCap='round'
  const {hamster,arm,oval,img,color,assets}=window.shopFriends.diningBrush(c,id)
  const reduce=matchMedia('(prefers-reduced-motion:reduce)')
  const smooth=(a,b,t)=>{const f=Math.max(0,Math.min(1,(t-a)/(b-a)));return f*f*(3-2*f)}
  function prop(index,x,y,angle,weight){
   if(!weight)return
   const {x:u,y:v,s,clip}=counterProps[index]
   c.save()
   c.globalAlpha=weight
   c.translate(x,y+(1-weight)*24)
   c.rotate(angle)
   c.scale(s,s)
   c.translate(-u,-v)
   c.clip(clip)
   c.drawImage(img,0,0)
   c.restore()
  }
  let frame=0,last=-Infinity,lastPose='',start=0,fromIdle=true,loaded=false,stopped=false
  function paint(now){
   frame=0
   if(!loaded||stopped||!parent.isConnected)return
   const motion=!reduce.matches,mode=parent.dataset.welcome||'',pass=mode==='pass'
   if(motion)frame=requestAnimationFrame(paint)
   if(motion&&now-last<(mode?14:39)&&mode===lastPose)return
   last=now
   if(lastPose!==mode){fromIdle=!lastPose;lastPose=mode;start=now}
   const d=parent.dataset.toward==='right'?1:-1
   const t=motion?Math.max(0,now-(Number(parent.dataset.since)||start))/1000:(pass?1.32:.54)
   const curve=(a,b)=>smooth(a,b,t)
   const pulse=(a,b,end,fall)=>curve(a,b)*(1-curve(end,fall))
   const hello=mode==='hello',thanks=mode==='thanks',cheer=mode==='cheer',watch=mode==='receive'
   const ready=mode?(fromIdle?curve(0,.23):1):1-curve(.04,.29)
   const free=mode?(fromIdle?1-curve(0,.16):0):curve(.08,.28)
   const idle=motion?now*.001:0
   const beat=motion?Math.sin(idle*3.4+id):0
   const wave=hello?pulse(.05,.36,.87,1.28):0
   const pat=cheer?pulse(.04,.32,.82,1.24):0
   const bow=thanks?pulse(.08,.47,.61,1.14):0
   const glance=watch?pulse(.03,.38,.91,1.29):0
   const reach=pass?pulse(.5,1.2,1.58,2):0
   const greeting=wave+pat+bow+glance
   const leap=motion?(pat*9+wave*4)*Math.sin(t*11.8-.7):0
   const lean=d*(.11*wave+.06*pat+.08*bow+.13*glance+.07*reach)
   const mantle=lean*.68+.012*beat
   const bounce=motion?Math.sin(t*12-1)*.13*greeting:0
   const blink=motion?Math.max(0,1-Math.abs((idle+id/2)%4.3-2.15)*11):0
   const grin=hello||cheer||thanks?pulse(.12,.27,.74,1.07):0
   const stride=id===2?5*free*Math.sin(idle*12):0
   const x=165+d*(3*greeting+6*reach),y=345+1.5*beat+9*bow+leap+stride
   c.clearRect(0,0,330,372)
   oval(165,346,91,10,'#8a432129')
   hamster(id,x,y,lean+.016*beat,Math.max(grin,blink),leap+2*beat-7*bow,mantle,2*mantle+bounce)
   if(id===4){
    // 捣米杵顶端原本挡住左腮，挥手后按头部转角补齐，避免留下一小段杵沿。
    c.save();c.translate(x,y-116);c.rotate(lean+.016*beat)
    const cheek=c.createRadialGradient(-43,-18,14,-43,-18,31)
    cheek.addColorStop(0,'#ffebd7');cheek.addColorStop(1,'#ffebd700')
    oval(-43,-18,31,31,cheek)
    c.restore()
   }
   // 专属闲置动作，物件绕握点转动。切回待客时道具先入袖，避免叠在食盘上。
   const lift=beat*4+(id===4?Math.sin(5*idle)*16:0)
   const toolX=x+(id===2?26:id===3?81:0)
   const toolY=y+(id===3?-118:id===4?-91:-93)-lift
   if(id<4)prop(id,toolX,toolY,id===3?beat*.22:beat*.03,free)
   if(free&&motion){
    c.save()
    c.translate(toolX,toolY)
    c.globalAlpha=free
    // 米粒、茶汽和灯光都在实际的道具坐标里，收起时一起消失。
    if(id===0)for(let i=0;i<3;i++){
     const arc=Math.max(0,Math.sin(4*idle-i*.43))
     if(arc)oval((i-1)*11,-43-arc*17,3.4,6,'#fffefa','#ecbf8e',.32*i-.13)
    }
    if(id===1)for(let i=0;i<2;i++){
     const f=(idle*.86+i*.5)%1
     c.save()
     c.globalAlpha=free*Math.sin(f*Math.PI)
     c.translate(-14+16*i,-51-f*29)
     c.strokeStyle='#fffef2';c.lineWidth=5
     c.stroke(new Path2D('M0 0Q-7 -9 0 -14T0 -29'))
     c.restore()
    }
    if(id===3){
     const halo=c.createRadialGradient(0,47,2,0,47,57)
     halo.addColorStop(0,'#ffef9a');halo.addColorStop(1,'#ffb82300')
     c.globalAlpha=free*(.5+beat*.26);oval(0,47,58,58,halo)
    }
    c.restore()
   }
   if(id===4)prop(6,toolX,toolY,beat*.26,free)
   // 盘底接触点与堂食轨迹一致。左右爪间距为画框宽的 34%，不随重心跳动。
   for(const side of [-1,1]){
    const lead=side===d
    let a=x+side*[49,54,40,41,20,31][id],b=y-81-lift
    if(id===2){a+=21;b-=side*9}
    if(id===3&&side===1){a=toolX-7;b=toolY}
    if(id===4)b-=side*7
    let u=x+side*37,v=y-69
    if(pass){
     const hold=pulse(0,.48,1.58,2)
     u+=(165+d*62*reach+side*56.1-u)*hold
     v+=(260.4-22.32*reach-v)*hold
    }else{
     const salute=lead?wave:0
     const clap=pat*(.5+.5*Math.cos(t*13.8))
     u+=side*(salute*(59+13*Math.cos(16*t))+glance*10-22*clap-16*bow)
     v-=salute*(74+6*Math.sin(16*t))+pat*27+glance*(lead?34:7)+bow*5
    }
    const blend=ready
    arm(x+side*60,y-88,a+(u-a)*blend,b+(v-b)*blend,color,lead&&wave>.47)
   }
   if(id===4)prop(4,x,y-68,0,free)
   if(id===5&&free){
    c.save();c.globalAlpha=free;c.translate(x,y-82-lift);c.rotate(beat*.16)
    c.fillStyle='#fff4ac';c.strokeStyle='#dba24a';c.lineWidth=3
    const star=new Path2D('M0 -25 Q4 -5 24 0Q4 5 0 25Q-4 5 -24 0Q-4 -5 0 -25Z')
    c.fill(star);c.stroke(star);c.restore()
   }
  }
  const wake=()=>{cancelAnimationFrame(frame);last=-Infinity;paint(performance.now())}
  const changes=new MutationObserver(wake)
  changes.observe(parent,{attributes:true,attributeFilter:['data-welcome','data-since','data-toward']})
  reduce.addEventListener('change',wake)
  this.stop=()=>{stopped=true;cancelAnimationFrame(frame);changes.disconnect();reduce.removeEventListener('change',wake)}
  Promise.all(assets.map(a=>a.decode())).then(()=>{loaded=true;wake()}).catch(()=>{
   if(!stopped)this.innerHTML=mouse(id)
  })
 }
 disconnectedCallback(){this.stop?.();this.stop=null}
}
customElements.define('mipu-deckhand',DiningMouse)

function mouse(i,stage){
 if(stage==='dining')return '<mipu-deckhand class="mdArt md'+i+'" data-wear="'+i+'" aria-label="米兜 · '+suits[i][1]+'" role="img"></mipu-deckhand>'
 if(i===5)return '<img class="mdArt starMouse" alt="米兜 · 拾星使" src="'+ART.starMouse+'">'
 const [view,eyes]=frames[i]
 const art=i?'<use href="#mdCostumes"/>':'<g clip-path="url(#mdShape)"><use href="#mdOriginal"/></g>'
 return '<svg class="mdArt md'+i+'" viewBox="'+view+'" aria-hidden="true"><g class="mdStill">'+cropped('cell'+i,art)+'</g><g class="mdLive">'+motion(i,art,eyelids(eyes))+'</g></svg>'
}
window.midoShop=api=>{
 const {current,s,nat,save,head,popup,heading,main,tool,hide,react,sfx,note,obstacles,targets,names,left,collectOrder,route,challenge,refresh,shot}=api
 const $=q=>document.querySelector(q)
 const old=s.mido||{},joined=s.orders>=5&&old.joined===true
 const m=s.mido={joined,job:joined&&['counter','runner','rest'].includes(old.job)?old.job:'help',
  bond:joined?Math.min(nat(old.bond),s.orders-5):0,charge:Math.min(3,nat(old.charge)),used:!!old.used,
  owned:[0],wear:0,level:Math.min(2,nat(old.level)),plan:old.plan==='fast'?'fast':'flower',photo:!!old.photo}
 for(let i=1;i<5;i++)if(m.bond>=suits[i][2]&&(!suits[i][3]||old.owned?.includes?.(i)))m.owned.push(i)
 if(m.owned.includes(old.wear))m.wear=old.wear
 const jobNames=shopCrew.roles
 const sign=$('header h1'),button=document.createElement('button')
 button.id='mdSign';button.textContent='铺务 ›';sign.append(button)
 const buddy=document.createElement('button')
 buddy.id='mdBuddy';$('.scene').append(buddy)
 const busy=()=>!!$('.mb-grid[aria-busy=true]')
 const locked=()=>challenge.used>0||m.used||Object.keys(s.progress).length>0
 shopCrew.init(m,old,locked)
 const battle=()=>m.inPlay||m.job
 const {duets,paired}=shopFriends
 const fits=i=>m.joined&&m.owned.includes(i)&&s.owned.includes(duets[i][0])
 const wearing=i=>m.wear===i&&paired(s.suit,i)&&fits(i)
 m.memories=duets.map((_,i)=>i).filter(i=>fits(i)&&Array.isArray(old.memories)&&old.memories.includes(i))
 const remembered=i=>m.memories.includes(i)
 // 合照直接由成功收录的奇遇推导。旧档也能补齐，不重复发奖。
 const complete=()=>m.memories.length===duets.length
 const starsOn=()=>complete()&&s.suit===30&&m.wear===5
 function award(){
  if(!complete())return
  if(!s.owned.includes(30))s.owned.push(30)
  if(!m.owned.includes(5))m.owned.push(5)
 }
 if(!complete()){
  s.owned=s.owned.filter(i=>i!==30)
  if(s.suit===30)s.suit=0
 }else{
  award()
  if(old.wear===5)m.wear=5
 }
 function prize(){
  return complete()?'<button class="starPrize" id="starPrize">'+shot('suit30')+'<span>星河拾光 · 隐藏双人装<small>'+(starsOn()?'已穿戴 · 查看动作':'已获得 · 试穿两件')+' ›</small></span>'+shot('starMouse')+'</button>':
   '<small>再收集 '+(5-m.memories.length)+' 张合照，解锁隐藏双人装「星河拾光」</small>'
 }
 function treasure(){
  if(!complete())return
  panel(heading('星河拾光')+'<small>五张合照集齐 · 两件已放入衣橱</small>'+
   shopFriends.stage('special',30)+'<b>星桥仙子 × 拾星使</b><small>轻点画面重播「连星河」</small>'+
   buttons(tool('toAlbum','回奇遇册')+main('putStars',starsOn()?'已穿戴 · 返回':'一起穿上')))
  shopFriends.play($('.friends'),30,5)
  bind('toAlbum',album)
  bind('putStars',()=>{
   if(!starsOn()){
    s.suit=30;m.wear=5;save();api.refreshLook();sfx('win')
   }
   shop('两件星衣已穿好，去和米兜连星河吧！')
  })
 }
 const pair=()=>wearing(m.wear)
 const albumButton=()=>'<button class="albumLink" id="mdAlbum">双人奇遇　'+m.memories.length+'/5'+(duets.some((_,i)=>fits(i)&&!remembered(i))?' · 可搭配':'')+' ›</button>'
 function remember(){
  if(pair()&&!remembered(m.wear)){
   m.memories.push(m.wear);award();save()
   return true
  }
  return false
 }
 function playMemory(i,fresh){
  if(!remembered(i))return
  const [look,title]=duets[i]
  panel(heading(title)+'<small>'+(fresh?'新收录 · ':'')+ROLE.outfits[look][0]+' × '+suits[i][1]+'</small>'+
   shopFriends.stage('duet',look)+'<small>轻点重播 · '+(wearing(i)?'当班时可在铺里偶遇':'回看不会改变当前穿搭')+'</small>'+
   '<button class="albumLink" id="viewPhoto">'+(fresh?'获得专属合照':'查看合照')+' · 去挂照片 ›</button>'+prize()+
   buttons(tool('mdShelf','回奇遇册')+main('mdMatch',wearing(i)?'回铺务':'穿上这一对')))
  shopFriends.play($('.friends'),look,i)
  bind('viewPhoto',()=>photos(i));bind('starPrize',treasure);bind('mdShelf',album)
  bind('mdMatch',()=>wearing(i)?shop():dressPair(i))
 }
 function dressPair(i){
  if(!fits(i))return
  m.wear=i;s.suit=duets[i][0]
  const fresh=remember()
  if(!fresh)save()
  api.refreshLook();sfx('win')
  playMemory(i,fresh)
 }
 function album(){
  const cards=[1,2,0,3,4].map(i=>{
   const [look,title]=duets[i],rabbit=s.owned.includes(look),mouseOwn=m.owned.includes(i)
   const [,name,need,price]=suits[i]
   const missing=!rabbit?['花签 SR · 6 锦缎可兑','','常服 · 65 文','游园 · 集齐 6 套章','花签 SSR · 12 锦缎可兑'][i]:
    !mouseOwn?(m.bond<need?'再合作 '+(need-m.bond)+' 单':'伙计衣橱 · '+price+' 文'):wearing(i)?'正在穿戴':remembered(i)?'已收录':'已集齐 · 穿上即收录'
   const act=remembered(i)?'回看':fits(i)?'穿上':'去衣橱'
   return '<button class="pairCard" data-duo="'+i+'" data-state="'+(remembered(i)?'saved':fits(i)?'ready':'missing')+'">'+
    '<span class="pairArt">'+shot('suit'+look)+mouse(i)+'</span><span><b>'+title+'</b><small>'+
    '<em class="'+(rabbit?'':'lack')+'">'+ROLE.outfits[look][0]+'</em> × <em class="'+(mouseOwn?'':'lack')+'">'+name+'</em></small><small>'+missing+'</small></span><strong>'+act+'</strong></button>'
  }).join('')
  panel(heading('双人奇遇')+'<small>已收录 '+m.memories.length+' / 5　·　穿齐一次，随时回看</small>'+prize()+(m.memories.length?'<button class="photoEntry" id="viewPhoto">查看合照 · 布置照片墙 ›</button>':'')+'<div class="pairShelf">'+cards+'</div>'+
   '<small>红字是缺少的衣装。穿着成对衣装当班，闲下来时就可能遇见。</small>'+buttons(main('mdHome','回铺务')))
  bind('viewPhoto',()=>photos(m.memories[m.memories.length-1]));bind('starPrize',treasure)
  for(const b of document.querySelectorAll('[data-duo]'))b.onclick=()=>{
   const i=Number(b.dataset.duo),look=duets[i][0]
   if(remembered(i))playMemory(i,false)
   else if(fits(i))dressPair(i)
   else if(!s.owned.includes(look))api.findLook(look)
   else closet(i)
  }
  bind('mdHome',()=>shop())
 }
 // 只在掌柜停手后借用左边的人物区。第一下操作直接交给原控件。
 let idleTimer,ambient,nextChance=0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const available=()=>api.mode()===0&&(pair()||starsOn())&&battle()!=='rest'&&!reduced.matches&&!document.hidden
 function idle(){
  clearTimeout(idleTimer)
  if(ambient){ambient.remove();ambient=null;$('.scene').classList.remove('duetNow')}
  idleTimer=null
  if(available())idleTimer=setTimeout(encounter,Math.max(nextChance-Date.now(),10000+Math.random()*14000))
 }
 function encounter(){
  idleTimer=null
  if(!available())return
  const scene=$('.scene')
  if(busy()||$('dialog[open]')||!$('#lesson').hidden||!$('#cheek').hidden||scene.matches(':active'))return idle()
  scene.insertAdjacentHTML('beforeend',shopFriends.stage(starsOn()?'special':'duet',s.suit))
  ambient=scene.lastElementChild
  ambient.classList.add('atCounter');ambient.inert=true;scene.classList.add('duetNow')
  shopFriends.play(ambient,s.suit,m.wear)
  nextChance=Date.now()+55000
  idleTimer=setTimeout(idle,4900)
 }
 document.addEventListener('pointerdown',idle,true)
 document.addEventListener('keydown',idle,true)
 document.addEventListener('visibilitychange',idle)
 reduced.addEventListener('change',idle)
 const due=()=>6+3*m.level
 const mark=()=>m.plan==='flower'?'采齐桃花':'取得步数星'
 // 檐下货架、窗格和灶台随店面等级增设，米兜和货物在前景独立活动。
 function decor(){
  const n=m.level
  const pot=(x,y,color)=>'<g transform="translate('+x+' '+y+')"><path fill="'+color+'" d="M-15 0Q-27 15 -14 31H14Q27 15 15 0Z"/><rect x="-18" y="-4" width="36" height="8" rx="4" fill="#8e452c"/><path stroke="#f8d890" stroke-width="5" d="M-16 13H16"/><path d="M-12 6L-15 11" stroke="white" opacity=".65"/><path d="M-6 15L0 9L6 15L0 21Z" fill="#fce0a6" stroke="#aa6432" stroke-width="1.2"/></g>'
  const sides=[0,1].map(k=>'<g transform="translate('+(k?600:0)+' 0) scale('+(k?-1:1)+' 1)">'+
   '<path fill="#ae5d30" d="M0 0H24V300H0ZM145 0H164V246H145Z"/>'+
   '<path fill="#5f3525" d="M22 32H145V238H22Z"/>'+
   [80,148,216].map((y,i)=>'<path d="M15 '+y+'h135v13H15z" fill="#c4793e"/>'+[43,84,125].map((x,j)=>(i+j+k)%3===1?'<g transform="translate('+x+' '+(y-3)+')"><path d="M-11 -30L-15 -43Q0 -36 15 -43L11 -30Q28 0 11 2H-11Q-24 2 -11 -30Z" fill="#e2ad6f"/><path d="M-12 -29H12" stroke="#cd432e" stroke-width="6"/><path d="M-9 -12L0 -21L9 -12L0 -4Z" fill="#ffd67a"/></g>':pot(x,y-32,['#b6c88a','#eaaa56','#fbe2b4','#7fb8a0'][(i+j+k)%4])).join('')).join('')+
   '<path fill="#ffdb93" d="M164 44H207V215H164Z"/><path d="M184 44V215M164 76H207M164 155H207" stroke-width="7"/>'+
   (n===2?'<g class="shLantern"><path d="M181 26v29m0 69v28" stroke="#bd3822" stroke-width="7"/><rect x="162" y="44" width="38" height="84" rx="10" fill="#ad3c21"/><rect x="151" y="52" width="60" height="68" rx="22" fill="#f65434"/><ellipse cx="181" cy="86" rx="17" ry="34" fill="#ff9951" stroke="#ffe59a"/><path d="M155 68h52m-52 36h52" stroke="#ffc765"/></g>':'')+'</g>').join('')
  return '<svg class="shDecor" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true"><g stroke="#76381e" stroke-width="3" stroke-linejoin="round">'+
   (n?sides+'<path d="M211 44V216H389V44" stroke-width="11" fill="none"/><path d="M208 100H391M252 45V214M348 45V214" stroke-width="5"/>':'')+
   '<path d="M0 220H600V300H0Z" fill="#e99c52"/><path d="M0 245H600M0 277H600M108 220L66 300M492 220L534 300M300 220V300" stroke="#b46032"/>'+
   '<path d="M0 0H600V36H0Z" fill="#8d4028"/>'+
   Array.from({length:12},(_,i)=>'<path d="M'+i*50+' 0h50v34q-25 26 -50 0Z" fill="'+(i%2?'#ffe4a5':['#c7673d','#347c6c','#bf4140'][n])+'"/>').join('')+
   (n===2?'<g transform="translate(464 191)"><path fill="#63372c" d="M0 0H123V70H0Z"/><path fill="#fc8842" d="M31 70V47Q60 15 91 47V70Z"/><path fill="#ffdf65" d="M45 70L54 40L64 59L75 45L80 70Z"/>'+[0,1,2].map(i=>'<rect x="5" y="-'+(i+1)*23+'" width="112" height="23" fill="#efad59" rx="9"/>' ).join('')+'<ellipse cx="61" cy="-68" rx="56" ry="11" fill="#ffdb8a"/><g class="steamCurl" fill="none" stroke="#fff8e5" stroke-width="8" stroke-linecap="round"><path d="M36 -89q-18 -14 0 -30t0 -27M68 -89q-18 -14 0 -30t0 -27"/></g></g>':'')+
   '</g></svg>'
 }
 const backdrop=document.createElement('div')
 backdrop.className='shopBackdrop';$('#porch').prepend(backdrop)
 function shopView(){
  const caption=!m.joined?'桃夭在看顾摊子':[['米兜在备米','米兜在送桂花茶','米兜在送货','米兜在挂鱼灯','米兜在捣米','米兜在收集星光'][m.wear],'米兜在称米收钱','米兜在歇脚','米兜在跑堂'][['help','counter','rest','runner'].indexOf(m.job)]
  return '<div class="shRoom lv'+m.level+' '+m.job+'" role="group" aria-label="'+caption+'">'+decor()+frame('shop')+
   '<div class="shBoss">'+shot('suit'+s.suit,'桃夭掌柜')+'</div>'+
   (m.joined?'<div class="shStaff">'+mouse(m.wear)+(m.job==='rest'?'<b>z Z</b>':m.job==='counter'?'<b class="sale">'+api.icon('coin')+'</b>':m.wear?'':'<b class="sale">'+shot('rice')+'</b>')+'</div>':'')+
   (m.joined&&m.job==='counter'?'<svg class="shScale" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#783817" stroke-width="4" stroke-linecap="round"><path fill="#efac42" d="M46 22h8v59l24 5v9H22v-9l24-5Z"/><g class="beam"><path d="M7 25H93" stroke-width="7"/><circle cx="50" cy="25" r="7" fill="#ffd670"/><path d="M4 61L19 25L34 61M66 61L81 25L96 61" fill="none" stroke-width="2"/><path fill="#fff6df" d="M5 60Q17 37 32 60"/><path fill="#ad6c40" d="M74 60V49H87V60Z"/><path d="M3 60H35Q19 82 3 60M65 60H97Q81 82 65 60" fill="#ffcc54"/></g></g></svg>':'')+
   '<div class="shDesk">'+shot('bag')+shot('cake')+shot('peach')+'</div><small>'+caption+'</small></div>'
 }
 function paint(){
  remember()
  if(!available()||!idleTimer)idle()
  if(backdrop.dataset.rank!==String(m.level)){
   backdrop.dataset.rank=m.level
   backdrop.innerHTML=m.level?decor():''
  }
  backdrop.hidden=![0,1,3,4].includes(api.mode())
  buddy.dataset.duty=battle()

  $(".scene").classList.toggle("withPic",api.mode()===0&&count('shop')>0)
  const oldFrame=$('.scene .wallPic')
  if(api.mode()!==0||oldFrame?.dataset.pic!==JSON.stringify(m.walls.shop)){
   oldFrame?.remove()
   if(api.mode()===0&&count('shop')>0){
    $('.scene').insertAdjacentHTML('beforeend',frame('shop'))
    $('.scene .wallPic').dataset.pic=JSON.stringify(m.walls.shop)
   }
  }
  button.hidden=api.mode()!==0&&!(api.mode()===3&&m.joined)
  button.textContent=api.mode()===3?'米兜衣箱 ›':'铺务 ›'
  sign.dataset.rank=m.level
  const ready=m.charge===3&&!m.used
  const status=!m.joined?'遇见米兜':battle()!=='help'?jobNames[battle()]:m.used?'已帮忙':ready?'来帮忙！':('米兜 '+m.charge+'/3')
  buddy.hidden=api.mode()!==0||s.orders<5
  buddy.className=(ready||!m.joined?'mdReady ':'')+(left()<=3?'mdWorry':'')
  if(buddy.dataset.look!==String(m.wear)){
   buddy.dataset.look=m.wear
   buddy.innerHTML=mouse(m.wear)+'<span class="tillCoin">'+api.icon('coin')+'</span><b></b>'
  }
  buddy.querySelector('b').textContent=status
  buddy.setAttribute('aria-label',status+'，打开米兜互动')
 }
 function commit(){save();paint();if(api.mode()===8)head()}
 function panel(html){
  popup('<section class="mdShop">'+html+'</section>')
 }
 function bind(id,fn){const el=$('#'+id);if(el)el.onclick=()=>{if(el.isConnected)fn()}}
 const buttons=html=>'<div class="buttons">'+html+'</div>'
 // 首屏读档时留影绘制器可能尚未挂载，先根据四个留影槽保留墙上的照片。
 const gatherings=()=>[5,6,7,8,9,10,11,12,13,14].filter(id=>window.rememberPic?.ids?window.rememberPic.ids().includes(id):!!s.keepsakes?.[id-5])
 const {photos,frame,count}=window.photoStudio({m,old,duets,remembered,gatherings,shot,panel,heading,bind,buttons,tool,main,prize,treasure,album,shop,head,save,hide,sfx})
 const effects=()=>['✦','✿','❧','🏮','★','✧'][m.wear]
 const duo=()=>'<div class="mdDuo">'+shot('suit0','桃夭')+mouse(1)+'<b>桃花与桂香</b></div>'
 function meet(){
  panel(heading('米缸里有动静！')+mouse(0)+'<p class="quote">「掌柜的，我就尝了两粒……」<br>桃夭看了看它鼓鼓的腮帮子。<br>「……好吧，另外两粒也在这里。」</p><p>仓鼠米兜想留下来搬货。请它随行，消除三次就能指定拆箱或补货。</p>'+main('mdHire','收下米兜 · 一起开工'))
  bind('mdHire',()=>{m.joined=true;commit();shop('米兜把米粒一颗颗放回缸里，戴上了小帽子。')})
 }
 function choose(){
  if(busy())return
  const frozen=locked()||!s.orders
  const choices=Array.from({length:2+Number(m.level===2)},(_,k)=>k)
  const cards=(frozen?[s.dispatch.pick]:choices).map(k=>{
   const {guest,name,goal,fee}=current(k)
   return '<button class="ticket" data-ticket="'+k+'" aria-pressed="'+(k===s.dispatch.pick)+'" '+(frozen?'disabled':'')+'>'+
    '<span class="buyer">'+guest.face+'<small>'+guest.name+'</small></span><span><b>'+name+'</b><small>'+
    Object.entries(goal).map(([key,n])=>shot(key,names[key])+'×'+n).join(' ')+'</small></span>'+
    '<span><b>'+fee+' 文</b><small>'+(k===s.dispatch.pick?'已接单':'接这单 ›')+'</small></span></button>'
  }).join('')
  panel(heading('第 '+(route.cursor+1)+' 关 · 接订单')+
   '<p>'+(!s.orders?'先给桥头阿婆做一份春日桃糕吧。':frozen?'这单已经开工，交付后可选下一单。':'选一位街坊，交付后对方好感 +1')+'</p>'+cards+
   '<p class="muted">'+(frozen?current().guest.wish:'每多做 3 份食材，多给 1 步，多赚 9 文。开工前可改选，冰块、木箱和桃花不变。')+'</p>'+
   buttons(tool('toShop','回铺务')+main('toMatch','开工')))
  bind('toShop',()=>shop());bind('toMatch',hide)
  for(const b of document.querySelectorAll('[data-ticket]'))b.onclick=()=>{
   if(!b.isConnected||!s.orders||locked()||busy())return
   s.dispatch.pick=Number(b.dataset.ticket)
   hide();commit();head();refresh();sfx('tap')
   note('接下了'+current().guest.name+'的'+current().name+' · '+current().fee+' 文')
  }
 }
 function moments(){
  panel(heading('掌柜和小伙计')+shopFriends.stage('tea',s.suit)+
   '<div class="mdJobs"><button data-play="tea">递杯茶</button><button data-play="pat">摸摸头</button><button data-play="five">击个掌</button><button data-play="special">'+shopFriends.specials[m.wear]+'</button></div><small>'+suits[m.wear][1]+'专属 · 换装试试不同的互动</small>'+(pair()?'<button class="albumLink" data-play="duet">合穿专属 · '+duets[m.wear][1]+' ›</button>':albumButton())+buttons(main('mdHome','回铺务')))
  bind('mdAlbum',album)
  shopFriends.play($('.friends'),s.suit,m.wear)
  bind('mdHome',()=>shop())
 }
 function shop(msg=''){
  if(busy())return note('等这一手消完再安排吧')

  const delivered=s.orders+(s.dining?.served||0)
  const cost=[90,200][m.level],need=[5,15][m.level]
  panel(heading(['临街早铺','水巷食堂','月下庭院'][m.level])+
   '<small>掌柜 · 桃夭　｜　账上 '+s.coins+' 文</small>'+
   shopView()+shopCrew.entry(m)+(m.memories.length||gatherings().length?'<button class="toWall" data-open-wall="shop">布置米铺照片墙 · 已挂 '+count('shop')+' 张 ›</button>':'')+(m.joined?'<div class="duoLinks"><button id="mdMoments">和米兜玩一会儿 ›</button>'+albumButton()+'</div>':'')+'<button id="mdOrders"><span>'+current().guest.name+' · '+current().name+'</span><b>'+(locked()||!s.orders?'本单详情':'自选订单')+' ›</b></button>'+
   (msg?'<p class="quote">'+msg+'</p>':'')+
   (m.photo?'<button id="mdFrame" aria-label="取下合照">'+duo()+'</button>':'')+
   (m.joined?'<div class="mdStaff">'+mouse(m.wear)+'<div><b>米兜 · '+jobNames[m.job]+'　♥ '+m.bond+'</b><br>'+suits[m.wear][1]+' · '+m.owned.length+'/'+(complete()?6:5)+' 套<br>'+tool('mdCloset','伙计衣橱 ›')+'</div></div>':s.orders>=5?'<p>'+main('mdRecruit','米缸里有动静 · 认识米兜')+'</p>':'<p class="quote">米缸旁有几枚小脚印……<br>通过第 5 关，看看是谁来了。</p>')+
   '<b>闯关加赏 · '+(5+m.level*2)+' 文</b><div class="mdJobs">'+['flower','fast'].map((k,i)=>'<button data-plan="'+k+'" aria-pressed="'+(m.plan===k)+'">'+(i?'取得步数星':'采齐桃花')+'</button>').join('')+'</div>'+
   '<small>'+(locked()?'本关已开工，加赏目标下关可改':'堂食随时换班，闯关按开局分工结算')+'</small>'+
   (cost?'<p>'+tool('mdExpand','扩建至'+['水巷食堂','月下庭院'][m.level]+' · '+cost+' 文')+'</p><small>堂食与闯关共 '+delivered+'/'+need+' 单 · '+(m.level?'解锁三道新菜':'再开一桌')+'</small>':'<p>食坊已开张，街坊都来捧场啦！</p>')+
   buttons(main('mdBack','继续经营')))
  if(m.joined&&m.job!=='rest')shopFriends.visit($('.shRoom'),s.suit,m.wear)
  bind('mdAlbum',album);bind('mdMoments',moments);bind('mdRecruit',meet);bind('mdOrders',()=>{if(api.mode()===8){hide();api.go(0)}choose()})
  bind('mdFrame',()=>{m.photo=false;commit();shop('收好合照啦，可以在桂花跑堂衣装页重新挂上。')})
  bind('mdCrew',()=>shopCrew.show({m,heading,popup,main,tool,hide,mouse,shop,locked,commit,sfx,due,s,meet,mode:api.mode}))
  bind('mdBack',hide);bind('mdCloset',()=>closet())
  bind('mdExpand',()=>{
   if(delivered<need||s.coins<cost)return shop(delivered<need?'还要交 '+(need-delivered)+' 单':'还差 '+(cost-s.coins)+' 文')
   s.coins-=cost;m.level++;commit();head();shop(m.level===1?'双桌开张！点上方桌牌切换。备料可以分两次，等菜时也能招呼另一桌。':'新上桃花酿丸、双鲜煲、红果薯泥。每桌再多收 2 文！')
  })
  for(const b of document.querySelectorAll('[data-plan]'))b.onclick=()=>{
   if(locked())return shop('这单已开工，交单后再调换吧。')
   m.plan=b.dataset.plan
   commit();shop()
  }
 }
 function closet(i=m.wear){
  const [tier,name,need,price,,,,act]=suits[i],own=m.owned.includes(i)
  const trial=i===1&&m.bond<3
  panel(heading('米兜的小衣箱')+'<small>好感 ♥ '+m.bond+'　·　当班闯关每单 +1</small>'+
   '<button class="mdPreview" id="mdZoom" aria-label="放大查看'+name+'">'+mouse(i)+'<small>放大</small></button><b>'+tier+' · '+name+'　'+act+'</b>'+
   '<div class="mdList">'+suits.slice(0,complete()?6:5).map(([r,n],k)=>'<button data-md="'+k+'" aria-pressed="'+(i===k)+'">'+mouse(k)+'<b>'+r+'</b><small>'+(k===m.wear?'穿戴中':m.owned.includes(k)?'已收集':'♥ '+suits[k][2])+'</small></button>').join('')+'</div>'+
   '<p>'+(own?'换装改变演出，帮忙本领不变。':trial?'先试试拍合照吧，合作满 3 单永久拥有。':'好感达到 '+need+(price?'，再用 '+price+' 文购入':' 自动获得'))+'</p>'+
   (m.joined?albumButton():'')+buttons(tool('mdReturn','回铺务')+main('mdWear',own?(i===m.wear?'穿戴中':'换上'):trial?'试穿合照':m.bond<need?'还差 '+(need-m.bond)+' ♥':price>s.coins?'还差 '+(price-s.coins)+' 文':'购买并穿上'))+
   (i===1&&own?tool('mdPhoto','与桃夭合照 · 挂上柜台'):''))
  for(const b of document.querySelectorAll('[data-md]'))b.onclick=()=>closet(+b.dataset.md)
  bind('mdZoom',()=>{
   const lines=['「掌柜的，今天这斗米我量得可准了！」','「壶嘴朝外，桂花糕给你留了两块。」','「包裹在背上，签收的卷轴在爪里！」','「你看，这条小金鱼会发光！」','「等月亮升起来，第一颗糯米团就捣好啦。」','「五颗星，一颗都没落下！」']
   panel(heading(name)+'<div class="mdPortrait">'+mouse(i)+'</div><p>'+lines[i]+'</p>'+main('mdShrink','回衣箱'))
   bind('mdShrink',()=>closet(i))
  })
  bind('mdAlbum',album);bind('mdReturn',()=>shop())
  bind('mdWear',()=>{
   if(trial){panel(heading('桃花与桂香 · 试拍')+duo()+'<p>合作满 3 单即可把合照挂在铺子里。</p>'+main('mdClose','回衣箱'));bind('mdClose',()=>closet(1));return}
   if(!own){if(m.bond<need||s.coins<price)return;s.coins-=price;m.owned.push(i)}
   m.wear=i
   const fresh=remember()
   commit();head()
   if(fresh)playMemory(i,true)
   else closet()
  })
  bind('mdPhoto',()=>{m.photo=true;m.wear=1;commit();shop('「掌柜的，拍照的时候可以吃糕吗？」')})
 }
 function assist(){
  if(busy())return
  if(!m.joined)return meet()
  if(battle()!=='help')return shop()
  if(!left())return api.out()
  if(m.used||m.charge<3){
   react('happy')
   return note(m.used?'米兜揉揉肚子，下一单再帮忙～':'「掌柜的，再消 '+(3-m.charge)+' 次就能叫我啦！」')
  }
  const boxes=obstacles().wood,goods=targets()
  panel(heading('米兜来搬货')+'<small>每关一次，不消耗步数</small>'+
   (boxes.length?'<p>选中棋盘上对应的木箱拆除</p><div class="mdMap">'+Array.from({length:25},(_,k)=>boxes.includes(k)?'<button data-box="'+k+'" aria-label="拆第 '+(k+1)+' 格">箱</button>':'<i></i>').join('')+'</div>':'')+
   (goods.length?'<p>补一份食材</p>'+goods.map(k=>tool('mdGive'+k,names[k]+' +1')).join(' '):'')+
   (!boxes.length&&!goods.length?'<p>还差最后一点，米兜帮你多争取一步。</p>'+main('mdStep','补一步'):''))
  function use(k,box){
   if(m.used||m.charge<3)return
   m.used=true;m.charge=0;hide();sfx('pop')
   if(box!=null)route.cleared.push(box)
   else if(!k)challenge.used=Math.max(0,challenge.used-1)
   collectOrder(k?{[k]:1}:{},1);refresh()
   if(!$('#dialog').open){react('happy');cheer();note('米兜 · '+suits[m.wear][7]+'！'+(k?names[k]+' +1':box!=null?'搬走一只木箱':'多一步'))}
  }
  for(const b of document.querySelectorAll('[data-box]'))b.onclick=()=>use(null,+b.dataset.box)
  for(const k of goods)bind('mdGive'+k,()=>use(k))
  bind('mdStep',()=>use())
 }
 function cheer(){
  buddy.classList.remove('mdCheer');void buddy.offsetWidth;buddy.classList.add('mdCheer')
  for(const k of [-1,0,1]){
   const fx=document.createElement('span');fx.className='mdFx';fx.textContent=effects()
   fx.style.left=(45+32*k)+'%';fx.style.setProperty('--drift',(k*4)+'cqw')
   buddy.append(fx);setTimeout(()=>fx.remove(),950)
  }
 }
 function turn(combo,hits){
  if(!m.joined||battle()!=='help'||m.used||!hits.length)return
  m.charge=Math.min(3,m.charge+combo)
  if(combo>1||m.charge===3)requestAnimationFrame(cheer)
 }
 function reset(){m.charge=0;m.used=false;delete m.inPlay}
 function finish(bloom,fast){
  const post=battle()
  reset()
  let coins=0,text=''
  if(m.joined&&post!=='rest'){
   m.bond++
   if(post==='counter')coins+=due()
   const unlock=suits.findIndex(a=>a[2]===m.bond)
   if(unlock>0&&!suits[unlock][3])m.owned.push(unlock)
   text='米兜 ♥ '+m.bond+(coins?' · 守柜 +'+coins+' 文':'')+(unlock>0?' · '+suits[unlock][1]+(suits[unlock][3]?' 可购':' 到手！'):'')
  }
  if(m.plan==='flower'?bloom:fast){coins+=5+m.level*2;text+='　'+mark()+' +'+(5+m.level*2)+' 文'}
  return {coins,html:(s.orders===4?'<p>'+tool('mdMeet','米缸里有动静！去看看')+'</p>':'')+(m.joined&&post!=='rest'?shopFriends.stage('five',s.suit)+(pair()?'<small>'+duets[m.wear][1]+' · 默契搭档</small>':''):'')+(text?'<p class="quote">'+text+'</p>':'')}
 }
 button.onclick=()=>api.mode()===3?closet():shop();buddy.onclick=assist
 return {shop,mouse,choose,paint,turn,finish,reset,remember,after(){
  bind('mdMeet',meet)
  const scene=$('.friends')
  if(!scene)return
  const next=$('#nextPick'),more=$('#more')
  if(next&&more){
   const row=document.createElement('div')
   row.className='buttons friendNext'
   const old=next.parentElement
   row.append(next,more)
   if(old.tagName==='P')old.remove()
   $('#page .stars').after(row)
  }
  shopFriends.play(scene,s.suit,m.wear)
 }}
}
})()
