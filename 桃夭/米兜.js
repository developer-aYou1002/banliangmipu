// 米兜的脸、前爪和衣饰分开绘制，小头像和试衣共用轮廓。
;(()=>{
const suits=[
 ['R','青布伙计',0,0,'#318778','#13534d','#ffcc60','拍爪'],
 ['SR','桂花跑堂',3,0,'#f19738','#a74626','#fff3aa','撒桂花'],
 ['SR','竹林镖师',8,0,'#447aa1','#243d69','#b6f2da','竹叶飞旋'],
 ['SSR','灯市锦衣',12,120,'#d74448','#862038','#ffdf76','点花灯'],
 ['典藏','月宫捣米官',20,260,'#8069bc','#44347c','#ffdd89','落星光']
]
function mouse(i){
 const [,, , ,coat,edge,gold]=suits[i]
 const circle=(x,y,r,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
 const flower='<g fill="'+gold+'" stroke="'+edge+'" stroke-width="1.5">'+Array.from({length:5},(_,k)=>'<ellipse cy="-7" rx="5" ry="8" transform="rotate('+k*72+')"/>').join('')+circle(0,0,4,'#fe8941')+'</g>'
 const stars='<path fill="'+gold+'" d="M0 -14Q2 -2 12 0Q2 2 0 14Q-2 2 -12 0Q-2 -2 0 -14"/>'
 const extra=[
  '',
  '<path fill="#fff1bf" d="M79 155L141 155L150 207Q110 218 70 207Z"/><path d="M73 202Q110 211 147 202" fill="none" stroke="#e69443"/>',
  '<path d="M81 160Q60 192 13 203L32 188L12 180Q51 175 69 148Z" fill="'+edge+'"/><path d="M73 156L32 191" stroke="'+gold+'"/>',
  '<path fill="'+edge+'" d="M70 152Q51 181 26 194L35 202L26 212Q61 218 86 196L110 166L134 196Q159 218 194 212L185 202L194 194Q169 181 150 152Z"/>'+[51,169].map(x=>'<g transform="translate('+x+' 196) scale(.68)">'+flower+'</g>').join(''),
  [-1,1].map(k=>'<g transform="translate(110 160) scale('+k+' 1)"><path d="M38 -16Q106 -6 99 48Q89 26 75 35Q66 61 37 43Z" fill="#bcacf3"/><path d="M38 8Q73 12 80 32" fill="none" stroke="'+gold+'"/><g transform="translate(69 20) scale(.7)">'+stars+'</g></g>').join('')
 ][i]
 const hat=[
 '<path d="M-42 21Q-38 -9 0 -8Q38 -9 42 21Q0 10 -42 21" fill="'+coat+'"/><path d="M-42 21Q0 10 42 21" stroke="'+edge+'" stroke-width="9"/>'+circle(0,12,7,gold),
 '<path fill="#71963b" d="M-25 5Q-67 -24 -64 11Q-48 20 -25 5"/><g transform="translate(-35 11)">'+flower+'</g><g transform="translate(-51 22) scale(.7)">'+flower+'</g>',
 '<path fill="'+coat+'" d="M36 9Q68 -14 87 7L62 12L79 28L37 20Z"/><path d="M-57 28Q0 -8 57 28L53 13Q0 -19 -53 13Z" fill="'+edge+'"/>'+circle(0,9,8,gold),
 '<path fill="'+edge+'" d="M-49 18Q-34 -26 0 1Q34 -26 49 18L0 10Z"/><g transform="translate(0 5) scale(1.15)">'+flower+'</g>'+[-1,1].map(k=>'<path d="M'+k*46+' 17v25" stroke="#f8ba42"/>'+circle(k*46,44,5,gold)).join(''),
 '<path d="M-42 18L-39 -7L-17 3L0 -19L17 3L39 -7L42 18Q0 6 -42 18Z" fill="'+gold+'"/>'+circle(0,5,9,coat)+stars
 ][i]
 return '<svg class="mdArt md'+i+'" viewBox="0 0 220 232" aria-hidden="true"><g stroke="#743923" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+
 '<ellipse cx="110" cy="220" rx="66" ry="8" fill="#95461833" stroke="none"/>'+
 [-1,1].map(k=>'<ellipse cx="'+(110+35*k)+'" cy="211" rx="20" ry="11" fill="#ffdab0"/>').join('')+
 '<path fill="'+coat+'" d="M66 130Q38 150 32 187L54 194L49 205Q110 224 171 205L166 194L188 187Q182 150 154 130Z"/>'+
 '<path d="M71 145L129 206M149 145L90 207" stroke="'+edge+'" stroke-width="16"/><path d="M71 145L129 206M149 145L90 207" stroke="'+gold+'" stroke-width="5"/>'+
 '<path d="M51 191Q110 207 169 191" stroke="'+edge+'" stroke-width="12"/><g transform="translate(110 198) scale(.76)">'+(i===4?stars:flower)+'</g>'+
 extra+'<g class="mdFace">'+[-1,1].map(k=>'<g transform="translate('+(110+61*k)+' 54)">'+circle(0,0,30,'#edaa58')+circle(0,1,18,'#ffab92')+'</g>').join('')+
 '<path fill="#f3af60" d="M27 95C29 3 191 3 193 95C231 163 142 167 110 164C78 167 -11 163 27 95Z"/>'+
 '<path fill="#ffe2a2" stroke="none" d="M38 72Q73 14 155 46Q78 27 38 72"/>'+
 '<path fill="#fff1d8" stroke="none" d="M28 109Q39 83 75 104Q110 73 145 104Q181 83 192 109C218 157 141 165 110 162C79 165 2 157 28 109"/>'+
 '<g transform="translate(110 30)">'+hat+'</g>'+
 [-1,1].map(k=>'<g transform="translate('+(110+k*38)+' 96)"><g class="mdEye">'+circle(0,0,13,'#52271c')+'<g stroke="none">'+circle(-4,-5,5,'white')+circle(4,6,3,'#e79a61')+'</g></g><ellipse cx="'+k*20+'" cy="23" rx="15" ry="9" stroke="none" fill="#ffaca0"/><path d="M-6 -22l9 -2" stroke-width="3"/></g>').join('')+
 '<path fill="#fff" d="M102 118h16v10q-8 6 -16 0Z" stroke-width="2"/><path d="M94 114Q100 124 110 114Q120 124 126 114" fill="none"/><path d="M105 107Q110 104 115 107L110 111Z" fill="#863c2c"/>'+
 '<g transform="translate(54 131) rotate(34)" stroke="#dcad73" stroke-width="1.5"><ellipse rx="5" ry="10" fill="#fffef1"/></g></g>'+
 [-1,1].map(k=>'<g transform="translate('+(110+42*k)+' 172)"><ellipse class="mdPaw" rx="16" ry="13" fill="#ffe6c1"/></g>').join('')+'</g></svg>'
}
window.midoShop=api=>{
 const {s,nat,save,head,popup,heading,main,tool,hide,react,sfx,note,obstacles,targets,names,left,collectOrder,route,challenge,refresh,shot}=api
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
 function paint(){
  button.hidden=api.mode()!==0&&!(api.mode()===3&&m.joined)
  button.textContent=api.mode()===3?'米兜衣箱 ›':'铺务 ›'
  sign.dataset.rank=m.level
  const ready=m.charge===3&&!m.used
  const status=!m.joined?'遇见米兜':m.job!=='help'?jobNames[m.job]:m.used?'已帮忙':ready?'来帮忙！':('米兜 '+m.charge+'/3')
  buddy.hidden=api.mode()!==0||s.orders<5
  buddy.className=(ready||!m.joined?'mdReady ':'')+(left()<=3?'mdWorry':'')
  buddy.innerHTML=mouse(m.wear)+'<b>'+status+'</b>'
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
 function shop(msg=''){
  if(busy())return note('等这一手消完再安排吧')
  if(!m.joined&&s.orders>=5)return meet()
  const cost=[90,200][m.level],need=[5,15][m.level]
  panel(heading(['街边小摊','半两米铺','桃花食坊'][m.level])+
   '<small>掌柜 · 桃夭　｜　账上 '+s.coins+' 文</small>'+
   (msg?'<p class="quote">'+msg+'</p>':'')+
   (m.photo?'<button id="mdFrame" aria-label="取下合照">'+duo()+'</button>':'')+
   (m.joined?'<div class="mdStaff">'+mouse(m.wear)+'<div><b>米兜 · '+jobNames[m.job]+'　♥ '+m.bond+'</b><br>'+suits[m.wear][1]+' · '+m.owned.length+'/5 套<br>'+tool('mdCloset','伙计衣橱 ›')+'</div></div>'+
   '<div class="mdJobs">'+Object.entries(jobNames).map(([k,v])=>'<button data-post="'+k+'" aria-pressed="'+(m.job===k)+'">'+v+'</button>').join('')+'</div>'+
   '<p>随行帮忙清障或补货，守柜每单多收 '+due()+' 文。休息时暂停积累好感。</p>':'<p class="quote">米缸旁有几枚小脚印……<br>通过第 5 关，看看是谁来了。</p>')+
   '<b>本单加赏 · '+(5+m.level*2)+' 文</b><div class="mdJobs">'+['flower','fast'].map((k,i)=>'<button data-plan="'+k+'" aria-pressed="'+(m.plan===k)+'">'+(i?'取得步数星':'采齐桃花')+'</button>').join('')+'</div>'+
   '<small>'+(locked()?'本单已开工，下一单可重新安排':'开工前可改排班和加赏目标')+'</small>'+
   (cost?'<p>'+tool('mdExpand','扩建至'+['半两米铺','桃花食坊'][m.level]+' · '+cost+' 文')+'</p><small>交满 '+need+' 单可扩建，守柜 +3 文，加赏 +2 文</small>':'<p>食坊已开张，街坊都来捧场啦！</p>')+
   buttons(main('mdBack','继续经营')))
  bind('mdFrame',()=>{m.photo=false;commit();shop('收好合照啦，可以在桂花跑堂衣装页重新挂上。')})
  bind('mdBack',hide);bind('mdCloset',()=>closet())
  bind('mdExpand',()=>{
   if(s.orders<need||s.coins<cost)return shop(s.orders<need?'还要交 '+(need-s.orders)+' 单':'还差 '+(cost-s.coins)+' 文')
   s.coins-=cost;m.level++;commit();head();shop('新招牌挂好啦，守柜和加赏收入提高了。')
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
 return {paint,turn,finish,reset,after(){bind('mdMeet',meet)}}
}
})()
