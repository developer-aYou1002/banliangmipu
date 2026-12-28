;(()=>{
const suits=[
 ['R','稻香伙计',0,0,'#318778','#13534d','#ffcc60','拍爪'],
 ['SR','桂花跑堂',3,0,'#f19738','#a74626','#fff3aa','撒桂花'],
 ['SR','竹林镖师',8,0,'#447aa1','#243d69','#b6f2da','竹叶飞旋'],
 ['SSR','灯市锦衣',12,120,'#d74448','#862038','#ffdf76','点花灯'],
 ['典藏','月宫捣米官',20,260,'#8069bc','#44347c','#ffdd89','落星光']
]
// 原画按 1254 方形图集坐标取左上角，所有尺寸与皮肤共用同一只米兜。
const ns='http://www.w3.org/2000/svg'
const sheet=document.createElementNS(ns,'svg')
sheet.style.cssText='position:absolute;width:0;height:0;overflow:hidden'
sheet.setAttribute('aria-hidden','true')
sheet.innerHTML='<defs><image id="mdOriginal" width="1254" height="1254"/>'+
 '<clipPath id="mdShape"><path d="M187 167C125 142 199 31 260 84L274 100Q323 69 373 89C399 14 522 53 468 140Q489 161 495 175C581 190 604 343 496 363Q517 392 501 416L507 439L490 451Q507 471 476 480Q486 520 420 523Q406 571 351 549L291 558Q242 583 218 554Q188 553 180 533Q148 525 155 472L136 501Q118 505 99 481L125 435C76 395 126 363 176 377L197 371Q144 373 116 321Q94 297 119 252L113 246Q126 222 143 214Q148 197 175 186Z"/></clipPath>'+
 '<clipPath id="mdCloth"><path d="M111 473L139 429Q85 383 182 378L253 358L206 395L214 442L298 405L433 403L462 441L487 417L510 450L466 470L477 522Q337 542 206 520L222 481L146 444L133 505L98 486Z"/></clipPath>'+
 '<radialGradient id="mdCream"><stop offset="55%" stop-color="#fff1df"/><stop offset="100%" stop-color="#fff1df" stop-opacity="0"/></radialGradient>'+
 '<g id="mdBloom" stroke="#ae592e" stroke-width="3">'+[0,72,144,216,288].map(r=>'<ellipse cy="-18" rx="14" ry="21" transform="rotate('+r+')"/>').join('')+'<circle r="10" fill="#f5a32d"/></g></defs>'
sheet.querySelector('image').setAttribute('href',ART.midou)
document.body.append(sheet)
function mouse(i){
 const hat=[
  '',
  '<path fill="#7fa752" d="M204 149Q148 158 145 207Q199 204 204 149Q220 106 269 111Q252 154 204 149"/><use href="#mdBloom" x="205" y="159" fill="#ffcb53"/><use href="#mdBloom" transform="translate(243 139) scale(.62)" fill="#fff3c7"/>',
  '<path d="M206 171Q117 130 101 191L151 181L116 219Q180 212 206 171" fill="#5089a0"/><path d="M175 189Q275 82 470 155L458 130Q263 67 182 161Z" fill="#385d7b"/><path d="M179 181Q261 96 465 146" stroke="#ffe295" fill="none"/><circle cx="204" cy="158" r="21" fill="#8adfc7"/>',
  '<path d="M341 93Q374 20 413 91Q460 67 466 110L360 131Z" fill="#b72c44"/><use href="#mdBloom" x="403" y="101" fill="#ffbd43"/><use href="#mdBloom" transform="translate(449 114) scale(.65)" fill="#ff8e74"/><path stroke="#ffbd43" d="M449 136l16 57m-33-67l12 51"/><circle cx="466" cy="196" r="10" fill="#de3b34"/><circle cx="445" cy="181" r="8" fill="#ffe689"/>',
  '<path d="M238 130Q203 135 176 105Q193 163 233 160L280 126L264 71Z" fill="#9277be"/><path fill="#ffda70" d="M272 50A55 55 0 1 0 311 137Q231 148 272 50Z"/><path d="M280 73L291 96L315 98L295 115L298 134L275 122L256 136L262 111L246 96L268 95Z" fill="#fff7c2"/><path d="M218 133L190 212" stroke="#ffc852"/><circle cx="190" cy="212" r="13" fill="#b3dfee"/>'
 ][i]
 return '<svg class="mdArt md'+i+'" viewBox="77 29 518 552" aria-hidden="true"><g clip-path="url(#mdShape)"><use href="#mdOriginal"/>'+
 (i?'<g clip-path="url(#mdCloth)"><use href="#mdOriginal" style="filter:hue-rotate('+[0,-24,141,-43,222][i]+'deg) saturate(.87)"/></g>':'')+
 '<g class="mdLids" transform="rotate(-12 357 192)">'+[284,427].map(x=>'<ellipse cx="'+x+'" cy="193" rx="49" ry="53" fill="url(#mdCream)"/><path d="M'+(x-21)+' 195q21 -20 42 0" fill="none" stroke="#833e20" stroke-linecap="round" stroke-width="9"/>').join('')+'</g></g>'+
 '<g stroke="#924d2a" stroke-linejoin="round" stroke-width="4">'+hat+'</g></svg>'
}
window.midoShop=api=>{
 const {current,s,nat,save,head,popup,heading,main,tool,hide,react,sfx,note,obstacles,targets,names,left,collectOrder,route,challenge,refresh,shot}=api
 const $=q=>document.querySelector(q)
 const old=s.mido||{},joined=s.orders>=5&&old.joined===true
 const m=s.mido={joined,job:joined&&['counter','rest'].includes(old.job)?old.job:'help',
  bond:joined?Math.min(nat(old.bond),s.orders-5):0,charge:Math.min(3,nat(old.charge)),used:!!old.used,
  owned:[0],wear:0,level:Math.min(2,nat(old.level)),plan:old.plan==='fast'?'fast':'flower',photo:!!old.photo}
 for(let i=1;i<suits.length;i++)if(m.bond>=suits[i][2]&&(!suits[i][3]||old.owned?.includes?.(i)))m.owned.push(i)
 if(m.owned.includes(old.wear))m.wear=old.wear
 const jobNames={help:'随行',counter:'守柜',rest:'休息'}
 const sign=$('header h1'),button=document.createElement('button')
 button.id='mdSign';button.textContent='铺务 ›';sign.append(button)
 const buddy=document.createElement('button')
 buddy.id='mdBuddy';$('.scene').append(buddy)
 const busy=()=>!!$('.mb-grid[aria-busy=true]')
 const locked=()=>challenge.used>0||m.used||Object.keys(s.progress).length>0
 const pair=()=>m.wear===1&&s.suit===0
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
  const caption=!m.joined?'桃夭在看顾摊子':['米兜在备米','米兜在称米收钱','米兜在歇脚'][['help','counter','rest'].indexOf(m.job)]
  return '<div class="shRoom lv'+m.level+' '+m.job+'" role="img" aria-label="'+caption+'">'+decor()+
   '<div class="shBoss">'+shot('suit'+s.suit,'桃夭掌柜')+'</div>'+
   (m.joined?'<div class="shStaff">'+mouse(m.wear)+(m.job==='rest'?'<b>z Z</b>':m.job==='counter'?'<b class="sale">'+api.icon('coin')+'</b>':'<b class="sale">'+shot('rice')+'</b>')+'</div>':'')+
   (m.joined&&m.job==='counter'?'<svg class="shScale" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#783817" stroke-width="4" stroke-linecap="round"><path fill="#efac42" d="M46 22h8v59l24 5v9H22v-9l24-5Z"/><g class="beam"><path d="M7 25H93" stroke-width="7"/><circle cx="50" cy="25" r="7" fill="#ffd670"/><path d="M4 61L19 25L34 61M66 61L81 25L96 61" fill="none" stroke-width="2"/><path fill="#fff6df" d="M5 60Q17 37 32 60"/><path fill="#ad6c40" d="M74 60V49H87V60Z"/><path d="M3 60H35Q19 82 3 60M65 60H97Q81 82 65 60" fill="#ffcc54"/></g></g></svg>':'')+
   '<div class="shDesk">'+shot('bag')+shot('cake')+shot('peach')+'</div><small>'+caption+'</small></div>'
 }
 function paint(){
  if(backdrop.dataset.rank!==String(m.level)){
   backdrop.dataset.rank=m.level
   backdrop.innerHTML=m.level?decor():''
  }
  backdrop.hidden=![0,1,3,4].includes(api.mode())
  buddy.dataset.duty=m.job

  button.hidden=api.mode()!==0&&!(api.mode()===3&&m.joined)
  button.textContent=api.mode()===3?'米兜衣箱 ›':'铺务 ›'
  sign.dataset.rank=m.level
  const ready=m.charge===3&&!m.used
  const status=!m.joined?'遇见米兜':m.job!=='help'?jobNames[m.job]:m.used?'已帮忙':ready?'来帮忙！':('米兜 '+m.charge+'/3')
  buddy.hidden=api.mode()!==0||s.orders<5
  buddy.className=(ready||!m.joined?'mdReady ':'')+(left()<=3?'mdWorry':'')
  if(buddy.dataset.look!==String(m.wear)){
   buddy.dataset.look=m.wear
   buddy.innerHTML=mouse(m.wear)+'<span class="tillCoin">'+api.icon('coin')+'</span><b></b>'
  }
  buddy.querySelector('b').textContent=status
  buddy.setAttribute('aria-label',status+'，打开米兜互动')
 }
 function commit(){save();paint()}
 function panel(html){
  popup('<section class="mdShop">'+html+'</section>')
 }
 function bind(id,fn){const el=$('#'+id);if(el)el.onclick=()=>{if(el.isConnected)fn()}}
 const buttons=html=>'<div class="buttons">'+html+'</div>'
 const effects=()=>['✦','✿','❧','🏮','★'][m.wear]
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
  panel(heading('第 '+(s.orders+1)+' 关 · 接订单')+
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
 function shop(msg=''){
  if(busy())return note('等这一手消完再安排吧')

  const cost=[90,200][m.level],need=[5,15][m.level]
  panel(heading(['街边小摊','半两米铺','桃花食坊'][m.level])+
   '<small>掌柜 · 桃夭　｜　账上 '+s.coins+' 文</small>'+
   shopView()+'<button id="mdOrders"><span>'+current().guest.name+' · '+current().name+'</span><b>'+(locked()||!s.orders?'本单详情':'自选订单')+' ›</b></button>'+
   (msg?'<p class="quote">'+msg+'</p>':'')+
   (m.photo?'<button id="mdFrame" aria-label="取下合照">'+duo()+'</button>':'')+
   (m.joined?'<div class="mdStaff">'+mouse(m.wear)+'<div><b>米兜 · '+jobNames[m.job]+'　♥ '+m.bond+'</b><br>'+suits[m.wear][1]+' · '+m.owned.length+'/5 套<br>'+tool('mdCloset','伙计衣橱 ›')+'</div></div>'+
   '<div class="mdJobs">'+Object.entries(jobNames).map(([k,v])=>'<button data-post="'+k+'" aria-pressed="'+(m.job===k)+'">'+v+'</button>').join('')+'</div>'+
   '<p>随行帮忙清障或补货，守柜每单多收 '+due()+' 文。休息时暂停积累好感。</p>':s.orders>=5?'<p>'+main('mdRecruit','米缸里有动静 · 认识米兜')+'</p>':'<p class="quote">米缸旁有几枚小脚印……<br>通过第 5 关，看看是谁来了。</p>')+
   '<b>本单加赏 · '+(5+m.level*2)+' 文</b><div class="mdJobs">'+['flower','fast'].map((k,i)=>'<button data-plan="'+k+'" aria-pressed="'+(m.plan===k)+'">'+(i?'取得步数星':'采齐桃花')+'</button>').join('')+'</div>'+
   '<small>'+(locked()?'本单已开工，下一单可重新安排':'开工前可改排班和加赏目标')+'</small>'+
   (cost?'<p>'+tool('mdExpand','扩建至'+['半两米铺','桃花食坊'][m.level]+' · '+cost+' 文')+'</p><small>交满 '+need+' 单可扩建，守柜 +3 文，加赏 +2 文</small>':'<p>食坊已开张，街坊都来捧场啦！</p>')+
   buttons(main('mdBack','继续经营')))
  bind('mdRecruit',meet);bind('mdOrders',choose)
  bind('mdFrame',()=>{m.photo=false;commit();shop('收好合照啦，可以在桂花跑堂衣装页重新挂上。')})
  bind('mdBack',hide);bind('mdCloset',()=>closet())
  bind('mdExpand',()=>{
   if(s.orders<need||s.coins<cost)return shop(s.orders<need?'还要交 '+(need-s.orders)+' 单':'还差 '+(cost-s.coins)+' 文')
   s.coins-=cost;m.level++;commit();head();shop('新铺开张，守柜和加赏收入提高了。')
  })
  for(const b of document.querySelectorAll('.mdJobs button'))b.onclick=()=>{
   if(locked())return shop('这单已开工，交单后再调换吧。')
   if(b.dataset.post)m.job=b.dataset.post
   else m.plan=b.dataset.plan
   commit();shop()
  }
 }
 function closet(i=m.wear){
  const [tier,name,need,price,,,,act]=suits[i],own=m.owned.includes(i)
  const trial=i===1&&m.bond<3
  panel(heading('米兜的小衣箱')+'<small>好感 ♥ '+m.bond+'　·　随行或守柜每单 +1</small>'+
   '<div class="mdPreview">'+mouse(i)+'</div><b>'+tier+' · '+name+'　'+act+'</b>'+
   '<div class="mdList">'+suits.map(([r,n],k)=>'<button data-md="'+k+'" aria-pressed="'+(i===k)+'">'+mouse(k)+'<b>'+r+'</b><small>'+(k===m.wear?'穿戴中':m.owned.includes(k)?'已收集':'♥ '+suits[k][2])+'</small></button>').join('')+'</div>'+
   '<p>'+(own?'换装改变演出，帮忙本领不变。':trial?'先试试拍合照吧，合作满 3 单永久拥有。':'好感达到 '+need+(price?'，再用 '+price+' 文购入':' 自动获得'))+'</p>'+
   buttons(tool('mdReturn','回铺务')+main('mdWear',own?(i===m.wear?'穿戴中':'换上'):trial?'试穿合照':m.bond<need?'还差 '+(need-m.bond)+' ♥':price>s.coins?'还差 '+(price-s.coins)+' 文':'购买并穿上'))+
   (i===1&&own?tool('mdPhoto','与桃夭合照 · 挂上柜台'):''))
  for(const b of document.querySelectorAll('[data-md]'))b.onclick=()=>closet(+b.dataset.md)
  bind('mdReturn',()=>shop())
  bind('mdWear',()=>{
   if(trial){panel(heading('桃花与桂香 · 试拍')+duo()+'<p>合作满 3 单即可把合照挂在铺子里。</p>'+main('mdClose','回衣箱'));bind('mdClose',()=>closet(1));return}
   if(!own){if(m.bond<need||s.coins<price)return;s.coins-=price;m.owned.push(i)}
   m.wear=i;commit();head();closet()
  })
  bind('mdPhoto',()=>{m.photo=true;m.wear=1;commit();shop('「掌柜的，拍照的时候可以吃糕吗？」')})
 }
 function assist(){
  if(busy())return
  if(!m.joined)return meet()
  if(m.job!=='help')return shop()
  if(!left())return api.out()
  if(m.used||m.charge<3){
   react('happy')
   return note(m.used?'米兜揉揉肚子，下一单再帮忙～':'「掌柜的，再消 '+(3-m.charge)+' 次就能叫我啦！」')
  }
  const boxes=obstacles().wood,goods=targets()
  panel(heading('米兜来搬货')+'<small>每关一次，不消耗步数</small>'+
   (boxes.length?'<p>选中棋盘上对应的木箱拆除</p><div class="mdMap">'+Array.from({length:25},(_,k)=>boxes.includes(k)?'<button data-box="'+k+'" aria-label="拆第 '+(k+1)+' 格">箱</button>':'<i></i>').join('')+'</div>':'')+
   (goods.length?'<p>补一份食材</p>'+goods.map(k=>tool('mdGive'+k,names[k]+' +1')).join(' '):'')+
   (!boxes.length&&!goods.length?'<p>只剩冰块啦，米兜帮你多争取一步。</p>'+main('mdStep','补一步'):''))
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
  if(!m.joined||m.job!=='help'||m.used||!hits.length)return
  m.charge=Math.min(3,m.charge+combo)
  if(combo>1||m.charge===3)requestAnimationFrame(cheer)
 }
 function reset(){m.charge=0;m.used=false}
 function finish(bloom,fast){
  reset()
  let coins=0,text=''
  if(m.joined&&m.job!=='rest'){
   m.bond++
   if(m.job==='counter')coins+=due()
   const unlock=suits.findIndex(a=>a[2]===m.bond)
   if(unlock>0&&!suits[unlock][3])m.owned.push(unlock)
   text='米兜 ♥ '+m.bond+(coins?' · 守柜 +'+coins+' 文':'')+(unlock>0?' · '+suits[unlock][1]+(suits[unlock][3]?' 可购':' 到手！'):'')
  }
  if(m.plan==='flower'?bloom:fast){coins+=5+m.level*2;text+='　'+mark()+' +'+(5+m.level*2)+' 文'}
  return {coins,html:(s.orders===4?'<p>'+tool('mdMeet','米缸里有动静！去看看')+'</p>':'')+(m.joined&&m.job!=='rest'?'<div class="mdWin">'+(pair()?duo():mouse(m.wear))+'</div>':'')+(text?'<p class="quote">'+text+'</p>':'')}
 }
 button.onclick=()=>api.mode()===3?closet():shop();buddy.onclick=assist
 return {choose,paint,turn,finish,reset,after(){bind('mdMeet',meet)}}
}
})()
