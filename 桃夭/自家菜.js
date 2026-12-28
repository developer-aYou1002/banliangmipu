// 自家菜是随主菜送出的可选小碟。只扣菜篮、鱼篓，不动图鉴与钓鱼成就。
;window.freshKitchen=(()=>{
 'use strict'
 const garden=['rice','leaf','yam'],fish=['carp','blue','shrimp','pink']
 const items={
  rice:['稻穗','竹叶小饭团'],leaf:['翠叶','翡翠拌青蔬'],yam:['紫薯','蜜烤紫薯'],
  carp:['金锦鲤','锦鲤放流礼'],blue:['青鱼','葱香鱼片'],shrimp:['大虾','盐水鲜虾'],pink:['粉兰寿','兰寿放流礼']
 }
 const valid=k=>garden.includes(k)||fish.includes(k)
 const natural=n=>Number.isSafeInteger(n)&&n>=0?n:0
 function init(s){
  const old=s.creel
  s.creel=Object.fromEntries(fish.map(k=>[k,natural(old?.[k])]))
 }
 const bag=(s,k)=>garden.includes(k)?s.farm?.produce:s.creel
 const stock=(s,k)=>valid(k)?natural(bag(s,k)?.[k]):0
 const total=s=>fish.reduce((n,k)=>n+stock(s,k),0)
 const bonus=t=>garden.includes(t.fresh)?4:fish.includes(t.fresh)?6:0
 const title=t=>t.ice?window.shaveIce.title(t.fresh):valid(t.fresh)?items[t.fresh][1]:''
 function land(s,k){
  if(!fish.includes(k)||stock(s,k)>=Number.MAX_SAFE_INTEGER)return false
  s.creel[k]=stock(s,k)+1
  return true
 }
 // 引用与备料步骤均吻合，才能提交。切桌、结账、重复点击不会影响另一份单据。
 const available=(s,t)=>t?.step===2&&s.dining?.seats?.[s.dining.active]===t
 function place(s,t,k){
  if(!available(s,t)||t.fresh||!stock(s,k))return false
  bag(s,k)[k]--
  t.fresh=k
  return true
 }
 function undo(s,t){
  if(!available(s,t)||!valid(t.fresh))return false
  const k=t.fresh,n=stock(s,k)
  if(n>=Number.MAX_SAFE_INTEGER)return false
  bag(s,k)[k]=n+1
  delete t.ice;t.fresh=''
  return true
 }
 function mount({s,shot,heading,popup,hide,save,sfx,draw,go,menu}){
  const view=t=>t.ice?window.shaveIce.cup(t.fresh):shot(t.fresh,title(t))
  const offer=t=>(t.ice?view(t):shot(t.fresh||'basket'))+(t.fresh?'已加菜':'加菜')
  function mark(node,t){
   const dish=node.querySelector('.dnDish'),prev=dish.querySelector('.frSide')
   if(!t.fresh||prev?.dataset.freshKey!==t.fresh)prev?.remove()
   if(bonus(t)&&prev?.dataset.freshKey!==t.fresh){
    dish.insertAdjacentHTML('beforeend','<span class="frSide" data-fresh-key="'+t.fresh+'">'+view(t)+'</span>')
   }
  }
  function voice(t,phase){
   if(phase==='prep')return bonus(t)?title(t)+' +'+bonus(t)+' 文 · 点已加菜可退':'普通备料免费，想加菜可点下方'
   if(phase==='bill'&&bonus(t))return '含'+title(t)+' '+bonus(t)+' 文'
   return ''
  }
  function open(){
   const d=s.dining,t=d.seats[d.active]
   if(!available(s,t))return
   const guest=window.alley.neighbors[t.guest][0],sig=(d.seats.length===2?(d.active?'右桌':'左桌')+' · ':'')+guest+'的'+menu[t.recipe][0]
   const held=!!t.fresh
   const row=(keys,name,extra,id,link)=>'<div class="frSource"><b>'+name+' · 加收 '+extra+' 文</b><button id="'+id+'">'+link+' ›</button></div><div class="frShelf">'+keys.map(k=>{
    const amount=stock(s,k)
    return '<button data-fresh="'+k+'" aria-pressed="false" '+(amount?'':'disabled')+'>'+shot(k)+'<span>'+items[k][0]+'</span><small>余 '+amount+'</small></button>'
   }).join('')+'</div>'
   popup('<section id="frMeal">'+heading(held?'已添一份':'自家加菜')+
    '<div class="frFor">'+sig+'</div>'+
    (held?'<div class="frAdded">'+view(t)+'</div>':
      row(garden,'菜篮',4,'frGrow','去菜园')+row(fish,'鱼篓',6,'frCatch','去钓鱼'))+
    '<div id="frIce"></div><div id="frQuote" role="status"></div>'+
    '<div class="buttons"><button id="frBack" class="soft">继续备料</button><button id="frOK" class="primary" disabled>'+(held?'撤销并退回':'确认加菜')+'</button></div></section>')
   const panel=document.getElementById('frMeal'),find=q=>panel.querySelector(q)
   const quote=find('#frQuote'),submit=find('#frOK')
   let choice='',delegate=null
   function explain(k){
    const amount=stock(s,k),source=garden.includes(k)?'菜篮':'鱼篓'
    const result=held?'已取 1，余 '+amount:amount+' → '+(amount-1)
    quote.innerHTML='<b>'+(held?title(t):items[k][1])+' · 结账 +'+bonus({fresh:k})+' 文</b><small>'+source+' · '+items[k][0]+' '+result+'</small><small>'+
      (held?'撤销后退回 1 份，取消加收。':k==='pink'||k==='carp'?'取出一尾，随客人赏鱼后放归小河。':'取一份配餐，开火前可以退回。')+'</small>'
    submit.disabled=false
   }
   if(held)explain(t.fresh)
   else{
    const buttons=panel.querySelectorAll('[data-fresh]')
    const empty=![...buttons].some(btn=>!btn.disabled)
    quote.innerHTML='<b>'+(empty?'还没有自家食材':'任选一份，确认后才取用')+'</b><small>'+
     (empty?'收菜或钓鱼后可加菜，回来仍能续单。':'不加菜也能照常做出三星餐点。')+'</small><small>普通备料免费</small>'
    for(const btn of buttons)btn.onclick=()=>{
     delegate=null;submit.textContent='确认加菜';choice=btn.dataset.fresh
     for(const option of buttons)option.setAttribute('aria-pressed',String(btn===option))
     sfx('tap');explain(choice)
     const box=find('#frIce')
     box.replaceChildren()
     if(!garden.includes(choice)||!s.stalls?.rows[1]?.n)return
     const selected=choice
     window.shaveIce.offer({box,s,selected,heading,hide,popup,open,preview(commit){
      delegate=commit;submit.textContent='确认代刨'
      quote.querySelector('b').textContent=window.shaveIce.title(selected)+' · 结账 +4 文'
      quote.lastElementChild.textContent='开火前可撤回。再点上方食材可改回小碟。'
     },send(auto){
      if(!available(s,t)||t.fresh||!place(s,t,selected))return open()
      t.ice=true;save();hide();draw();sfx('pop')
      window.shaveIce.deliver(s,selected,auto)
     }})
    }
    find('#frGrow').onclick=()=>{hide();go(7,{meal:{guest:t.guest,label:sig}})}
    find('#frCatch').onclick=()=>{hide();go(2,{fishingForMeal:true})}
   }
   find('#frBack').onclick=hide
   submit.onclick=()=>{
    if(!panel.isConnected||submit.disabled)return
    submit.disabled=true
    if(delegate)return delegate()
    if(held?undo(s,t):place(s,t,choice)){
     save();hide();draw();sfx(held?'tap':'pop')
    }else quote.textContent='这份订单或库存已有变化，请回到备料重新查看。'
   }
  }
  return {open,offer,mark,voice}
 }
 return {init,land,stock,total,bonus,title,valid,place,undo,mount}
})()

