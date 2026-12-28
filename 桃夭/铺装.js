// 三景的桌沿透视不同。场景丝绸与原背景使用同样的横纵缩放，匾额和灯笼则按字号及可用高度摆放。
;window.shopDecor=(()=>{
 'use strict'
 const names={
  sign:['原木匾','桃花笺','碧荷匾','金月匾'],
  light:['原灯','桃花灯','碧荷灯','月兔灯'],
  cloth:['原桌','绯桃锦','青莲绫','星河缎']
 }
 const themes=['原貌','桃花酿','荷风渡','星月辞']
 // 纹样以中心为原点，约 66 × 66。灯笼、金边匾、桌旗共用刺绣。
 const colors=[
  ['#b67942','#7d411d','#572914','#f0ba76','#fff3c4'],
  ['#ec7964','#b54245','#7a2836','#ffb592','#fff3c4'],
  ['#62baa0','#256b66','#114742','#a5dcc4','#fff1ad'],
  ['#6466af','#3d437e','#262653','#b8c0f7','#ffdf8d']
 ]
 const flower='<g fill="#ffe9cd" stroke="#b44e39" stroke-width="1.3">'+[0,72,144,216,288].map(a=>
  '<g transform="rotate('+a+')"><path d="M0 1C-4 1-18-13-12-26Q-6-35 0-28Q8-35 13-23C16-12 7-3 0 1Z"/><path d="M0-3Q-6-9-4-19Q4-17 0-3" fill="#ff9c8c" stroke="none"/></g>'
 ).join('')+'<circle r="8" fill="#f8b733"/><circle cy="-2.5" r="3" fill="#fffcd1" stroke="none"/></g>'
 const lotus='<g fill="#ffebae" stroke="#327867" stroke-width="1.6"><path d="M0 21Q-26 23-35-4Q-19-5 0 7Q20-5 35-4Q26 23 0 21Z"/><path d="M0 21Q-24 13-25-18Q-2-9 0 2Q2-9 25-18Q24 13 0 21Z" fill="#fff9df"/><path d="M0 20Q-21 0 0-30Q21 0 0 20" fill="#ffc0a4"/><path d="M0 17Q-8 9 0-16Q8 9 0 17" fill="#fff4ce" stroke="none"/><path d="M-26 22Q-13 21-7 27Q-20 29-26 22M26 22Q13 21 7 27Q20 29 26 22" fill="#a4e6c3"/></g>'
 const star='<path fill="#ffe799" d="M0-14Q1-2 10 0Q1 2 0 14Q-2 2-10 0Q-2-2 0-14"/>'
 const moon='<path d="M10-31A32 32 0 1 0 31 9C1 19-21-11 10-31Z" fill="#ffdc70" stroke="#884422" stroke-width="1.4"/><path d="M4-29Q-40-16-19 20Q-35-17 4-29" fill="#fffbc1"/><g transform="translate(11 -10)">'+star+'</g><g transform="translate(26 -23)scale(.5)">'+star+'</g>'
 const bunny='<g stroke="#744740" stroke-width="2.8" stroke-linecap="round"><path fill="#fffae0" d="M-14-8C-32-39-8-45-5-14C-4-47 17-44 5-11C26-8 23 19 0 17C-14 16-24 1-14-8Z"/><path d="M-12-29L-10-19M4-30L2-20" stroke="#ffa29a"/><circle cx="10" cy="0" r="2" fill="#6a3e32"/><circle cx="5" cy="6" r="3.8" fill="#ffbb9b" stroke="none"/></g>'
 const motifs=[flower,flower,lotus,moon]
 const at=(x,y,k,art,angle=0)=>'<g transform="translate('+x+' '+y+')rotate('+angle+')scale('+k+')">'+art+'</g>'
 let id=0
 function material(i){
  const [high,mid,low,edge,stitch]=colors[i],prefix='riceDecor'+(++id)
  let defs=''
  function shade(name,stops,vertical=false,glow=false){
   const tag=glow?'radialGradient':'linearGradient',dir=glow?'cx="46%" cy="44%" r="62%"':vertical?'x1="0" x2="0" y1="0" y2="1"':''
   defs+='<'+tag+' id="'+prefix+name+'" '+dir+'>'+stops.map((color,j)=>'<stop offset="'+j/(stops.length-1)+'" stop-color="'+color+'"/>').join('')+'</'+tag+'>'
   return 'url(#'+prefix+name+')'
  }
  const gold=shade('g',['#a55723','#ffda75','#ffefaa','#f1a63d','#ffdd82','#a74a1c'])
  const silk=shade('s',[mid,high,edge,high,mid,high,mid,low])
  const plate=shade('p',[high,mid,low,mid],true)
  const glow=shade('l',[edge,high,mid,low],false,true)
  return {gold,silk,plate,glow,high,mid,low,edge,stitch,pattern:motifs[i],defs:'<defs>'+defs+'</defs>'}
 }
 const svg=(view,defs,art)=>'<svg aria-hidden="true" focusable="false" viewBox="'+view+'" preserveAspectRatio="none" stroke-linejoin="round">'+defs+art+'</svg>'
 function board(i,icon){
  const {plate,gold,pattern,stitch,low,defs}=material(i)
  const d=['M15 5H285Q297 5 297 16V88Q297 100 285 100H15Q3 100 3 88V16Q3 5 15 5Z',
   'M3 25Q19 24 23 9L98 9Q150-4 202 9H277Q281 24 297 25V79Q281 80 277 95H202Q150 108 98 95H23Q19 80 3 79Z',
   'M15 5H285Q284 17 297 19V85Q284 87 285 99H15Q16 87 3 85V19Q16 17 15 5Z',
   'M5 16Q73 9 95 13Q150-8 205 13Q227 9 295 16L298 72Q280 96 211 93Q150 107 89 93Q20 96 2 72Z'][i]
  const frame='<path d="'+d+'" stroke="#71381c" stroke-width="10"/><path d="'+d+'" stroke="'+gold+'" fill="'+plate+'" stroke-width="5"/><path d="'+d+'" stroke="'+stitch+'" fill="none" stroke-width="2" transform="translate(8 7)scale(.947 .865)"/>'
  const side='<path d="M27 24l-4 5 4 4 4-4ZM27 72l-4 4 4 5 4-5Z" fill="'+stitch+'"/>'+at(27,52,.52,pattern)
  return svg('-3 -2 306 109',defs,frame+side+'<g transform="translate(300)scale(-1 1)">'+side+'</g>'+(icon?'<g stroke="'+low+'" stroke-width="5" fill="'+gold+'"><circle cx="150" cy="52" r="35"/></g>'+at(150,52,.87,pattern):''))
 }
 function lantern(i){
  const {glow,stitch,gold,low,edge,pattern,defs}=material(i)
  const cap='<path d="M32 0Q60-6 88 0V10Q60 7 32 10Z" fill="'+gold+'" stroke="#874823" stroke-width="2.8"/><path d="M36 1Q60-2 84 1" stroke="#fff8ac" stroke-width="2" fill="none"/>'
  const body=i===2?'M32 35L7 51V112L32 127H88L113 112V51L88 35Z':'M32 35C-2 42-6 116 32 127H88C126 116 122 42 88 35Z'
  const ribs=i===2?'M36 37L25 53V109L36 124M84 37L95 53V109L84 124':'M36 38C18 55 18 107 36 124M84 38C102 55 102 107 84 124'
  const lines=Array.from({length:7},(_,j)=>'<path d="M10 '+(51+10*j)+'q50 -9 100 0"/>').join('')
  const charm=i===3?at(60,84,1.1,bunny)+at(86,61,.64,star)+at(35,96,.52,star):at(60,80,1.1,pattern)
  return svg('0 0 120 218',defs,'<path d="M60 0V150" stroke="#6a3720" stroke-width="6"/><path d="M60 0V150" stroke="'+gold+'" stroke-width="3"/>'+
   '<path d="'+body+'" fill="'+glow+'" stroke="#76371c" stroke-width="3.5"/>'+
   '<g fill="none" stroke="'+edge+'" stroke-width="1.8" opacity=".45">'+lines+'</g><path d="'+ribs+'" fill="none" stroke="'+stitch+'" stroke-width="1.9"/>'+
   '<path d="M20 61Q21 49 33 44" fill="none" stroke="#fffecc" stroke-width="5" stroke-linecap="round" opacity=".7"/>'+
   charm+at(0,27,1,cap)+'<g transform="translate(0 135)scale(1 -1)">'+cap+'</g>'+
   '<g stroke="#844820" stroke-width="2.8" fill="'+gold+'"><circle cx="60" cy="146" r="9"/><path d="M60 157C44 160 55 191 44 209Q59 215 76 209C65 191 76 160 60 157Z"/><rect x="47" y="162" width="26" height="9" rx="4" fill="'+low+'"/></g><path d="M57 175L53 208M63 176L65 208" stroke="#ffe88a" stroke-width="2"/>')
 }
 function cloth(i,stage){
  const {gold,silk,mid,low,edge,stitch,pattern,defs:inks}=material(i)
  const uid='riceWeave'+id
  const defs=inks+'<defs><pattern id="'+uid+'" patternUnits="userSpaceOnUse" width="26" height="17"><path d="M0 17Q13-4 26 17M0 9Q13-13 26 9M-13 1Q0-18 13 1M13 1Q26-18 39 1" stroke="'+stitch+'" stroke-width="1.2" opacity=".2" fill="none"/><path d="M0 3H26M0 7H26M0 11H26M0 15H26" stroke="'+low+'" stroke-width=".55" opacity=".32"/></pattern></defs>'
  const weave=d=>'<path d="'+d+'" fill="url(#'+uid+')"/>'
  const stitches='<g stroke="'+stitch+'" fill="none" stroke-width="1.5" stroke-dasharray="1.6 3.1" stroke-linecap="round"><path d="M62 27Q28 32 28 64Q27 93 64 95M76 27Q110 32 110 64Q111 93 74 95"/></g>'
  const seam=(y,width)=>'<path d="M0 '+y+'h'+width+'" fill="none" stroke="'+gold+'" stroke-width="3"/>'
  const border=(x,y)=>'<path d="M'+x+' 2v'+y+'" stroke="'+stitch+'" stroke-width="2.8" fill="none"/><path d="M'+(x+3)+' 4v'+(y-4)+'" stroke="'+mid+'" stroke-width="1.2" stroke-dasharray="3 2" fill="none"/>'
  const hem=y=>border(5,y)+'<g transform="translate(100)scale(-1 1)">'+border(5,y)+'</g>'
  const starlets=at(21,39,.49,star)+at(76,23,.32,star)+at(75,118,.5,star)+at(30,134,.32,star)
  const braid='<path d="M18 23Q34 33 44 10Q48 3 55 10Q64 33 82 23M25 23Q31 4 44 21Q51 32 58 19Q73 5 75 23" fill="none" stroke="'+stitch+'" stroke-width="2"/>'
  const large=stage===0||stage===2
  if(large){
   const day=stage===0
   const shape=day?'M17 1H119L138 108H0Z':'M26 0Q70-3 114 0L137 116Q68 133 1 111Z'
   // 留出庭院茶具与前台蒸笼的空位。
   const y=day?108:116
   const panel=day?'M0 108H138V171L121 172L111 184H27L17 172H0Z':'M1 111Q68 133 137 116V141Q74 165 1 139Z'
   const frill=day?'M5 113H133V165L117 166L107 178H31L21 166H5Z':'M5 116Q68 138 133 121V138Q74 156 5 135Z'
   const front='<path d="'+panel+'" stroke="'+low+'" stroke-width="1.8" fill="'+silk+'"/><path d="'+panel+'" fill="'+low+'" opacity=".29"/>'+weave(panel)+'<path d="'+frill+'" fill="none" stroke="'+stitch+'" stroke-width="2.5"/>'+
    (day?at(69,145,.86,pattern)+at(26,138,.8,star)+at(112,138,.8,star):'<path d="M9 128Q75 149 131 131" fill="none" stroke="'+stitch+'" stroke-dasharray="1 7" stroke-linecap="round" stroke-width="3"/>')
   const lines=day?'M5 106L21 5H116L133 106ZM11 105L25 9H112L127 105':'M6 108L30 4Q70 1 110 4L132 113M11 110L34 8Q70 5 106 8L127 114'
   const mat='<path d="'+shape+'" fill="'+silk+'" stroke="'+low+'" stroke-width="1.8"/><path d="'+shape+'" fill="'+edge+'" opacity=".19"/>'+weave(shape)+'<path d="'+lines+'" fill="none" stroke="'+stitch+'" stroke-width="2"/>'+
    stitches+at(69,61,.92,pattern)+at(35,87,.65,star)+at(104,32,.65,star)+at(46,27,.51,star)+at(95,92,.5,star)+(day?seam(y,138):'')
   const place=day?'translate(166 444)scale(.92 .90)':'translate(110 546)scale(1 .90)'
   return svg('0 0 390 758',defs,'<g transform="'+place+'">'+front+mat+'</g>')
  }
  const upper='<path d="M0 0H100V160H0Z" fill="'+silk+'" stroke="'+low+'" stroke-width="3"/><path d="M0 0H100V160H0Z" fill="'+edge+'" opacity=".25"/>'+hem(156)+seam(4,100)+at(50,80,1.06,pattern)+starlets+braid+'<g transform="translate(0 160)scale(1 -1)">'+braid+'</g>'
  const drop='<path d="M0 0H100V120L50 130L0 120Z" fill="'+silk+'" stroke="'+low+'" stroke-width="4"/><path d="M0 0H100V120L50 130L0 120Z" fill="'+low+'" opacity=".35"/>'+hem(115)+seam(4,100)+'<path d="M6 115L50 124L94 115" stroke="'+stitch+'" fill="none" stroke-width="5"/>'+at(50,68,1.05,pattern)+braid
  if(stage<0)return svg('-2 -2 104 166',defs,upper)
  // 水巷食堂两个方桌，前缘与桌旗分别投影。
  const scarf=(x,y)=>'<g transform="translate('+x+' '+y+')"><g transform="matrix(-.24 .14 .33 .194 0 0)">'+upper+'</g><g transform="matrix(-.24 .14 0 .265 52.8 31.04)">'+drop+'</g></g>'
  return svg('0 0 390 758',defs,scarf(75,523)+scarf(263,519))
 }
 const choice=v=>Number.isInteger(v)&&v>=0&&v<=3?v:0
 function icon(key,index){
  const i=choice(index)
  if(key==='sign')return board(i,true)
  if(key==='light')return lantern(i)
  if(key==='cloth')return cloth(i,-1)
  return ''
 }
 function paint(room,prefs={}){
  if(!room)return
  const stage=Number(room.closest('#dining')?.dataset.stage)||0
  const title=room.querySelector('.dnTop strong')
  function place(key,parent,render){
   const i=choice(prefs?.[key]),old=parent.querySelector('.sdPiece[data-piece="'+key+'"]')
   const mark=stage+'/'+i
   if(old?.dataset.styleId===mark)return
   old?.remove()
   if(!i)return
   const slot=document.createElement('span')
   slot.className='sdPiece';slot.dataset.styleId=mark;slot.dataset.piece=key;slot.setAttribute('aria-hidden','true')
   slot.innerHTML=render(i);parent.append(slot)
  }
  if(title){
   title.classList.toggle('sdPanel',!!choice(prefs?.sign))
   place('sign',title,i=>board(i,false))
  }
  place('cloth',room,i=>cloth(i,stage))
  place('light',room,i=>lantern(i)+lantern(i))
 }
 return {paint,icon,names,themes}
})()
