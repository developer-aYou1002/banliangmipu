// 桃花巷。用原有累计交单数和出笼数还原每位街坊的光顾次数，旧档不必重新认识大家。
window.alley=(()=>{
 'use strict'
 const $=s=>document.querySelector(s)
 const neighbors=[
  ['桥头阿婆','守着桥头的绣坊','窗台上晒着小鞋样，等外孙女来试。','你这儿真暖和，明天教你绣只小兔子。'],
  ['小满','开花铺的三花猫','开门前，总把枝头第一朵留给桃夭。','下回我带花籽来，把院子种得香香的。'],
  ['阿笼','摇船的垂耳小狗','每天最后一趟船，免费捎小动物过河。','从水面看你家，像一块浮起来的糕。'],
  ['阿翎','送信的小燕子','巷里每户人家，她都认得屋顶的颜色。','记住啦！以后有你的信，我就飞来这儿。']
 ]
 // 同消消乐的 12 道菜一一对应。每道菜都有下单时的嘱咐和交付后的回话。
 const requests=[
  [0,'小孙女今天换牙啦，桃糕能蒸软些吗？','她咬得动！还掰了一半，塞给我呢。'],
  [1,'送完这筐花就出城踏青，给我包一份青团吧。','一打开叶子，连蜜蜂也来围着我转。'],
  [2,'头班船天没亮就出发，想捧碗热粥暖暖爪子。','到对岸还是热的。傍晚来坐我的船吧！'],
  [3,'送完山上最后一封信，想吃一碗凉凉的樱桃酪。','差点把红嘴巴印到信封上啦。'],
  [1,'花铺开张一周年，想给来买花的客人尝点鲜。','果盘吃光了，盘底还留着一朵桃花。'],
  [2,'今天带小船工学划桨，想给他备份不怕颠的点心。','他稳稳划过了桥，连米香都舍不得撒。'],
  [0,'绣坊的姑娘们要赶嫁衣，缝到夜里准会饿。','她们绣完了！还给你缝了朵小花。'],
  [3,'我要去很远的山村送信，想带三种味道给小朋友。','大家围着纸包，猜了半天哪块最甜。'],
  [0,'小孙女说山里的月亮是圆的，给她做几个小月亮吧。','她抱着盘子说，今天有好多月亮！'],
  [1,'下午有位老友回来，我想在花架下和她坐一坐。','茶都凉了，我们还在说小时候的事。'],
  [3,'今天给一对双胞胎送生辰贺信，想给他们一人一块。','两人换着吃，说对方那块甜一点。'],
  [2,'今晚灯会，我把船拴在老地方。给大伙儿备一桌吧！','快来，桥头那盏兔子灯是给你留的。']
 ]
 const cakes=[
  [1,'想把今天最后一朵桃花，配给最香的一笼糕。'],
  [2,'我在桥下等船客，想分一笼热糕给他们。'],
  [3,'屋檐下的小燕子们，今天头一回学飞。'],
  [0,'绣完这朵花，就和小孙女一起吃桃花糕。']
 ]
 const customer=([id,wish,reply])=>({id,wish,reply,name:neighbors[id][0],face:window.portraits[id]})
 const order=n=>customer(requests[n%requests.length])
 const cake=n=>customer(cakes[n%cakes.length])
 const knownGuest=(s,id)=>visits(s,id)>0||s.regulars.visits[id]>0
 function visits(s,id){
  function count(list,n){
   return list.reduce((sum,[who],i)=>sum+(who===id?Math.floor(n/list.length)+Number(i<n%list.length):0),0)
  }
  return (s.dispatch?.sent?.[id]??count(requests,s.orders))+count(cakes,s.cakes)+pastry.delivered(s,id)
 }
 function init(s){
  const h=s.home||{},level=[1,2].includes(h.level)?h.level:0
  const owned=level&&Array.isArray(h.owned)?[...new Set(h.owned.filter(id=>Number.isInteger(id)&&id>=0&&id<12))]:[]
  const placed=[0,1,2,3].map(i=>{
   const id=h.placed?.[i]
   return owned.includes(id)&&Math.floor(id/3)===i?id:-1
  })
  s.home={level,owned,placed,visited:h.visited===true,invites:level&&Number.isSafeInteger(h.invites)&&h.invites>0?h.invites:0}
 }
 const badge=(guest,tag)=>'<button id="whoOrdered" class="ribbon" aria-label="看'+guest.name+'的点单留言"><span>'+guest.face+'</span>'+guest.name+' · '+(tag.length>7?'订单':tag)+' <i>›</i></button>'
 const face=guest=>'<div class="visitor">'+guest.face+'</div>'
 const houseIcon='<svg viewBox="0 0 64 60" aria-hidden="true"><g stroke="#693718" stroke-width="3" stroke-linejoin="round"><rect x="10" y="25" width="44" height="28" rx="4" fill="#ffdf9a"/><rect x="15" y="32" width="11" height="13" rx="2" fill="#ffd65a"/><path d="M20 32v13m-5-7h11M36 54V40a6 6 0 0 1 12 0v14" fill="#d67232"/><path d="M3 25Q14 25 19 9Q32 4 45 9Q50 25 61 25Q58 34 32 29Q6 34 3 25" fill="#3b9180"/><path d="M14 24l10-10m6 10 2-11m9 10-3-10" stroke="#a5dab5"/><path d="M17 6q13 5 30 0" stroke-width="6"/><path d="M8 54h48" stroke-width="5"/></g><circle cx="48" cy="13" r="9" fill="#ff8c79" stroke="#733922" stroke-width="2"/><circle cx="48" cy="13" r="4" fill="#ffdc6a"/></svg>'
 // 屋舍按同一套木构画出小图和院景，屋檐、窗花、访客、家具分别叠放。
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const rect=(x,y,w,h,color,r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'
 const petal='<g fill="#ffb2a4" stroke="#a8614d" stroke-width="1">'+many(5,i=>'<ellipse transform="rotate('+i*72+')" cy="-4.4" rx="3.4" ry="4.7"/>')+'<circle r="2.6" fill="#ffde60"/></g>'
 function roof(x,y,w,blue){
  const dark=blue?'#275664':'#6b3820', tile=blue?'#4b8386':'#d46633',light=blue?'#89b9a2':'#ffb451'
  const edge='M-125 34 Q-111 48 -82 43 Q0 34 82 43 Q111 48 125 34'
  return `<g transform="translate(${x} ${y}) scale(${w/250} 1)">
   <path d="M-102 38L-94 55H94L102 38" fill="#924623"/>
   <path d="${edge}L115 52Q100 59 76 54Q0 46 -76 54Q-100 59 -115 52Z" fill="${dark}"/>
   <path d="${edge} Q90 36 73 0Q0 6 -73 0Q-90 36 -125 34" fill="${tile}"/>
   ${many(19,i=>{const k=i-9;return '<path d="M'+(k*7.8)+' 4 Q'+k*9+' 27 '+k*11.8+' '+(38+5*Math.abs(k)/9)+'" stroke="'+dark+'" stroke-width="4" fill="none"/><path d="M'+(k*7.8+1.6)+' 6 Q'+(k*9+1.6)+' 26 '+(k*11.8+1.6)+' '+(35+5*Math.abs(k)/9)+'" stroke="'+light+'" stroke-width="2.5" fill="none"/>'})}
   <path d="${edge}" stroke="#582f22" stroke-width="7" fill="none"/>
   <path d="${edge}" stroke="${light}" stroke-width="3.4" fill="none"/>
   ${many(21,i=>'<circle cx="'+(i-10)*11+'" cy="'+(44+5*Math.abs(i-10)/10)+'" r="3.95" fill="'+tile+'" stroke-width="1.5"/><circle cx="'+((i-10)*11-1)+'" cy="'+(43+5*Math.abs(i-10)/10)+'" r="1.5" fill="'+light+'" stroke="none"/>')}
   <path d="M-84 -6Q-73 -2 -65 -1Q0 3 65 -1Q73 -2 84 -6L80 4Q69 13 59 8Q0 5 -59 8Q-69 13 -80 4Z" fill="${tile}"/>
   <path d="M-79 -2Q-65 5 -56 3H56Q65 5 79 -2" stroke="${light}" fill="none"/>
  </g>`
 }
 function house(lv){
  if(!lv)return `<g transform="translate(180 148)" stroke="#713e22" stroke-width="3" stroke-linejoin="round">
   <ellipse cy="69" rx="81" ry="11" fill="#88742a" opacity=".26" stroke="none"/>
   ${[-43,29].map(x=>rect(x,-10,14,80,'#bc6b35')).join('')}
   ${rect(-67,-20,134,60,'#bf6832',8)}${rect(-66,-24,132,57,'#ffcb77',7)}
   <path d="M-57 -15Q0 -11 56 -16M-56 25Q6 21 57 25" stroke="#e49a4d" fill="none"/>
   ${[-56,56].map(x=>'<circle cx="'+x+'" cy="4" r="2.5" fill="#f79356"/>').join('')}
   <g transform="translate(-54 -19) scale(1.6)">${petal}</g>
   <text x="0" y="12" stroke="none" text-anchor="middle" fill="#723411" font-size="21" font-weight="900" font-family="serif">桃花巷</text>
   </g>`
  const rich=lv===2
  const wood='#b96332',trim='#ffbc63',plaster='#ffebbe'
  function windowPane(x,y){
   return `<g transform="translate(${x} ${y})">${rect(-20,0,40,38,wood,5)}${rect(-16,4,32,30,'#ffdb72',3)}
    <path d="M-14 30L9 6M-6 32L15 12" stroke="#fff2a8" stroke-width="4"/>
    <path d="M0 3V35M-16 19H16M-10 4V12H-16M10 4V12H16M-10 34V26H-16M10 34V26H16" stroke="#985132" fill="none"/>
    ${rect(-23,36,46,6,trim)}</g>`
  }
  return `<g stroke="#60361f" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
   <ellipse cx="180" cy="229" rx="129" ry="15" fill="#806420" opacity=".25" stroke="none"/>
   ${rich?rect(103,97,154,51,plaster)+
     [106,168,244].map(x=>rect(x,95,10,43,wood)).join('')+
     [120,148,192,220].map(x=>rect(x,97,22,27,'#ffcb6b')+'<path d="M'+(x+11)+' 98v25m-10 -12h20" stroke="#ad622e"/>').join('')+
     '<g transform="translate(0 72) scale(1 .54)">'+roof(180,0,205,true)+'</g>':''}
   ${rect(79,138,202,84,plaster,6)}${rect(79,147,202,12,'#f6be7e',0)}
   ${rect(74,211,212,12,'#be7650')}${rect(68,220,224,10,'#eba15a',4)}
   <path d="M74 223H284" stroke="#ffe49e"/>
   ${[78,138,211,270].map(x=>rect(x,144,12,74,wood)+rect(x+2,151,3,57,trim,0).replace('rect ','rect stroke="none" ')+rect(x-2,207,16,11,'#fed27a')).join('')}
   ${windowPane(114,164)}${windowPane(245,164)}
   ${rect(151,151,59,68,'#9d4726',5)}${[155,181].map(x=>rect(x,157,24,59,'#ce6b32')+rect(x+4,162,16,20,'#ffe59a')+rect(x+4,188,16,24,'#ac5029')).join('')}
   <path d="M167 164V181M193 164V181" stroke="#b85d32"/>
   <circle cx="174" cy="190" r="3.7" fill="#ffd75f"/><circle cx="186" cy="190" r="3.7" fill="#ffd75f"/>
   ${rich?'<g transform="translate(0 127) scale(1 .63)">'+roof(180,0,284,true)+'</g>':roof(180,100,256,false)}
   ${rect(152,rich?137:128,56,22,'#844123',6)}${rect(156,rich?140:131,48,16,'#ffe5a0',4)}
   <g transform="translate(180 ${rich?148:139}) scale(1.15)">${petal}</g>
   ${rich?'<g transform="translate(180 86) scale(1.05)">'+petal+'</g>':''}
   ${rect(138,224,85,10,'#fed194',4)}${rect(132,231,97,9,'#e7ac75',4)}
   ${[94,266].map(x=>'<g transform="translate('+x+' 149)"><path d="M0 0v12" stroke-width="4"/><circle cy="8" r="4" fill="#ffd04a"/></g>').join('')}
   </g>`
 }
 const yardBase=`<svg viewBox="0 0 360 340" preserveAspectRatio="none" class="yard-base" aria-hidden="true">
  <g fill="#fadb92" stroke="#cc9b63" stroke-width="1">
   <path d="M142 205Q205 225 154 281Q125 317 90 345H290Q212 292 211 211Z" fill="#f7dda1" opacity=".7" stroke="none"/>
   ${many(8,i=>'<ellipse cx="'+(180+(i%2?26:-26))+'" cy="'+(236+15*i)+'" rx="'+(25+i*2)+'" ry="7.5" fill="#fff1bf" opacity=".8"/>')}
  </g>
  ${[0,1].map(i=>`<g transform="translate(${i?360:0} 0) scale(${i?-1:1} 1)" stroke="#995c31" stroke-width="1.8" stroke-linejoin="round">
   ${[181,200].map(y=>rect(-4,y,103,9,'#f6b360')).join('')}
   ${many(6,j=>'<path d="M'+(j*17-5)+' 218v-42l6-8 6 8v42Z" fill="#ffd48b"/>')}
   <path d="M-4 211Q-3 187 15 199Q30 175 41 202Q53 184 68 199Q88 182 93 222L84 236H-4Z" fill="#65995c" stroke="#53834d"/>
   <path d="M-8 231Q-1 201 22 211Q36 194 48 214Q66 198 69 211Q90 210 85 229Q72 244 54 234Q33 245 26 233Q12 243 -8 231" fill="#9dc554" stroke="#61994c"/>
   ${many(13,j=>'<g transform="translate('+(j*17%73)+' '+(216+Math.sin(j*2)*13)+') scale('+(j%2?.55:.39)+')">'+petal+'</g>')}
   </g>`).join('')}
  ${many(32,i=>'<g transform="translate('+(i*137%360)+' '+(235+i*37%105)+') rotate('+(i*44)+') scale(.42)">'+(i%3?'<ellipse rx="5" ry="9" fill="#ffa6a1" opacity=".7"/>':petal)+'</g>')}
 </svg>`
 const yardHouse=lv=>'<svg class="yard-house" viewBox="0 0 360 340" preserveAspectRatio="none" aria-hidden="true">'+house(lv)+'</svg>'
 const houseCard=lv=>'<svg viewBox="'+(lv===2?'32 48 296 204':lv?'42 82 276 166':'95 112 170 120')+'" aria-hidden="true">'+house(lv)+'</svg>'
 const buildings=['桃花巷空地','桃花小筑','听雨小楼'], costs=[0,20,88]
 const groups=['屋舍','花木','茶桌','水景','檐饰']
 function mount(api){
  const {s,tray,tools,shot,icon,tool,main,heading,popup,hide,save,lesson,pay,sfx,note,go,spark}=api
  const h=s.home,items=window.furnishings
  const stage=document.createElement('div'),info=document.createElement('aside')
  stage.id='yardScene'
  $('#porch').prepend(stage)
  info.id='yardInfo'
  info.setAttribute('role','status')
  $('#tray').before(info)
  h.visited=true;save()
  $('#homeTab').classList.remove('new')
  let tab=h.level&&!h.owned.length?1:0,pick=-1,guest=-1
  const farm=window.farmstead.mount(api,{draw,meet,invitePair(title,detail){guest=-1;pick=-1;draw(title,detail)}})
  const guests=()=>neighbors.reduce((n,_,i)=>n+Number(knownGuest(s,i)),0)
  function changeTab(index){
   tab=index
   pick=-1
   sfx('tap');draw()
  }
  function meet(){
   popup(heading('桃花巷街坊簿')+'<p class="muted">'+
    (!h.level?'堂食或交单结识街坊，盖好小屋就能请客。':'相识 '+guests()+' / 4 · 已招待 '+h.invites+' 人次')+
    '</p><section id="addressBook">'+neighbors.map(([name,role],i)=>{
     const count=visits(s,i),served=s.regulars.visits[i]
     return '<button data-friend="'+i+'"><span class="neighbor-face">'+window.portraits[i]+'</span><span><b>'+name+'　'+farmstead.friendship(s,i)+'</b><small>'+(served?'堂食 '+served+' 次 · 印章 '+specials.count(s.regulars,i)+'/3':count?'已送达 '+count+' 份':'还没尝过你的点心')+'</small></span><em>'+(!h.level||!knownGuest(s,i)?'看看':(guest===i||s.farm.guests.includes(i))?'做客中':'邀请')+' ›</em></button>'
    }).join('')+'</section><div class="buttons">'+tool('backHome','回小家')+main('teaParty',ruralArt('tea')+'街坊茶会')+'</div>')
   window.alleyBook?.inBook(meet)
   $('#addressBook').insertAdjacentHTML('beforebegin','<button id="ckAtHome" class="soft">小家的点心盘 ›</button>')
   $('#ckAtHome').onclick=()=>window.cook.home(meet)
   $('#teaParty').onclick=farm.teaList
   $('#backHome').onclick=hide
   for(const b of document.querySelectorAll('[data-friend]'))b.onclick=()=>introduce(+b.dataset.friend)
  }
  function introduce(id){
   const [name,role,bio]=neighbors[id],known=knownGuest(s,id)
   const can=known&&h.level&&id!==guest&&!s.farm.guests.includes(id)
   const gift=known&&farm.gift(id,meet)
   popup(face({face:window.portraits[id]})+heading(name)+'<p>'+role+'　'+farmstead.friendship(s,id)+'</p>'+specials.summary(s,id)+'<p class="quote">'+(farmstead.closeWords(s,id)||bio)+'</p>'+(known?gift.html:'')+
    '<p>'+(can?(s.farm.guests.length?'邀请单独做客会先结束本次茶会。':'来院子里坐一会儿，离开小家时道别。'):!known?'做一次堂食，或给这位街坊送一次点心就能认识啦。':!h.level?'先盖好小屋，再请街坊过来。':'正在你家做客呢。')+'</p>'+
    '<div class="buttons">'+tool('friendsAgain','街坊簿')+main('invite',can?'请来做客':!known?'去接单':!h.level?'看屋舍':'一起坐坐')+'</div>')
   if(known)gift.bind()
   $('#friendsAgain').onclick=meet
   $('#invite').onclick=()=>{
    hide()
    if(!known){go(0);return}
    if(!h.level){changeTab(0);return}
    if(can){
     s.farm.guests=[];guest=id;pick=-1;h.invites=Math.min(Number.MAX_SAFE_INTEGER,h.invites+1);save();sfx('win')
     lesson.finishHome()
     draw(name+'来做客啦',neighbors[id][3])
    }
   }
  }
  function afford(price){
   if(s.coins>=price)return true
   popup(heading('还差 '+(price-s.coins)+' 文')+'<p>交一份订单至少有 24 文，合米糕出一笼有 20 文。也可以去钓鱼。</p><p class="muted">现在有 '+s.coins+' 文，预览不花钱。</p><div class="buttons">'+tool('stayYard','继续看看')+main('yardEarn','去接单')+'</div>')
   $('#stayYard').onclick=hide
   $('#yardEarn').onclick=()=>{hide();go(0)}
   return false
  }
  // 同一个位置会从「预览」变成购买键，避免一次双击越过报价。
  function previewAt(index){
   pick=index;sfx('tap');draw()
   const button=$('#build')
   button.disabled=true
   setTimeout(()=>{if(button.isConnected)button.disabled=false},400)
  }
  function act(){
   if(tab===0){
    if(pick!==h.level+1){
     if(h.level===2){changeTab(1);return}
     previewAt(h.level+1);return
    }
    const cost=costs[pick]
    if(!afford(cost))return
    h.level=pick;pay(-cost);spark();sfx('win')
    tab=1;pick=-1
    draw(buildings[h.level]+'落成啦！','选一件花木，放到院子里试试')
   }else if(!h.level){
    tab=0;previewAt(1)
   }else if(pick===-1){
    previewAt((tab-1)*3)
   }else{
    const id=pick,item=items[id],slot=tab-1
    const remove=h.placed[slot]===id,own=h.owned.includes(id)
    if(!own&&!afford(item.price))return
    h.placed[slot]=remove?-1:id
    if(!own){h.owned.push(id);pay(-item.price);spark()}
    else save()
    sfx(remove?'tap':'win')
    pick=-1
    if(!remove)lesson.finishHome()
    draw(item.name+(remove?'收好啦':'摆好啦'),remove?'随时能再摆上，不用重新买':h.owned.length===1&&guests()?'打开街坊簿，请老朋友来坐坐吧':item.line)
   }
  }
  function draw(title,detail){
   const place=h.placed.slice(),building=tab===0,slot=tab-1
   const lv=building&&pick>h.level?pick:!building&&pick>=0?Math.max(h.level,1):h.level
   if(!building&&pick>=0)place[slot]=pick
   const preview=lv!==h.level||(!building&&pick>=0&&pick!==h.placed[slot])
   const hasFriend=guest>=0
   stage.innerHTML='<div class="yard-art">'+yardBase+yardHouse(lv)+(window.mipuFrame?.('home')||'')+
     (preview?'<span class="yard-preview">预览</span>':'')+
     '<button id="yardBunny" class="'+(hasFriend?'with-guest':'')+'" aria-label="和'+ROLE.name+'说话">'+shot('suit'+s.suit)+'</button>'+
     (hasFriend?'<button id="yardGuest" aria-label="和'+neighbors[guest][0]+'说话">'+window.visitorSprites[guest]+'</button>':'')+
     place.map((id,i)=>id<0?'':'<button data-spot="'+i+'" aria-label="'+items[id].name+'">'+items[id].art+'</button>').join('')+'</div>'
   farm.stage(stage);window.kiosk.yard(stage);window.loft.yard(stage);api.portrait();window.needle.paint()
   const showLine=(name,words)=>{if($('#lesson').hidden){info.innerHTML='<b>'+name+'</b><small>'+words+'</small>'}else note(words)}
   $('#yardBunny').onclick=()=>{api.react('shy');sfx('tap');showLine(ROLE.name,!h.level?'想在桥边盖一间能闻到花香的小屋。':hasFriend?'茶还热着，今天晚一点关铺吧。':'在自己的小院里，穿哪件衣裳都自在。')}
   if(hasFriend)$('#yardGuest').onclick=()=>{sfx('tap');showLine(neighbors[guest][0],farmstead.closeWords(s,guest)||(h.placed[1]>=0?'这桌点心真香！下次换我带点心来。':neighbors[guest][3]))}
   stage.querySelectorAll('[data-spot]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.spot,id=place[i]
    sfx('tap');tab=i+1;pick=id;draw(items[id].name,items[id].line)
   })
   const owned=id=>h.owned.includes(id)
   const cards=many(3,i=>{
    const id=building?i:slot*3+i,item=items[id]
    const name=building?buildings[i]:item.name
    const price=building?costs[i]:item.price
    const status=building?(h.level===i?'当前':i<h.level?'已建成':i>h.level+1?'先盖小筑':''):h.placed[slot]===id?'已摆放':owned(id)?'已拥有':''
    return '<button class="yard-card" data-pick="'+id+'" aria-pressed="'+(pick===id)+'"><span>'+(building?houseCard(i):item.art)+'</span><b>'+name+'</b><small>'+(status||icon('coin')+price+' 文')+'</small></button>'
   })
   tray.innerHTML='<div id="yardTabs">'+groups.map((name,i)=>'<button data-room="'+i+'" aria-pressed="'+(tab===i)+'">'+name+'</button>').join('')+'</div><div id="yardCards" data-kind="'+tab+'">'+cards+'</div>'
   for(const b of tray.querySelectorAll('[data-room]'))b.onclick=()=>changeTab(+b.dataset.room)
   window.cozyRoom.yard($('#yardTabs'))
   window.rainHome.yard($('#yardTabs'))
   for(const b of tray.querySelectorAll('[data-pick]'))b.onclick=()=>{
    const id=+b.dataset.pick
    if(building&&id>h.level+1){note('先盖桃花小筑，再添一层小楼');return}
    if(building&&id<h.level){note('老屋已经扩建，家具都还在');return}
    pick=pick===id?-1:id;sfx('tap');draw()
   }
   let action,focus
   if(building){
    const next=h.level+1,selected=pick===next
    action=h.level===2?'去布置':selected?(next===1?'建造':'扩建')+' · '+costs[next]+' 文':h.level===0?'预览小屋':'预览扩建'
    focus=h.level===2?'[data-room="1"]':selected?'#build':'[data-pick="'+next+'"]'
    title||=preview?'预览 · '+buildings[lv]:buildings[h.level]+' · '+h.owned.length+'/12 件家具'
    detail||=h.level===2?'点花木、茶桌、水景或檐饰，试着布置吧':selected?(s.coins<costs[next]?'还差 '+(costs[next]-s.coins)+' 文，去消消乐交单就能赚钱':'确认后花 '+costs[next]+' 文，余 '+(s.coins-costs[next])+' 文'):h.level?'点听雨小楼看扩建，或选花木添点绿':'点桃花小筑看看，盖好就能摆家具'
   }else{
    const item=items[pick]
    action=!h.level?'先去看屋舍':pick<0?'试摆'+groups[tab]:h.placed[slot]===pick?'收起来':owned(pick)?'摆上去':'买下摆好 · '+item.price+' 文'
    focus=!h.level||pick>=0?'#build':'[data-pick="'+(slot*3)+'"]'
    title||=item?(preview?'试摆 · ':'')+item.name:buildings[h.level]+' · '+h.owned.length+'/12 件家具'
    detail||=!h.level?'先建小屋才能添家具，试摆不花钱':!item?'点一件试摆，买过的可以免费换':!owned(pick)&&item.price>s.coins?'还差 '+(item.price-s.coins)+' 文，试摆不花钱':item.line
   }
   tools.innerHTML=tool('friends','街坊簿')+main('build',action)+tool('restoreYard',preview?'取消预览':'回铺')
   $('#friends').onclick=meet
   $('#build').onclick=act
   $('#restoreYard').onclick=()=>{if(preview){pick=-1;draw()}else go(8)}
   const learning=lesson.home(title,detail,$(focus))
   info.hidden=learning
   if(!learning)showLine(title,detail)
  }
  draw()
  return {garden:farm.garden,redraw:()=>draw(),refreshLesson(restart){if(restart){tab=h.level?1:0;pick=-1}draw()},destroy(){farm.dispose();stage.remove();info.remove()}}
 }
 return {init,order,cake,visits,knownGuest,badge,face,houseIcon,mount,neighbors}
})()
