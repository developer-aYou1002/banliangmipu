// 堂食每桌单独存单据。动画只占用当前桌，上菜时才需要共用桃夭。
window.mountDining=({s,art,icon,shot,go,mido,pay,save,sfx,guide,popup,heading,hide,alley,nat})=>{
 const root=document.createElement('section')
 root.id='dining'
 document.querySelector('#counter').append(root)
 const find=q=>root.querySelector(q)
 const stages=['临街早铺','水巷食堂','月下庭院']
 const pantry={rice:'香米',peach:'蜜桃',leaf:'茶叶',yam:'紫薯',berry:'红果',flour:'米粉',shrimp:'鲜虾',carp:'鲤鱼'}
 const {menu}=specials
 const regular=specials.mount({s,popup,heading,hide,save,sfx,draw})
 // 只预览未接单客人的选择，备料开始后每桌各自持有固定食谱。
 function offer(t){
  const k=s.regulars.special
  return t.step<2&&specials.likes(t.guest,k)?{...t,recipe:k,signature:true}:t
 }
 const plate=window.diningPlate
 const counter=window.snackCounter
 const tray=t=>counter.plate(t)+(t.snack==='iced'?'':'<i></i><i></i>')
 const phases=['enter','order','prep','ready','bill']
 const labels={enter:'迎客',order:'接单',prep:'备料',cook:'烹饪中',ready:'上菜',serve:'送餐中',eat:'用餐中',bill:'收钱',leave:'送客'}
 const old=s.dining||{},m=s.mido
 const capacity=()=>m.level?2:1
 const d=s.dining={seats:[],claimed:old.claimed===true}
 for(const k of ['served','stars','day','today','income','perfect','next','active'])d[k]=nat(old[k])
 function ticket(guest,recipe,src={}){
  return {guest:nat(guest)%4,recipe:nat(recipe)%menu.length,step:Math.min(4,nat(src.step)),
   ...([3,4].includes(src.step)&&pastry.products.includes(src.snack)?{snack:src.snack}:{}),
   picked:nat(src.picked)%3,miss:Math.min(2,nat(src.miss)),wrong:nat(src.wrong)&255,
   ...(src.ice&&src.step>=2&&['rice','leaf','yam'].includes(src.fresh)?{ice:true}:{}),
   fresh:src.step>=2&&freshKitchen.valid(src.fresh)?src.fresh:'',
   signature:src.step>=2&&src.signature===true&&specials.likes(guest,recipe)}
 }
 if(Array.isArray(old.seats)){
  for(const item of old.seats.slice(0,capacity()))if(item)d.seats.push(ticket(item.guest,item.recipe,item))
 }else{
  // 1.23 的结账离场期 step=0，原订单已经付过钱。
  d.next=d.served
  if(old.step){d.seats.push(ticket((d.served+1)%4,old.recipe,old));d.next++}
 }
 if(d.active>=d.seats.length)d.active=0
 const bonds=window.neighborBonds.mount({s,root,art,save,heading,popup,hide,sfx})
 function waiting(){
  // 哪一桌先空出来，就把这份候位单交给它。避开在座的街坊和菜品。
  let guest=bonds.waiting()??window.townClock.prefer(s)??(d.next+1)%4,recipe=(d.next+3*m.level)%(3+3*m.level)
  while(d.seats.some(t=>t.guest===guest))guest=(guest+1)%4
  while(d.seats.some(t=>t.recipe===recipe))recipe=(recipe+1)%(3+3*m.level)
  return ticket(guest,recipe)
 }
 // 每桌的 v.t 只在送客期间保留刚结账的菜品，d.seats 始终指向可续玩的新订单。
 const views=[]
 const addSeat=t=>views.push({t,phase:phases[t.step]})
 d.seats.forEach(addSeat)
 function today(){
  const now=new Date(),day=now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate()
  if(day!==d.day){d.day=day;d.today=d.income=d.perfect=0;d.claimed=false;save()}
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const sceneKey=()=>[m.level,m.wear,m.joined,m.job,m.lili,s.suit,JSON.stringify(m.walls.shop)].join('/')
 const guestName=t=>alley.neighbors[t.guest][0]
 const seatName=i=>i?'右桌':'左桌'
 const fresh=freshKitchen.mount({s,shot,heading,popup,hide,save,sfx,draw,go,menu})
 const snacks=counter.dining({s,shot,popup,heading,hide,sfx,guestName,seatName,offer,plateOrder,cook,undo})
 const charge=t=>t.snack?counter.timePrice(s,t.snack):12+m.level*2+(3-t.miss)*2+freshKitchen.bonus(t)+window.merchant.bonus(s,t)
 const readyGift=()=>!d.claimed&&d.perfect>=3
 let key='',tipTimer,welcome,friends
 const identity=shopIdentity.mount({s,root,find,popup,heading,hide,sfx,save,pay,draw,events})
 const openMarket=()=>nightMarket.open({s,art,icon,shot,popup,heading,hide,save,sfx,pay,draw})
 function events(){
  const caption=m.level?(s.market.run?'已暂停，接着做第 '+(s.market.run.next+1)+' 单':'八位街坊 · 连续上菜有加赏'):'扩建到水巷食堂后开市'
  popup(heading('我的米铺')+
   '<section id="dnMenu">'+identity.entries()+'<button id="dnMarket"><span>水巷晚市</span><small>'+caption+'</small><b>'+(m.level?(s.market.run?'续摊':'看看'):'扩建')+' ›</b></button>'+
   '<div class="buttons"><button class="soft" id="dnLogLink">今日堂食</button><button class="primary" id="dnMenuBack">回去招待</button></div></section>')
  const bind=(id,fn)=>{document.getElementById(id).onclick=fn}
  document.getElementById('dnMarket').style.setProperty('--nmPoster','url("'+art.dining2+'")')
  identity.bind()
  bonds.menu(document.getElementById('dnMenu'))
  window.kiosk.menu(document.getElementById("dnMenu"),events)
  window.bazaar.menu(document.getElementById("dnMenu"),events)
  if(d.served)window.longTable.link(document.getElementById('dnMenu'),events)
  bind('dnMenuBack',hide)
  bind('dnLogLink',ledger)
  bind('dnMarket',m.level?openMarket:()=>mido.shop())
 }
 function ledger(){
  hud()
  const next=offer(waiting()),n=m.level,complete=d.claimed
  const reward=complete?'已领 12 文':readyGift()?'领 12 文':'奖励 12 文'
  popup(heading('今日堂食')+
   '<section class="dnLog"><div class="dnFigures"><span>招待<b>'+d.today+' 位</b></span><span>餐费<b>'+d.income+' 文</b></span><span>累计口碑<b>★ '+d.stars+'</b></span></div>'+
   '<div class="dnDaily"><div>今日三星单　'+Math.min(3,d.perfect)+' / 3<small>每日刷新，奖励另计</small></div><button id="dnBonus" '+(readyGift()?'':'disabled')+'>'+icon('coin')+reward+'</button></div>'+
   '<button id="snOpenLog">'+shot('cake')+'点心柜 · 余 '+pastry.total(s)+' 份　查看备货 ›</button>'+
   '<div class="dnWaiting">'+window.portraits[next.guest]+'<div>下一位 · '+guestName(next)+'<small>想吃'+menu[next.recipe][0]+' · 候位中</small></div>'+plate(next.recipe)+'</div>'+
   '<p>'+(n?'点桌牌切换，趁一桌烹饪时招呼另一桌。':'扩建到水巷食堂，就能同时招待两桌。')+'<br>按提示各选一份食材。每错一次少一星，保底一星，每星多得 2 文。客人会等你回来。</p>'+
   '<div class="dnProgress">现有 '+s.coins+' 文 · 累计堂食 '+d.served+' 单 · 闯关 '+s.orders+' 单<br>'+(n===2?'月下庭院已开张，九道菜全解锁':('合计满 '+[5,15][n]+' 单，花 '+[90,200][n]+' 文开'+stages[n+1]))+'</div>'+
   '<div class="buttons"><button class="soft" id="dnReturn">回去招待</button><button id="dnManage" class="primary">'+(n===2?'安排铺务':'去铺务扩建')+'</button></div></section>')
  document.querySelector('#dnReturn').onclick=hide
  document.querySelector('#snOpenLog').onclick=()=>{hide();go(1,{cabinet:true})}
  document.querySelector('#dnManage').onclick=()=>{hide();mido.shop()}
  document.querySelector('#dnBonus').onclick=()=>{
   today()
   if(readyGift()){d.claimed=true;pay(12);sfx('pop')}
   ledger()
  }
 }
 function layout(){
  friends?.destroy()
  welcome?.destroy()
  key=sceneKey()
  root.dataset.stage=m.level
  root.innerHTML='<div class="dnRoom"><div class="dnTop"><button id="dnLedger" aria-label="查看今日堂食账本">'+icon('coin')+'<span></span></button><strong><button id="dnEvents" aria-label="我的米铺 · 水巷晚市" aria-haspopup="dialog">'+stages[m.level]+'</button></strong>'+(m.level?'<button id="dnNight"></button>':'')+'<button id="dnSettings" aria-label="设置">'+icon('gear')+'</button></div>'+
   '<button id="dnStars"></button><button id="dnSignature"></button><div id="dnSeats"></div>'+window.mipuFrame('shop')+
   '<div id="dnHost">'+shot('suit'+s.suit,'桃夭')+'</div>'+
   (m.joined&&m.job!=='rest'?'<div id="dnHelper">'+mido.mouse(m.wear,'dining')+'</div>'+(m.job==='counter'?'<button id="dnCollect" hidden></button>':m.job==='runner'?'<button id="dnRun" hidden></button>':''):'')+
   '<div class="dnTables"></div></div>'+
   '<div class="dnService"><div id="dnSlip"></div><div id="dnHint" aria-live="polite"></div><div id="dnPrep"></div></div>'+
   '<div class="dnDock"><button id="dnHome">'+alley.houseIcon+'小家</button><button id="dnSuit">'+shot('dress')+'衣橱</button><button id="dnAct"></button><button id="dnPlay">'+shot('basket')+'闯关</button><button id="dnShop">'+shot('book')+'铺务</button></div>'
  const room=find('.dnRoom')
  bonds.connect(room)
  window.townDay.bind(room)
  window.alleyBook.mount(room)
  window.kiosk.mount(room)
  window.loft.shop(room)
  window.sewing.paint()
  window.bazaar.paint()
  room.style.backgroundImage=find('.dnTables').style.backgroundImage='url("'+art['dining'+m.level]+'")'
  shopDecor.paint(room,s.decor)
  window.needle.paint()
  window.lopPose(find('#dnHost img'),s.suit,'suit',true)
  find('#dnEvents').onclick=events
  if(m.level)find('#dnNight').onclick=openMarket
  find('#dnShop').onclick=()=>mido.shop()
  find('#dnHome').onclick=()=>go(7)
  find('#dnSuit').onclick=()=>go(3)
  find('#dnPlay').onclick=()=>go(0)
  find('#dnSettings').onclick=guide
  find('#dnLedger').onclick=ledger
  find('#dnStars').onclick=()=>identity.banner()?identity.list():ledger()
  find('#dnSignature').onclick=()=>regular.open(d.seats[d.active])
  find('#dnAct').onclick=()=>act(d.active)
  const runner=find('#dnRun')
  if(runner)runner.onclick=()=>{
   if(runner.hidden||!runner.isConnected||views.some(v=>v.phase==='serve'&&v.runner))return
   const ready=views.filter(v=>v.phase==='ready')
   // 一桌交给米兜，两桌都出锅时桃夭和米兜各送一桌。
   if(ready.length)ship(ready[0],true)
   if(ready[1])ship(ready[1],false)
  }
  const collect=find('#dnCollect')
  if(collect)collect.onclick=()=>{
   if(collect.hidden||!collect.isConnected)return
   const total=cashOut(views.filter(v=>v.phase==='bill'))
   if(!total)return
   const helper=find('#dnHelper')
   helper.classList.add('dnPaid')
   helper.dataset.paid='代收 +'+total+' 文'
   clearTimeout(tipTimer)
   tipTimer=setTimeout(()=>helper.classList.remove('dnPaid'),1350)
  }
  welcome=window.welcomeTables(root,reduced)
  views.forEach((v,i)=>{
   const node=v.node=document.createElement('div')
   node.className='dnSeat side'+i
   node.innerHTML='<div class="dnGuest"></div><span class="dnHello" aria-hidden="true"></span><div class="dnDish"></div><button class="dnTalk"></button><div class="dnCoins"></div>'
   room.append(node)
   v.talk=node.querySelector('.dnTalk')
   v.talk.onclick=()=>i===d.active?act(i):select(i)
   const guest=node.querySelector('.dnGuest')
   v.resetGreeting=window.bindGreeting(guest,()=>{select(i);welcome.cheer(v);friends.invite(v)})
   if(views.length===2){
    const tab=v.tab=document.createElement('button')
    tab.dataset.seat=i
    tab.onclick=()=>select(i)
    find('#dnSeats').append(tab)
   }
   fill(v)
  })
  friends=window.tableFriends({root,bonds,views,guestName,visits:s.regulars.visits,reduced,
   waiting:()=>views[0].phase==='leave'?d.seats[0]:waiting()})
 }
 function fill(v){
  const guest=v.node.querySelector('.dnGuest')
  v.resetGreeting()
  guest.setAttribute('aria-label','招呼'+guestName(v.t)+'，看这一桌')
  guest.innerHTML=window.visitorSprites[v.t.guest]
  v.node.querySelector('.dnHello').textContent=[
   '桃夭，忙着呢？', '桃夭，我来啦！', '刚靠岸，好香呀！', '捎封信来啦！'
  ][v.t.guest]
  v.node.querySelector('.dnDish').innerHTML=tray(v.t)
  v.node.querySelector('.dnCoins').replaceChildren()
  window.loft.admire(v.node,v.t.guest)
 }
 function select(i){
  if(i===d.active)return
  d.active=i;sfx('tap');save();draw()
 }
 function hud(){
  today()
  identity.hud()
  window.townDay.paint(root)
  window.rainDesk.paint(root)
  window.alleyBook.hud()
  window.kiosk.hud()
  const balance=find('#dnLedger')
  balance.querySelector('span').textContent=s.coins>=1e8?Math.floor(s.coins/1e7)/10+'亿':s.coins>=1e6?Math.floor(s.coins/1e4)+'万':s.coins
  balance.toggleAttribute('data-long',s.coins>=1000)
  balance.setAttribute('aria-label','余额 '+s.coins+' 文，查看今日堂食账本')
  const quick=find('#dnNight')
  if(quick){
   quick.textContent=s.market.run?'续摊':'晚市'
   quick.classList.toggle('nmSaved',!!s.market.run)
   quick.setAttribute('aria-label',s.market.run?'继续水巷晚市':'水巷晚市')
  }
  const badge=find('#dnSignature'),k=s.regulars.special
  badge.classList.toggle('spNews',regular.unread.size>0)
  if(badge.dataset.recipe!==String(k)){
   badge.innerHTML=k<0?icon('flower')+'选招牌 ›':plate(k)+'招牌·'+menu[k][0]+' ›'
   badge.setAttribute('aria-label',k<0?'选招牌，查看印章册':'换招牌，当前是'+menu[k][0])
   badge.dataset.recipe=k
  }
  const stars=find('#dnStars')
  stars.classList.toggle('bonus',readyGift())
  const banquet=identity.banner()
  stars.classList.toggle('sdActive',!!banquet)
  stars.textContent='★ 口碑 '+d.stars+'　│　'+(banquet||(d.claimed?'今日账本':readyGift()?'日赏 12 文':'三星单 '+d.perfect+'/3'))+' ›'
  const runner=find('#dnRun')
  if(runner){
   const total=views.filter(v=>v.phase==='ready').length
   runner.hidden=!total||views.some(v=>v.phase==='serve'&&v.runner)
   runner.textContent='帮送 '+total+' 桌'
   runner.setAttribute('aria-label','米兜帮送 '+total+' 桌')
  }
  const collect=find('#dnCollect')
  if(collect){
   const total=views.reduce((n,v)=>v.phase==='bill'?n+charge(v.t):n,0)
   collect.hidden=!total
   collect.textContent='代收 '+total+' 文'
   collect.setAttribute('aria-label','米兜代收全部待结餐费 '+total+' 文')
  }
  find('#dnShop').classList.toggle('up',s.orders+d.served>=[5,15][m.level]&&s.coins>=[90,200][m.level])
 }
 function updateSeat(v,i){
  const {node,phase,talk,tab}=v,active=i===d.active,t=offer(v.t)
  talk.classList.toggle('spHouse',phase==='order'&&!!t.signature)
  fresh.mark(node,t)
  node.dataset.phase=phase
  node.classList.toggle('current',active)
  talk.id=active?'dnTalk':''
  const name=counter.food(t)
  const label=phase==='bill'?charge(t)+' 文':phase==='ready'?'这边～':name
  const thanks=phase==='bill'?(v.runner?'谢谢米兜！':['真香，辛苦啦！','谢谢桃夭！','好吃！多谢啦！','谢谢款待！'][t.guest]):''
  talk.disabled=false
  talk.hidden=!['order','ready','bill'].includes(phase)
  talk.setAttribute('aria-label',(phase==='bill'?guestName(t)+'说'+thanks+' ':'')+(active?labels[phase]:'切换到'+seatName(i))+' · '+guestName(t)+' · '+label)
  // 保留原来的收款点击区域，客人说完谢谢后仍能直接结账。
  if(talk.dataset.label!==label+thanks){
   talk.dataset.label=label+thanks
   talk.innerHTML=(phase==='bill'?icon('coin'):phase==='ready'?'':counter.plate(t))+label
   if(thanks){
    const msg=document.createElement('strong')
    msg.textContent=thanks
    talk.prepend(msg)
   }
  }
  if(tab){
   tab.dataset.phase=phase
   tab.setAttribute('aria-pressed',String(active))
   const progress=phase==='prep'&&t.picked?'已选 1/2':labels[phase]
   const title=seatName(i)+' · '+name+'<small>'+guestName(t)+'　'+progress+'</small>'
   if(tab.dataset.title!==title){
    tab.dataset.title=title
    tab.innerHTML=counter.plate(t)+'<span>'+title+'</span>'
   }
  }
 }
 function ingredients(v){
  const prep=find('#dnPrep')
  if(v.phase!=='prep'){prep.replaceChildren();delete prep.dataset.ticket;return}
  const t=v.t,[,a,b]=menu[t.recipe]
  // 另一桌动画结束时保留手指下的食材，不重新洗牌或播放入场。
  const key=d.active+'-'+t.recipe
  if(prep.dataset.ticket!==key){
   prep.dataset.ticket=key
   prep.replaceChildren()
   const kinds=Object.keys(pantry)
   const other=kinds.filter(k=>k!==a&&k!==b),idx=(t.recipe+t.guest)%other.length
   const items=[a,other[idx],other[(idx+2)%other.length],b]
   items.unshift(...items.splice((t.recipe*3+t.guest)%4))
   for(const k of items){
    const btn=document.createElement('button'),bit=k===a?1:k===b?2:0,flag=1<<kinds.indexOf(k)
    if(bit===1)btn.dataset.first=''
    btn.innerHTML=shot(k)+pantry[k]
    btn.disabled=!!((bit&t.picked)||(flag&t.wrong))
    btn.classList.toggle('wrong',!!(flag&t.wrong))
    btn.onclick=()=>{
     if(btn.disabled||!btn.isConnected||v.phase!=='prep'||v!==views[d.active])return
     btn.disabled=true
     if(!bit){
      if(m.lili!=='guard'||t.wrong)t.miss=Math.min(2,t.miss+1)
      t.wrong|=flag;sfx('tap')
      btn.classList.add('wrong')
     }else{
      t.picked|=bit;sfx('pop')
      if(t.picked===3){t.picked=0;t.step=3;save();return run(v,'cook',1650,()=>settle(v,3))}
     }
     save();draw()
    }
    prep.append(btn)
   }
  }
  shopCrew.tray(m,prep,t)
 }
 function draw(){
  hud()
  views.forEach(updateSeat)
  const v=views[d.active],{phase}=v,t=offer(v.t),name=counter.food(t),[,a,b]=menu[t.recipe],button=find('#dnAct')
  const serving=views.findIndex(w=>w.phase==='serve'&&!w.runner)
  const busy=phase==='ready'&&serving>=0
  v.talk.disabled=busy
  root.dataset.phase=phase
  root.dataset.serving=serving
  const prefix=views.length>1?seatName(d.active)+' · ':''
  const other=views[1-d.active]
  const prompt=other&&['order','ready','bill','prep'].includes(other.phase)?'，可切到'+seatName(1-d.active):'…'
  const hint={
   enter:'来客啦，准备接单',order:guestName(t)+' · '+(s.regulars.visits[t.guest]?'第 '+(s.regulars.visits[t.guest]+1)+' 次来':'初次来')+' · '+(t.signature?'♥ +1':'主菜最高 '+charge(t)+' 文'),
   prep:name+' · '+(t.picked?'还差 '+pantry[t.picked===1?b:a]:(t.miss?'再找找 ':'点选 ')+pantry[a]+' 和 '+pantry[b])+' · '+'★'.repeat(3-t.miss),
   cook:name+'在锅里'+prompt,ready:busy?'桃夭正在送菜，稍等一下':t.snack?name+'已装盘 · '+charge(t)+' 文':name+'出锅啦，趁热送去吧',
   serve:v.runner?'米兜送来啦，小心烫～':'小心烫，慢慢吃～',eat:'客人用餐中'+prompt,bill:'★'.repeat(3-t.miss)+'　收取 '+charge(t)+' 文'+(t.fresh&&t.signature?'（含加菜 '+freshKitchen.bonus(t)+' 文）':''),
   leave:'已收 '+v.paid+' 文 · 下一位 '+guestName(d.seats[d.active])
  }
  button.disabled=busy||!['order','prep','ready','bill'].includes(phase)
  const buttonKey=phase+'-'+t.recipe+'-'+t.fresh+'-'+(t.snack||'')
  if(button.dataset.key!==buttonKey){
   button.dataset.key=buttonKey
   button.innerHTML=phase==='prep'?fresh.offer(t):(phase==='bill'||phase==='leave'?icon('coin'):['order','ready'].includes(phase)?counter.plate(t):shot('steam'))+labels[phase]
  }
  const line=phase==='order'&&pastry.total(s)?prefix+guestName(t)+' · 现做 '+charge(t)+' 文':prefix+hint[phase]
  let voice=fresh.voice(t,phase)
  if(phase==='order')voice=specials.greet(s.regulars,t.guest)
  if(phase==='ready')voice=identity.anticipate(t)
  if(phase==='bill'&&t.signature)voice=specials.profiles[t.guest].thanks
  if(phase==='leave')voice=v.review
  if((phase==='order'&&pastry.total(s))||(phase==='ready'&&t.snack))voice=''
  if(phase==='bill'&&t.snack)voice='自制'+name+' · 好感 +1'
  if(phase==='prep'&&m.lili==='guard'&&t.wrong&&!t.miss)
   voice=t.fresh?'栗栗拦下错料，不扣星 · 已加菜可退':'栗栗拦下了错料，这次不扣星'
  // 横屏单据只读当前桌。转屏不重建备料按钮，保留手指下的食材。
  const slip=find('#dnSlip'),ticket=[d.active,t.guest,t.recipe,t.snack].join('-')
  if(slip.dataset.ticket!==ticket){
   slip.dataset.ticket=ticket
   slip.innerHTML='<b>'+icon('flower')+prefix+guestName(t)+'的点单'+icon('flower')+'</b>'+
    counter.plate(t)+'<strong>'+name+'</strong><small>'+(t.snack?'自制点心 · '+charge(t)+' 文':shot(a)+pantry[a]+'<i>＋</i>'+shot(b)+pantry[b])+'</small>'
  }
  const hintNode=find('#dnHint')
  if(hintNode.dataset.line!==line+voice){
   hintNode.dataset.line=line+voice
   const lineText=document.createElement('span');lineText.textContent=line
   hintNode.replaceChildren(lineText)
   if(voice){
    const extra=document.createElement('span');extra.className='dnLine';extra.textContent=voice;hintNode.append(extra)
   }
  }
  snacks.hint(v,hintNode)
  ingredients(v)
  friends.sync()
  window.merchant.paint(s,root,v,phase,t)
 }
 function run(v,phase,ms,done){
  v.phase=phase
  v.timer=setTimeout(done,reduced.matches?240:ms)
  draw()
 }
 function settle(v,step){
  v.t.step=step;v.phase=phases[step];save();draw()
 }
 function arrive(v){
  if(!views.some(other=>other!==v&&other.phase==='leave'))window.lopPose(find('#dnHost img'),s.suit,'suit')
  v.t=d.seats[views.indexOf(v)];fill(v)
  run(v,'enter',1500,()=>settle(v,1))
  welcome.hello(v)
 }
 function ship(v,runner){
  // 保存到待结账，离店或重开不会让出锅的餐点再做一遍。
  v.runner=runner
  // 在送菜时读取本桌实际菜号，兼容改点招牌菜和中途重开的订单。
  const snack=v.node.querySelector('.peSnack')
  const dish=v.node.querySelector('.dnDish .dnPlate')
  snack.replaceChildren(...Array.from(dish.children,part=>part.cloneNode(true)))
  v.t.step=4;save();sfx('pop')
  run(v,'serve',2000,()=>run(v,'eat',1660,()=>{
   sfx('pop');settle(v,4);welcome.thanks(v)
  }))
  welcome.pass(v)
 }
 function cook(v){
  const t=v.t
  Object.assign(t,offer(t))
  window.merchant.reserve(s,t)
  v.node.querySelector('.dnDish').innerHTML=tray(t)
  sfx('tap');settle(v,2)
 }
 function plateOrder(v,k){
  // 跳过备料，不扣商行进货。原菜号留作撤回时的点单。
  v.t.snack=k
  v.node.querySelector('.dnDish').innerHTML=tray(v.t)
  sfx('pop');settle(v,3)
 }
 function undo(v){
  pastry.put(s,v.t.snack)
  delete v.t.snack
  v.node.querySelector('.dnDish').innerHTML=tray(v.t)
  sfx('tap');settle(v,1)
 }
 function act(i){
  const v=views[i]
  if(v.phase==='prep')return fresh.open()
  if(v.phase==='order'){
   if(pastry.total(s))return snacks.request(v)
   cook(v)
  }
  else if(v.phase==='ready'&&!views.some(w=>w.phase==='serve'&&!w.runner))ship(v,false)
  else if(v.phase==='bill')cashOut([v])
 }
 function cashOut(bills){
  if(!bills.length)return 0
  today()
  let total=0
  for(const v of bills){
   const t=v.t,i=views.indexOf(v)
   v.paid=charge(t)
   if(t.snack)pastry.dine(s,t.snack,t.guest)
   else window.merchant.finish(s,t)
   const message=regular.record(t)
   v.review=identity.record(t)||message
   const nextSeat=waiting()
   window.townClock.settle(s,t)
   d.served++;d.today++;d.income+=v.paid;d.stars+=3-t.miss
   if(!t.miss)d.perfect++
   // 收款和换单在同一次存档完成，离店动画仅展示上一位客人。
   d.seats[i]=nextSeat;d.next++
   total+=v.paid
   v.phase='leave'
   v.timer=setTimeout(()=>arrive(v),reduced.matches?240:1700)
   if(!reduced.matches)v.node.querySelector('.dnCoins').innerHTML=icon('coin').repeat(4)
  }
  pay(total);sfx('pop');draw()
  window.lopPose(find('#dnHost img'),s.suit,'happy',true)
  return total
 }
 function redraw(){
  if(key!==sceneKey()){
   while(views.length<capacity()){
    const seat=waiting()
    d.next++;d.seats.push(seat);addSeat(seat)
   }
   layout();save()
   for(const v of views)if(v.phase==='enter'&&!v.timer)arrive(v)
  }
  draw()
 }
 redraw()
 return {redraw,addSide:fresh.open,destroy(){friends?.destroy();bonds.destroy();welcome?.destroy();clearTimeout(tipTimer);for(const v of views)clearTimeout(v.timer);root.remove()}}
}
