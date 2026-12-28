// 芋圆与冰啵共用 300 × 300 的舞台。头部、帽檐和脚沿用原画，袖子、配饰和道具分开转动。
;window.festivalCrew=(()=>{
 let loading
 const atlas={},masks=new Map(),materials=new WeakMap()
 function ready(){
  return loading||(loading=Promise.all(['riverFriends','midou'].map((key,index)=>new Promise((resolve,reject)=>{
   const image=new Image()
   image.onload=()=>{atlas[index+1]=image;resolve()}
   image.onerror=()=>reject(new Error('未读到伙伴原画 '+key))
   image.src=ART[key]
  }))))
 }
 const pigHat='M22 228Q25 212 34 204Q32 182 49 158Q60 114 112 76Q116 70 104 64Q94 58 105 46Q113 37 128 48Q141 59 175 48Q230 30 305 76Q329 56 363 68Q393 76 447 117Q476 132 462 159Q448 186 420 189L423 219'
 const pigEar='C44 331 22 329 8 317Q-2 307 9 271Q13 245 22 228Z'
 const pigFull=pigHat+'C446 209 491 219 483 253Q493 282 466 298Q516 315 485 355Q483 399 424 386Q438 409 422 440C472 496 483 527 428 541Q410 557 377 562L370 599Q394 610 391 636Q385 662 305 653Q276 651 273 640L264 590L240 587L229 643Q208 662 136 652Q99 639 131 603L128 588Q106 583 98 575Q72 583 65 553Q67 543 84 566Q84 542 104 539Q8 523 81 445Q103 416 136 379Q78 376 53 327'+pigEar
 const pigTop=pigHat+'L396 207Q374 206 353 236L328 247L306 264L299 312L276 326Q208 324 157 340Q119 333 99 305L53 327'+pigEar
 const pigBoots='M125 552L377 552L369 601Q398 614 390 639Q373 661 281 648L274 642L266 579L238 578L230 639Q220 663 139 651Q107 643 132 604Z'
 const iceHat='M104 457C84 427 134 386 172 377Q175 369 174 364Q143 348 127 313Q102 323 101 291Q105 274 125 242Q116 231 128 212Q148 142 213 104Q262 75 315 74Q308 42 268 37Q232 34 228 70Q209 46 244 16Q278 -10 313 8Q348 25 346 73Q399 68 444 98Q543 126 506 159L474 174Q480 184 488 206'
 const iceFull=iceHat+'Q489 198 504 201Q504 184 517 182Q538 143 557 149Q561 153 550 155Q534 160 526 181Q548 177 546 199Q563 210 568 231Q583 243 586 262Q613 276 588 298Q583 334 543 338Q548 350 558 351Q582 375 537 370Q518 412 479 431L502 484Q503 499 481 504Q476 542 436 552Q442 581 407 581Q376 581 358 569Q321 566 309 566Q289 585 258 584Q209 582 211 560Q166 556 155 527Q115 518 139 471Q114 470 104 457Z'
 const iceTop='M174 364'+iceHat.slice(iceHat.indexOf('Q143 348'))+'L459 240L439 257L429 287L420 309Q392 314 370 326Q360 333 339 335L253 332Q208 330 174 364Z'
 const iceFeet='M214 529H443L434 554C448 576 390 594 357 574L354 569L307 565Q315 580 287 584Q224 592 215 569L214 558Z'
 const iceArm='M101 455C90 413 166 366 240 379Q259 419 215 445Q170 474 121 466Q105 464 101 455Z'
 const cotta='#76341e',honey='#ffc55d',plum='#973636',navy='#32406d',cream='#fff4ce'
 const tau=2*Math.PI
 // 染色布上的细纹由可重复的小块纹理组成，避免每一帧随机闪烁。
 let cloth
 function fabric(ctx){
  if(!cloth){
   cloth=document.createElement('canvas')
   cloth.width=cloth.height=96
   const ink=cloth.getContext('2d')
   let seed=12
   const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
   for(let i=0;i<3500;i++){
    const x=random()*96,y=random()*96
    ink.strokeStyle=i%2?'rgba(255,254,234,.15)':'rgba(98,30,8,.105)'
    ink.lineWidth=.6+random();ink.beginPath();ink.moveTo(x,y);ink.lineTo(x+1+random()*2,y+random());ink.stroke()
   }
  }
  if(!materials.has(ctx))materials.set(ctx,ctx.createPattern(cloth,'repeat'));return materials.get(ctx)
 }
 function draw(ctx,id,holiday,t=0){
  const source=atlas[id]
  if(!source){ready();return}
  const pig=id===1,b=tau*t/3+(pig?0:1.25),wave=Math.sin(b),bounce=Math.sin(2*b-.5),breath=Math.cos(b+.4)
  const save=fn=>{ctx.save();fn();ctx.restore()}
  const pivot=(x,y,r,fn)=>save(()=>{ctx.translate(x,y);ctx.rotate(r);ctx.translate(-x,-y);fn()})
  const place=(x,y,scale,r,fn)=>save(()=>{ctx.translate(x,y);ctx.rotate(r);ctx.scale(scale,scale);fn()})
  function grad(x,y,w,h,...colors){
   const brush=ctx.createLinearGradient(x,y,w,h)
   colors.forEach((c,i)=>brush.addColorStop(i/(colors.length-1),c))
   return brush
  }
  const grain=holiday?fabric(ctx):null
  function shape(path,fill,stroke=cotta,width=5){
   const pen=typeof path==='string'?new Path2D(path):path
   if(fill){
    ctx.fillStyle=fill;ctx.fill(pen)
    if(grain&&stroke&&width>=4)save(()=>{
     ctx.clip(pen);ctx.fillStyle=grain;ctx.globalAlpha*=.38;ctx.fill(pen)
     ctx.strokeStyle='#fff4ca36';ctx.lineWidth=width*2.3;ctx.stroke(pen)
    })
   }
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(pen)}
  }
  const line=(d,c,w=4)=>shape(d,null,c,w)
  function oval(x,y,w,h,color,stroke=null,sw=4){
   const pen=new Path2D();pen.ellipse(x,y,w,h,0,0,tau);shape(pen,color,stroke,sw)
  }
  function cut(d){
   if(!masks.has(d))masks.set(d,new Path2D(d))
   save(()=>{
    ctx.clip(masks.get(d))
    if(pig)ctx.drawImage(source,1274,120,500,690,0,0,500,690)
    else ctx.drawImage(source,0,614,625,640,0,0,625,640)
   })
  }
  function flower(x,y,n,r,red=true){
   place(x,y,n,r,()=>{
    for(let j=0;j<5;j++)pivot(0,0,j*tau/5,()=>oval(0,-17,14,19,red?'#ff9392':cream,red?plum:'#c56b2d',3))
    oval(0,0,10,10,honey,'#b9551c',3);oval(-3,-3,3,3,cream)
   })
  }
  function gleam(x,y,n){
   place(x,y,n*(1+.25*bounce),0,()=>shape('M0-19Q3-3 14 0Q3 3 0 19Q-4 3-14 0Q-4-3 0-19Z',cream,'#e59b35',2))
  }
  function tassel(x,y,n,r,red){
   const trim=red?'#b83838':navy,tint=red?'#ff7665':'#54bdb9'
   place(x,y,n,r,()=>{
    line('M0 0V38',trim,5)
    oval(0,13,7,7,cream,'#c36821',3)
    shape('M-4 36Q-15 55-16 84Q0 92 16 84Q14 47 4 36Z',tint,trim,4)
    line('M-2 48-6 79M4 48 7 80',cream,2.5);oval(0,36,10,9,honey,'#b86826',3)
   })
  }
  function lotus(x,y,n,r){
   place(x,y,n,r,()=>{
    shape('M-2 8Q-50-39-78-8Q-57 23 0 17Q55 24 79-8Q33-32-2 8Z',grad(0,-16,0,23,'#aed873','#51a16c'),'#32694f',4)
    for(const angle of [-1.18,1.18,-.63,.63,0])pivot(0,3,angle,()=>{
     shape('M0 5Q-39-18 0-68Q36-16 0 5Z',grad(0,-66,0,5,'#ec566e','#ffa7a4','#fff1c0'),plum,4)
     line('M1-9Q-8-23-3-42','#fff1da',2.7)
    })
    oval(0,7,15,8,honey,'#a75524',3)
   })
  }
  function crescent(x,y,n,r){
   place(x,y,n,r,()=>{
    shape('M9-46C-65-32-36 67 23 36Q42 24 41 8C11 37-36-1 9-46Z',grad(0,-48,0,40,'#fffbc9','#ffcc54'),'#b9672c',3)
    gleam(18,-16,1.06)
   })
  }
  function blink(){
   if((b+tau)%tau>0.27)return
   for(const [x,y] of [[292,255],[424,222]]){
    oval(x,y,26,27,'#fff2e9')
    place(x,y,1,-.24,()=>line('M-16 1Q-2-12 16 1','#743b25',6))
   }
  }
  function original(){
   if(pig){
    // 顶着叶子点头，手和萝卜在怀里，身子小幅往前倾。
    cut(pigBoots)
    pivot(238,554,.024*wave,()=>{
     ctx.translate(0,2*bounce)
     ctx.clip(new Path2D('M-20 0H520V565H123L104 583H-20Z'))
     cut(pigFull)
    })
   }else{
    cut(iceFeet)
    pivot(302,551,.02*wave,()=>{
     ctx.translate(0,1.6*bounce)
     ctx.clip(new Path2D('M70-10H615V548L506 552L423 550L212 552L211 559L170 553H70Z'))
     cut(iceFull);blink()
     pivot(222,383,.045*wave,()=>cut(iceArm))
    })
   }
  }
  function pigDress(){
   const red=grad(74,350,384,571,'#ffa383','#e64943','#bd3546','#f86c59')
   const border=grad(66,406,436,535,'#fff6c6','#fac56a','#ffeba3','#ffc65b')
   cut(pigBoots)
   pivot(122,523,.14*wave,()=>{
    line('M135 536Q85 570 47 552C19 535 43 512 52 533Q59 558 19 531',cotta,17)
    line('M135 536Q85 570 47 552C19 535 43 512 52 533Q59 558 19 531','#ffad9b',9)
   })
   pivot(254,568,.027*wave,()=>{
    ctx.translate(0,4*bounce)
    pivot(338,442,.12*wave,()=>{
     shape('M300 427C430 434 418 370 480 412Q439 427 458 461Q421 496 365 455L311 469Z',red,plum,7)
     line('M327 450Q413 464 444 412',honey)
    })
    shape('M151 353Q248 300 354 350Q382 395 370 439Q425 517 441 525Q447 549 393 561Q360 585 324 580Q250 607 188 581Q123 585 90 559Q45 542 59 520Q104 474 126 429Q115 389 151 353Z',border,cotta,7)
    shape('M151 353Q266 322 350 351L366 435Q406 506 430 519Q424 540 389 541Q350 562 317 554Q246 584 183 557Q116 559 71 518Q111 470 128 429Z',red,plum,4)
    line('M118 529Q133 498 149 485M380 525Q359 502 349 466',honey,5)
    line('M125 526Q148 504 167 445M358 446Q360 469 398 524M210 476L201 555M302 557L290 475','#a6383c',7)
    shape('M186 438Q187 520 136 542Q172 556 202 556Q248 588 303 557Q339 558 369 539Q315 513 316 436Z',grad(0,440,0,566,'#d2f1b3','#68b784','#398366'),'#925022',6)
    line('M197 461Q188 513 162 536Q241 574 348 535Q318 512 309 461',cream)
    lotus(249,527,.64,.06*wave)
    for(const [x,y] of [[111,516],[375,487],[328,525],[189,513]])gleam(x,y,.67)
    shape('M161 342Q173 410 314 462L368 434Q240 397 212 331Z',cream,cotta,6)
    shape('M344 319Q271 391 159 412L166 452Q327 408 383 344Z','#fff2c9',cotta,6)
    shape('M124 426Q236 456 370 417L376 451Q253 486 121 459Z',border,cotta,5)
    line('M130 444Q238 468 369 435','#cc6f31',4)
    flower(252,452,.76,0)
    // 顺着脸颊补出原本被萝卜叶挡住的一小片腮帮。
    pivot(248,341,.045*wave,()=>{
     shape('M85 286C84 358 181 353 236 353Q354 367 401 297Q420 268 409 219Q390 178 216 171Z',grad(0,244,0,353,'#ffddcb','#ffd1bd','#ffccb8','#fbc2ad','#f6a58c'),cotta,7)
     cut(pigTop)
     // 叶子原先挡着的区域用同色的水粉从内向外轻压一笔。
     const cheek=ctx.createRadialGradient(347,264,7,347,264,51)
     cheek.addColorStop(0,'#ff997777');cheek.addColorStop(1,'#ff997700')
     oval(347,264,52,52,cheek)
     tassel(397,166,.86,.17*wave-.08,true)
     lotus(141,83,.94,-.32+.05*bounce)
     gleam(84,48,.75)
    })
    // 提莲、回袖与侧边丝绦有不同的摆动中心。
    // 外袖上的回折金线和织花。
    pivot(155,386,-.12+.12*breath,()=>{
     shape('M159 359Q80 366 76 469Q101 503 145 500L192 427Q221 384 159 359Z',red,cotta,7)
     shape('M193 413Q195 457 149 499Q121 487 104 464Q139 454 154 407Z',cream,cotta,5)
     line('M151 428Q134 461 117 462',honey,5)
     line('M93 450Q96 401 134 383',honey,4)
     flower(111,432,.43,.42,false)
     oval(176,417,36,34,grad(176,386,176,450,'#ffe5d3','#ffbfad','#ef8a75'),cotta,6)
     line('M180 423l16 1','#d77261',4)
    })
    pivot(351,365,-.1+.13*bounce,()=>{
     shape('M339 359Q397 329 439 407L412 473Q361 487 320 420Q303 386 339 359Z',red,cotta,7)
     shape('M348 383Q379 361 396 354Q440 385 439 423Q418 426 396 447Z',cream,cotta,5)
     place(411,354,1,.14*wave,()=>{
      line('M-24 76Q6 8 21-51','#335b36',11)
      line('M-24 76Q6 8 21-51','#87b444',5)
      shape('M-3 24Q-35 30-49 1Q-33-5-3 24Z','#85c16f','#405e31',4)
      lotus(38,-56,1.03,.14*breath)
     })
     oval(397,371,35,32,grad(397,343,397,402,'#fff0df','#ffbda6','#f99984'),cotta,7)
     line('M379 360Q392 366 398 361M379 379l15-1','#dd7867',4)
     tassel(376,422,.92,.17*wave,true)
    })
   })
  }
  function snowCoat(){
   const blue=grad(93,361,445,540,'#7cb9db','#747dc2','#454c91','#354777')
   const gold=grad(146,358,431,532,'#fff8b5','#d89141','#ffe78e','#ecb24b')
   const jade=grad(0,360,0,545,'#edfff7','#9cdcd0','#60b7bd')
   cut(iceFeet)
   pivot(308,535,.028*wave,()=>{
    ctx.translate(0,3*bounce)
    pivot(212,383,-.13*breath,()=>{
     shape('M231 348Q136 388 81 456Q48 495 33 481Q65 553 193 514L276 470Z',blue,navy,6)
     line('M53 493Q109 534 181 482',gold,7)
     gleam(99,474,1)
    })
    shape('M191 332Q313 299 426 334Q455 402 492 513Q432 569 320 553Q159 577 124 519Q153 440 191 332Z',gold,navy,6)
    shape('M193 341Q314 303 424 339L480 507Q434 553 302 540Q186 553 140 513Z',blue,navy,4)
    shape('M258 374L379 369Q362 460 395 534Q305 563 231 535Q262 458 258 374Z',jade,navy,6)
    line('M269 396Q271 471 247 525Q327 546 376 524Q355 467 365 394',cream,5)
    for(const [x,y] of [[177,500],[203,456],[447,494],[417,451],[268,506],[363,495]])gleam(x,y,.8)
    line('M162 512Q182 486 203 514Q220 486 231 509M393 504Q405 483 423 504Q441 476 461 502',gold,5)
    crescent(314,493,.78,.08*wave)
    // 披风和冰晶衣领。手臂的关节藏在领片下面。
    pivot(224,383,.16*wave,()=>{
     shape('M219 356Q125 333 79 407Q90 441 141 455Q174 460 225 421Q244 388 219 356Z',blue,navy,6)
     shape('M153 365Q134 403 170 443L148 457Q114 434 113 389Z',gold,navy,5)
     shape('M119 382Q61 383 46 432C31 478 125 442 144 424Q120 412 119 382Z',grad(61,390,95,459,'#cad5f2','#8f9ace','#666dae'),navy,5)
     gleam(181,403,.9)
    })
    shape('M188 330Q269 405 440 338L437 399Q339 415 310 442Q249 403 153 393Z',gold,navy,6)
    shape('M188 334Q324 374 438 332L424 389Q335 393 310 428Q244 390 167 384Z',blue,navy,4)
    line('M185 367Q250 364 310 415Q352 371 415 372',cream,4)
    pivot(314,399,.16*wave,()=>{
     shape('M310 398L267 464 294 458 304 470 318 398Z','#57a5b8',navy,4)
     shape('M318 398L330 465 345 449 363 456 321 398Z','#64c9bc',navy,4)
    })
    flower(313,405,.95,.08*breath,false)
    // 补回原冰盏遮住的右侧轮廓。
    pivot(306,347,.043*wave,()=>{
     shape('M166 209Q126 323 183 354Q240 329 283 352Q385 372 450 342Q506 314 483 200Q465 188 366 193Z',grad(390,220,431,335,'#fcf2e6','#fdf2e7','#fef1e4','#fae2d8'),'#634056',5)
     cut(iceTop);blink()
     const blush=ctx.createRadialGradient(452,267,2,452,267,32)
     blush.addColorStop(0,'#fb8a7980');blush.addColorStop(1,'#fd9c8500')
     oval(450,267,34,28,blush)
     line('M437 267l6-12M447 267l6-12M457 268l6-11','#ee9786',4)
     // 靛蓝帽檐、弯月帽花和一对金坠子。
     shape('M127 218Q203 91 370 86Q475 90 496 115Q408 87 304 140Q217 151 129 250Q104 251 127 218Z',blue,navy,5)
     line('M129 233Q242 79 457 105',gold,6)
     for(const [x,y] of [[157,211],[287,125],[402,106]])gleam(x,y,.64)
     oval(201,171,44,42,gold,navy,5);oval(201,171,37,35,blue)
     crescent(203,169,.68,.07*wave)
     tassel(179,209,.99,.14*wave,false)
     tassel(200,210,.79,.2*breath,false)
    })
    pivot(421,370,.14*wave-.09,()=>{
     shape('M394 384Q465 364 483 329L539 382Q481 470 422 458Q401 435 394 384Z',blue,navy,6)
     shape('M496 315Q504 350 557 372L531 403Q482 393 461 348Z',gold,navy,5)
     shape('M487 324Q495 289 546 293Q589 305 551 366Q512 369 487 324Z',grad(472,303,541,367,'#d2dcfe','#7d87bf'),navy,5)
     line('M423 427Q464 438 503 399',honey,5)
     gleam(451,406,.93)
     // 手中月灯随翅膀举起，流苏延迟半拍。
     place(541,322,.932,-.15*wave,()=>{
      tassel(24,16,.91,-.17*breath,false)
      line('M0 21 5-80','#794428',12);line('M-1 21 4-80',gold,5)
      oval(4,-86,64,64,gold,navy,6)
      oval(4,-86,55,56,blue,cream,3)
      for(let i=0;i<12;i++)pivot(4,-86,i*tau/12,()=>oval(4,-136,2.5,2.5,cream))
      crescent(6,-87,1.02,-.12*breath)
      shape('M-13-147Q5-175 23-147Q4-142-13-147Z',gold,navy,5)
      gleam(58,-153,1.14)
      gleam(-38,-127,.65)
     })
    })
   })
  }
  save(()=>{
   ctx.lineCap='round';ctx.lineJoin='round'
   const scale=pig ? .413 : .439
   ctx.translate(150,283)
   ctx.scale(scale,scale)
   ctx.translate(pig?-245:-303,pig?-657:-584)
   if(holiday){if(pig)pigDress();else snowCoat()}
   else original()
  })
 }
 return {ready,draw}
})()
