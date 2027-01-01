// 点心柜与托盘。库存只放还没上桌、没有装船的完整成品。
;window.snackCounter=(()=>{
 'use strict'
 const {products,menu,price,stock,total,take,put,complete,names}=window.pastry
 const $=q=>document.querySelector(q)
 // 库存代替了一整份堂食单。保留店铺的基础餐费，再收自制成品的价格。
 const timePrice=(s,k)=>12+s.mido.level*2+price(k)
 const label=k=>k==='cake'?'桃花糕':names[k]
 const waiting=(s,k)=>s.dining.seats.filter(t=>t.snack===k).length
 const owned=(s,k)=>stock(s,k)>0
 const illustration=(shot,k,qty)=>shot(k)+'<b>'+label(k)+'</b><small>余 '+qty+'</small>'
 const handoff=(main,tool)=>'<div class="buttons">'+main('mgShop','回米铺')+tool('mgShip','接外送')+'</div>'
 function kitchen({s,shot,heading,popup,hide,main,tool,head,save,pay,sfx,spark,engine,go,book,track,milestones,ledger,lesson}){
  const data=s.sweets
  const refresh=()=>{head();engine().refreshSupply()}
  const switches=()=>'<div class="snModes"><div role="group" aria-label="合好以后">'+
   '<button id="mgSell" aria-pressed="'+!data.keep+'">直接卖</button><button id="mgKeep" aria-pressed="'+data.keep+'">先存柜</button></div>'+
   '<button id="mgCabinet">点心柜 · '+total(s)+' ›</button></div>'
  function bindBook(){
   $('#mgCabinet').onclick=()=>cabinet()
   for(const k of ['mgSell','mgKeep'])$('#'+k).onclick=()=>{
    data.keep=k==='mgKeep'
    save();sfx('tap');refresh()
    $('#mgSell').setAttribute('aria-pressed',String(!data.keep))
    $('#mgKeep').setAttribute('aria-pressed',String(data.keep))
    $('#snModeText').textContent=modeText()
   }
  }
  const modeText=()=>data.keep?'合好先收起，堂食或外送后收钱':'合好直接收钱，想留着上菜可选「先存柜」'
  function headBar(dock){
   return '<div class="snBar"><button id="snCabinet" class="feature" aria-label="点心柜，'+total(s)+' 份，'+(data.keep?'先存柜':'直接卖')+'" aria-pressed="'+data.keep+'">'+
    '点心柜 · '+total(s)+' ›</button>'+dock+'</div>'
  }
  function bindHead(){$('#snCabinet').onclick=()=>cabinet()}
  function bindTravel(){
   $('#mgShop').onclick=()=>{hide();go(8,{fromCabinet:true})}
   $('#mgShip').onclick=()=>window.delivery.open()
  }
  function store(k){
   put(s,k)
   if(k==='cake')lesson.stored()
   $('#recipe .mgNew')?.remove()
   save();refresh();spark();sfx('win')
   const ticket=s.ferry.order===k&&!s.ferry.sailing
   popup(heading(label(k)+'已入柜')+'<section class="snBox">'+
    '<div class="snHero">'+shot(k)+'<b>柜中 ×'+stock(s,k)+'</b></div>'+
    '<p>'+(ticket?'有一份外送在等你，去码头确认装船吧。':'先存好，等客人点单再端上桌。')+'</p>'+
    '<div class="snPrices">堂食 '+timePrice(s,k)+' 文　·　外送 '+(price(k)+4)+' 文</div>'+
    (k!=='cake'&&[3,6].includes(pastry.variety(s))?milestones(pastry.variety(s)):'')+
    handoff(main,tool)+'<button id="mgContinue">继续合成 ›</button></section>')
   bindTravel()
   $('#mgContinue').onclick=hide
   if($('#mgReward'))$('#mgReward').onclick=ledger
  }
  function cabinet(selected,report=''){
   const k=selected||products.find(v=>owned(s,v))||data.focus
   const n=stock(s,k),tray=waiting(s,k),ship=s.ferry.packed===k
   const cards=products.map(item=>'<button data-sn-stock="'+item+'" aria-pressed="'+(k===item)+'" class="'+(owned(s,item)?'':'snEmpty')+'">'+
    illustration(shot,item,stock(s,item))+'</button>').join('')
   popup(heading('点心柜 · '+total(s)+' 份')+'<section class="snBox">'+
    '<p class="snLead">'+(report||'点一份看去向，装盘或装船时才会扣库存。')+'</p>'+
    '<div class="snGrid">'+cards+'<button id="snRecipes">'+shot('book')+'<b>换食谱</b><small>选出品方式</small></button></div>'+
    '<div class="snCard"><b>'+label(k)+' · 余 '+n+' 份'+(tray?'　桌上 '+tray:'')+(ship?'　船上 1':'')+'</b>'+
    '<div>堂食 '+timePrice(s,k)+' 文　外送 '+(price(k)+4)+' 文</div>'+
    '<div class="buttons"><button class="soft" id="snCash" '+(n?'':'disabled')+'>卖 1 份 · '+price(k)+' 文</button>'+main('snMake','合成入柜')+'</div></div>'+
    handoff(main,tool)+'<button id="snBack">回到后厨 ›</button></section>')
   for(const b of document.querySelectorAll('[data-sn-stock]'))b.onclick=()=>cabinet(b.dataset.snStock)
   $('#snRecipes').onclick=book
   $('#snBack').onclick=hide
   $('#snMake').onclick=()=>{data.keep=true;track(k)}
   $('#snCash').onclick=()=>{
    const guest=k==='cake'?window.alley.cake(s.cakes).name:window.alley.neighbors[menu[k].who][0]
    popup(heading('卖一份'+label(k)+'？')+'<div class="gift">'+shot(k)+'</div><p>交给'+guest+'收 '+price(k)+' 文，柜里将剩 '+(n-1)+' 份。</p>'+
     '<div class="buttons">'+tool('snCancel','不卖了')+main('snConfirm','确认卖出')+'</div>')
    $('#snCancel').onclick=()=>cabinet(k)
    $('#snConfirm').onclick=e=>{
     if(!e.currentTarget.isConnected||!take(s,k))return
     complete(s,k);pay(price(k));refresh();sfx('win')
     cabinet(k,guest+'收下了'+label(k)+' · 收入 '+price(k)+' 文')
    }
   }
   bindTravel()
  }
  return {headBar,bindHead,switches,modeText,bindBook,store,cabinet}
 }

 // 常规订单保留原菜号。另选点心时只把这一份放上托盘，退回后仍能按原单备料。
 const recipe=k=>k==='cake'?0:menu[k].plate
 const food=t=>t.snack?label(t.snack):specials.menu[t.recipe][0]
 function plate(t){
  if(t.snack==='iced'){
   return '<svg class="dnPlate" viewBox="0 0 96 96" aria-hidden="true"><image width="96" height="96" href="'+window.fillingArt.peachTea+'"/></svg>'
  }
  return window.diningPlate(t.snack?recipe(t.snack):t.recipe)
 }
 function dining({s,shot,popup,heading,hide,guestName,seatName,offer,plateOrder,cook,undo}){
  const available=t=>{
   const wish=offer(t).recipe
   const rank=k=>recipe(k)===wish?3:menu[k]?.who===t.guest?2:specials.likes(t.guest,recipe(k))?1:0
   return products.filter(k=>owned(s,k)).sort((a,b)=>rank(b)-rank(a))
  }
  function request(v,chosen){
   if(v.phase!=='order')return
   const t=v.t,list=available(t),k=chosen||list[0]
   if(!k)return
   const d=s.dining,i=d.seats.indexOf(t),guest=guestName(t)
   const current=()=>d.active===i&&d.seats[i]===t&&v.phase==='order'
   const quote=recipe(k)===offer(t).recipe?'有现成的'+label(k)+'，正好不用等啦！':
    menu[k]?.who===t.guest?'今天想换换口味，来份'+label(k)+'吧。':'那就尝尝掌柜做的'+label(k)+'吧！'
   popup(heading((d.seats.length>1?seatName(i)+' · ':'')+guest+'点单')+'<section class="snBox">'+
    '<div class="snWish"><span class="visitor">'+window.portraits[t.guest]+'</span><b>'+quote+'</b></div>'+
    (list.length===1?'<div class="snHero">'+shot(k)+'<b>余 '+stock(s,k)+' 份</b></div>':
     '<div class="snGrid">'+list.map(key=>'<button data-sn-serve="'+key+'" aria-pressed="'+(key===k)+'">'+illustration(shot,key,stock(s,key))+'</button>').join('')+'</div>')+
    '<div class="snPrices">'+label(k)+' · 结账收 '+timePrice(s,k)+' 文 · 好感 +1</div>'+
    '<p class="snLead">取 1 份替代原单，送出前可放回柜里。</p>'+
    '<button class="primary" id="snPlate">摆上托盘</button>'+
    '<button id="snFresh">照原单现做'+food(offer(t))+' ›</button></section>')
   for(const b of document.querySelectorAll('[data-sn-serve]'))b.onclick=()=>{if(current())request(v,b.dataset.snServe)}
   $('#snFresh').onclick=()=>{if(current()){hide();cook(v)}}
   $('#snPlate').onclick=e=>{
    if(!e.currentTarget.isConnected||!current()||!take(s,k))return
    hide();plateOrder(v,k)
   }
  }
  function hint(v,node){
   const t=v.t,k=v.phase==='order'?available(t)[0]:null
   const back=v.phase==='ready'&&t.snack
   const key=k?'order-'+k+'-'+stock(s,k):back?'back-'+t.snack:''
   const old=node.querySelector('.snChoice')
   if(old?.dataset.key===key)return
   old?.remove()
   if(!key)return
   const b=document.createElement('button')
   b.className='snChoice';b.dataset.key=key
   if(k){
    b.id='dnSnack'
    b.innerHTML=shot(k)+(recipe(k)===offer(t).recipe?'取':'想尝')+label(k)+' ›'
    b.onclick=()=>request(v)
   }else{
    b.id='snUndo';b.textContent='放回点心柜'
    b.onclick=()=>{if(v.phase==='ready'&&v.t.snack&&s.dining.seats[s.dining.active]===t)undo(v)}
   }
   node.append(b)
  }
  return {request,hint}
 }
 return {kitchen,dining,food,plate,recipe,timePrice}
})()
