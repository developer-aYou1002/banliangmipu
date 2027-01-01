// 半两米铺 · 浮浮的渡口。桥边旧图鉴和两处护生水域分开记账。
;window.mountDelivery=api=>{
 'use strict'
 const {s,art,icon,names,shot,go,head,mode,popup,heading,hide,pay,sfx,save,main,tool,sell,lesson,note,refresh}=api
 const $=q=>document.querySelector(q)
 const points=['石桥垂钓','荷风浅滩','月牙灯湾']
 const water=[['carp','blue','shrimp','pink'],['pollen','reed'],['starfin','moon']]
 const local=water[1].concat(water[2]), protectedFish=['carp','pink',...local]
 const notes={
  pollen:['桃瓣鱼','一摇尾巴，像落下三瓣桃花。'],
  reed:['柳叶鳅','藏在荷叶尖下，细长得像柳条。'],
  starfin:['星砂鲷','一身小星点，夜里游到灯影边。'],
  moon:['月牙鲫','背着一弯小月亮，在船尾打盹。']
 }
 const {pastry}=window,flavors=Object.keys(pastry.menu)
 const clean=n=>Number.isSafeInteger(n)&&n>=0?n:0
 const old=s.ferry||{},countList=a=>Array.from({length:4},(_,i)=>clean(a?.[i]))
 const data=s.ferry={
  spot:[1,2].includes(old.spot)?old.spot:0,
  path:Array.isArray(old.path)&&old.path.length<=32&&old.path.every(n=>Number.isInteger(n)&&n>=0&&n<9)?old.path.slice():[],
  found:countList(old.found),tank:countList(old.tank),
  box:old.box===true,armed:old.armed===true,
  order:['fish','cake','pair',...flavors].includes(old.order)?old.order:'',
  packed:old.packed||'',
  cargo:protectedFish.includes(old.cargo)?old.cargo:'',
  nonce:clean(old.nonce),sailing:old.sailing===true,sent:clean(old.sent),released:clean(old.released)
 }
 for(let i=0;i<4;i++)data.tank[i]=Math.min(data.tank[i],data.found[i])
 const needsCake=()=>data.order==='cake'||data.order==='pair'
 const needsFish=()=>data.order==='fish'||data.order==='pair'
 // 码头留笼、已从点心柜扣下的货和鱼篓各自记账。航至一半的旧留笼单没有 packed。
 const sweetOrder=()=>flavors.includes(data.order)
 const fromShelf=()=>sweetOrder()?data.order:needsCake()&&!data.box?'cake':''
 if(!data.nonce||!data.order||data.packed!==fromShelf()||needsFish()!==!!data.cargo)data.sailing=false
 if(!data.sailing){data.cargo='';data.packed='';data.path=[]}
 if(!needsCake()||data.box||data.sailing)data.armed=false
 // 各地鱼影都有不同的轮廓。图鉴初见前也能辨出鱼尾、背鳍与体型。
 const designs=[
  ['#9b4634','#ffdaa1','#ff887d','#ff5675',
   'M91 60Q104 53 109 31Q124 38 114 58Q133 60 115 77Q120 98 100 97Q102 79 85 77Z',
   'M18 69Q11 50 43 39Q65 11 74 32Q77 10 92 32L81 40Q94 44 94 63Q96 83 76 91Q67 112 44 95Q25 95 18 69Z',
   '<path d="M66 41q-10-15 6-13q2 2 1 6q7-11 12-1q1 6-19 8" fill="#fff0ce"/><path d="M63 71Q84 48 80 72Q76 86 63 71Z" fill="#ffd38b"/>'],
  ['#395952','#f8ed97','#84caa2','#4d987c',
   'M95 62Q104 57 113 26Q124 49 116 56Q123 61 121 79Q110 66 102 75Z',
   'M11 69Q11 53 29 45Q41 38 60 48Q83 37 91 49L77 54Q91 67 101 56Q111 52 112 65C101 98 66 71 51 85Q40 105 24 88Q9 89 11 69Z',
   '<path d="M54 70Q73 60 74 76Q64 83 54 70ZM10 70Q1 72 7 91M18 77Q12 88 21 96" fill="#fff6c2"/><path d="M38 49L40 58M54 52L55 59M75 59L77 65" stroke="#337863" stroke-width="6"/>'],
  ['#434278','#e4edff','#aaa0f5','#5967c4',
   'M82 61L103 49Q124 25 120 45L114 66L119 86Q123 108 104 87L84 77Z',
   'M13 63Q15 42 34 34L44 20L56 28Q78 7 77 25L88 39Q118 69 72 91Q76 110 63 100Q43 109 31 93Q14 91 13 63Z',
   '<path d="M69 30l4 13 13 5-13 5-4 13-5-13-13-5 13-5Z" fill="#ffdd72" stroke="#fff8bc"/><path d="M59 70Q64 84 81 77Q94 61 59 70Z" fill="#b6e5ff"/><g fill="#fff59e" stroke="none"><circle cx="77" cy="57" r="3"/><circle cx="48" cy="36" r="4"/></g>'],
  ['#82552c','#fffce6','#ffdf7c','#eda444',
   'M84 57Q90 20 123 20Q103 43 120 70Q113 87 125 108Q91 97 82 80Z',
   'M11 59Q22 43 47 41Q48 23 80 24Q84 25 81 42Q92 45 101 63Q90 87 72 86Q70 110 40 90Q8 91 11 59Z',
   '<path d="M72 34A20 20 0 1 0 93 66Q61 75 72 34Z" fill="#fffbe6" stroke="#de9731"/><path d="M62 71Q85 64 77 86Q56 90 62 71Z" fill="#ef7757"/>']
 ]
 function sprite([ink,pale,hue,dark,fin,body,details],i){
  const y=[61,63,59,61][i]
  const svg=`<svg viewBox="0 0 132 132" xmlns="http://www.w3.org/2000/svg">
   <defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="${dark}"/><stop offset=".48" stop-color="${hue}"/><stop offset="1" stop-color="${pale}"/></linearGradient></defs>
   <g fill="url(#f)" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
    <path d="${fin}"/><path d="${body}"/><g stroke-width="3">${details}</g>
    <path d="M25 ${y-12}q3-4 9-4" fill="none" stroke="#ffffff" opacity=".9"/>
    <circle cx="37" cy="${y}" r="7" fill="#40221e" stroke="none"/>
    <circle cx="35" cy="${y-2}" r="3" fill="white" stroke="none"/>
    <path d="M20 ${y+7}q2 7 8 2" fill="none" stroke="#763524" stroke-width="2.8"/>
    <ellipse cx="43" cy="${y+10}" rx="8" ry="4" fill="#ff8579" stroke="none" opacity=".9"/>
   </g></svg>`
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 }
 local.forEach((key,i)=>{art[key]=sprite(designs[i],i);names[key]=notes[key][0]})
 const seenCount=()=>data.found.filter(Boolean).length
 const at=k=>local.indexOf(k), seen=k=>at(k)<0?clean(s.found[k]):data.found[at(k)]
 const stock=k=>at(k)<0?freshKitchen.stock(s,k):data.tank[at(k)]
 const shift=(k,n)=>{
  if(at(k)<0)s.creel[k]+=n
  else data.tank[at(k)]+=n
 }
 const habitat=k=>water.findIndex(pool=>pool.includes(k))
 const fresh=k=>!seen(k)
 function land(k){
  if(at(k)===-1)return false
  data.found[at(k)]++
  shift(k,1)
  return true
 }
 // 旧手账「鱼跃小桥」继续只认石桥四种。
 function pick(){
  const pool=water[data.spot]
  return pool.find(fresh)||pool[Math.floor(Math.random()*pool.length)]
 }
 const undiscovered=i=>water[i].filter(fresh).length
 function extendAlbum(grid){
  const tile=k=>'<button class="'+(seen(k)?'found':'empty')+'" data-flow="'+k+'">'+shot(k)+'<b>'+(seen(k)?names[k]:points[habitat(k)].slice(0,2)+'鱼影')+'</b>'+(seen(k)?'<span>'+seen(k)+'</span>':'')+'</button>'
  grid.classList.add('dyAlbum')
  grid.insertAdjacentHTML('beforeend',local.map(tile).join('')+'<button id="dyGuide">'+duck()+'<b>浮浮指路</b></button>')
  $('#dyGuide').onclick=()=>chart()
  for(const b of grid.querySelectorAll('[data-flow]'))b.onclick=()=>{
   const k=b.dataset.flow,i=habitat(k)
   popup(heading(seen(k)?names[k]:'一尾新鱼影')+'<div class="gift '+(seen(k)?'':'dyHidden')+'">'+shot(k)+'</div><p>'+notes[k][1]+'</p><b>'+points[i]+(seen(k)?' · 已见 '+seen(k)+' 尾 · 余 '+stock(k):' · 等你发现')+'</b><p>护生水域的小鱼，送到荷塘就放流。</p><div class="buttons">'+tool('dyMaps','看钓点')+main('dyVisit','去钓鱼')+'</div>')
   $('#dyMaps').onclick=chart
   $('#dyVisit').onclick=()=>visit(i)
  }
 }
 function lakeArt(i){
  const series=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
  if(i===1){
   const pad=(x,y,r,rot)=>`<g transform="translate(${x} ${y}) scale(${r}) rotate(${rot})">
    <ellipse rx="43" ry="18" cy="5" fill="#1d655941"/>
    <path d="M0 0L31 12C70 -25 -24 -32 -39 -8C-51 10-17 28 3 19Z" fill="url(#dyPad)" stroke="#236653" stroke-width="2"/>
    <path d="M-34 -9Q-23 -19 10 -17M-38 -2L-35 -5" fill="none" stroke="#e9f582" stroke-width="3" stroke-linecap="round"/>
    <g fill="none" stroke="#e7f1a2" opacity=".5" stroke-width="1.6">${series(6,j=>'<path transform="scale(1 .45) rotate('+(-48*j)+')" d="M0 0q10 -3 33 1M21 0l7-7M17 0l8 5"/>')}</g>
    <ellipse cx="-15" cy="-6" rx="6" ry="4" fill="#a3ecd5" stroke="#61a887"/><ellipse cx="-16" cy="-8" rx="3" ry="1.4" fill="white"/>
    <circle cx="-5" cy="-7" r="1.4" fill="white"/></g>`
   const bloom=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})" stroke-linejoin="round">
    <ellipse rx="25" ry="6" fill="#327f69aa"/>
    <g fill="url(#dyBloom)" stroke="#aa455d" stroke-width="1.6">
    ${[-63,-39,0,39,63].map((deg,j)=>'<path d="M0 0Q-21-14 0-39Q21-14 0 0Z" transform="rotate('+deg+') scale(1 '+(j===2?1:.87)+')"/>').join('')}
    <ellipse rx="13" ry="5" cy="-7" fill="#ffc655" stroke="#bb6629"/>
    <path d="M0 0Q-21 1-29-13Q-5-15 0 0Q5-15 29-13Q20 1 0 0Z"/>
    <path d="M0 1Q-12-1 0-13Q12-1 0 1Z"/></g>
    <path fill="none" stroke="white" stroke-width="1.5" stroke-linecap="round" d="M-21-10L-16-9M-5-21l4-11"/></g>`
   const lotus=`<defs>
     <linearGradient id="dyPad" x2="0" y2="1"><stop stop-color="#d5eb6f"/><stop offset=".54" stop-color="#74b757"/><stop offset="1" stop-color="#4c995d"/></linearGradient>
     <linearGradient id="dyBloom" x2="0" y2="1"><stop stop-color="#fc788b"/><stop offset=".67" stop-color="#ffbfbe"/><stop offset="1" stop-color="#fff7dc"/></linearGradient>
    </defs>`
   return lotus+pad(14,227,1.2,-12)+pad(61,243,.71,-38)+pad(349,203,1.25,21)+
    pad(297,227,.65,30)+bloom(27,230,.86)+bloom(330,202,1.06)+
    pad(40,109,.43,-13)+pad(72,118,.34,41)+bloom(66,118,.43)+
    pad(287,90,.32,45)+pad(316,96,.48,-2)+bloom(315,97,.48)
  }
  if(i===2){
   const light=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})">
    <path d="M0 -142V-27" stroke="#4f393c" stroke-width="2.6"/>
    <circle r="50" fill="url(#dyGlow)"/>
    <rect width="20" height="54" x="-10" y="-27" fill="#b56130" stroke="#683035" stroke-width="2" rx="4"/>
    <path d="M-12-24H12M-12 24H12" fill="none" stroke="#edb743" stroke-width="3"/>
    <ellipse rx="20" ry="21" fill="url(#dyLantern)" stroke="#9d4333" stroke-width="2.3"/>
    <g fill="none" stroke="#aa4129" stroke-width="1.3" opacity=".65"><path d="M0-21Q-12 0 0 21Q12 0 0-21M-7-20Q-21 0-7 20M7-20Q21 0 7 20"/></g>
    <path d="M-5-21Q-13-19-16-11" fill="none" stroke="#ffe9ba" stroke-width="2.6" stroke-linecap="round"/>
    <circle cy="31" r="4" fill="#ffb940"/><path d="M-1 34L-5 48H5L1 34Z" fill="#fb6560" stroke="#8e3946" stroke-width="1.5"/></g>`
   const night=`<defs>
    <linearGradient id="dyNight" x2="0" y2="1"><stop stop-color="#282355"/><stop offset=".3" stop-color="#2d4374"/><stop offset=".56" stop-color="#686fa1"/><stop offset="1" stop-color="#2c416800"/></linearGradient>
    <radialGradient id="dyGlow"><stop stop-color="#ffd968" stop-opacity=".84"/><stop offset="1" stop-color="#ffba6b" stop-opacity="0"/></radialGradient>
    <radialGradient id="dyLantern"><stop stop-color="#ffffbb"/><stop offset=".65" stop-color="#ffc24b"/><stop offset="1" stop-color="#fa6631"/></radialGradient>
    </defs><path d="M0 0H360V138H0Z" fill="url(#dyNight)"/>
    <g fill="#ffe8a5">${series(44,j=>'<circle r="'+(.3+j%3*.45)+'" cx="'+(j*123%345+6)+'" cy="'+(j*19%68+4)+'" opacity="'+(.25+j%5*.17)+'"/>')}</g>
    <circle cx="170" cy="37" r="56" opacity=".65" fill="url(#dyGlow)"/>
    <path fill="#fff4b2" d="M176 10A24 24 0 1 0 198 37Q168 42 176 10Z"/>
    <path fill="#48538b" d="M0 57Q45 11 93 73Q110 35 147 78Q179 45 212 71Q265 8 301 60Q326 14 360 19V88H0Z"/>
    <g fill="#35486f">${series(22,j=>'<path transform="translate('+(18*j)+' '+(76+(j*7%9))+')" d="M-16-12Q-4-16 0-23Q4-16 16-12L11-9V8H-11V-9Z"/>')}</g>
    <g fill="#ffe798">${series(29,j=>'<rect x="'+((j*31%347)+4)+'" y="'+(69+j*3%8)+'" rx=".9" width="3" height="5" opacity="'+(.3+j%4*.19)+'"/>')}</g>
    <path d="M0 85Q90 78 157 87T360 78V95H0Z" fill="#2e3c5b"/>
    <g fill="#ffdb89" opacity=".47">${series(31,j=>'<ellipse cx="'+(j*43%352+6)+'" cy="'+(96+j*47%37)+'" rx="'+(j%7+1.5)+'" ry="1.3"/>')}</g>
    <g fill="#fde997" opacity=".36">${series(7,j=>'<ellipse cx="'+(171+j*17%11)+'" cy="'+(101+5*j)+'" rx="'+(14+j*23%17)+'" ry="1.4"/>')}</g>`
   return night+light(44,51,.71)+light(96,29,.55)+light(309,62,.88)+light(261,24,.53)
  }
  return ''
 }

 function styleLake(){
  const lake=$('.mb-lake')
  if(!lake)return
  lake.dataset.pier=data.spot
  lake.querySelector('.dyLake')?.remove()
  if(data.spot)lake.querySelector('.ml-water').insertAdjacentHTML('beforebegin','<svg class="dyLake" viewBox="0 0 360 360" aria-hidden="true">'+lakeArt(data.spot)+'</svg>')
 }
 const duck=()=>window.alleyBook?.avatar?.(0)||shot('pole')
 function visit(i){
  if(mode()===2&&data.spot!==i&&['reel','bite','wait'].includes($('.mb-lake')?.dataset.phase)){hide();note('收好这竿再换钓位');return}
  data.spot=i
  save();hide()
  if(mode()!==2)go(2)
  else{
   api.changeSpot()
   styleLake();head()
  }
 }
 function chart(previous){
  const next=(undiscovered(data.spot)?data.spot:points.findIndex((_,i)=>undiscovered(i)))
  const hint=next<0?'三处的鱼都认得啦！去荷塘放流吧。':points[next]+'还有 '+undiscovered(next)+' 个新鱼影。'
  popup('<section class="dyDock">'+heading('浮浮的钓点图')+
   '<div class="dyDuck">'+duck()+'<span><b>'+hint+'</b><small>石桥鱼获可加菜，另两处只护送放流。</small></span></div>'+
   points.map((label,i)=>'<button class="dyPoint" data-point="'+i+'"><span><b>'+label+'</b><small>'+(i===data.spot?'当前 ':'发现 ')+(water[i].length-undiscovered(i))+'/'+water[i].length+'</small></span>'+
    '<div>'+water[i].map(k=>'<span class="'+(seen(k)?'':'dyHidden')+'">'+shot(k,seen(k)?names[k]:'未发现的鱼影')+'</span>').join('')+'</div><strong>›</strong></button>').join('')+
   '<div class="buttons">'+tool('dyBack','返回')+main('dyJobs',dockTitle())+'</div></section>')
  for(const b of document.querySelectorAll('#page [data-point]'))b.onclick=()=>visit(+b.dataset.point)
  $('#dyBack').onclick=typeof previous==='function'?previous:hide
  $('#dyJobs').onclick=()=>typeof previous==='function'?previous():open(chart)
 }
 const dockTitle=()=>data.sailing?'继续送货':data.order?'回到委托':'外送委托'
 function fishHead(){
  const i=data.spot,n=water[i].length
  return '<button id="dyPoint" class="ribbon">'+points[i]+' · 换钓点 ›</button><h2>'+(i?'浮浮护生篓':'春溪鱼篓')+'</h2><p>'+(i?'已放流 '+data.released:'可加菜 '+freshKitchen.total(s))+' · 发现 '+(n-undiscovered(i))+'/'+n+'</p>'+dockButton()
 }
 function dockButton(){
  return '<button class="feature" id="dyDockButton">'+shot(sweetOrder()?data.order:data.order==='fish'?'pole':'cake')+(data.armed?'外送预留中':dockTitle())+' ›</button>'
 }
 function bindHead(){
  const point=$('#dyPoint'),dock=$('#dyDockButton')
  if(point)point.onclick=chart
  if(dock)dock.onclick=()=>open()
 }

 // 后厨只在接单、确认留笼后截下下一笼。余下照旧出售。
 const jobs={
  cake:{fee:24,title:'热糕送花铺',desc:'桃花糕一笼',lv:1},
  fish:{fee:6,title:'护送到荷塘',desc:'观赏鱼一尾',lv:1},
  pair:{fee:30,title:'一船两单',desc:'糕笼和观赏鱼各一',lv:4}
 }
 const stops=['绣坊','花铺','船埠','驿站']
 const routes={green:1,violet:2,cherry:3,blossom:2,swirl:3,iced:1}
 for(const k of flavors){
  const {name,price,who}=pastry.menu[k],guest=window.alley.neighbors[who][0]
  jobs[k]={title:name+'送'+stops[who],desc:guest+'点了'+name,guest,destination:stops[who],lv:routes[k],fee:price+4}
 }
 const hold=()=>{
  if(!needsCake()||!data.armed||data.box||data.sailing)return false
  data.armed=false;data.box=true
  save();head()
  if(lesson.boxed())$('#toast').classList.remove('show')
  else note('桃花糕已留笼 · 点回到委托即可装船')
  return true
 }
 const active=()=>data.sailing?{token:data.nonce,lv:jobs[data.order].lv}:null
 const cargo=token=>data.sailing&&token===data.nonce?data.order:''
 const balance=()=>{save();head();if(mode()===1)refresh()}
 function finish(token,lv){
  const trip=active()
  if(!trip||trip.token!==token||trip.lv!==lv)return ''
  const job=jobs[data.order],box=needsCake(),fish=data.cargo,dish=sweetOrder()?data.order:''
  // 先清除航次标记再持久化。与自动售卖共用成功交单数，取消和未送达均不计。
  data.sailing=false;data.path=[]
  if(box){data.box=false;pastry.complete(s,'cake')}
  if(dish)pastry.complete(s,dish)
  if(fish)data.released++
  data.cargo='';data.packed='';data.order='';data.sent++
  pay(job.fee);head()
  if(dish)return job.guest+'收下了'+pastry.menu[dish].name+'。<br>好感 +1 · 收到 '+job.fee+' 文'
  return (box?'糕笼送达':'')+(box&&fish?' · ':'')+(fish?names[fish]+'已放流':'')+'，收到 '+job.fee+' 文。'
 }
 function sail(fish){
  if(!data.order||!window.alleyBook?.play)return
  if(!data.sailing){
   if(needsFish()&&(!protectedFish.includes(fish)||!stock(fish)))return
   const k=fromShelf()
   if(k&&!pastry.take(s,k))return draw()
   data.packed=k;data.armed=false
   if(needsFish()){data.cargo=fish;shift(fish,-1)}
   data.sailing=true;data.nonce++
   balance()
  }
  hide()
  window.alleyBook.play(3,jobs[data.order].lv,data.nonce)
 }
 // 正式委托与十二道免费试航分开存局。走错或收起题面时货物仍在船上。
 function play(level,token){
  const trip=active()
  if(!trip||trip.token!==token||trip.lv!==level)return
  let live=true
  popup('<section class="dyDock dyTrip">'+heading(jobs[data.order].title)+
   '<div class="dyCargoLabel">'+(needsCake()?'桃花糕 ×1':sweetOrder()?pastry.menu[data.order].name+' ×1':'')+
   (needsCake()&&needsFish()?'　':'')+(needsFish()?names[data.cargo]+' ×1':'')+
   ' · 送达 '+jobs[data.order].fee+' 文</div><div id="dyMapGame"></div>'+
   '<button id="dyPause">存好航线，回码头 ›</button></section>',()=>{live=false})
  const root=$('#dyMapGame')
  const valid=()=>live&&root.isConnected&&cargo(token)
  $('#dyPause').onclick=draw
  window.riverGame({
   root,level,cargo:cargo(token),destination:jobs[data.order].destination,state:data.path.length?{path:data.path.slice()}:null,art,icon,slow:!!s.slow,
   save:state=>{
    if(!valid())return
    data.path=state?.path?.slice()||[]
    save()
   },
   onWin:()=>{
    if(!valid())return
    const dish=sweetOrder()?data.order:'',report=finish(token,level)
    if(!report)return
    sfx('win')
    souvenir(report,dish)
   }
  })
 }
 const boxArt=`<svg class="dyBoxArt" viewBox="0 0 158 130" aria-label="两层朱红食盒和一双竹筷">
  <defs>
   <linearGradient id="dyRed" x2="0" y2="1"><stop stop-color="#fc9561"/><stop offset=".52" stop-color="#e76038"/><stop offset="1" stop-color="#a23326"/></linearGradient>
   <linearGradient id="dyGold"><stop stop-color="#fac058"/><stop offset=".45" stop-color="#fff1a3"/><stop offset="1" stop-color="#f9a630"/></linearGradient>
  </defs>
  <ellipse cx="76" cy="118" rx="58" ry="8" fill="#864a2026"/>
  <g stroke="#773722" stroke-width="3" stroke-linejoin="round">
   <path d="M24 65L29 109Q73 129 127 109L131 65Z" fill="url(#dyRed)"/>
   <ellipse cx="78" cy="65" rx="53" ry="16" fill="#83422b"/>
   <ellipse cx="78" cy="67" rx="48" ry="12" fill="#f7b759"/>
   <path d="M31 66Q77 57 125 67M39 70Q79 63 117 70" fill="none" stroke="#df9028" stroke-width="1.8"/>
   <path d="M24 63Q74 88 131 63L126 90Q78 110 28 90Z" fill="url(#dyRed)"/>
   <path d="M27 84Q78 103 128 84L128 90Q79 111 27 90Z" fill="url(#dyGold)"/>
   <path d="M41 76V108M34 75V85M114 80V84" fill="none" stroke="#ffa965" stroke-linecap="round"/>
   <path d="M65 81Q80 73 94 81L90 99L79 107L68 99Z" fill="url(#dyGold)"/>
   <path d="M80 99Q58 86 76 86Q79 70 83 86Q101 86 80 99Z" fill="#f58462" stroke="#b4472c" stroke-width="1.5"/>
   <g class="dySticks" stroke-width="1.9">
    <path d="M73 67L126 6Q132 2 133 11L76 69ZM84 68L146 25Q154 22 152 31L87 71Z" fill="#ffd96f"/>
    <path d="M118 15L124 19M114 19L120 23M139 31L143 37M134 34L138 40" fill="none" stroke="#c33428"/>
   </g>
   <g class="dyLid">
    <path d="M20 51L19 64Q74 88 136 64L135 51Z" fill="url(#dyGold)"/>
    <ellipse cx="77" cy="51" rx="58" ry="15" fill="url(#dyRed)"/>
    <ellipse cx="77" cy="50" rx="43" ry="9" fill="none" stroke="#ffe990" stroke-width="2"/>
    <path d="M67 47L68 38H86L88 47Q78 54 67 47Z" fill="#c4482e"/><ellipse cx="77" cy="38" rx="10" ry="5" fill="url(#dyGold)"/>
   </g>
  </g></svg>`
 function souvenir(report='',dish=''){
  const first=data.sent===1&&report,showBox=first||!report
  const title=report?'送到啦':'阿笼的食盒'
  const line=s.letters?.done?'阿笼还回了第一晚的食盒。里面多放了一双筷子。':'阿笼送来一只朱红食盒，里面多放了一双筷子。'
  popup('<section class="dyDock">'+heading(title)+
   '<div class="dyReceipt rxHappy">'+duck()+(dish?shot(dish):showBox?boxArt:shot('basket'))+'<span>'+window.visitorSprites[dish?pastry.menu[dish].who:2]+'</span></div>'+
   (report?'<p class="dyFare">'+report+'</p>':'')+
   '<p>'+(showBox?line:dish?'「'+pastry.menu[dish].reply+'」':'浮浮在码头的账本上画了第 '+data.sent+' 只小船。')+'</p>'+
   '<div class="buttons">'+tool('dyBack','回去')+main('dyAgain','回码头')+'</div></section>')
  $('#dyBack').onclick=back
  $('#dyAgain').onclick=draw
 }

 function cancel(){
  const id=data.nonce,order=data.order
  popup('<section class="dyDock">'+heading('撤回委托？')+'<p>'+
   (data.cargo?names[data.cargo]+'退回鱼篓。':'')+
   (data.packed?pastry.names[data.packed]+' ×1 退回点心柜。':'')+
   (needsCake()&&data.box?'未送出的桃花糕会退回码头，可另接委托或按 20 文卖出。':'')+
   (data.armed?'下次出笼恢复'+(s.sweets.keep?'存柜':'自动售卖')+'。':'')+
   (data.sailing?'本次航程作废，不领报酬。':'尚未开船，不会扣货。')+
   '</p><div class="buttons">'+tool('dyCancel','确认撤回')+main('dyStay','保留委托')+'</div></section>')
  $('#dyStay').onclick=draw
  $('#dyCancel').onclick=e=>{
   if(!e.currentTarget.isConnected||data.nonce!==id||data.order!==order)return
   if(data.cargo)shift(data.cargo,1)
   if(data.packed)pastry.put(s,data.packed)
   data.cargo='';data.packed='';data.sailing=false;data.path=[];data.order='';data.armed=false
   balance();draw()
  }
 }
 let onBack
 function open(back){
  onBack=typeof back==='function'?back:null
  draw()
 }
 function back(){
  hide()
  const cb=onBack
  onBack=null
  cb?.()
 }
 function dockList(){
  const cakeLabel=data.box?'桃花糕 · 已留笼':'桃花糕 · 存 '+pastry.stock(s,'cake')+' 笼'
  const stocked=k=>pastry.stock(s,k)>0
  const cards=flavors.slice().sort((a,b)=>Number(stocked(b))-Number(stocked(a))).map(k=>{
   const j=jobs[k],n=pastry.stock(s,k)
   return '<button data-job="'+k+'" class="dySweet'+(n?' dyHave':'')+'">'+shot(k)+
    '<span><b>'+pastry.menu[k].name+'</b><small>'+j.guest+'</small></span>'+
    '<em>'+(n?'柜中 ×'+n:'待做')+'</em><strong>'+j.fee+' 文 ›</strong></button>'
  }).join('')
  return '<div class="dyDuck">'+duck()+'<span><b>浮浮来接货啦！</b><small>装船才取货，送到再收钱。</small></span></div>'+
   (data.box?'<section class="dySpare">'+shot('cake')+'退回的糕笼 ×1<button id="dySell">卖 20 文 ›</button></section>':'')+
   '<div class="dySweetList">'+cards+'</div>'+
   ['cake','fish','pair'].map(id=>'<button class="dyPick" data-job="'+id+'">'+
    '<div>'+['cake','fish'].filter(k=>k===id||id==='pair').map(k=>shot(k==='fish'?'pollen':k)).join('')+'</div>'+
    '<span><b>'+jobs[id].title+'</b><small>'+(id==='cake'?cakeLabel:jobs[id].desc)+'</small></span><strong>'+jobs[id].fee+' 文 ›</strong></button>').join('')+
   '<button id="dyTrial">画航线 · 免费试航与明信片 ›</button><div class="dyDetail">已送达 '+data.sent+' 趟 · 护送放流 '+data.released+' 尾</div>'+
   (data.sent?'<button id="dyRecallBox">'+boxArt+'阿笼的食盒 ›</button>':'')+
   '<div class="buttons">'+tool('dyBack','返回')+tool('dyChart','查看钓点')+'</div>'
 }
 function jobPage(){
  const j=jobs[data.order],cake=needsCake(),fish=needsFish(),loaded=data.sailing
  const k=fromShelf(),count=k?pastry.stock(s,k):0
  const possible=protectedFish.filter(k=>stock(k)),canLeave=loaded||!data.armed&&(!k||count>0)&&(!fish||possible.length>0)
  const cakeHint=loaded?'已装船':data.box?'待装船 · 已留 1 笼':data.armed?'下一笼留给浮浮，送达后收钱':
   count?'点心柜有 '+count+' 笼 · 可直接装船':s.sweets.keep?'留笼后直接交给浮浮，不入柜':'留笼后放弃本次自动售卖的 20 文'
  return '<div class="dyFare">'+j.desc+' · 送达收 '+j.fee+' 文</div>'+
   (sweetOrder()?'<section class="dyCargo"><div>'+shot(k)+'<span><b>'+pastry.menu[k].name+' ×1 · '+j.destination+'</b><small>'+
    (loaded?'已装船，撤回可退回点心柜':count?'点心柜有 '+count+' 份 · 可直接装船':'柜里还没有，去后厨做一份吧')+'</small></span></div>'+
    (loaded||count?'':'<div class="dyChoices">'+main('dyCook','去合成并存柜')+'</div>')+'</section>':'')+
   (cake?'<section class="dyCargo"><div>'+shot('cake')+'<span><b>桃花糕 ×1</b><small>'+
   cakeHint+'</small></span></div>'+
   (data.box||loaded?'':'<div class="dyChoices">'+(data.armed?tool('dyUndo','取消预留')+main('dyCook','去合成'):main('dyArm',count?'另做一笼':'留一笼'))+'</div>')+
   '</section>':'')+
   (fish?'<section class="dyCargo"><div>'+shot(loaded?data.cargo:'moon')+'<span><b>护送观赏鱼 ×1</b><small>'+
    (loaded?names[data.cargo]+' · 已装船':possible.length?'选一尾，送到荷塘后放流。':'没有可护送的鱼，先去钓一尾。')+'</small></span></div>'+
    (loaded?'':possible.length?'<nav class="dyShoal">'+possible.map((k,i)=>'<button data-fin="'+k+'" aria-pressed="'+(!i)+'">'+shot(k)+'<span>'+names[k]+' ×'+stock(k)+'</span></button>').join('')+'</nav>':main('dyFish','去钓鱼'))+
   '</section>':'')+
   (loaded?'<p class="dyLabel">航程已保存，续航不再扣货。</p>':canLeave?'<p class="dyLabel" id="dyCost" role="status"></p>':'')+
   '<div class="buttons">'+tool('dyRecall','撤回委托')+
   (canLeave?main('dySail',loaded?'继续送货':'确认装船'):tool('dyBack','先放一放'))+'</div>'
 }
 function draw(){
  popup('<section class="dyDock">'+heading(data.order?jobs[data.order].title:'水巷委托')+
    (data.order?jobPage():dockList())+'</section>')
  const click=(id,fn)=>{
   const el=$('#'+id)
   if(el)el.onclick=()=>{if(el.isConnected){sfx('tap');fn()}}
  }
  click('dyBack',back);click('dyChart',()=>chart(draw))
  if(!data.order){
   for(const b of document.querySelectorAll('#page [data-job]'))b.onclick=()=>{
    if(data.order||!b.isConnected)return
    data.order=b.dataset.job
    balance();draw()
   }
   click('dyRecallBox',()=>souvenir())
   click('dyTrial',()=>{
    const previous=onBack
    if(previous&&previous!==chart)return back()
    window.alleyBook.voyage(()=>open(previous))
   })
   click('dySell',()=>{
    if(data.order||!data.box)return
    data.box=false
    sell();draw()
   })
   return
  }
  click('dyRecall',cancel)
  click('dyArm',()=>{
   data.armed=true;balance()
   hide();go(1,{recipe:"cake"})
  })
  click('dyCook',()=>{hide();go(1,sweetOrder()?{recipe:data.order,keep:true}:{recipe:'cake'})})
  click('dyUndo',()=>{data.armed=false;balance();draw()})
  click('dyFish',()=>chart(draw))
  const shoal=Array.from(document.querySelectorAll('#page [data-fin]'))
  let fish=shoal[0]?.dataset.fin
  function cost(){
   if(!$('#dyCost'))return
   const k=fromShelf()
   $('#dyCost').textContent='装船取用 '+[k?'柜中'+pastry.names[k]+' ×1':needsCake()?'预留糕笼 ×1':'',fish?names[fish]+' ×1':''].filter(Boolean).join(' · ')
  }
  for(const b of shoal)b.onclick=()=>{
   for(const other of shoal)other.setAttribute('aria-pressed',String(other===b))
   fish=b.dataset.fin;cost()
  }
  cost()
  click('dySail',()=>sail(fish))
 }
 return {play,active,cargo,open,finish,hold,chart,pick,styleLake,bindHead,fishHead,dockButton,
   extendAlbum,land,fresh,visit,seenCount,armed:()=>data.armed}
}
