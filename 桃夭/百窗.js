// 桃花巷百窗全景。每张图自带唯一的 SVG 定义，可同时摆在店内和回忆页。
;window.laneView=(()=>{
 let serial=0
 return function laneView(active=true,compact=false,sunny=false){
  const prefix='lane'+(++serial)+'-'
  const paint=key=>'url(#'+prefix+key+')'
  const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const g=(x,y,s,body,r=0)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')">'+body+'</g>'
  const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
  const oval=(x,y,w,h,c,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" opacity="'+a+'"/>'
  const dot=(x,y,r,c,a=1)=>oval(x,y,r,r,c,a)
  const p=(d,c,s='none',b=2)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+b+'"/>'
  const line=(d,c,w)=>p(d,'none',c,w)
  const use=(name,x,y,s=1,r=0,attrs='')=>'<use href="#'+prefix+name+'" transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')" '+attrs+'/>'
  const sym=(name,body)=>'<g id="'+prefix+name+'">'+body+'</g>'
  const grad=(name,colors)=>'<linearGradient id="'+prefix+name+'" x1="0" y1="0" x2="0" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
  const glow=(name,c)=>'<radialGradient id="'+prefix+name+'"><stop offset="0" stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>'
  const ink='#502c3e',wood='#7f3d39',light='#ffe7ac'
  // 一排排花窗由远及近亮起。窗格、花瓣、灯笼复用同一张图的矢量符号。
  const roof=p('M-17 -17Q1 -6 24 -32H76Q99 -6 117 -17Q111 -3 99 0Q51 6 1 0Q-12 -4 -17 -17Z',paint('roof'),ink,2.5)+
   each(13,i=>line('M'+(24+i*4.3)+' -30Q'+(18+i*5.3)+' -17 '+(1+i*8.2)+' -2','#9185a3',1.15))+
   line('M-16 -16Q-1 -2 24 -32H76Q101 -3 116 -16','#c5adbc',2)+line('M0 -2Q50 4 100 -2','#ffc585',2)+
   rect(20,-35,60,5,ink,2.5)+rect(23,-35,54,2,'#d59d8d',1)+dot(21,-34,2.8,'#eda864')+dot(79,-34,2.8,'#eda864')
  const petal=p('M0 1C-16 -6 -12 -19 -4 -17L0 -14L5 -17C13 -18 15 -3 0 1',paint('petal'),'#b74956',.9)
  const defs=grad('sky',sunny?['#75cfe7','#b5ebe5','#fff8c5','#fff1ac']:['#252761','#726997','#faa08e','#ffd997'])+grad('water',sunny?['#c3ead9','#73caca','#58afa9','#428396']:['#ffc58e','#b07695','#42658b','#302d65'])+
   grad('roof',sunny?['#92bcbc','#598594','#3c5671']:['#80779a','#4a436f','#2e2a50'])+grad('lit',sunny?['#c4e9dd','#ffedbd','#ffa76e']:['#ffffc5','#ffdf76','#ff8039'])+
   grad('lantern',['#b72935','#ff733d','#ffad44','#ce3230'])+grad('petal',['#ffe5df','#ff9298'])+
   grad('wall',sunny?['#d28a60','#fff3d5','#e99e6d']:['#b76555','#ffe2b1','#c26954'])+grad('rail',['#ffd9a3','#b76752'])+
   glow('moonlight','#fff7c9')+glow('gold','#ffa946')+sym('eaves',roof)+
   sym('star',p('M0 -8Q1 -1 6 0Q1 1 0 8Q-1 1 -6 0Q-1 -1 0 -8','#fff6ce'))+
   sym('flower',each(5,i=>g(0,0,1,petal,i*72))+each(6,i=>g(0,0,1,line('M0 0V-7','#f68532',1.2)+dot(0,-7,1.4,'#fff3a2'),15+i*60))+dot(0,0,3,'#ffe693'))+
   sym('lamp',dot(0,0,53,paint('gold'),.46)+rect(-2,-42,4,80,wood)+rect(-13,-25,26,52,'#643039',5)+
    oval(0,1,23,23,paint('lantern'))+
    line('M-9 -21Q-23 0 -9 22M9 -21Q23 0 9 22M0 -21V22','#ffd566',1.4)+
    rect(-13,21,26,4,'#ffbe58',2)+rect(-13,-24,26,4,'#ffbe58',2)+dot(0,30,4,'#ffd97b')+p('M-3 34L-6 48H6L3 34Z','#ee5141'))+
   sym('panel',rect(0,0,18,27,paint('lit'),1)+oval(9,15,25,32,paint('gold'),.42))+
   sym('lattice',line('M0 8H18M9 0V27M0 22H18',wood,1.4)+line('M0 28H18',light,1.3))+
   sym('spark',dot(0,0,5,paint('moonlight'))+dot(0,0,1.5,light))
  const lantern=(x,y,s)=>use('lamp',x,y,s,0,'class="laneLamp"')
  const moonY=compact?157:101,moonR=compact?28:51
  function sunshine(){
   const cloud=sym('puff',p('M-69 0Q-92 -8 -72 -19Q-65 -23 -56 -20Q-54 -43 -26 -39C-17 -78 47 -63 44 -34Q66 -39 69 -21Q101 -20 83 -1Z','#fffeed')+
    line('M-91 9H41M68 9H100','#fffeed',4))
   const rise=compact?114:0
   const bow=(x,y,r)=>g(x,y,r,each(6,i=>{
    const radius=241-i*10
    return line('M-'+radius+' 0A'+radius+' '+radius+' 0 0 1 '+radius+' 0',['#f99083','#ffbe67','#fff28f','#80d4a4','#7ecbdc','#b5aee4'][i],11)
   }))
   const arcY=compact?296:265
   return '<defs>'+cloud+'</defs>'+rect(0,0,960,320,paint('sky'))+
    dot(177,rise+66,118,paint('moonlight'))+dot(177,rise+66,38,'#fff4b3')+
    bow(480,arcY,compact?.65:.97)+
    '<g class="laneCloud">'+use('puff',217,rise+90,.86)+use('puff',706,rise+99,1.15)+use('puff',829,rise+46,.78)+
     use('puff',410,rise+150,.59)+use('puff',549,rise+135,.38)+'</g>'+
    g(0,compact?64:0,1,p('M0 208Q67 82 184 154T360 168Q389 140 453 171T619 156Q670 94 798 149T960 109V292H0Z','#94d7be')+
     p('M0 163Q86 85 241 196Q330 128 436 227Q572 154 668 190Q750 93 960 172V295H0Z','#6fb3a2'))
  }
  const sky=sunny?sunshine():rect(0,0,960,320,paint('sky'))+dot(480,moonY,moonR*2.8,paint('moonlight'),.7)+dot(480,moonY,moonR,'#fff2bc')+
   dot(473,moonY-6,moonR*.77,'#fff9d6',.6)+
   each(41,i=>dot(27+i*83%910,9+i*37%125,1+(i%3)*.6,'#fff3d0',.85))+
   each(7,i=>use('star',132+i*111,29+i*47%99,1-i%3*.16))+
   line('M146 68H264Q294 68 284 52H330M557 87H648Q666 86 670 73H712M370 133H414Q423 133 430 122H460','#ffd8bc88',6)+
   p('M0 188Q88 60 161 126Q211 168 282 144Q324 133 363 158Q414 203 452 198Q547 177 590 214Q626 163 724 136Q808 80 883 152L960 131V315H0Z','#82729d')+
   p('M0 198Q128 142 199 200Q278 122 398 221Q484 250 523 218Q601 143 730 192Q830 216 960 160V329H0Z','#605987')+
   p('M0 246Q145 153 344 239Q407 204 520 248Q608 193 776 196L960 140V330H0Z','#52466c')
  const ripples=sunny?'<g class="laneGlints">'+each(14,i=>{
   const x=186+i*139%598,y=(compact?331:422)+i*17%(compact?34:94)
   return use('star',x,y,.81+i%3*.25)+oval(x-7,y+4,18,2,'#fffcd9',.76)
  })+g(726,448,.74,each(6,i=>line('M-104 '+i*11+'Q0 '+(113+i*6)+' 104 '+i*11,['#ffae86','#ffe984','#fffcc6','#a0dfab','#93ede9','#bbb7e4'][i],10))+
   each(13,i=>oval((i*113)%203-101,i*7,19+i*59%26,2.6,i%2?'#79bdb7':'#ffe6c6',.83)))+'</g>':''
  const tower=g(333,208,.65,each(3,i=>g(0,-i*49,1.05-i*.17,rect(-44,-9,88,54,'#644059')+
   each(5,n=>rect(-36+n*16,6,8,23,'#ffd68b',2))+use('eaves',-50,0)))+line('M0 -119V-161',ink,4)+dot(0,-151,6,'#ffd2a4'))
  let windows=0
  function house(x,y,w,h,tiers,count,sign=false){
   const dy=h/tiers,cell=(w-14)/count,sz=Math.min(cell/23,(dy-9)/28)
   const glowAt=120+Math.round(Math.abs(x+w/2-480))*3
   const panels=each(tiers,k=>each(count,j=>{
    const px=7+(j+.5)*cell-9*sz,py=dy*(k+.5)-13.5*sz
    const delay=glowAt+k*120+j*44
    windows++
    return g(px,py,sz,rect(-1,-1,20,29,'#473753',2)+
     use('panel',0,0,1,0,'class="lanePane" style="--lit:'+delay+'ms"')+use('lattice',0,0))
   }))
   const poles=rect(1,0,5,h,wood)+rect(w-6,0,5,h,wood)+rect(6+Math.floor(count/2)*cell,0,2,h,wood)
   const decks=each(tiers,k=>rect(-4,dy*(k+1)-4,w+8,8,ink,2)+rect(-3,dy*(k+1)-4,w+6,2,'#fbc48a',1))
   const fringe=w>100?each(tiers-1,k=>{
    const top=dy*(k+1)
    return g(w/2,top,1,p('M-'+(w*.5)+' -8Q0 -1 '+w*.5+' -8L'+(w*.5+5)+' 6Q0 15 -'+(w*.5+5)+' 6Z',paint('roof'),ink,2)+
     line('M-'+(w*.5+5)+' 6Q0 15 '+(w*.5+5)+' 6','#eb9d68',2))
   }):''
   const name=sign?g(w/2,dy,1,rect(-67,-18,134,36,ink,5)+rect(-65,-16,130,32,'#ffda85',4)+rect(-62,-13,124,26,'#873e32',3)+
    '<text y="8" fill="#ffedb3" text-anchor="middle" font-family="STKaiti,KaiTi,serif" font-size="23" font-weight="bold" letter-spacing="3">半两米铺</text>'):''
   const lamps=w>100?lantern(7,29,.62)+lantern(w-7,29,.62):''
   return g(x,y,1,rect(0,0,w,h,paint('wall'))+p('M0 0H'+w+'V18L0 9Z','#a65f52')+panels+poles+decks+fringe+use('eaves',0,0,w/100)+lamps+name)
  }
  const street=rect(172,255,616,61,'#604661')+rect(322,245,338,48,'#935956')+house(321,211,86,77,2,6)+house(410,216,80,42,1,6)+house(494,185,80,65,2,5)+house(578,201,82,91,2,6)+
   house(173,181,144,141,2,7)+house(663,142,136,191,3,6)+house(-4,203,171,173,2,7)+house(805,208,159,176,2,7,true)
  const shore=p('M0 375L175 363L175 342L320 334L379 319L397 332L317 368L0 469Z','#63394b')+
   p('M566 318L664 334L800 343L800 378L960 384V472L664 366L550 331Z','#63394b')+
   line('M0 376L175 362V342L320 334L379 319M566 318L664 334L800 343V378L960 384','#ffcb91',9)+
   line('M0 394L175 375L318 349L380 326M576 323L663 344L796 365L960 402','#b4796d',4)+
   each(7,i=>rect(175+i*23,315-i*1.8,8,29,paint('rail'),2)+rect(662+i*23,306+i*2,8,30,paint('rail'),2))+
   line('M175 321L318 310M663 312L803 322','#c88b68',6)
  const bridge='<g transform="translate(0 95) scale(1 .74)">'+p('M313 330V314Q465 198 622 314V330H546Q471 241 392 330Z',paint('rail'),ink,3)+
   line('M313 306Q465 191 622 306','#fff2c4',7)+line('M388 332Q471 232 550 332','#ffe29c',6)+
   line('M395 330Q471 248 543 330','#763f46',5)+
   each(11,i=>{const x=316+i*30,y=278-56*Math.sin(i*Math.PI/10);return rect(x,y,8,28,'#ecad86',2)+dot(x+4,y,6,'#ffe6b8')})+
   line('M317 286Q467 174 621 286','#ffdbac',5)+lantern(339,296,.42)+lantern(592,296,.42)+'</g>'
  const water=rect(0,296,960,244,paint('water'))+
   each(28,i=>oval(478+15*Math.sin(i),305+i*9,19+i*2.7,1.8+i*.045,light,.65))+
   each(44,i=>oval(30+(i*117)%920,316+(i*33)%220,8+(i*137)%43,2.5,'#a2c0df',.46))+
   '<g class="laneReflection">'+[112,194,291,352,585,665,758,865].map((x,n)=>g(x,345+Math.abs(460-x)*.22,1,
    each(7,i=>oval(Math.sin(i+n)*9,i*10,29-i*2,4-i*.3,'#ffbd72',.8-i*.08)))).join('')+'</g>'
  function face(rabbit){
   const fur='#fff2d9',apricot='#ffad62'
   const ears=rabbit?p('M-40 -18Q-66 -94 -40 -98Q-15 -102 -15 -34L9 -34Q13 -92 42 -71Q70 -43 47 -38Q38 -38 35 -49L32 -23Z',fur,ink,4)+
    p('M-35 -24Q-50 -86 -38 -84T-26 -32M17 -29Q19 -57 35 -59Q25 -44 26 -21','#ffb0a1'):
    [-1,1].map(d=>dot(d*28,-27,16,ink)+dot(d*28,-27,13,apricot)+dot(d*28,-27,9,'#ff9588')).join('')
   const head=p('M-47 0C-40 -52 39 -52 47 0C68 51 -68 51 -47 0Z',rabbit?fur:apricot,ink,4)
   const detail=rabbit?use('flower',-34,-32,.92,-20):
    p('M-47 1Q-30 -13 -15 -4Q0 1 17 -6Q34 -12 47 1C65 47 -63 47 -47 1M-10 -31Q-14 -43 -3 -40Q13 -40 8 -31Q7 -24 0 -28Q-7 -19 -10 -31',fur)
   const smile=rabbit?line('M-4 7L4 14M-4 14L4 7',ink,3):
    line('M-7 10Q-4 16 0 10Q4 16 7 10',ink,3)+dot(0,7,2,'#da7855')+oval(35,17,4,2,fur)
   const eyes=[-1,1].map(d=>oval(d*29,11,10,5,'#f58b7d',.76)+oval(d*19,1,5,6,ink)+dot(d*19-1,0,1.6,'#fff')).join('')
   return ears+head+detail+eyes+smile
  }
  const couple=g(-38,-39,.88,face(true),-6)+g(41,-31,.86,face(false),9)+
   p('M-130 -13Q-30 12 128 -13L99 19Q-14 42 -99 19Z',wood,ink,4)+
   line('M-132 -15Q0 12 130 -15','#ffba64',8)+line('M-100 5Q-8 21 99 5','#d67d4c',5)+
   each(4,i=>oval(-55+i*26,-3,9,8,'#fff4da'))+use('flower',0,10,.58)+
   line('M-99 -11V-86H-129','#71383b',5)+lantern(-125,-60,.65)
  const boat=g(478,compact?352:462,compact?.61:1.05,
   oval(0,30,118,10,'#383063',.56)+oval(-26,42,95,2,'#fcd9a9',.7)+
   '<g class="laneBoat">'+couple+'</g>')
  const peach=g(0,compact?95:0,compact?.68:1,
   p('M-8 151Q60 68 142 57Q208 46 269 11Q223 53 128 75Q65 86 -10 209Z','#5e3545')+
   line('M94 73Q132 52 155 7M98 72Q172 63 218 86M25 109Q67 5 169 -8','#573449',7)+
   line('M61 98L94 82Q141 70 204 45','#bb6c68',4)+
   line('M71 85L71 138',wood,5)+lantern(71,148,1.55)+use('flower',71,149,.86)+
   [[12,103],[20,63],[53,45],[45,12],[88,20],[99,67],[135,67],[139,34],[173,44],[183,79],[218,87],[252,30],[292,8],[153,-4]].map(([x,y],i)=>
    use('flower',x,y,1.4-i*.042,i*37)+use('flower',x+22,y+11,.8-i*.017,i*27)+dot(x+11,y-16,5,'#ff8c94')).join(''))
  const willow=g(960,compact?99:-8,compact?.7:1,line('M-225 -8Q-120 58 0 29','#3c354d',21)+
   each(11,i=>{
    const x=-12-i*20,y=21-1.5*i,len=145-8*i
    return g(x,y,1,line('M0 0Q27 38 -5 '+len,'#476767',3)+
     each(5,j=>g(7+Math.sin(j)*5,j*len/6,1,p('M0 0Q-29 3 -17 35Q-3 22 0 0',j%2?'#5da48d':'#65897a'),j%2?0:-53)))
   }))
  const flowers=each(15,i=>{
   const x=42+i*157%900,y=397+i*53%136
   if((Math.abs(x-476)<146&&y<500)||y<347+Math.abs(x-476)*.28)return ''
   return oval(x+5,y+5,12,2,'#ffdfc4',.53)+use('flower',x,y,.31+i%4*.092,i*74)
  })
  const fireflies=each(12,i=>use('spark',55+i*139%863,253+i*33%119,1.45))
  const eaves=each(3,i=>g(0,i*19,1,
   line('M-2 400L174 371M800 378L964 401','#875265',1.3)+
   each(5,j=>line('M'+(15+(i%2)*11+j*34)+' '+(389-j*5)+'l2 15M'+(815+(i%2)*11+j*35)+' '+(365+j*5)+'l-1 17','#875265',2))))
  const area=compact?'0 127 960 240':'0 0 960 540'
  return '<svg xmlns="http://www.w3.org/2000/svg" class="laneView '+(active?'laneOn':'laneOff')+(compact?' laneThin':'')+(sunny?' laneSunny':'')+'" role="img" aria-label="'+(sunny?'雨过桃花巷，桃夭和米兜同舟寻虹':'桃花巷百窗全景，'+(active?'沿岸'+windows+'扇窗依次亮起，桃夭和米兜同舟赏灯':'月上石桥，沿岸尚未亮灯'))+'" viewBox="'+area+'" preserveAspectRatio="xMidYMid slice" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+sky+tower+water+ripples+street+shore+eaves+bridge+fireflies+flowers+boat+willow+peach+'</svg>'
 }
})()