// 练习使用样品，堂食用原加菜逻辑确认扣料。刨冰过程不改变订单。
;window.shaveIce=(()=>{
 const keys=['rice','leaf','yam'],names=['甜米雪','翠叶冰饮','紫薯雪山']
 const title=k=>names[keys.indexOf(k)]
 function cup(k){
  const n=keys.indexOf(k),fill=['#ffe598','#a2e2ae','#e3bbf7'][n]
  return '<svg class="iceCup" role="img" aria-label="'+title(k)+'" viewBox="0 0 72 74" stroke="#723d25" stroke-width="2.5" stroke-linejoin="round"><path fill="#b1e0de" d="M30 53h12v11l12 4v3H18v-3l12-4Z"/><path d="M10 32Q3 23 15 21Q14 11 24 13Q36 -1 45 11Q59 10 57 21Q70 24 63 32Z" fill="'+fill+'"/><path fill="#fff8dd" d="M4 31H68Q64 59 36 59T4 31Z"/><path fill="'+fill+'" stroke="none" d="M11 36H61Q54 54 36 54T11 36Z"/><path fill="#fff" stroke="none" d="M14 25Q26 11 43 17Q31 19 14 25ZM16 38h7l5 9-7-3Z"/><circle cx="36" cy="9" r="7" fill="#df5d49"/><path d="M41 6q7-6 14-2q-2 9-14 5Z" fill="#93c366"/></svg>'
 }
 function offer({box,s,selected:k,heading,hide,popup,open,preview,send}){
  const r=s.stalls.rows[1],level=keys.indexOf(k)+1
  if(r.n<level){box.innerHTML='<small>刨冰摊第 '+level+' 杯学会'+title(k)+'</small>';return}
  const auto=r.joined&&!r.rest
  box.innerHTML='<div class="iceOffer">'+cup(k)+'<span>改做'+title(k)+'<small>用 1 份 · 仍收 4 文</small></span><button id="iceHand">自己刨</button>'+(auto?'<button id="iceAuto">请冰啵刨</button>':'')+'</div>'
  if(auto)box.querySelector('#iceAuto').onclick=()=>{
   if(box.isConnected&&r.joined&&!r.rest){
    box.querySelector('#iceAuto').textContent='冰啵 ✓'
    preview(()=>send(true))
   }
  }
  box.querySelector('#iceHand').onclick=()=>{
   let active=true,root
   popup(heading(title(k))+'<div id="iceCounter"></div><small>做好后替换小碟，取 1 份，结账加 4 文。</small><button class="alText" id="iceQuit">先不做，不扣料</button>',()=>{active=false;root?.replaceChildren()})
   root=document.querySelector('#iceCounter')
   document.querySelector('#iceQuit').onclick=open
   window.iceGame({root,level,slow:s.slow,save(){},onWin(){if(active)send(false)}})
  }
 }
 function deliver(s,k,auto){
  const room=document.querySelector('#dining .dnRoom')
  if(!room)return
  room.querySelector('.iceVisit')?.remove()
  const n=keys.indexOf(k)
  room.insertAdjacentHTML('beforeend','<div aria-live="polite" class="iceVisit iv'+n+'">'+(auto?window.alleyBook.avatar(2):'<img src="'+ART['suit'+s.suit]+'">')+cup(k)+'<span>'+title(k)+'好了！</span></div>')
  const el=room.querySelector('.iceVisit');setTimeout(()=>el.remove(),2050)
 }
 return {title,names,cup,offer,deliver}
})()
