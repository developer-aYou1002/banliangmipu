// 直接在原画坐标中为关节指定旋转中心。片子重叠处补上原来被遮住的脸颊、衣襟和爪子。
;(()=>{
 let serial=0
 const names=['桥头阿婆','小满','阿笼','阿翎']
 const pose=[
  {cx:340,top:627,ground:1225,neck:978,eyes:[[274,909,23,25],[412,909,23,25]],skin:['#ffeddd','#ffedde'],hand:1068},
  {cx:326,top:0,ground:596,neck:356,eyes:[[248,255,26,27],[406,255,26,27]],skin:['#fbece1','#fceadd'],hand:446},
  {cx:934,top:0,ground:596,neck:349,eyes:[[862,266,25,26],[1010,264,24,26]],skin:['#fac18b','#f9be85'],hand:448},
  {cx:919,top:627,ground:1217,neck:962,eyes:[[842,887,24,26],[985,887,24,26]],skin:['#fce8dc','#fbe9dd'],hand:1055}
 ]
 const path=(d,c,w=0,edge='#a76037')=>`<path d="${d}" fill="${c}" stroke="${w?edge:'none'}" stroke-width="${w}"/>`
 const oval=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`
 const wrap=(v,a)=>'<g '+a+'>'+v+'</g>'
 const at=(x,y,v)=>wrap(v,`transform="translate(${x} ${y})"`)
 const joint=(cls,x,y,v,more='')=>at(x,y,wrap(at(-x,-y,v),`class="${cls}" ${more}`))
 function draw(id,{bust=false,standalone=false,assist=false}={}){
  const {cx,top,ground,neck,eyes,skin,hand}=pose[id]
  const prefix='pg'+(++serial)+'_',defs=[]
  const source=standalone?prefix+'atlas':'miGuestSheet'
  if(standalone)defs.push(`<image id="${source}" href="${ART.paintedGuest}" width="1254" height="1254"/>`)
  function clip(d,body){
   const uid=prefix+defs.length
   defs.push(`<clipPath id="${uid}">${d}</clipPath>`)
   return wrap(body,'clip-path="url(#'+uid+')"')
  }
  const pixel=`<use href="#${source}"/>`
  const piece=d=>clip('<path d="'+d+'"/>',pixel)
  const part=(name,x,y,d)=>joint(name,x,y,piece(d))
  function shade(color,edge=color,opacity=0){
   const uid=prefix+defs.length
   defs.push(`<radialGradient id="${uid}"><stop offset=".67" stop-color="${color}"/><stop offset="1" stop-color="${edge}" stop-opacity="${opacity}"/></radialGradient>`)
   return 'url(#'+uid+')'
  }
  const shadeLine=shade('#88411f','#a65a2a')
  const shadow=oval(cx,ground-3,181,15,shadeLine)+oval(cx,ground-5,121,10,shadeLine)
  const foot=(a,b)=>joint('peStepL',cx-81,ground-25,piece(a))+joint('peStepR',cx+81,ground-25,piece(b))
  function gaze(){
   // 眼窝的软边留在头部，瞳仁只在眼窝内移动。阿婆的眼镜框在遮罩以外。
   return eyes.map(([x,y,rx,ry],k)=>{
    const patch=oval(x,y,rx*1.52,ry*1.54,shade(skin[k]))
    const pupil=joint('peBlink',x,y,clip(oval(x,y,rx+2,ry+2,'white'),pixel))
    const arc=at(x,y,path('M-22 4 Q0 -21 22 3','none',9,'#783c26'))
    return patch+joint('peLook',x,y,pupil)+wrap(arc,'class="peSquint" opacity="0"')+wrap(at(x,y,path('M-22 -2Q-1 10 22 -2','none',6,'#773923')),'class="peLid" opacity="0"')
   }).join('')
  }
  // 各自原画里的手掌也用来端菜。餐点由上菜时的实际订单提供，移动时随掌心一起上抬。
  function serve(left,right){
   const mealY=hand+15
   const steam=[0,1].map(k=>at(cx-35+k*67,mealY-72,wrap(path('M0 0q12-18 0-32t-1-29','none',9,'#fff7e2'),'class="pePuff"'))).join('')
   const dish=wrap('',`class="peSnack" transform="translate(${cx-94} ${mealY-96}) scale(1.96)"`)
   const cloth=['#b990c0','#689675','#de944f','#596e9f'][id]
   const forearm=at(cx,mealY,wrap(path('M-168 45Q-182 26 -165 -12Q-105 -8 -63 -39L14 -48Q44 -21 38 27Q-67 56 -168 45Z',cloth,5)+
    path('M-39 -43Q-14 -19 -18 33L0 32Q4 -12 -17 -46Z','#fce4b4',4)+path('M-147 19Q-111 29 -57 3','none',4,'#f6d189'),'class="peForearm" opacity="0"'))
   return joint('peMeal',cx,mealY,forearm+steam+dish+joint('peCatchL',cx-87,mealY,left)+joint('peCatchR',cx+87,mealY,right),
    `opacity="0" data-palm="${mealY-top}"`)
  }
  let cleanCoat='',torso='',legs='',back='',head='',front='',palms=''
  if(id===1){
   legs=foot('M203 545L306 555L314 609H191Z','M359 559L465 536L475 613H354Z')
   back=part('peTail',180,506,'M186 531C186 499 149 480 161 447L171 346H62V540Z')
   torso=path('M175 460Q166 342 330 357Q492 333 488 508Q360 596 173 512Z','#79a980',5)+
    piece('M154 478Q216 527 268 444L266 374L390 374L391 441Q457 541 494 475L519 519Q536 562 452 573L457 550Q402 557 363 569L366 599H296V562L210 554L207 577Q151 574 161 525Z')
   const ears=part('peEar peEarL',205,135,'M111 214Q165 134 277 102L272 31H118Z')+
    part('peEar peEarR',450,141,'M381 100Q465 112 538 213L545 30H387Z')
   const face=piece('M83 324L104 212Q142 120 266 98L294 76L395 82Q473 117 521 213L552 321L530 341Q499 319 467 327Q435 317 421 350L382 344L378 375Q313 389 260 371Q252 330 212 334Q189 338 174 369Z')
   head=ears+path('M151 341Q178 380 337 379Q466 378 504 325L452 304H218Z','#f8e2cd',4)+face+oval(218,346,49,22,shade('#fae7d2'))+oval(434,347,47,18,shade('#fae5ce'))
   front=part('peArmL peWave',218,449,'M145 447Q147 400 180 370Q186 332 215 331C243 328 257 348 261 374Q303 431 228 480Q168 509 145 447Z')+
    part('peArmR peFlowers',447,468,'M378 343L416 347Q435 311 474 322L551 326V446L502 499Q458 523 429 479Q386 476 391 444L410 420L383 412Z')+
    part('peChime',344,452,'M311 466L343 450L374 473L370 519H312Z')
   const pad=piece('M395 451Q396 424 422 429Q453 429 446 478Q406 488 395 451')
   const sleeve=piece('M162 458Q155 424 179 385Q186 419 204 420L250 399Q263 404 256 433Q225 491 181 481Z')
   const cuff=path('M155 431Q165 386 216 399Q264 414 243 476Q208 498 175 481Q146 465 155 431Z',shade('#9abe88','#548665',1),5)+at(-1,8,sleeve)
   cleanCoat=path('M174 426Q199 361 300 369L439 368Q503 393 487 488L177 473Z','#7da579',3)+
    path('M235 379L335 435L396 369L433 377L331 464L202 398Z','#ffefd0',4)+
    path('M207 440L455 444L462 476L201 468Z','#d3654a',4)+
    path('M219 454L435 457','none',3,'#f6c96b')+cuff+wrap(cuff,'transform="translate(654 0) scale(-1 1)"')
   palms=serve(wrap(pad,'transform="translate(660 7) scale(-1 1)"'),at(-5,7,pad))
  }
  if(id===2){
   legs=foot('M789 548H894V610H788Z','M964 551L1059 540L1070 611H952Z')
   back=part('peTail',774,510,'M774 537Q768 505 745 496L778 435L783 374L653 371L655 541Z')
   torso=path('M779 437L806 366L1052 365L1091 476L1095 505Q921 580 744 503Z','#f6b959',6)+
    piece('M772 451L887 455L1078 453L1110 520L1060 578L1050 550L967 557L961 587L888 589L882 557L802 551L796 577L728 564L750 493Z')
   cleanCoat=path('M774 458Q779 352 926 345Q1096 352 1088 467Q917 484 774 458Z','#f4c071',4)+
    path('M831 374L926 448L1018 373L1055 380L933 469L807 391Z','#fff0d6',4)
   const ears=part('peEar peEarL',756,232,'M667 243L792 205Q762 304 769 340Q725 420 652 369Z')+
    part('peEar peEarR',1102,219,'M1056 179L1161 198L1214 377L1127 391Q1085 356 1086 321Q1080 251 1056 179Z')
   const hat=part('peHat',929,196,'M654 242L715 33L994 21L1176 126L1148 228C1076 149 763 215 695 267Z')
   const cheek=piece('M763 330Q748 273 787 176Q939 136 1065 164Q1093 266 1095 324Q1081 367 1012 391L974 359Q933 313 888 359Q820 428 763 330Z')
   head=ears+oval(930,248,155,116,'#f4bd80')+path('M805 358Q834 394 946 392Q1021 393 1056 356L994 319L839 322Z','#ffe8d0',4)+cheek+hat
   const left='M763 445Q760 400 802 392Q853 392 871 432Q891 483 833 486Q773 493 763 445Z'
   const right='M1046 396Q1099 404 1095 446Q1098 482 1054 486Q998 484 994 454Q988 407 1046 396Z'
   front=joint('peBuns',927,452,piece('M840 478L838 387Q845 367 879 355Q934 313 990 360L1020 385V475Q931 487 840 478Z')+
     (assist?'':joint('peArmL',792,421,piece(left)))+joint('peArmR',1064,424,piece(right)))
   palms=serve(at(6,9,piece(left)),at(1,9,piece(right)))
  }
  if(id===0){
   legs=foot('M211 1183L309 1190V1238H206Z','M365 1190L468 1180V1238H361Z')
   torso=path('M193 1014Q328 964 470 1011L508 1146L173 1163Z','#d6adc4',6)+
    piece('M151 1123L209 994L337 1026L476 993L531 1165L511 1213L462 1205L457 1188L373 1192L369 1228L303 1225L302 1197L216 1184L210 1216L163 1201L135 1159Z')
   head=part('peEar peEarL',219,761,'M161 805L134 638H274L281 744Q248 748 234 772Z')+
    part('peEar peEarR',427,756,'M359 740L409 635L510 634L476 803Z')+
    oval(342,968,128,45,'#fbe6d3')+
    piece('M139 800L213 758L263 736L274 682L364 662L388 750Q438 747 497 795L549 970Q457 1048 386 994Q352 950 349 997L285 1017Q174 1018 158 962Z')+
    part('peTassel',169,838,'M101 858L168 831L157 907L164 982L97 984Z')
   const left='M153 1075Q175 1014 226 1026L254 1040C298 1009 321 1083 282 1097L259 1099Q188 1190 153 1075Z'
   const right='M405 1085Q392 1040 433 1033L461 1017Q493 1005 524 1062C527 1125 487 1162 452 1100Z'
   cleanCoat=path('M183 1092Q186 987 342 993Q478 989 493 1119L462 1130H183Z','#c19ebd',4)+
    path('M224 1003L348 1097L449 1007L475 1021L351 1125L198 1022Z','#fff1d6',4)+
    piece('M151 1108L207 1001L259 1024L237 1087L217 1131L153 1121Z M463 1017L513 1021L531 1102L487 1132Z')
   front=joint('peSew',344,1070,piece('M272 1105L267 1046Q264 1004 348 989L355 973L417 984L409 1003Q479 1095 388 1142Q320 1166 272 1105Z')+
    (assist?'':joint('peArmL',202,1057,piece(left)))+joint('peArmR peNeedle',482,1052,piece(right)))
   palms=serve(at(-11,11,piece(left)),at(10,10,piece(right)))
  }
  if(id===3){
   legs=foot('M783 1178L893 1186L892 1227H777Z','M925 1185L1026 1177L1044 1233H922Z')
   back=part('peTail peScarf',1051,1015,'M1047 992L1191 924L1181 1107L1100 1126L1040 1061Z')
   torso=path('M769 1030Q876 966 1034 996L1054 1112Q956 1196 761 1123Z','#5e6689',5)+
    piece('M739 1107L779 1049L872 1017L1018 1015L1070 1139L1025 1181L938 1187L933 1195L869 1194L795 1183L724 1130Z')
   head=part('peCrest',917,737,'M806 748L795 680L1018 646L1036 711L973 741Z')+
    piece('M703 932L721 745Q921 697 1079 760L1125 945L1063 982Q982 957 909 1008L815 995L769 971Z')
   const wing='M806 1044Q801 1064 753 1091Q657 1069 683 953Q714 901 794 1001Z'
   const pad='M975 1003Q1027 976 1054 1033Q1073 1103 1019 1089Q952 1078 975 1003Z'
   cleanCoat=path('M758 1047Q767 973 909 975Q1044 961 1061 1064L1044 1121L775 1121Z','#61779e',4)+
    piece('M786 1002Q801 967 888 995L928 999Q1011 944 1065 998L1060 1049L819 1043Z')
   front=piece('M786 1002Q801 967 888 995L928 999Q1011 944 1065 998L1060 1049L819 1043Z')+
    joint('peArmL peWing',786,1036,piece(wing))+
    joint('peMail',1024,1046,piece('M857 1040L992 993L1018 1099L880 1128Z')+joint('peArmR',1030,1043,piece(pad)))
   palms=serve(wrap(piece(pad),'transform="translate(1840 12) scale(-1 1)"'),at(-11,12,piece(pad)))
  }
  // 围巾、绣绷和食盒会让位给餐盘，下摆仍用带有绣样的原画。
  if(cleanCoat&&!bust&&!standalone){
   const y=hand+[56,39,32,58][id]
   const lower=clip(`<rect x="${cx-240}" y="${y}" width="480" height="${ground-y}"/>`,torso)
   torso=wrap(torso,'class="peStreetWear"')+wrap(cleanCoat+lower,'class="peTableWear" opacity="0"')
  }
  // 说话时只动下唇。阿笼的舌尖和阿翎的下喙从各自的原画取样，合嘴时露出脸颊底色。
  function speech(){
   if(bust||standalone)return ''
   if(id===2||id===3){
    const dog=id===2,x=dog?939:912,y=dog?294:918
    const lower=piece(dog?'M912 298Q928 301 939 289Q951 300 966 298L965 339H912Z':'M878 917H949L920 961H903Z')
    return wrap(oval(x,y+21,dog?31:36,25,shade(dog?'#fff0e1':'#ffebdf'))+joint('peJaw',x,y,lower),'class="peSpeaking"')
   }
   const x=id===0?344:327,y=id===0?945:296
   const mouth=path('M-17 0Q-2 -2 0 -7Q7 -1 17 0C13 35 -12 35 -17 0Z','#b44c39',4,'#81432b')+
    path('M-11 12Q0 3 11 12Q0 31 -11 12Z','#ff9687')
   return wrap(at(x,y,wrap(mouth,'class="peJaw"')),'class="peSpeaking"')
  }
  const face=joint('peHead',cx,neck,head+gaze()+speech())
  const spark=path('M0 19C-57 -9 -12 -42 0 -16C14 -43 54 -9 0 19Z','#fd8f83',4,'#c45740')+
   path('M25 -35l4 11 10 4-10 3-4 12-4-12-11-3 11-4Z','#ffe093',2,'#c87934')
  const joy=wrap(at(cx+204,top+145,spark),'class="peJoy" opacity="0"')
  const torsoGroup=joint('peBody',cx,ground-51,back+torso+face+wrap(front,'class="peCarry"')+(bust||standalone?'':palms+joy))
  const grouped=wrap(shadow,'class="peContact" opacity=".24"')+legs+torsoGroup
  const art=at(300-cx,-top,grouped)
  const box=bust?'35 -38 530 530':'0 0 600 630'
  const tag=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="${box}" class="miPaint peActor pe${id}${bust?' peBust':''}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">`
  return tag+'<defs>'+defs.join('')+'</defs>'+art+'</svg>'
 }
 window.paintedGuest=draw
 function series(bust){
  const sprites=[]
  names.forEach((_,id)=>Object.defineProperty(sprites,id,{enumerable:true,get:()=>draw(id,{bust})}))
  return sprites
 }
 // 同一页面反复换客时复用座位的事件，取消上一位未结束的回应。
 window.bindGreeting=(node,select)=>{
  let timer
  const reset=()=>{
   clearTimeout(timer)
   node.classList.remove('rxHappy')
  }
  node.tabIndex=0
  node.setAttribute('role','button')
  node.onclick=()=>{
   select?.()
   clearTimeout(timer)
   node.classList.add('rxHappy')
   timer=setTimeout(reset,1320)
  }
  node.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)node.click()}
  }
  return reset
 }
 window.portraits=series(true)
 window.visitorSprites=series(false)
})()
