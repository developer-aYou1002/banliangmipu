// 点心窗的纸偶。轮廓、遮挡和关节均用开窗原画的 1254 × 1254 坐标。
// 同屏只引用一张图集，导出街景时才把图集写进单独的 SVG。
;(()=>{
 let serial=0
 window.windowActor=(who,coin=true,standalone=false)=>{
  const kid=who==='kid',uid='qw'+(++serial)+'_',sheet=standalone?uid+'art':'miWindowSheet'
  const defs=standalone?['<image id="'+sheet+'" width="1254" height="1254" href="'+ART.paintedWindow+'"/>']:[]
  const part=(name,outline,shift='')=>{
   const key=uid+name
   defs.push('<clipPath id="'+key+'"><path d="'+outline+'"/></clipPath>')
   return '<g clip-path="url(#'+key+')"><use href="#'+sheet+'"'+(shift?' transform="'+shift+'"':'')+'/></g>'
  }
  const group=(name,...inside)=>'<g class="qw'+name+'">'+inside.join('')+'</g>'
  const edge=kid?'#a8542a':'#7f4222'
  const paper=(d,fill,line=edge,w=4)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+line+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
  function paint(id,colors,soft=false){
   const tag=soft?'radialGradient':'linearGradient'
   defs.push('<'+tag+' id="'+uid+id+'" '+(soft?'':'x2=".2" y2="1"')+'>'+colors.split(' ').map(t=>{
    const [o,c,a]=t.split('/')
    return '<stop offset="'+o+'" stop-color="#'+c+'" stop-opacity="'+(a||1)+'"/>'
   }).join('')+'</'+tag+'>')
   return 'url(#'+uid+id+')'
  }
  const shade=paint('shade','0/733215/.3 .74/883915/.2 1/9f4820/0',true)
  const fur=paint('fleece',kid?'0/fff4ea 1/edc19b':'0/e9a873 1/b97342')
  const cheek=paint('chin',kid?'0/fff4e4 .67/fde9dd 1/f8dacc':'0/fbe7ce .74/f6dfc7 1/f8dfc6')
  const lids=paint('lids',kid?'0/fff1e8 .59/fef0e6 .76/ffede6 1/ffede8/0':'0/e6a470 .54/e9a974 .75/e6a06e 1/e6a06e/0',true)
  const eyelight=paint('under','0/fbe5ce/.72 .31/fbe3c8/.6 .74/fce6ce/.31 1/fce6ce/0',true)
  const rose=paint('rose','0/f4635e/.38 .35/f97575/.3 1/fa8682/0',true)
  // 眼皮盖住原画眼珠，闭目时不压缩眼球。木伯的浅色口鼻毛延到下眼缘。
  const eye=(x,y,side)=>`<g transform="translate(${x} ${y})">
   <g class="qwLid" opacity="0">
    <ellipse rx="38" ry="39" fill="${lids}"/>
    ${kid?'':'<path transform="scale('+side+' 1)" d="M-44 5Q-10 3 39-1Q44 46 0 46Q-36 46-44 5" fill="'+eyelight+'"/>'}
    <path class="qwShut" d="M-19 1Q-2 18 19 0" stroke="#793817" fill="none" stroke-width="7" stroke-linecap="round"/>
    <path class="qwSmile" opacity="0" d="M-19 5Q-1-15 19 3" stroke="#76351b" fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
   </g>
   <ellipse class="qwRosy" cx="${-side*44}" cy="35" rx="57" ry="32" fill="${rose}" opacity="0"/>
  </g>`
  // 脚的上端藏进裙摆或围裙内。抬身时露出的毛色用脚背补全。
  function foot(i,x,y,d){
   const back='M'+(x-47)+' '+y+'q-1-33 49-38q45 3 45 40'
   return group('Foot'+i,paper(back,fur),part('sole'+i,d))
  }
  function rabbit(){
   const red=paint('red','0/b13225 .35/d45139 .8/e66543 1/c94a2c')
   const ribbon=paint('edge','0/ffdb8c .68/f6a340 1/a85824')
   const feet=foot(0,265,586,'M216 579Q250 585 283 580L315 584L319 615H211Z')+foot(1,406,585,'M355 582Q375 576 398 579L451 574L459 618H348Z')
   const left=group('EarA',
    paper('M205 163L258 146L307 137L315 183L228 201Z',fur),
    part('up','M201 164C155 135 135 1 212 2C294 3 305 85 322 137Q265 147 236 166Q224 147 201 164'))
   const right=group('EarB',
    paper('M365 139L460 151L447 193L351 179Z',fur),
    part('fold','M361 141Q381 40 457 39L544 75L533 168L469 160L463 166Q453 134 430 164Q389 146 355 140'))
   const head=group('Head',left,right,
    paper('M163 272C140 336 201 375 334 373Q458 391 500 334L430 300Z',cheek),
    part('chinPatch','M342 338H463L459 355Q429 377 349 372L332 367Z','matrix(1.53 0 0 1 -40 6)'),
    paper('M232 172Q306 114 438 165','none','#ab5d2e',4),
    part('face','M165 231L168 158H199Q229 139 237 166Q307 118 428 163Q451 125 472 155L503 205L542 239L537 352L462 367Q436 334 403 340Q370 339 349 374L339 374Q325 366 303 369Q263 370 251 361Q222 320 202 319Q181 286 140 293L136 237Z'),
    eye(282,264,1),eye(414,259,-1))
   const coat=paper('M170 462Q169 355 245 343L437 354Q511 377 490 471L440 523L244 537Z',red)+
    paper('M163 533Q187 581 231 574Q269 584 291 577Q320 587 353 580Q370 573 384 578Q410 581 438 572Q475 574 488 531Z','#f8e1c4')+
    part('collar','M345 365L438 359Q486 398 463 462L419 478L378 471L345 432Z','translate(691 2) scale(-1 1)')+
    part('lowerTie','M363 431L405 440L445 478L390 472Z','translate(692 4) scale(-1 1)')+
    paper('M355 425Q375 456 410 466','none','#994524',18)+paper('M355 425Q375 456 410 466','none',ribbon,13)+
    part('robe','M232 386L244 363Q263 376 307 374Q339 374 344 398C345 453 391 477 429 463Q451 496 491 482L518 539L484 539Q468 575 425 571Q411 577 372 573Q349 584 301 579Q275 578 230 574Q173 569 149 519L210 438Q258 440 258 384Z')+
    part('seam','M461 371Q475 378 499 384L502 407Q490 392 468 395Z')
   const bag=group('Satchel',part('bag','M125 484Q163 433 213 442Q244 443 284 459L270 534Q259 569 146 552L128 547Z'))
   const wave=group('ArmA',part('wave','M100 297Q180 272 201 322Q228 323 253 365Q271 407 240 433Q202 457 105 405Z'))
   // 铜钱在右掌后。收糕或拍照时拿开铜钱，露出交领和托起的绣袖。
   const palm=group('ArmB',
    coin?group('Coin',paper('M455 383Q480 461 401 461L401 408Z',ribbon),
     part('cash','M345 399Q349 344 404 344Q451 342 467 397Q443 397 438 407Q411 418 427 460Q394 475 360 447Q342 428 345 399')):'',
    part('cuff','M421 446Q414 418 440 407Q460 385 504 402L551 419L520 459Q463 533 421 446'))
   return feet+group('Torso',coat,bag,head,wave,palm)
  }
  function timber(){
   const apron=paint('suede','0/ab592d .42/b76f42 1/a7572a')
   const green=paint('green','0/839462 1/586c4f')
   const feet=foot(0,792,588,'M742 573Q799 572 848 581L849 616H725Z')+foot(1,963,588,'M908 581L979 572L1004 572L1027 586V615H909Z')
   const tail=group('Tail',paper('M1013 440L1068 379L1119 511L1034 562L991 521Z','#a15c37'),
    part('tail','M1049 376Q1100 306 1193 343L1216 498L1122 598L1028 567Q1047 546 1043 524Q1065 518 1038 465Q1083 418 1049 376'))
   const ear=group('EarA',part('ear','M724 202C666 169 709 56 792 113Q769 132 749 171Z'))
   const knot=group('Knot',part('bow','M1007 134L1006 115L1028 78H1115L1133 203L1050 212L1029 181Q1043 140 1007 134'))
   const head=group('Head',ear,knot,
    paper('M710 310Q746 370 889 365Q1004 371 1044 344L1010 296Z',cheek),
    part('jaw','M777 343Q911 331 1004 333L1004 355Q897 370 784 354Z','matrix(1.12 0 0 2.2 -95 -380)'),
    part('face','M708 217Q712 196 746 175Q819 42 997 69L1009 133Q1044 138 1031 188L1112 291L1074 341L1032 360L1010 351Q1005 332 991 336L823 358Q817 341 790 343Q778 341 773 355Q751 342 731 353L663 335L678 260Z'),
    eye(815,241,1),eye(963,241,-1))
   const clothes=paper('M714 465Q675 400 749 350L1018 354Q1042 362 1055 453L1006 509L751 502Z',green)+
    paper('M765 341H978L1009 494H742Z',apron)+
    paper('M794 344H951L941 414L803 414Z','#d9a078')+
    paper('M760 380L751 463M984 399L990 455','none','#ffd79d',4)+
    part('stitch','M816 397H934L938 412H819Z','translate(0 -13)')+
    part('tunic','M706 451L750 417L803 423L781 484L728 476Z','translate(8 -42)')+
    part('pants','M667 460L714 467Q750 488 794 432Q815 440 823 418L945 415L957 435Q978 483 1038 469L1053 510L1041 530L1034 568L1018 577L980 567Q894 589 749 570L730 583L659 551Z')
   // 两只前掌分别压住折尺，绕中点抬起时，腕部还可各自调整。
   const measure=group('Measure',
    group('Rule',part('ruler','M768 390L778 346Q783 338 807 345Q819 346 822 361L987 337Q1000 335 1002 353L1007 377Q990 383 981 401L965 430Q946 449 938 394L820 412Q819 438 793 431Z')),
    group('ArmA',part('palmL','M673 396C720 340 750 342 772 363L770 393Q810 411 784 448Q726 513 663 437Z')),
    group('ArmB',part('palmR','M1003 359Q1021 349 1042 368C1098 419 1055 499 989 469Q944 454 969 405L1007 378Z')))
   return feet+tail+group('Torso',clothes,head,measure)
  }
  const art=kid?rabbit():timber()
  return `<svg class="qwActor ${kid?'qwKid':'qwWood'} kwArt miPaint" viewBox="0 0 610 652" width="100%" height="100%" role="img" aria-label="${kid?'小兔月牙':'河狸木伯'}" xmlns="http://www.w3.org/2000/svg">
   <defs>${defs.join('')}</defs>
   <g transform="translate(${kid?-20:-620} 18)">
    <ellipse cx="${kid?336:896}" cy="605" rx="${kid?178:206}" ry="19" fill="${shade}"/>
    ${art}
   </g></svg>`
 }
 window.kioskArt=window.windowActor
})()
