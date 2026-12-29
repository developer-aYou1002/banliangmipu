// 五位沿河伙伴。坐标系为 200 × 200，脚掌落在 187，身体、小爪和用具各保留完整轮廓。
// 返回的 SVG 可脱离样式作为静态图解码。每张图的局部颜料唯一，以兼容同屏陈列和照片导出。
;(()=>{
 'use strict'
 let count=0
 const names=['浮浮','芋圆','冰啵','铃枝','栗栗']
 function make(i,options,split){
  if(!Number.isInteger(i)||!names[i])return ''
  const fest=(i===1||i===2)&&!!options.fest,uid='riverInk'+(++count)+'_',colors=new Map(),defs=[]
  const ink=['#9b5521','#9b4c3b','#544367','#994f30','#884127'][i]
  function dye(spec){
   if(!spec.includes(' '))return spec
   if(colors.has(spec))return colors.get(spec)
   const [type,...tints]=spec.split(' '),r=type==='r',n=r?'radialGradient':'linearGradient'
   const attrs=r?'cx="40%" cy="35%" r="68%"':'x1="30%" y1="0" x2="53%" y2="100%"'
   const id=uid+defs.length,url='url(#'+id+')'
   defs.push('<'+n+' id="'+id+'" '+attrs+'>'+tints.map((t,j)=>'<stop offset="'+(j/(tints.length-1))+'" stop-color="'+t.slice(0,7)+'"'+(t.length>7?' stop-opacity="'+(parseInt(t.slice(7),16)/255).toFixed(2)+'"':'')+'/>').join('')+'</'+n+'>')
   colors.set(spec,url);return url
  }
  const brush=(f,s,w)=>' fill="'+dye(f)+'"'+(s===0?' stroke="none"':(s?' stroke="'+s+'"':'')+(w?' stroke-width="'+w+'"':''))
  const p=(d,f='none',s,w)=>'<path d="'+d+'"'+brush(f,s,w)+'/>'
  const a=(x,y,rx,ry,f,s,w)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+brush(f,s,w)+'/>'
  const e=(x,y,rx,ry,f)=>a(x,y,rx,ry,f,0)
  const line=(d,s,w=1.5)=>p(d,'none',s,w)
  const g=(k,v)=>'<g class="rx'+k+'"'+(k==="Spark"||k==="Grin"?' opacity="0"':'')+'>'+v+'</g>'
  const tr=(t,v)=>'<g transform="'+t+'">'+v+'</g>'
  const at=(x,y,v,r=0,sc=1)=>tr('translate('+x+' '+y+') rotate('+r+') scale('+sc+')',v)
  const turn=(x,y,r,v)=>tr('rotate('+r+' '+x+' '+y+')',v)
  const cream='r #fffdf3 #fff1d8 #efbd94',honey='r #fffac1 #ffcb59 #e58a29',apple='r #ffbb9d #f35d50 #b62933',mint='l #bfe0bd #75bc9e #3d876f',petal='r #fff7db #ffac9f #de5e65'
  const m=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
  const flower=(x,y,sc,f=cream)=>at(x,y,m(5,j=>turn(0,0,j*72,a(0,-4.8,3.5,4.5,f,'#c88047',.85)))+a(0,0,2.35,2.35,honey,'#b96129',.8),-10,sc)
  const flash=(x,y,r=1)=>at(x,y,p('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6','#fff9cc','#efad46',.9),0,r)
  const stitch=(d,c='#fff0ba',w=1.45)=>'<g stroke-dasharray="3 3">'+line(d,c,w)+'</g>'
  const glint=(x,y,s=1)=>at(x,y,e(0,0,3.7,1.9,'#ffffffbd')+e(6,2,1.3,1.3,'#fff8daba'),-28,s)
  const leaf=(x,y,r,sc,f='l #dcec89 #85b953 #4b823c')=>at(x,y,p('M0 0Q-12-9-2-22Q11-13 0 0Z',f,'#687639',1.5)+line('M0 0L-2-15','#fff7b1',1.2),r,sc)
  const spark=(x,y)=>g('Spark',flash(x,y,1.3)+flash(x+9,y-6,.57))
  const happySmile=at(0,0,p('M-8-1Q-7 13 0 13Q7 12 8-1Z','l #bb3d39 #fc907b','#8b392b',1.6)+p('M-5 7Q0 2 5 7Q1 16-5 7Z','#ffb197',0))
  function face(x,y,dist,smile,ar=1){
   const eye=(side)=>{
    const iris=a(0,0,7.7,8.65,'l #391c19 #663126 #a45e35','#5a291f',1.1)+e(-2,-3.8,2.65,2.5,'#fffef9')+e(3.8,3,1.25,1.2,'#ffdbb0')+line('M-4 5Q0 8 3 5.5','#edaa6f',.8)
    const closed=tr('scale('+side+',1)',line('M-7 1Q-.8-7 7 1','#673323',3.6))
    return at(x+side*dist,y,g('Blink',g('Iris',iris))+g('Grin',closed),0,ar)
   }
   const flush=side=>at(x+side*(dist+13),y+11,
    e(0,0,15.5,9.5,'r #ff8876c9 #ff97789f #ffabaa00')+
    line('M-4-2l-2 4M1-3l-2 5M6-2l-2 4','#f67a6d',1.6))
   return g('Face',g('Blush',flush(-1)+flush(1))+eye(-1)+eye(1)+at(x,y+4,g('Mouth',smile)))
  }
  const muzzle=p('M-2-1Q0-2 2-1Q1 2 0 2T-2-1','#ef8872','#ad5444',1)+at(0,7,happySmile,0,.68)+line('M-8 5Q-4 10 0 5Q4 10 8 5','#7f3928',2.1)
  const feet=(color,outline=ink)=>[0,1].map(j=>g('Toe'+j,
   a(79+42*j,178,14,9,color,outline,2.15)+e(75+42*j,181,4,1.6,'#ffffff61'))).join('')
  const bow=(x,y,sc,f)=>at(x,y,p('M0-2C-13-13-17-13-17-1Q-17 11-2 3L-5 15L1 11L3 4Q19 13 18-2Q19-13 0-2Z',f,ink,1.6)+a(0,0,4,4,honey,ink,1.2),-7,sc)
  const bell=(x,y,s)=>at(x,y,line('M0-8v8','#98542b',2)+a(0,0,3,4,honey,'#9b5414',1.4)+a(0,15,3,3,honey,'#b4651c',1.6)+p('M-8 13Q-9 3 0 2Q9 3 8 13Z',honey,'#ad581b',1.6)+line('M-9 13H9','#ab5c24',2)+e(-2,6,2,1.2,'#fffbd8'),0,s)
  const jacket=(f,ed,s)=>p('M72 106Q59 120 52 161Q46 171 60 174Q98 184 142 173Q154 171 147 159Q140 123 128 106Z',f,s)+line('M54 164Q102 180 147 163',ed,4)+stitch('M56 158Q100 175 144 158')
  const wrap=(head,body,front,foot,back='',tilt=0)=>{
   const top=g('Head',turn(100,103,tilt,head))
   return split?[back+foot+body,top,front]:back+foot+g('Breathe',body+top+front)
  }
  // 浮浮。鱼篓跟着提手摆，水面上的两尾小鱼探头，另一只翅膀向岸上招呼。
  function duck(){
   const down='r #fff5ad #ffd468 #f7a038',sail='l #84bde0 #5789b7 #415482',blue='#424676'
   const brim='l #fff4bd #f6c875 #d38a39',beak='l #ffc256 #ff8e33 #e95824'
   const hat=g('Hat',
    p('M42 57Q53 14 95 15Q136 13 153 54Z',brim)+
    line('M56 38Q89 25 138 35M63 30Q93 22 131 28','#c98936',1.2)+
    p('M45 51Q74 29 146 39L152 49Q99 42 45 59Z',sail,blue,1.5)+stitch('M56 48Q90 35 143 43','#fae4ae')+
    p('M23 76Q34 49 85 44Q147 37 171 55Q179 60 170 66Q154 61 137 60Q83 60 33 82Q20 85 23 76Z',brim)+
    line('M31 73Q70 38 164 56','#fff2b8',2.8)+stitch('M38 75Q93 44 164 61','#cf8632',1.2)+
    p('M92 43C76 17 89 4 97 18C100 25 99 30 98 33Q109 10 119 14Q130 19 105 39L99 43Z',down,ink,1.7)+
    g('Tag',bow(33,73,.98,sail))+flower(43,67,.95))
   const head=p('M39 71C49 26 130 19 155 66C182 112 143 133 99 130C68 131 28 122 33 91Q34 79 39 71Z',down)+
    line('M40 78Q37 89 40 95','#fff2a2',2.3)+glint(52,71,.9)+
    face(104,91,26,p('M-9-1Q-7 13 0 13Q6 13 9-2Z','l #b33d24 #fd8774','#a94d26',1.9)+p('M-12-1Q-6-8 0-6Q8-7 13-1Q12 5 0 2Q-12 6-12-1Z',beak,'#bc581a',1.6)+line('M-6-2Q0-6 6-3','#ffde74'))+hat+spark(161,35)
   const body=p('M76 119C51 122 40 168 63 177Q75 184 102 176Q143 184 144 155Q143 132 124 117Z',sail,blue)+
    stitch('M109 164Q116 154 126 161Q135 155 142 161')+line('M109 169Q116 159 126 166Q135 160 141 166','#d3f3fb')+
    p('M61 123L129 166L135 157L72 119Z',brim,ink,1.5)+
    p('M69 121Q90 128 128 116Q121 144 101 148Q90 146 69 121Z',sail,blue,1.6)+line('M80 128Q97 150 117 129','#e4f6ff',2.1)+
    a(126,139,4,4,honey,ink,1.2)
   const flipper=g('Wave',p('M128 132C126 122 159 118 166 108Q170 104 173 108Q180 117 169 127Q162 136 147 146Q134 150 128 132Z',down)+line('M151 132Q160 127 163 122','#d58b39',1.6)+line('M140 127Q157 119 159 116','#fff3b7',2.2))
   const bucket=g('Pail',
    line('M22 152Q31 112 65 136Q72 142 74 152','#794124',5)+line('M22 152Q31 112 65 136Q72 142 74 152','#ffc875',2.9)+
    a(47,149,23,6,'#587773','#9f5e31',1.5)+
    g('Fish',[0,1].map(j=>at(39+j*16,146,p('M-7 7Q-9-5-2-11Q7-13 7 7Z','l #87bbc4 #cdebd8 #fffbdf','#54777f',1.4)+e(-3,-5,1.8,1.8,'#304459'),j?23:-27)).join(''))+
    p('M23 148Q44 155 72 148L68 171Q50 183 28 172Z',mint,'#965026',2)+line('M29 152Q46 157 68 152','#fff0bd',2.5)+
    line('M32 163Q38 157 43 163Q50 156 56 163Q60 158 65 162M34 168Q38 162 44 168Q50 161 56 168Q60 163 64 167','#cbecdc',1.7)+
    p('M32 153Q29 161 32 162Q36 163 36 153','#6abdb8','#508a84',1)+glint(54,157,.4))
   const arm=g('Carry',bucket+turn(60,133,15,a(60,133,15,10,down))+glint(56,128))
   const web=[0,1].map(j=>g('Toe'+j,at(80+j*39,179,tr('scale('+(j?-1:1)+' 1)',p('M-8-6Q7-9 12-6Q19 8 0 8Q-29 8-8-6Z',beak)+line('M-11 4L-7 1M-3 5L-2 2','#dc7126',1.6))))).join('')
   return wrap(head,body+(options.reach?'':flipper),arm,web,p('M66 167Q47 173 38 147Q47 154 62 150Z',down),-5)
  }
  function lotus(x,y,r,sc){
   return at(x,y,leaf(-3,2,-66,.9)+leaf(3,2,66,.9)+[-53,53,-27,27,0].map(v=>turn(0,0,v,p('M0 0Q-14-8 0-23Q13-8 0 0Z','l #ff6e84 #ffbaab #fffad3','#b75b56',1.1)+line('M0-2Q-4-8-1-16','#ffe5bb',1))).join('')+a(0,0,4,2,honey,ink,.9),r,sc)
  }
  // 芋圆。叶片上的小水珠溜到帽檐，耳朵前后轻颤，抱着萝卜晃一晃。
  function pig(){
   const pink='r #fff1e5 #ffd6c5 #f6a789',ear='l #ffb8a8 #f89f93 #e77769',pea='l #def293 #a7cc62 #689745',moss='#66742e'
   const leafCap=g('Leaf',
    p('M45 47C48 15 83 33 69 16Q63 4 76 10C85 22 118 6 141 28Q163 39 159 61Q147 69 120 48Q103 34 57 59Q35 76 45 47Z',pea,moss,2.4)+
    line('M48 54Q101 14 150 54M69 40L66 31M96 33L87 25M112 34L120 24M131 41L136 33','#719138')+
    line('M52 48Q95 19 140 43','#f2f4aa',2)+
    g('Drop',a(119,30,5,4,'r #edfbd2 #add979 #679b45','#739344',1)+e(118,28,1.8,1.4,'#ffffff'))+(fest?lotus(71,39,-22,1):glint(85,29)))
   const head=p('M32 86C32 50 56 22 101 22C141 22 170 48 170 92Q168 136 101 130Q27 135 32 86Z',pink)+
    p('M34 95C41 122 85 131 143 117C118 132 55 133 39 110Z','#e98d6e44',0)+
    g('EarL',p('M54 37C35 33 7 53 12 76Q16 93 36 84Q57 71 62 45Q62 38 54 37Z',ear)+line('M45 44Q18 55 19 72','#ffdfca',3)+line('M34 78Q50 72 54 51','#e07f69',1.6))+
    g('EarR',p('M148 41Q171 29 184 65C196 93 150 92 140 48Q139 43 148 41Z',ear)+line('M152 43Q171 45 179 63','#ffd5c4',2.6)+(fest?bell(170,81,.75):''))+
    face(101,82,29,at(0,2,at(0,11,happySmile,0,1.08)+
      p('M-17 2C-17-9-9-12 0-9C13-12 19-4 17 3Q14 12 0 11Q-14 13-17 2Z','r #ffb4ad #f88e84 #ea776e','#b85348',1.7)+
      e(-6,1,2.3,4,'#bd4e47')+e(6,1,2.3,4,'#bd4e47')+glint(-8,-6,.76),0,.88))+
    e(81,61,4.5,1.7,'#df8775')+e(120,62,4.5,1.7,'#df8775')+leafCap+spark(37,23)
   const tail=g('Tail',line('M66 164C38 182 18 153 37 155C50 158 33 177 23 159','#994e32',7.4)+line('M66 164C38 182 18 153 37 155C50 158 33 177 23 159','#ffb59b',3.7))
   const dress=fest?'l #ffbc91 #ec6560 #ba3343':pea,edge=fest?ink:moss
   const body=jacket(dress,'#ffebae',edge)+
    p('M83 123Q101 134 116 123L131 173Q99 182 70 173Z',fest?mint:'l #fffdd5 #e6ed93 #bbd169',edge,1.8)+
    (fest?lotus(98,169,2,.67):flower(96,161,.76))+
    bow(82,133,.92,fest?petal:pea)
   const radish=at(111,146,
     p('M-16-5C-16-22 18-23 15-3Q11 17-2 28Q0 19-5 18Q-15 11-16-5Z',cream,'#a26839',1.6)+
     line('M-12 4L-4 3M-6 11H-1M6-2L14-4','#d39d63')+
     g('Leaves',leaf(-3,-15,-43,.98)+leaf(1,-15,24,1.17)+leaf(0,-14,-5,1.05)),37)
   const blossom=at(122,148,line('M-14 5Q-1-4 1-21','#51763a',4)+lotus(0,-16,4,1.15),18)
   const hooves=turn(83,143,30,a(83,143,10.5,9,pink,ink,1.9))+turn(128,144,-16,a(128,144,10,9,pink,ink,1.9))+
     line('M87 138L92 140M121 142L125 141','#dd8972')
   const sleeves=p('M70 119Q48 124 53 144Q61 158 78 154L89 132Z M132 121Q150 122 151 144Q145 157 131 157L122 130Z',dress,edge)+line('M70 151L80 134M133 133L139 150','#fff6c9',3)
   const boot=[0,1].map(j=>g('Toe'+j,at(79+j*41,179,tr('scale('+(j?-1:1)+' 1)',p('M-9-11Q0-8 11-11L13 3Q9 10-14 8Q-22 6-9-3Z',honey)+line('M-8-5H10','#fff3bc',2)+glint(-8,3,.7))))).join('')
   return wrap(head,body,g('Cuddle',sleeves+(fest?blossom:radish)+hooves),boot,tail,-3)
  }
  // 冰啵。手臂托稳刨冰，樱桃叶和额羽跟着探头动作回弹。
  function penguin(){
   const blue='r #a1addb #7786be #4f517e',sea='l #a8cbed #5787b5 #454978',gold='#e7ac57',salmon='l #ffda69 #ffab32 #e86929'
   const cloth=fest?'l #525c9e #39386b #352e5a':sea
   const moon=(x,y,s)=>at(x,y,p('M9 4A10 10 0 1 1-3-10Q-9 6 9 4Z',honey,'#af6e30',1.2),-26,s)
   const fringe=g('Tuft',p('M94 43C78 4 47 19 49 33C31-3 110-7 97 43Z',blue)+line('M49 21Q63 3 85 17','#c7d4f6',2.8))
   const cap=fest?moon(48,59,1.42)+flash(66,52,.9)+line('M52 44Q89 20 145 49',gold,4):
    p('M29 83Q25 56 57 40Q101 18 149 40L154 50Q111 73 54 58Q41 67 29 83Z','l #ffffd5 #b1d9d6 #70979e','#785c43',1.9)+
    p('M55 53Q167 8 174 53Q170 64 152 56Q146 48 128 55Q86 70 55 53Z','l #faf6d8 #b9d7dd #87aeac','#87715a',1.7)+
    line('M63 53Q87 60 105 57M94 43L106 52M103 41L116 51','#fdf8da',2.6)
   const head=p('M29 83C33 9 152 7 169 77Q181 131 99 131Q14 130 29 83Z',blue)+
    p('M48 88C51 66 81 49 102 76Q130 46 154 77Q184 125 104 130Q34 130 48 88Z',cream,0)+
    face(106,91,24,at(0,0,happySmile,0,1.16)+p('M-10-2Q-1-14 10-2Q12 1 7 1H-7Q-11 2-10-2Z',salmon,'#a5492b',1.3)+glint(-2,-4,.65))+
    cap+flower(49,54,1.15,honey)+fringe+spark(155,23)
   const body=a(99,145,46,36,cream)+p('M73 113L49 161Q50 174 82 176L91 121ZM118 118L123 174Q144 174 151 166L137 121Z',cloth)+
    line('M54 162Q65 170 79 170L85 132M127 135L130 169L146 165',fest?gold:'#ffebbd',2.8)+
    (fest?moon(103,163,1):line('M61 161q4-10 9 0q5-10 9 0','#fff0bd',2))+
    g('Flap',p('M65 122Q40 115 19 141C9 161 49 162 65 132Z',blue)+line('M22 141Q33 128 48 126','#ccd9f9',2.6))
   const scarf=p('M58 124L140 119Q138 132 116 139Q117 157 112 161L103 144L90 158L91 140Q66 138 58 124Z',fest?mint:cream)+line('M71 129Q100 143 134 124',fest?gold:'#6883ab',3)+a(104,135,7,6,fest?honey:cream,ink,1.8)
   const ice=p('M139 131Q151 106 163 106Q176 108 188 131Z','l #fff7dd #ffb6b0 #ff6477','#b95154',1.8)+
    line('M145 126l4-3 4 2 5-7 5 5 6-4 5 5 6-1','#ffe8db',3.4)+
    g('Cherry',a(163,105,6.5,6.5,apple,'#af3e40',1.5)+glint(162,101,.68)+line('M163 100Q161 87 171 87','#8d4924',2))+
    p('M138 130H189Q185 147 167 149L177 154H150L160 149Q144 147 138 130Z','l #ffddcd #d3e4e1 #99b7c6',ink,1.8)+line('M147 134L154 142M151 134L157 140','#fffdf4',2)
   const lamp=a(165,128,20,20,'r #fffbac #ffda80 #ff994e','#b6553b',1.8)+a(165,128,15,20,'#ffebad','#d78f42',1.4)+moon(165,128,1.25)+line('M157 108H172M156 148H173','#ac5636',4)+flash(179,99)
   const serve=g('Serve',p('M129 140Q162 150 170 145Q174 166 134 162Q123 151 129 140Z',blue)+(fest?lamp:ice))
   return wrap(head,body,scarf+(options.reach?'':serve),feet(salmon,'#a85729'),'',-4)
  }
  function deer(){
   const tan='r #ffd598 #efa561 #ca7139',ear='r #ffa397 #ffc5ae #ffebc8',lilac='l #f7cee0 #d39aba #a56f9c',rose='#a65960'
   const ears=g('EarL',p('M54 54Q4 8 9 61Q13 96 54 78Z',tan)+p('M43 66Q12 28 16 56Q18 77 42 75Z',ear,0)+g('Bell',bell(21,86,1.1)))+
    g('EarR',p('M146 54Q191 4 189 54Q186 86 148 76Z',tan)+p('M153 68Q192 15 181 55Q176 75 155 73Z',ear,0))
   const horn='M72 47Q55 26 53 11M63 32Q51 30 43 24M127 44Q144 25 145 11M138 27Q151 26 157 19'
   const head=ears+line(horn,ink,12)+line(horn,'#b5683c',8)+line(horn,'#eb9d58',2)+
    p('M39 81C48 16 148 13 162 78Q178 131 101 132Q19 130 39 81Z',tan)+
    p('M40 94Q43 62 76 70Q93 73 99 90Q120 51 150 74Q177 103 141 120Q64 148 40 104Z',cream,0)+
    e(88,54,4,5,'#ffeed1')+e(101,47,4,5,'#ffeed1')+e(114,53,4,5,'#ffeed1')+e(101,63,4,5,'#ffeed1')+
    face(98,92,26,muzzle)+g('Pin',flower(62,44,1.4)+flower(49,52,.79,petal))+spark(164,14)
   const tail=g('Tail',p('M65 162Q18 177 31 141Q49 133 65 162Z',tan)+e(38,150,6,8,'#fff2dc'))
   const body=p('M74 115L38 165Q31 177 54 176Q62 182 84 173Q103 183 119 173Q142 182 146 175Q169 176 155 160L125 114Z',cream)+
    jacket(lilac,'#ffeeb2',rose)+flower(75,156,.81)+flower(92,165,.62,petal)+bow(57,142,.82,lilac)
   const hoop=a(121,145,25,25,cream,ink,2)+a(121,145,22,22,'#fff0dd','#db944e',3)+line('M121 121V116M116 116H126','#c88738',4)+line('M118 161Q114 151 124 143','#699965',2)+leaf(118,158,-42,.52)+flower(124,140,1.31,petal)
   const hands=g('Stitch',line('M112 146Q74 189 82 133','#cd635a',1.8)+line('M84 150L102 127','#7c665e',2)+
    p('M69 124Q49 125 49 151Q61 172 85 139Z',lilac,rose)+line('M59 154L78 135','#ffebc8',3)+a(83,138,9,10,cream))+
    a(146,149,8,11,cream)
   return wrap(head,body,g('Sew',hoop+hands),feet(cream),tail,4)
  }
  function hedgehog(){
   const chest='l #e79f69 #9e5036 #82422b',dress='l #d5d58d #9ba866 #798442'
   const fruit=(x,y,r=0,sc=1)=>at(x,y,p('M0-11C-20-18-20 15 0 12Q12 17 15-1Q16-15 0-11Z',apple,'#ac3f32',1.6)+line('M0-9L4-17','#86412b',2.7)+leaf(2,-12,79,.73)+glint(-7,-7),r,sc)
   const spines=(r,n)=>at(100,97,m(n,j=>turn(0,0,j*360/n,at(0,-r,p('M-20 22C-20 10-6-19 4-11Q14-2 20 22Z',chest,ink,1.6)+line('M-11 3Q-7-4-3-6','#e49666',1.6)))))
   const back=a(100,97,80,74,'#965433')+spines(78,19)+spines(65,16)
   const head=
    g('EarL',a(51,55,17,18,cream)+e(51,55,11,11,'#f7a885'))+
    g('EarR',a(148,55,17,18,cream)+e(148,55,11,11,'#f7a885'))+
    p('M33 93Q44 31 82 51Q94 56 99 63Q130 29 153 67Q193 129 100 132Q29 133 33 93Z',cream)+
    face(97,88,24,muzzle)+g('Fruit',fruit(134,28,11,1.37))+spark(30,27)
   const basket=g('Basket',p('M56 145C45 104 93 103 91 144','none','#a85825',7)+line('M56 144C45 104 93 105 91 144','#ffc057',3.8)+
    fruit(72,137,3,.95)+fruit(56,141,-20,.78)+fruit(92,141,20,.78)+
    p('M44 143Q75 152 103 143L98 163Q78 175 51 164Z',honey)+line('M48 151Q68 159 101 151M51 159Q77 167 99 158M61 147L64 166M88 147L85 166','#cb7f39',2)+
    p('M52 146Q75 149 94 146L73 166Z',cream,ink,1.4)+flower(73,154,.63,petal)+g('Tassel',bell(74,167,.72)))
   const body=jacket(dress,'#ffedbc','#796338')+leaf(118,168,-35,.68)+leaf(118,168,50,.67)+bow(143,148,.8,dress)
   const sleeve=p('M116 127Q150 107 155 145Q137 155 114 147Z',cream)+line('M137 128L143 145','#8d9550',5)+turn(113,136,25,a(111,136,14,10,cream))
   return wrap(head,body,g('Present',options.reach?sleeve:basket+sleeve+a(46,138,9,11,cream)),feet(cream),g('Spines',back),4)
  }
  const shadow=e(101,183,59,9,'r #a6542d66 #ad593000'),art=[duck,pig,penguin,deer,hedgehog][i]()
  const cls=options.avatar?'alActor alWho'+i+(fest?' ftUniform ':' '):options.crew?'liArt ':''
  const svg=content=>'<svg xmlns="http://www.w3.org/2000/svg" class="'+cls+'rxActor rxID'+i+(fest?' rxFest':'')+'" width="100%" height="100%" viewBox="0 0 200 200" role="img" aria-label="'+names[i]+'" stroke="'+ink+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs.join('')+'</defs>'+content+'</svg>'
  return split?art.map(svg):svg(shadow+art)
 }
 window.riverActor=(i,options={})=>make(i,options,false)
 window.riverLayers=(i,fest,reach)=>make(i,{fest,reach},true)
})()
