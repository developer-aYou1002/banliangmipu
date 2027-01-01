// 百味后厨。配方只决定提示和买家，盘里的两份食材才决定实际出品。
;window.pastry=(()=>{
 'use strict'
 const raw={
  leaf:{name:'茶叶',cost:3,paste:'teaDust',title:'茶粉'},
  yam:{name:'紫薯',cost:4,paste:'yamMash',title:'紫薯泥'},
  berry:{name:'樱桃',cost:4,paste:'rubyJam',title:'樱桃酱'},
  peach:{name:'蜜桃',cost:5,paste:'peachJam',title:'蜜桃酱'}
 }
 const menu={
  green:{name:'青团',pair:['teaDust','flour'],price:9,plate:1,who:1,wish:'我想带着青团去踏青，要有刚摘下来的茶香。',reply:'刚好和我今天扎的花束一个颜色！'},
  violet:{name:'紫薯糕',pair:['yamMash','flour'],price:10,plate:2,who:0,wish:'绣坊歇午，想切一块软软的紫薯糕。',reply:'一层紫，一层白，我要把这花样绣到围裙上。'},
  cherry:{name:'红果团',pair:['rubyJam','flour'],price:10,plate:4,who:3,wish:'给我串起来吧，路上还能腾出一只手送信。',reply:'送到巷尾，竹签上就剩最后一颗了。'},
  blossom:{name:'桃花酿丸',pair:['peachJam','mochi'],price:16,plate:6,who:2,wish:'等末班船靠岸，想喝一碗带桂花香的甜汤。',reply:'船一晃，小丸子也跟着划起了船！'},
  swirl:{name:'红果薯泥',pair:['rubyJam','yamMash'],price:10,plate:8,who:0,wish:'外孙女爱吃酸甜的，能给紫薯泥淋上樱桃酱吗？',reply:'她把最红的那一勺留给了我。'},
  iced:{name:'蜜桃冰茶',pair:['peachJam','teaDust'],price:10,who:1,wish:'搬完花盆热得慌，来杯冰茶，多搁点桃子！',reply:'杯壁上的小水珠，够浇一颗小花籽了。'}
 }
 const flavors=Object.keys(raw),dishes=Object.keys(menu)
 const next={rice:'bag',bag:'flour',flour:'mochi',mochi:'cake'}
 const names={rice:'稻穗',bag:'米袋',flour:'米粉',mochi:'桂花糕',cake:'桃花糕笼'}
 const base={}
 for(const k of flavors){
  const {name,paste,title}=raw[k]
  next[k]=paste;base[paste]=k;names[k]=name;names[paste]=title
 }
 for(const k of dishes)names[k]=menu[k].name
 const owns=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k)
 const valid=k=>k===null||owns(next,k)||owns(base,k)
 function result(a,b){
  if(!a||!b)return null
  if(a===b)return next[a]||null
  return dishes.find(k=>menu[k].pair.includes(a)&&menu[k].pair.includes(b))||null
 }
 const products=['cake',...dishes]
 const natural=n=>Number.isSafeInteger(n)&&n>0?n:0
 const stock=(s,k)=>products.includes(k)?s.sweets.stock[k]:0
 const price=k=>k==='cake'?20:menu[k].price
 const total=s=>products.reduce((n,k)=>n+stock(s,k),0)
 // 取出后先记在当前桌或船上，到结账或送达才记客人的好感。与调用方的单据一次存档。
 function take(s,k){
  if(!stock(s,k))return false
  s.sweets.stock[k]--
  return true
 }
 function put(s,k){
  if(!products.includes(k))return false
  s.sweets.stock[k]++
  return true
 }
 function complete(s,k){
  if(k==='cake')s.cakes++
  else s.sweets.sold[k]++
 }
 function dine(s,k,guest){
  s.sweets.served[k]++
  s.sweets.guests[guest]++
 }
 const cakes=s=>s.cakes+stock(s,'cake')+s.sweets.served.cake+
  (s.dining?.seats?.filter(t=>t.snack==='cake').length||0)+Number(s.ferry?.packed==='cake')
 function init(s,art){
  Object.assign(art,window.fillingArt)
  for(const k of dishes){
   const id=menu[k].plate
   art[k]=id?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(window.diningPlate(id)):art.peachTea
  }
  const old=s.sweets
  const counts=(group,keys=products)=>Object.fromEntries(keys.map(k=>[k,natural(old?.[group]?.[k])]))
  const stock=counts('stock'),served=counts('served'),sold=counts('sold',dishes),made=counts('made',dishes)
  // 1.56 没有库存，旧销量就是当时的制作次数。提货、退回或再次卖出均不算新制作。
  for(const k of dishes)made[k]=Math.max(made[k],sold[k]+stock[k]+served[k])
  s.sweets={focus:owns(menu,old?.focus)?old.focus:'cake',keep:old?.keep===true,
   sold,made,stock,served,guests:Array.from({length:4},(_,i)=>natural(old?.guests?.[i]))}
 }
 const variety=s=>dishes.filter(k=>(s.sweets.made||s.sweets.sold)[k]).length
 const delivered=(s,id)=>dishes.reduce((n,k)=>n+(menu[k].who===id?s.sweets?.sold?.[k]||0:0),s.sweets?.guests?.[id]||0)
 const customer=k=>{
  const {who,wish}=menu[k]
  return {id:who,wish,name:alley.neighbors[who][0],face:window.portraits[who]}
 }

 function kitchen({s,shot,icon,heading,popup,hide,main,tool,head,save,pay,sfx,spark,note,lesson,engine,reward,ledger,go}){
  const $=q=>document.querySelector(q)
  const data=s.sweets
  const pantry=window.snackCounter.kitchen({s,shot,heading,popup,hide,main,tool,head,save,pay,sfx,spark,note,engine,go,book,track,milestones,ledger,lesson})
  const thumbnail=k=>shot(k,names[k])
  const title=k=>'<h2><button id="mgMenu" aria-label="换食谱，当前'+names[k]+'">'+shot(k)+names[k]+' <span>›</span></button></h2>'
  function order(){
   const k=data.focus,d=menu[k]
   return (d?alley.badge(customer(k),data.keep?'备货':d.price+' 文')+title(k)+'<p id="mgGuide">'+d.pair.map(v=>names[v]).join('＋')+'</p>':
    alley.badge(alley.cake(s.cakes),s.ferry.armed?'外送':data.keep?'备货':'预订')+title('cake')+'<p>'+(s.ferry.armed?'已预留':data.keep?'合好入柜':window.cook.pair()?'整笼20 · 分装24文':'每笼 20 文')+' · 稻穗 1 文</p>')
  }
  function track(k){
   data.focus=k
   hide();save();lesson.enter(1);head();engine().refreshLesson()
  }
  function steps(k){
   if(k==='cake')return '稻穗 → 米袋 → 米粉 → 桂花糕 → 桃花糕。每步合两份相同食材。'
   return menu[k].pair.map(v=>base[v]?names[base[v]]+' ×2 制成'+names[v]:v==='mochi'?'两份米粉做桂花糕':'两只米袋磨米粉').join('，')+'，最后把两样合在一起。'
  }
  function letter(){
   const k=data.focus,d=menu[k],guest=customer(k)
   popup(alley.face(guest)+heading(guest.name+'的'+d.name)+'<p class="quote">「'+guest.wish+'」</p>'+
    '<div class="mgFormula">'+d.pair.map(thumbnail).join('＋')+' → '+thumbnail(k)+'</div><p>'+steps(k)+'</p>'+
    '<p class="muted">'+(data.keep?'先存柜，堂食或外送后再收款':'合好自动送达 · '+d.price+' 文 · 好感 +1')+'</p><div class="buttons">'+tool('mgBook','换食谱')+main('backOrder','继续做')+'</div>')
   $('#backOrder').onclick=hide;$('#mgBook').onclick=book
  }
  function milestones(n){
   const ready=reward()
   if(ready)return '<button id="mgReward" class="mgMilestone">新品 '+n+'/6　·　去手账领 '+ready+' 文 ›</button>'
   return '<div class="mgMilestone">新品 '+n+'/6　·　'+(n<3?'做出 3 种领 12 文':n<6?'做齐 6 种再领 24 文':'百味掌柜 · 已集齐')+'</div>'
  }
  function book(){
   const n=variety(s)
   const cards=['cake',...dishes].map(k=>{
    const d=menu[k],count=d?data.made[k]:cakes(s)
    return '<button data-dish="'+k+'" aria-pressed="'+(k===data.focus)+'">'+shot(k)+
     '<b>'+names[k]+'</b><strong>'+(d?d.price:20)+' 文</strong><small>'+
     (d?d.pair.map(v=>names[v]).join(' ＋ '):'桂花糕 × 2')+'</small>'+(stock(s,k)?'<i class="snCount">余 '+stock(s,k)+'</i>':count?'<i>✓ '+count+'</i>':'')+'</button>'
   }).join('')
   popup(heading('百味食谱')+'<section class="mgBook">'+pantry.switches()+'<p id="snModeText">'+pantry.modeText()+'</p>'+
    '<div class="mgList">'+cards+'</div>'+
    milestones(n)+
    (s.pound.done&&window.poundFromBoard?tool('pdRecipe','选稻穗做糍粑'):'')+
    '<details><summary>取料、合成与外送</summary><p>点两格或拖到一起。新鲜配料每份有两件，先合成馅料，再按食谱配对。点桃夭暂存食材，取出也能合。换菜不花钱。选「先存柜」后，合好不收钱，等堂食结账、外送送达或从柜中卖出才收钱。</p>'+
    '<p>'+steps('cake')+'每束稻穗 1 文，消消乐交单送两次米袋。桃花糕从头做花 16 文，整笼卖 20 文，有小窗单可分装卖 24 文。已答应外送的下一笼会先留给码头。</p></details>'+
    main('ok','回到后厨')+'</section>')
   pantry.bindBook()
   for(const b of document.querySelectorAll('[data-dish]'))b.onclick=()=>track(b.dataset.dish)
   if($('#pdRecipe'))$('#pdRecipe').onclick=()=>window.poundFromBoard(book,engine().selectedRice(),()=>engine().refreshLesson())
   if($('#mgReward'))$('#mgReward').onclick=ledger
   $('#ok').onclick=hide
  }
  function sell(k){
   const d=menu[k],guest=customer(k),first=!data.sold[k]
   data.made[k]++
   if(data.keep)return pantry.store(k)
   complete(s,k)
   $('#recipe .mgNew')?.remove()
   pay(d.price);head();engine().refreshSupply();spark();sfx('win')
   if(!first)return note(guest.name+'收下'+d.name+' · +'+d.price+' 文 · 好感 +1')
   const n=variety(s)
   popup(heading('新味道 · '+d.name)+'<section class="mgFirst"><div>'+shot(k)+'</div>'+
    '<b>'+guest.name+'收到了 · '+icon('coin')+' +'+d.price+' 文 · 好感 +1</b>'+
    '<p class="quote">「'+d.reply+'」</p>'+milestones(n)+
    '<div class="buttons">'+tool('mgBook','换道试试')+main('mgAgain','继续合成')+'</div></section>')
   if($('#mgReward'))$('#mgReward').onclick=ledger
   $('#mgAgain').onclick=hide;$('#mgBook').onclick=book
  }

  // 每个口味同时做一批。还没用完时，点配料格会定位现货，不会再扣一次钱。
  function shelf(take){
   const bar=document.createElement('section')
   bar.id='mgShelf';bar.setAttribute('aria-label','配料铺，每次取两件')
   bar.innerHTML=flavors.map(k=>'<button data-buy="'+k+'">'+shot(k)+'<span>'+names[k]+'<small></small></span></button>').join('')
   $('#tray').before(bar)
   for(const b of bar.children)b.onclick=()=>{
    const k=b.dataset.buy
    if(k!=='yam'||!s.farm.produce.yam||b.dataset.held)return take(k)
    popup(heading('取两块紫薯')+'<div class="gift">'+shot(k)+'</div><p>菜篮里还有 '+s.farm.produce.yam+' 个紫薯。<br>用一个切成两块，或直接买一份。</p>'+
     '<div class="buttons">'+tool('mgPaid','买 · 4 文')+main('mgCrop','用 1 个紫薯')+'</div>')
    $('#mgPaid').onclick=()=>{hide();take(k)}
    $('#mgCrop').onclick=()=>{hide();take(k,true)}
   }
   return bar
  }
  function guide(bar,selected,cells){
   const {board,pocket}=s.merge,d=menu[data.focus]
   const has=k=>pocket===k||board.includes(k)
   const need=d?.pair.find(k=>!has(k))
   let cue=base[need],tip=''
   const list=Array.from(bar.children)
   for(const b of list){
    const k=b.dataset.buy,{paste,cost}=raw[k]
    const held=has(paste)?paste:has(k)?k:''
    b.dataset.held=held
    b.classList.toggle('mgWanted',cue===k&&!held)
    const label=held?held===paste?'已制好':'盘中':k==='yam'&&s.farm.produce.yam?'可用菜篮':'×2 '+cost+'文'
    b.querySelector('small').textContent=label
    b.setAttribute('aria-label',held?'找'+names[held]:names[k]+' '+label)
   }
   if(!d){$('#add').classList.remove('mgWanted');return}
   let pair=need?[cue,cue]:d.pair
   if(need&&!cue){
    const two=k=>board.filter(x=>x===k).length+Number(k===pocket)>=2
    const key=['flour','bag','rice'].find(k=>(k!=='flour'||need==='mochi')&&two(k))
    pair=key?[key,key]:[]
    if(!key)tip=s.bonus?'先取免费米袋':'先取稻穗合米袋'
   }else if(cue&&!has(cue))tip='先取两份'+names[cue]
   const sel=board[selected]
   if(sel){
    const partner=[...board,pocket].find((v,i)=>i!==selected&&result(v,sel)&&d.pair.includes(sel)&&d.pair.includes(v))
    if(partner)pair=[sel,partner]
    else if(next[sel]&&board.indexOf(sel)!==board.lastIndexOf(sel))pair=[sel,sel]
   }
   $('#add').classList.toggle('mgWanted',!pair.length)
   if(pair.length&&pair[0]){
    const a=board.indexOf(pair[0]),b=board.findIndex((k,i)=>i!==a&&k===pair[1])
    if(a>=0&&b>=0){
     if(selected<0){cells[a].dataset.step=1;cells[b].dataset.step=2}
     tip=pair[0]===pair[1]?'合两份'+names[pair[0]]+'→'+names[next[pair[0]]]:names[pair[0]]+'＋'+names[pair[1]]
    }else if(pair.includes(pocket))tip='袖袋里有'+names[pocket]
   }
   if(sel){
    const match=d.pair.includes(sel)?d.pair.find(k=>k!==sel):null
    const any=[...board,pocket].find((k,i)=>i!==selected&&result(sel,k))
    const other=match&&has(match)?match:any
    if(other)tip=pocket===other&&!board.some((k,i)=>i!==selected&&k===other)?'点取回，合成'+names[result(sel,other)]:'配'+names[other]+' → '+names[result(sel,other)]
    else if(match)tip='还需要'+names[match]
   }
   if(!sel&&cue&&!has(cue)){
    const free=key=>key==='yam'&&s.farm.produce.yam>0
    const cost=d.pair.reduce((sum,key)=>sum+(!base[key]||has(key)||has(base[key])||free(base[key])?0:raw[base[key]].cost),0)
    if(cost>s.coins)tip='配料还差 '+(cost-s.coins)+' 文'
    if(board.filter(k=>!k).length<2)tip='先腾出两个空格'
   }
   $('#mgGuide').textContent=tip||d.pair.map(k=>names[k]).join('＋')
  }
  return {book,order,letter,sell,shelf,guide,track,pantry}
 }
 return {names,raw,menu,next,valid,result,init,variety,delivered,kitchen,products,stock,total,price,take,put,complete,dine,cakes}
})()
