// 一张脸用在桌边、订单头像和照片里。每次排版单独生成渐变 ID，便于同桌和跨场景复用。
;(()=>{
 let serial=0
 const names=['桥头阿婆','小满','阿笼','阿翎']
 const line='#82482e',paper='#fff5d9'
 function draw(id,bust=false){
  const prefix='pe'+(++serial)+'_'
  const defs=[],paints=new Map()
  // 上方偏左的漫射光，边缘保留一圈暖色反光。
  function ink(colors,linear=false){
   if(!colors.includes(' '))return colors
   const key=colors+linear
   if(!paints.has(key)){
    const k=prefix+paints.size,stops=colors.split(' ')
    const steps=stops.map((c,i)=>`<stop offset="${[0,.55,.88,1][i]??1}" stop-color="#${c}"/>`).join('')
    defs.push(linear?`<linearGradient id="${k}" x2=".18" y2="1">${steps}</linearGradient>`:`<radialGradient id="${k}" cx=".34" cy=".24" r=".82">${steps}</radialGradient>`)
    paints.set(key,'url(#'+k+')')
   }
   return paints.get(key)
  }
  const style=(c,w,b)=>`fill="${ink(c)}" ${w?`stroke="${b}" stroke-width="${w}"`:'stroke="none"'}`
  const path=(d,c='none',w=0,b=line)=>`<path d="${d}" ${style(c,w,b)}/>`
  const pen=(d,c=line,w=2)=>path(d,'none',w,c)
  const oval=(x,y,rx,ry,c,w=0,b=line)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(c,w,b)}/>`
  const dot=(x,y,r,c,w,b)=>oval(x,y,r,r,c,w,b)
  const g=(c,x,a='')=>`<g${c?' class="'+c+'"':''}${a?' '+a:''}>${x}</g>`
  const move=(x,y,v,z=1,a=0)=>g('',v,`transform="translate(${x} ${y}) rotate(${a}) scale(${z})"`)
  const mirror=v=>g('',v,'transform="translate(200 0) scale(-1 1)"')
  const pair=v=>v+mirror(v)
  const fade=(v,n)=>g('',v,'opacity="'+n+'"')
  const fur='fffef0 fff1da ffd7b8 ffdfbd',cream='fffef6 fff8ea ffdfc1 ffeccc',rose='ffddd0 ffab91 ed8870',apricot='ffdf9e ffb45c e37d3f ee9c63'
  const cherry='ff988a f46559 cc4437 df6c4e',gold='fff7a9 ffc651 e7902c fba238',mint='aedbb1 6bb997 327e72 489c89'
  const blue='a6bddf 6479a4 42537b 536087',plum='ede0f7 c596c9 966699 b87eab'
  const glaze=(d)=>fade(pen(d,'#fff8da',3.4),.62)
  function blossom(x,y,r,c=rose){
   return move(x,y,path('M0-8C5-17 14-9 10-3C21 0 14 10 7 9C6 20-6 18-7 9C-16 12-21 0-11-3C-15-11-3-17 0-8Z',c,1.9,'#b45739')+
    pen('M0 1L-5-6M0 1L5-5M0 1L8 4M0 1L0 9M0 1L-8 5','#fff8ca',1.7)+dot(0,1,4,gold,1.3,'#c45f26'),r/15)
  }
  const leaf=(x,y,z,a)=>move(x,y,path('M0 0C-13-5-9-17 0-24C10-12 10-5 0 0Z','cae888 90be61 518f55',1.8,'#6d6638')+pen('M0 0V-14','#628745',1.7),z,a)
  const twinkle=(x,y,r)=>move(x,y,path('M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8Z','#fff3bc',1.3,'#e18a2e'),r)
  const ear=(side,v)=>g('peEar peEar'+side,side==='L'?v:mirror(v))
  const blush=(x,y)=>move(x,y,fade(oval(0,0,17,10,'ff817d ff9e82 ffc1a5'),.54)+pen('M-8 2l3-5M-1 3l3-6M6 3l3-5','#ee896e',1.9))
  function eye(x,y,r=1){
   return move(x,y,g('peBlink',oval(0,0,8.2,10.5,ink('381e1a 622c1d a75027 c17442',true),1.1,'#5b2719')+oval(-2.6,-4.4,3.6,3.3,'#fffef6')+oval(3,4.8,1.7,1.4,'#ffc678'))+
    g('peSquint',pen('M-8 2Q-1-8 8 1','#66301e',4.4),'opacity="0"'),r)
  }
  const brow=(x,y,a)=>move(x,y,pen('M-4 0Q-1-3 4-1','#9b5432',2.5),1,a)
  const mouth=move(100,112,g('peTongue',path('M-6 2C-5 14 5 14 6 2Q0-1-6 2Z','ff9e82 ff7a75 e05e50',2.1,'#994128')+oval(1,6,3,1.5,'#ffbd9f'),'opacity="0"')+
    pen('M-9-1C-9 4-3 4 0-1C4 4 9 4 9-1','#7a3823',2.45))
  const nose=move(100,105,path('M-4-2Q0-4 4-2Q5 0 0 2Q-5 0-4-2Z','#d5745a')+oval(-1,-1.4,1.6,.65,'#ffede5'))
  function gaze(y,dx,extras=''){
   return blush(49,112)+blush(151,112)+g('peLook',eye(100-dx,y,id===0?.87:1)+eye(100+dx,y,id===0?.87:1)+extras)
  }
  const snout=path('M37 87C42 51 65 35 99 35C133 35 159 55 163 87C184 122 146 143 100 143C48 143 17 119 37 87Z',cream,3.2)
  function granny(){
   const bunny=path('M53 70C33 45 34 5 46 5C62 1 71 37 73 54Z',fur,3.1)+
    path('M55 56C45 40 42 13 48 14Q56 11 65 47Z',rose)+glaze('M42 20Q42 12 46 10')
   const bun=oval(101,33,26,24,'fff9ef ebdcca c0917f',2.9)+pen('M83 28Q100 6 120 26M91 26Q104 15 117 30','#cfaa92',2)+glaze('M85 22Q90 15 99 15')+
    pen('M69 35L130 23','#8b553a',3.7)+dot(70,34,6.6,mint,1.9)+blossom(124,27,9,plum)
   const hair=path('M34 88C27 24 89 25 100 35C119 24 173 33 166 86Q121 82 100 55Q85 83 34 88Z','fff8ed ebdbd2 cda799 dcb9ac',2.5,'#995f45')+
    pen('M44 77Q66 76 85 52M112 46Q131 70 154 71M51 58Q60 46 67 45','#d0aa97',2.3)+glaze('M44 67Q50 47 76 41M123 39Q146 42 154 61')
   const glasses=g('peSpecs',pen('M37 99l15 3M85 102Q99 95 115 102M148 102l15-5','#925927',3)+pair(
    oval(68.5,103,17.4,16.3,'none',4.4,'#905128')+oval(68.5,103,17.5,16.3,'none',2.1,'#f4be5f')+glaze('M55 99q2-6 10-9')+fade(pen('M58 109l6-5','#fff',2.1),.7)))
   return ear('L',bunny)+ear('R',bunny)+bun+snout+hair+g('peBobPin',leaf(46,77,.8,-32)+blossom(46,77,10,plum))+
    gaze(102,31,brow(69,84,-6)+brow(131,84,6))+nose+mouth+glasses
  }
  function kitty(){
   const side=(c)=>path('M23 80Q13 38 32 19C39 9 66 29 76 42Z',c,3.2)+path('M30 62Q25 43 35 28Q46 27 58 46Z',rose,2.1,'#ba6c49')
   const head=path('M25 78Q40 34 98 34Q155 33 175 80L181 87L176 89C193 127 150 144 100 144C45 144 9 127 23 91L18 90Z',cream,3.25)
   const markings=path('M26 79Q39 44 84 37Q97 77 25 92L23 89L21 89Z',apricot)+
    path('M107 36Q153 39 173 80L178 86L172 87Q124 82 107 36Z','aa7970 835747 593833')+
    path('M68 60q-6-14-11-12l-5 4Z M51 68l-12-4 6-7Z','#de823f')+glaze('M35 67Q43 54 54 51')
   return ear('L',side(apricot))+ear('R',side('9c6a51 7e5141 533631'))+head+markings+
    g('peBobPin',leaf(145,54,.87,73)+leaf(145,54,.76,164)+blossom(143,53,16,'ffd1b1 ff9d84 e86862'))+
    gaze(98,30,brow(72,81,15)+brow(128,80,-18))+nose+mouth+
    g('peWhisk',pair(pen('M33 108l-19-4M34 115l-18 6','#88513f',2.45)))+dot(139,111,1.8,'#7a4132')
  }
  function puppy(){
   const flap=path('M49 54Q16 60 11 100C5 127 33 135 42 111Q54 84 57 64Z','eea45b c8753e 9c4a2b bb6335',3.1)+glaze('M19 94Q21 79 31 73')+
    pen('M16 107q3 13 14 9','#e79250',2.2)
   const cap=path('M36 58Q33 20 83 20Q136 16 164 68L36 73Z','ffe6ab f5b656 d38334',3)+
    path('M34 51Q82 25 153 47L157 58Q97 39 34 65Z',mint,2.2)+
    path('M16 71Q75 30 170 61Q186 68 170 73C137 66 51 76 24 81Q10 82 16 71Z',gold,3.1)+
    pen('M37 64L42 71M53 56L58 66M69 52l4 10M90 49l2 10M111 50l-2 10M133 53l-3 10M149 57l-3 9','#d28c39',1.9)+
    glaze('M25 72Q70 46 138 56')+pen('M61 36l6-8M91 29l1-6M118 35l-2-6','#d59042',2)+
    path('M69 22Q71 3 89 10Q98 13 97 20Z',mint,2.6)+dot(130,42,7.2,gold,2.1)
   return ear('L',flap)+ear('R',flap)+path('M42 80Q52 42 100 42Q147 42 158 81C163 98 180 143 101 144C22 145 37 101 42 80Z','ffe1a3 f6b469 e88948 eea056',3)+
    path('M40 103Q55 117 80 103Q100 90 120 103Q143 118 160 103C163 152 39 156 40 103Z',cream)+
    pair(oval(73,84,7,3.8,'#fff2cd'))+
    gaze(99,28)+g('peDogMouth',path('M92 115Q91 130 101 130Q109 128 108 115Z',rose,2,'#924529')+
    pen('M100 116v7','#e58469',1.5)+pen('M88 113Q92 119 100 112Q108 119 112 113','#65321e',2.7)+path('M93 107Q100 102 107 107Q106 113 100 113Q94 112 93 107Z','#6b351f',1.5,'#582b1c')+oval(97,107,2,.9,'#fff8df'))+
    g('peHat',move(0,-2,cap))
  }
  function swallow(){
   const feather=path('M98 41Q69 38 61 14Q82 13 97 28Q111 4 136 9Q133 28 108 43Z',blue,3.1,'#664345')+glaze('M107 26Q116 16 126 15')
   return g('peCrest',feather)+path('M27 88C27 11 171 11 173 89C177 163 18 162 27 88Z','798bb8 465687 323f67 536086',3.2,'#5b3c39')+
    path('M31 96Q57 43 99 80Q143 43 169 96Q176 141 100 142Q26 140 31 96Z',cream)+glaze('M46 66Q64 41 92 41')+
    move(154,61,leaf(0,0,.78,-24)+blossom(0,0,10,gold))+
    gaze(97,29,brow(71,82,5)+brow(129,82,-13))+
    g('peBeak',path('M86 108L100 121L114 108Z','#ed9054',2.4)+path('M85 107Q99 89 115 107Q100 114 85 107Z',gold,2.4)+glaze('M94 103L98 101'))
  }
  // 袖、手、随身物独立成组，接菜时双手让给饭碗。
  const fabric=[plum,mint,apricot,blue][id]
  const trim=[mint,cherry,blue,cherry][id]
  const paw=id===3?blue:fur
  function coat(){
   const hem=path('M60 135Q100 111 140 135L153 188Q153 200 99 200Q45 200 47 188Z',fabric,3.2)+
    pen('M51 185Q92 202 148 185',paper,4)+pen('M53 181Q98 196 146 181','#da9a51',1.8)
   const collar=path('M74 128L100 155L127 129L136 134L87 194L76 191L94 164L66 135Z',cream,2.3)+
    pen('M87 184L127 136M77 137L97 156','#e6a14c',1.8)
   const sash=path('M58 160Q100 169 142 160L145 174Q110 182 55 174Z',trim,2.3)
   const patterns=[
    pair(path('M100 147Q85 166 66 151Q47 153 50 135L63 126H100Z',mint,2)+blossom(63,141,7,plum))+
     blossom(100,148,10,gold)+pair(blossom(66,180,6,rose)),
    pair(blossom(68,182,6,'fff9d8 fff9ce f1d489'))+g('peChime',dot(99,172,11,gold,2.6)+pen('M90 173H108M99 178V182','#864526',2.4)+dot(99,177,2,line)),
    pair(pen('M63 178l11 7m-6-8 9 6','#fff0a6',2))+pen('M64 168Q80 176 138 168','#e0f0e9',2.2),
    path('M58 128Q94 159 144 128L153 144Q93 169 49 143Z',cherry,3)+pen('M60 143Q92 157 138 145','#ffbf77',2.1)+dot(136,146,8,gold,2)
   ]
   return hem+collar+sash+patterns[id]
  }
  const tail=[
   dot(46,175,15,cream,2.6),
   path('M63 186C37 207 4 189 9 155C12 131 36 138 32 156Q27 179 62 163Z',apricot,3)+
    path('M11 163Q20 157 32 161L35 168Q25 165 14 176Z M23 187Q26 176 39 171L45 172Q37 181 35 193Z','#a4522b')+glaze('M15 152q2-8 8-7'),
   path('M58 157Q12 113 9 158Q9 197 60 186L70 172Z',apricot,3)+path('M15 166C4 147 29 131 41 151Q18 147 33 174Z',cream),
   path('M141 137Q163 139 192 127L178 150L194 163Q154 169 136 151Z',cherry,2.7)+pen('M151 147q14 3 24-2','#ffaf7c',2.4)
  ][id]
  const foot=oval(74,201,19,10,id===3?gold:fur,3)+pen('M64 207l1-4M70 208l1-4','#d48d60',1.45)
  const feet=g('peStepL',foot)+g('peStepR',mirror(foot))
  function arm(left,x,y,r=0,held=''){
   const a=id===3?path('M42 153C32 192 66 185 82 156Q76 122 42 153Z',blue,2.8)+glaze('M47 169q2 6 9 5'):
    path('M41 150Q53 128 68 138L78 171Q40 195 41 150Z',fabric,2.8)+
    path('M52 144Q65 136 70 138L81 166Q79 175 63 177Z',cream,2.2)+pen('M57 145L68 173','#edb06b',2)
   const pad=move(left?x:200-x,y,oval(0,0,13,15,paw,2.5)+glaze('M-8-3Q-7-10-1-10')+
     pen('M4 10l3-3M0 8l3-3',id===3?'#59608d':'#deae89',1.6),1,left?r:-r)
   return g(left?'peArmL':'peArmR',(left?a:mirror(a))+held+(left?pad:mirror(pad)))
  }
  function steam(x,y){
   return move(x,y,[0,1,2].map(i=>move((i-1)*15,i===1?-5:0,g('peVapor v'+i,fade(pen('M0 0q5-6 0-11t1-10','#fffdf3',4.1),.78)))).join(''))
  }
  function keepsake(){
   if(id===0){
    const frame=dot(92,169,28,'fffee3 ffedcc f6ce98',5,'#a46133')+dot(92,169,28,'none',2.2,'#ffbd65')+
     pen('M85 190Q98 180 95 161','#609657',2.3)+leaf(94,179,.63,70)+blossom(94,162,11,rose)
    const thread=pen('M105 169Q113 159 132 163T143 141','#c84241',2)+pen('M120 166L149 135','#9b7355',3.6)+pen('M120 166L149 135','#fffad9',1.7)
    return frame+arm(true,68,168,19)+g('peNeedle',arm(false,136,159,-23,thread))
   }
   if(id===1){
    const bouquet=pen('M132 180Q135 146 154 135','#617e38',3.7)+leaf(140,160,.87,69)+leaf(142,152,.78,-38)+
     blossom(165,139,12,rose)+blossom(146,139,15,'fff8da fff1ad f0bf68')+
     path('M135 164l-10-8q-5 5-2 12l12-1q10 10 12 9l4-13Z',cherry,2)
    return g('peWave',arm(true,59,147,-22)+pairPads())+g('peFlowers',arm(false,131,167,25,bouquet))
   }
   if(id===2){
    const bao=path('M69 160C64 136 84 141 91 130Q99 124 107 130Q135 139 130 160Z',cream,2.8)+
     pen('M85 136Q91 137 91 147M98 133Q102 138 101 143M108 135L112 141','#e0a166',2.2)+
     path('M63 154Q100 163 137 154L133 180Q104 192 67 180Z',apricot,2.8)+
     pen('M66 161Q99 171 134 161M68 174Q98 184 132 174','#b35c2a',2)+pen('M76 166l0 7M87 169l0 5M116 169l0 6','#ffdd92',2)+blossom(100,172,8,gold)
    return move(0,8,g('peBuns',steam(99,135)+bao+arm(true,65,166,36)+arm(false,135,166,-36)))
   }
   const mail=move(110,166,path('M-33-18H33V18H-33Z',cream,2.6)+pen('M-32-17L0 5L32-17M-32 17L-11-1M32 17L11-1','#c57c44',2.6)+dot(0,2,9,cherry,2)+blossom(0,2,6,gold),1,-12)
   return g('peWing',path('M62 152C39 141 23 121 14 132C6 145 32 186 67 172Z',blue,2.9)+glaze('M19 139Q24 151 37 156')+pen('M27 157Q41 167 48 164','#9ea9cd',2.3))+
    g('peMail',mail+arm(false,143,151,-49))
  }
  function pairPads(){
   return oval(59,150,5,4,'#ef9381')+dot(54,142,2,'#ee9882')+dot(59,141,2,'#ee9882')+dot(64,142,2,'#ee9882')
  }
  const bowl=path('M64 150Q100 119 136 150Z',cream,2.3)+pen('M82 145l4-2M94 140L99 141M109 141L113 143','#ebb181',2.2)+
   path('M63 149Q99 155 137 149Q135 185 100 185Q65 185 63 149Z','e9ffff 9ed6da 5499af',3)+
   pen('M68 158Q97 166 132 158','#fffeee',3)+blossom(100,172,10,cream)
  const food=g('peMeal',steam(100,138)+g('peSnack',bowl)+arm(true,67,164,32)+arm(false,133,164,-32),'opacity="0"')
  const fig=[granny,kitty,puppy,swallow][id]()
  const actor=g('peBody',g('peTail',tail)+coat()+g('peHead',fig)+
   (bust?'':g('peCarry',keepsake())+food+g('peJoy',twinkle(20,56,1.4)+twinkle(184,39,1)+path('M166 32C148 24 157 10 165 17C173 5 185 18 166 32Z',cherry,2.2,'#b94d38'),'opacity="0"')))
  const shadow=fade(oval(100,208,72,9,'#8a451f'),.14)+fade(oval(100,207,48,5,'#753714'),.17)
  const drawing=bust?actor:shadow+feet+actor
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" class="peActor pe${id}${bust?' peBust':''}" viewBox="${bust?'0 -15 200 200':'0 0 200 224'}" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.join('')}</defs>${drawing}</svg>`
 }
 function series(bust){
  const sprites=[]
  names.forEach((_,id)=>Object.defineProperty(sprites,id,{enumerable:true,get:()=>draw(id,bust)}))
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
