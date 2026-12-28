// 早市留影。原画按角色轮廓叠到四幅矢量街景中，存档只保留已获街景的标记。
;(()=>{
 'use strict'
 const names=['巷口书声','早渡炊烟','帘下花影','窗边群像']
 const ready=new Map(),sources=new Map(),images=new Map()
 const join=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const place=(x,y,s,inside,tilt=0)=>'<g transform="translate('+x+' '+y+') rotate('+tilt+') scale('+s+')">'+inside+'</g>'
 const path=(d,fill='none',stroke='none',w=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 const oval=(x,y,rx,ry,fill,stroke='none',w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 const rect=(x,y,w,h,color,r=0,edge='none',n=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+color+'" rx="'+r+'" stroke="'+edge+'" stroke-width="'+n+'"/>'
 const line=(d,c,w)=>path(d,'none',c,w)
 const palette=['#783e27','#ffe199','#fff9e0','#428b76','#d45747','#fa9f78','#2b605c']
 const [ink,gold,milk,spruce,red,peach,jade]=palette
 const gradient=(id,...colors)=>'<linearGradient id="'+id+'" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 const defs=i=>'<defs>'+
  gradient('sky',...[
   ['#98d8d5','#fff3cd','#ffeeaa'],['#829ec4','#f8bc96','#ffedbb'],['#ffc7ba','#ffeed7','#fee2b2'],['#5f9d92','#ffe5aa','#f7bb76']
  ][i])+gradient('wood','#ffe5a9','#eca764','#c67546')+gradient('mount','#5aaa95','#a8cdac')+
  gradient('petal','#fff7e9','#ffd0c0','#f47981')+gradient('green','#9ac969','#3b8d6e')+
  gradient('red','#bd463f','#eb7160','#d84540')+gradient('canal','#73beb1','#9edbcc','#61afa6')+
  gradient('brick','#faead0','#e9c79a','#ddaa80')+gradient('leaf','#ffe795','#8dc269')+
  gradient('roof','#417d7f','#285155','#508d8d')+gradient('lamp','#fff0ad','#ffb24d','#f46832')+
  '<radialGradient id="sun"><stop stop-color="#fffbe0"/><stop offset="1" stop-color="#fff2aa" stop-opacity="0"/></radialGradient></defs>'

 const flower=join(5,i=>place(0,0,1,path('M0 2Q-17-12 -10-21Q-6-25 0-20Q8-27 12-18Q15-9 0 2','url(#petal)','#bd5b50',1.3),i*72))+
  join(8,i=>place(0,0,1,line('M0 0V-9','#c46044',1.2)+oval(0,-9,1.5,1.5,gold),i*45))+oval(0,0,4.5,4.5,'#feca60','#c57a42')
 const leaf=path('M0 0Q-35-3-40-32Q-10-35 0 0Z','url(#leaf)','#537451')+line('M-31-25L0 0','#778f51',2)
 const sparkle=path('M0 -20Q1-1 15 0Q1 2 0 20Q-2 2 -15 0Q-1-1 0-20Z','#fffde6','#f8c161',1)
 const knot=rect(-6,-22,12,40,gold,6,ink,2)+oval(0,15,11,10,'#6bd1a8',ink)+line('M-6 28V65M0 28V72M6 28V65',gold,5)
 const lamp=line('M0-99V-42',ink,5)+place(0,53,.9,knot)+
  oval(0,0,52,57,'url(#red)',ink,4)+oval(0,0,35,57,'url(#lamp)','#c74d36',3)+oval(0,0,16,54,'none',red,2)+
  rect(-24,-60,48,14,gold,4,ink,3)+rect(-24,46,48,13,gold,4,ink,3)+place(0,-2,.96,flower)+
  line('M-42-9Q-40-28-27-34',milk,5)
 const arch=path('M0 132Q182-64 400 130L385 157Q189-19 14 156Z','#a7a89a','#6c756e',5)+join(12,i=>{
  const x=18+i*32,y=100-92*Math.sin(i/11*Math.PI)
  return rect(x,y-23,9,31,'#929f98',2,'#5b7065',2)+oval(x+4,y-26,7,7,'#e8d5bb','#806759',2)
 })+line('M9 78Q192-115 388 78','#a7694b',6)
 const deck=rect(0,0,1200,170,'url(#wood)')+join(4,i=>line('M0 '+(i*42)+'H1200','#ad6039',3)+line('M0 '+(i*42+4)+'H1200','#ffe4a7',2))+
  join(33,i=>line('M'+(i*167%1170)+' '+(10+i*37%105)+'q22-4 46 0t37 0','#b77346',1.6))
 const bush=(x,y,size)=>place(x,y,size,join(8,i=>oval(i*17,Math.sin(i*.77)*18,27+4*(i%3),22+i%3*8,i%2?'#699852':'#639669'))+
  join(8,i=>oval(i*18,-14+Math.sin(i*.77)*19,15,21,'url(#leaf)'))+
  join(7,i=>place(11+i*19,(i*13)%17-16,.28+i%3*.11,flower,i*29)))
 function branch(){
  const d='M-10-6Q90 85 149 66T365 101M161 69Q200 21 297 18M78 36Q131 106 113 184M205 60Q291 65 291 142'
  const clusters=[[66,24],[78,42],[115,68],[136,56],[134,103],[147,118],[117,174],[193,50],[212,23],[239,17],[261,90],[273,68],[290,116],[325,102],[363,98]]
  return line(d,'#814529',14)+line(d,'#b8704a',5)+clusters.map(([x,y],i)=>place(x,y,.75+i%3*.23,leaf,54*i)+place(x,y,.62+i%3*.21,flower,22*i)).join('')
 }
 function houses(){
  return join(9,i=>place(5+i*151,22+(i*39)%57,.8+(i%3)*.16,
   rect(-64,48,130,115,'#f8eace',0,'#c59a72')+rect(-56,59,114,18,'#ad7453')+
   rect(-19,82,41,78,'#976044',0,ink)+join(2,j=>rect(-54+j*87,84,24,30,'#ffcf80',3,'#826147',4)+line('M'+(-42+j*87)+' 84v30','#995d4b',3))+
   path('M-36 0Q-56 37 -92 44Q15 58 88 43Q45 22 38 0Z','url(#roof)','#386565',5)+
   line('M-46 0H46M-94 39Q0 62 93 39','#386567',6)+line('M-40-3H38M-88 36Q0 58 81 37','#e7cb97',2)))
 }
 function sky(i){
  const sun=i===1?375:704
  return defs(i)+rect(0,0,1200,528,'url(#sky)')+
   oval(sun,136,157,157,'url(#sun)')+oval(sun,136,55,55,'#fff6cb',milk,3)+
   join(10,j=>line('M'+((j*345)%1050)+' '+(66+(j*59)%125)+'h'+(38+(j*27)%182),milk,j%3+3))+
   path('M0 179Q42 115 115 143Q204 219 268 170Q359 79 428 134Q469 212 565 168Q667 93 727 187Q853 191 935 115Q1021 56 1097 190Q1150 160 1200 178V317H0Z','#88b1aa')+
   path('M0 216Q72 95 172 202Q306 123 375 202Q409 240 529 202Q570 158 668 189Q727 212 804 172Q863 119 950 167Q1024 227 1123 180L1200 196V307H0Z','url(#mount)')+
   '<g opacity=".83">'+place(0,188,.9,houses())+'</g>'+
   join(4,j=>place(sun-178+j*43,98-4*j-18*Math.sin(j),.8+j%2*.3,path('M-19-4Q-8-7 0 0Q12-13 23-8Q8-6 1 5Q-7-2-19-4Z',jade)))+
   rect(0,331,1200,355,'url(#canal)')+
   join(90,j=>line('M'+((j*173)%1170)+' '+(336+(j*73)%326)+'h'+(16+(j*21)%68),j%3?'#b6ecd5':'#ffeea4',2+j%3))+
   place(i===1?626:386,244,.82,arch)
 }
 const willow=join(14,j=>{
  const x=j*23,y=(137+j*71%162),d='M'+x+' -5Q'+(x+27)+' '+(y-86)+' '+(x-12)+' '+y
  return line(d,'#5e8451',2.5)+join(8,k=>place(x+Math.sin(k*.51)*14-4*k*k/22,(k+1)*y/8,.29+k*.025,leaf,k%2?169:256))
 })
 const tassels=join(15,i=>{
  const x=i*82-10,y=28+Math.sin(.8*i)*12
  return path('M'+x+' -12v'+(y+45)+'q41 60 82 0v-'+(y+45)+'Z',i%2?'#fff2bf':'url(#red)',ink,3)+
   line('M'+(x+3)+' '+(y+22)+'q37 59 76 0',i%2?'#fdd88b':gold,4)
 })
 const curtain=rect(0,0,1200,36,'url(#wood)',4,ink,4)+
  join(10,i=>place(120*i,0,1,path('M0 14V87Q60 149 120 87V14Z','url(#red)',ink,3)+line('M5 81Q60 141 115 81',gold,3)+
   place(60,59,.82,flower)+line('M17 24H104',gold,2)))
 const railing=rect(0,383,1200,75,'#995b37')+join(17,j=>rect(40+j*70,340,18,95,'url(#wood)',3,'#824b30',3)+oval(49+j*70,339,13,10,gold,ink,2))+
  rect(0,348,1200,18,'url(#wood)',4,ink,4)+rect(0,388,1200,12,'url(#wood)',3,ink,3)
 const bridgeSteps=rect(0,432,1200,235,'url(#brick)')+
  join(4,j=>join(7,k=>rect(k*208-(j%2)*75,434+62*j,205,60,'url(#brick)',6,'#af7860',2)))
 function room(){
  return rect(30,58,1140,425,'#ffe0a5',5,'#976441',8)+
   join(6,i=>place(30+i*190,88,1,rect(0,0,186,290,'#f7bc69',3,'#94502f',10)+rect(12,15,162,229,'#ffde99',10,'#a36941',6)+
    join(4,j=>line('M'+(36+j*41)+' 14V240','#af673b',7))+join(5,j=>line('M10 '+(26+j*53)+'H176','#994e2a',6))+
    rect(11,259,159,22,'#935330',3)))+
   rect(0,315,1200,65,'url(#wood)',4,ink,5)+rect(0,325,1200,10,'#fff3ae')+
   place(0,374,1,deck)+rect(0,535,1200,125,'url(#wood)')+place(0,514,1,deck)+curtain+
   place(82,91,.85,lamp)+place(1118,91,.85,lamp)+
   rect(419,14,362,93,'#6f341d',12,'#ffbd5b',6)+rect(429,24,342,73,'#91451d',8,gold,3)+
   place(454,59,.79,flower)+place(746,59,.79,flower)
 }
 function backdrop(i){
  let body=sky(i)
  if(i===0){
   body+=railing+bridgeSteps+bush(4,402,1.55)+bush(1013,419,1.36)+branch()+
    '<g transform="translate(1200,0) scale(-1,1)">'+branch()+'</g>'+place(108,175,.88,lamp)+place(1117,130,.89,lamp)
  }else if(i===1){
   body+=place(0,0,.9,willow)+place(960,0,.95,willow)+
    path('M45 390Q91 147 246 140H419Q305 170 284 397Z','url(#wood)',ink,6)+
    path('M278 410Q310 146 424 140Q535 152 551 394Z','#81432f',ink,5)+
    path('M314 400Q339 180 424 177Q491 184 518 394Z','#ffe5ae',ink,5)+
    join(5,j=>line('M'+(31+45*j)+' 389q48-200 220-245','#ba7746',5))+
    place(269,211,.63,lamp)+
    path('M45 393H1088L1185 314Q1172 524 1054 553H166Q86 506 45 393Z','url(#wood)',ink,6)+
    line('M127 477H1052L1165 398','#a45a36',8)+line('M1115 239L901 603','#78412a',22)+line('M1115 239L901 603','#e5aa6c',11)
  }else if(i===2){
   body+='<path d="M0 176H466Q600 60 734 176H1200V480H0Z M600 146A191 191 0 1 0 601 146Z" fill-rule="evenodd" fill="#fff1da"/>'+
    oval(600,337,195,195,'none','#79a79b',20)+oval(600,337,204,204,'none',jade,4)+oval(600,337,184,184,'none',jade,5)+
    rect(0,156,462,22,'url(#roof)',5,ink,3)+rect(738,156,462,22,'url(#roof)',5,ink,3)+
    join(2,j=>place(173+j*852,280,1,oval(0,0,68,68,'#ffeab9',ink,7)+oval(0,0,59,59,'#a4d0b0',jade,7)+
     join(8,n=>place(0,0,1,line('M0-57V0',jade,4),45*n))+place(0,0,1.4,flower)))+
    place(0,419,1,deck)+place(0,560,1,deck)+
    '<g transform="translate(1200,0) scale(-1,1)">'+branch()+'</g>'+branch()+
    tassels+place(113,169,.84,lamp)+place(1092,178,.86,lamp)+
    bush(-23,403,1.4)+bush(1068,382,1.3)
  }else body+=room()
  return body
 }
 function foreground(i){
  const plate=rect(445,563,310,76,'#71341f',15,'#ffde83',4)+rect(452,570,296,62,'#994824',11,'#ffce87',2)+
   place(474,601,.7,flower)+place(726,601,.7,flower)
  let body=''
  if(i===0){
   const page=path('M0 6Q32-22 91-8V67Q40 58 0 80Z','#fff8d8',ink,4)+
    join(6,n=>line('M'+(13+n*12)+' 10v'+(29+n*13%19),'#96765a',2))
   body=place(588,431,.82,page+'<g transform="scale(-1,1)">'+page+'</g>'+line('M0 10V78',red,5),-7)+
    bush(8,594,1.48)+bush(1035,604,1.42)+place(1079,639,.84,leaf)
  }else if(i===1){
   body=path('M45 417H1026Q1120 418 1176 347L1160 418Q1111 532 1047 545H179Q102 530 45 417Z','url(#wood)',ink,7)+
    path('M61 432H1025Q1110 438 1176 350Q1162 409 1119 438L1021 464H87Z',jade,ink,4)+
    line('M95 460H1054Q1116 460 1151 417',gold,5)+
    join(17,j=>place(341+j*43,486,1,line('M-23 0Q-11-16 0 0Q11 17 23 0','#ffdc9a',4)+line('M-23 15Q-11-1 0 15Q11 32 23 15','#af5931',3)))+
    place(300,490,.78,flower)+place(1055,490,.78,flower)+
    join(15,j=>line('M'+(j*79%1190)+' '+(553+(j*21)%79)+'q22-21 40-4t31-4',milk,4))+
    place(66,500,.71,flower)+place(1108,568,1.2,flower)
  }else if(i===2){
   body=rect(147,432,912,74,'url(#wood)',18,ink,6)+rect(104,423,993,48,'#ffd181',22,ink,6)+
    rect(264,424,661,95,'#45866f',7,ink,4)+
    join(28,n=>line('M'+(277+n*23)+' 509h14',gold,3))+
    join(5,n=>place(214+n*188,442,.68,n===2?'':oval(0,4,60,12,'#4a5b3b66')+path('M-37-33Q-32 4 0 4T37-33Z','#fef9da',ink,4)+oval(0,-33,38,12,'#fffce0',ink,4)+oval(0,-33,29,7,'#83a847')+place(0,-11,.43,flower)))+
    bush(-12,528,1.53)+bush(1053,523,1.32)
  }else{
   body=place(0,515,1,deck)+rect(0,510,1200,20,'#fcc471',8,ink,4)+
    rect(142,518,913,117,jade,5,ink,3)+join(43,n=>rect(145+n*21,524,15,3,milk))+
    place(26,593,1.72,flower)+place(1175,602,1.82,flower)
  }
  const edge=rect(13,13,1174,634,'none',21,'#fff5cf',10)+rect(24,24,1152,612,'none',15,'#d78345',2)
  const specks=join(27,n=>{
   const x=(n*137+120)%1200,y=(n*167+61)%540
   if(x>=115&&x<1085&&y>208&&y<515)return ''
   return place(x,y,.44+n%4*.11,n%3===0?sparkle:oval(0,0,7,12,'#ffbeb6','#fff3dc',1.8),n*58)
  })
  return defs(i)+body+specks+edge+plate
 }
 // 三张画片只在第一次打开时绘制。自定义图层是离线 SVG，角色与点心复用游戏的原图。
 const vector=source=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)
 const scene=markup=>vector('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="660" viewBox="0 0 1200 660" stroke-linecap="round" stroke-linejoin="round">'+markup+'</svg>')
 function portrait(key){
  const src=typeof key==='number'?window.visitorSprites[key]:window.kioskArt(key).replace('<path d="M59 122v25h28" stroke=', '<path fill="none" d="M59 122v25h28" stroke=')
  return vector(src.replace(/<svg[^>]*>/,tag=>tag.replace(/ (width|height)="[^"]*"/g,'').replace('<svg ','<svg '+(tag.includes('xmlns=')?'':'xmlns="http://www.w3.org/2000/svg" ')+'width="400" height="492" ')))
 }
 function load(key,source){
  if(!images.has(key)){
   const img=new Image()
   img.src=source
   images.set(key,img.decode().then(()=>img).catch(err=>{images.delete(key);throw err}))
  }
  return images.get(key)
 }
 // 浮浮和铃枝沿用长桌饭抓取的原画边线。
 const duck='M49 320C19 224 119 140 204 181C211 127 259 102 263 128Q260 138 249 163C305 105 372 155 318 173L270 191Q425 189 382 280L395 316C442 376 393 418 371 432L377 445C443 460 447 531 423 549Q432 561 414 571Q447 695 372 712L370 725C440 740 429 782 332 771Q278 767 309 734L309 722Q280 722 280 715Q265 726 225 724Q265 786 141 773Q70 753 164 724L165 714Q87 732 37 696L24 610Q7 595 25 573Q35 502 94 491Q84 473 110 448L96 436Q58 437 47 415Q44 459 24 421Q-4 426 22 380L34 374Q-21 344 49 320Z'
 const deer='M805 688Q759 676 779 650Q783 644 810 655Q827 592 838 635L834 652L843 672Q885 670 873 693Q885 689 892 702Q929 692 944 698Q945 688 931 675Q921 640 956 665Q974 644 948 623Q937 590 977 616L988 634Q1023 604 1022 633Q1020 645 993 654L975 698Q991 699 1001 708C1009 661 1138 590 1142 663Q1156 784 1071 785L1083 825Q1129 885 1068 926Q1083 940 1083 955Q1144 972 1124 1041Q1158 1082 1123 1090Q1143 1112 1113 1121Q1124 1156 1083 1147Q1071 1171 1030 1168Q1023 1213 946 1193L946 1181Q925 1192 891 1183Q857 1222 810 1184Q750 1179 754 1150Q718 1141 725 1100Q672 1084 698 1038Q710 1023 736 1029L777 1007Q780 991 809 991Q797 967 826 955Q754 921 784 830Q759 835 733 831L731 854Q779 892 735 902Q719 933 705 900Q665 894 713 853L710 818Q662 796 663 731C661 689 737 676 804 717Q795 703 805 688Z'
 const rows=[
  [[0,318,504,268,7],['kid',580,505,221,-6],['wood',858,512,284,-7]],
  [[2,404,464,260,5],['duck',658,460,286,-1],['ice',906,464,265,-6]],
  [[1,353,457,256,6],[3,600,458,232,-3],['deer',873,456,283,-6]],
  [[0,112,337,175,5],['wood',249,339,166,1],[2,388,333,175,0],['duck',529,324,177,2],[1,668,332,169,5],[3,804,337,165,-5],['deer',935,333,183,-3],['pig',1084,337,169,-4],
   ['panda',138,509,218,6],['sheep',296,513,209,3],['chestnut',449,520,188,4],['peach',606,520,242,-2],['kid',748,522,158,-4],['mouse',894,514,191,-5],['ice',1050,516,190,-5]]
 ]
 function clipPath(id){
  const shape=document.querySelector('#'+id+' path')
  return shape?.getAttribute('d')||''
 }
 async function render(i){
  if(i===3)window.sheepArt() // 挂入绵绵原画分件，和裁衣桌共用。
  const bodies=rows[i].filter(([k])=>typeof k==='number'||k==='kid'||k==='wood').map(([k])=>k)
  const assets=[['basket','book'],['riverFriends','steam'],['midou','mochi'],['midou','riverFriends','suit0','cake','mochi','steam','basket']][i]
  const keys=[...bodies,...assets]
  const [base,top,,...pictures]=await Promise.all([
   load('back'+i,scene(backdrop(i))),load('front'+i,scene(foreground(i))),
   i===1||i===3?window.festivalCrew.ready():null,
   ...bodies.map(k=>load(k,portrait(k))),...assets.map(k=>load(k,ART[k]))
  ])
  const library=Object.fromEntries(keys.map((key,n)=>[key,pictures[n]]))
  const sheet=document.createElement('canvas')
  sheet.width=1200;sheet.height=660
  const c=sheet.getContext('2d')
  c.drawImage(base,0,0)
  // 纤维层和暖色渐晕留在背景，缩到照片墙时仍能看清脸。
  const paper=document.createElement('canvas')
  paper.width=paper.height=96
  const g=paper.getContext('2d')
  let seed=37
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  for(let j=0;j<4700;j++){
   g.fillStyle=j%2?'#fffad22d':'#b46a3b1a'
   g.fillRect(random()*96,random()*96,1.1,1)
  }
  const wash=c.createRadialGradient(600,344,115,600,344,685)
  wash.addColorStop(0,'#fff9d90a');wash.addColorStop(1,'#67321434')
  c.fillStyle=wash;c.fillRect(0,0,1200,660)
  c.save();c.globalAlpha=.56;c.fillStyle=c.createPattern(paper,'repeat');c.fillRect(0,0,1200,660);c.restore()
  function stamp(img,x,y,w,h=w){
   c.drawImage(img,x-w/2,y-h,w,h)
  }
  function clipped(im,x,y,w,h,paths){
   c.save()
   const scale=300/h
   c.scale(scale,scale);c.translate(h/2-x-w/2,-y)
   for(const path of paths){if(!path)continue;c.save();c.clip(new Path2D(path));c.drawImage(im,0,0);c.restore()}
   c.restore()
  }
  for(const [k,x,y,h,tilt] of rows[i]){
   c.save();c.translate(x,y)
   c.fillStyle='#63281636';c.beginPath();c.ellipse(0,-.06*h,.36*h,.05*h,0,0,Math.PI*2);c.fill()
   c.rotate(tilt*Math.PI/180);c.scale(h/300,h/300);c.translate(-150,-300)
   if(k==='peach')stamp(library.suit0,150,300,300)
   else if(k==='ice'||k==='pig')window.festivalCrew.draw(c,k==='ice'?2:1,false,0)
   else if(k==='mouse')clipped(library.midou,53,13,548,574,[clipPath('mdShape')])
   else if(k==='chestnut')clipped(library.midou,630,0,594,594,[clipPath('liBody'),clipPath('liApple')])
   else if(k==='deer')clipped(library.midou,639,592,597,646,[deer])
   else if(k==='duck')clipped(library.riverFriends,-16,88,461,721,[duck])
   else if(k==='panda')clipped(library.riverFriends,842,61,500,738,[clipPath('cktail'),clipPath('ckbody')])
   else if(k==='sheep'){
    c.fillStyle='#fff0d2';c.beginPath();c.ellipse(154,218,59,43,0,0,Math.PI*2);c.fill()
    clipped(library.riverFriends,391,115,524,672,['woolFeet','sheepHem','sideBow','cotton','sheepHead','leftEar','rightEar','yarn','sleeveL','pawL','pawR'].map(n=>clipPath('sw_'+n)))
   }else stamp(library[k],150,300,244,300)
   c.restore()
  }
  c.drawImage(top,0,0)
  if(i===0){stamp(library.basket,204,532,139);stamp(library.book,970,550,94)}
  if(i===1||i===3){
   const x=i===1?196:330,y=i===1?505:601
   stamp(library.steam,x,y,i===1?205:106)
   for(let j=-1;j<=1;j++){
    c.lineWidth=i===1?9:6;c.lineCap='round';c.strokeStyle='#fffdf6c4'
    c.save();c.translate(x+j*31,y-(i===1?147:81));c.scale(i===1?1:.5,i===1?1:.5)
    c.stroke(new Path2D('M0 0q19-30 1-44t-5-40'));c.restore()
   }
  }
  if(i===2)stamp(library.mochi,595,492,135)
  if(i===3){stamp(library.cake,837,605,123);stamp(library.mochi,994,590,91);stamp(library.basket,170,592,94)}
  function title(str,y,sz,gap){
   c.save();c.font='900 '+sz+'px "Kaiti SC","STKaiti","Noto Serif CJK SC",serif';c.textAlign='center';c.textBaseline='middle'
   c.fillStyle='#fff6d4';c.shadowColor='#602f18';c.shadowOffsetY=3
   Array.from(str).forEach((letter,n)=>c.fillText(letter,600+(n-1.5)*gap,y))
   c.restore()
  }
  if(i===3)title('半两米铺',62,54,61)
  title(names[i],604,43,53)
  images.delete('back'+i);images.delete('front'+i)
  return sheet.toDataURL('image/jpeg',.945)
 }
 function make(i){
  if(!ready.has(i)){
   ready.set(i,render(i).then(src=>{
    sources.set(i,src)
    for(const node of document.querySelectorAll('img[data-morning="'+i+'"]'))node.src=src
    return src
   }).catch(err=>{ready.delete(i);throw err}))
  }
  return ready.get(i)
 }
 window.morningArt=i=>{
  if(!Number.isInteger(i)||i<0||i>3)return ''
  const src=sources.get(i)
  if(!src)make(i).catch(()=>{})
  return '<img class="morningArt" data-morning="'+i+'" alt="'+names[i]+'" draggable="false"'+(src?' src="'+src+'"':'')+'>'
 }
 window.morningArt.ready=make
 window.hasMorningArt=(v,i)=>{
  const n=v.bazaar?.won
  return Number.isInteger(n)&&n>=0&&n<=7&&Number.isInteger(i)&&i>=0&&i<=3&&(i===3?n===7:!!(n&(1<<i)))
 }
 window.mountMorningGallery=s=>{
  const old=window.rememberPic
  window.rememberPic={
   names:[...old.names,...names],
   ids:()=>old.ids().concat([9,10,11,12].filter(id=>window.hasMorningArt(s,id-9))),
   ready:id=>id<9?old.ready(id):window.hasMorningArt(s,id-9)?make(id-9):Promise.resolve(''),
   source:id=>id<9?old.source(id):sources.get(id-9)||''
  }
 }
})()
