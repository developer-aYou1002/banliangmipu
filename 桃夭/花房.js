// 一楼种花，楼上听雨。窗台种子循环使用，花材的每次转移都由掌柜确认。
;(()=>{
 'use strict'
 const $=q=>document.querySelector(q)
 const kinds=['金盏','凤仙','燕子来信'],time=[24,32,40],seeds=['黄花一团团，像小小的太阳。','粉花会在风里摇头。','小满和阿翎一起种过的小蓝花。']
 const ink=['#ad521b','#983f40','#41527e'],bright=['#ffc228','#fc8e83','#8baaff']
 const furniture=['青瓷茶案','竹靠椅','山水小屏','松木工具柜','斑竹花架','卷尺木马','晒花书桌','小书橱','琉璃灯']
 const suites=['开窗茶桌','木工小角','晒花书房']
 const entrance=9,perch=1,empty=()=>Array(12).fill(-1)
 const indices=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 const isFlower=n=>Number.isInteger(n)&&n>=0&&n<3
 const nat=n=>Number.isSafeInteger(n)&&n>0?n:0
 const add=n=>Math.min(Number.MAX_SAFE_INTEGER,n+1)
 const petPath=cells=>{
  const q=[[perch]],seen=new Set([perch])
  for(const steps of q){
   const a=steps[steps.length-1]
   if(a===entrance)return steps
   for(const b of [a+4,a-1,a+1,a-4]){
    if(cells[b]!==-1||seen.has(b)||Math.abs(a%4-b%4)>1)continue
    seen.add(b);q.push([...steps,b])
   }
  }
  return []
 }
 // 每件家具在一个布局中只能出现一次。以 9 为偏移记方向。
 const layout=v=>{
  const slots=empty(),seen=new Set()
  for(let i=0;i<12;i++){
   const k=v?.[i]
   if(i===entrance||i===perch||!Number.isInteger(k)||k<0||k>=18||seen.has(k%9))continue
   slots[i]=k;seen.add(k%9)
  }
  return petPath(slots).length?slots:empty()
 }
 window.readLoft=s=>{
  const l=s.loft||{}
  const beds=indices(2,i=>{
   const p=l.beds?.[i]
   if(i>=nat(s.home?.level)||!isFlower(p?.kind)||!nat(p.ready))return null
   return {kind:p.kind,ready:Math.min(Date.now()+time[p.kind]*1000,p.ready)}
  })
  const stock=indices(3,i=>nat(l.stock?.[i]))
  return {opened:!!(l.opened===true||beds.some(Boolean)||stock.some(Boolean)),beds,stock,
   picked:nat(l.picked),display:isFlower(l.display)?l.display:-1,letters:nat(l.letters)&7,
   version:l.version===1?1:0,layouts:indices(2,i=>layout(l.layouts?.[i])),
   invited:nat(l.invited)&3,ruler:l.ruler===true,stool:l.stool===true,cards:nat(l.cards)&7}
 }
 // 小画均为分层矢量，花冠、枝干、眼睛和脚印在各自坐标中绘制。
 const draw=(body,view='0 0 100 100')=>'<svg viewBox="'+view+'" fill="none" stroke="#85411f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>'
 const path=(d,color='none',edge='#844525',w=2.5)=>'<path d="'+d+'" fill="'+color+'" stroke="'+edge+'" stroke-width="'+w+'"/>'
 const box=(x,y,w,h,c,r=3,edge='#844525')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+edge+'"/>'
 const circle=(x,y,rx,ry,c,edge='#844525')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" stroke="'+edge+'" fill="'+c+'"/>'
 const place=(x,y,scale,child,r=0)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+scale+')">'+child+'</g>'
 const shadow=circle(51,89,44,7,'#7a351f45','none')
 const leaf=path('M0 0Q-28 0-26-21Q-4-22 0 0Z','#81c572','#427547')+path('M-19-14L0 0','none','#53804b',2)
 function bloom(k){
  const n=[10,5,5][k]
  return indices(n,i=>place(0,0,1,
   path(k===1?'M0-3Q-16-12-7-19Q-3-22 0-18Q7-23 10-16Q11-5 0-3Z':k===0?'M0-3Q-11-23 0-24Q12-23 0-3Z':'M0-3Q-16-12-7-19Q0-24 8-18Q15-10 0-3Z',bright[k],ink[k],1.5)+
   path('M-3-14Q-3-17 1-17','none','#fff9de',2.4),360*i/n)).join('')+
   circle(0,0,7.2,7.2,'#ffdc61',ink[k])+circle(-2,-2,2.6,2.6,'#fffae2','none')
 }
 const sprig=(k,stage=2)=>path('M50 69Q56 48 49 29','none','#517c39',4)+place(50,60,1.1,leaf,14)+place(53,54,.83,leaf,105)+
  (stage===2?place(48,30,1.11,bloom(k),-12):stage===1?circle(49,31,10,13,bright[k],ink[k])+place(48,45,.55,leaf,4):place(51,35,.51,leaf,0))
 const pot=(k,stage=2)=>draw(shadow+box(24,67,52,23,'#b45d33',5)+box(26,69,48,14,'#f5b569',4)+
  circle(50,65,34,9,'#8b5428')+(k>=0?sprig(k,stage):path('M43 32H57M50 25V39','none','#55785c',6))+
  box(14,63,72,11,'#f2ae57',4)+path('M20 67H68','none','#fff1c7',2.3)+place(50,78,.35,bloom(k<0?1:k)))
 const vase=k=>draw(shadow+place(1,1,.81,sprig(k))+place(50,15,.61,sprig(k),24)+
  path('M35 55V62C12 73 29 92 49 90C80 91 81 71 62 62V55Z','#69bba9','#365f56')+box(31,50,36,9,'#ffda76',4)+
  path('M36 67Q29 70 32 77','none','#fff3cd',4)+place(52,75,.41,bloom(k)))
 const leg=x=>box(x,63,9,24,'#bd6735')
 const wood=(x,y,w,h)=>box(x,y,w,h,'#cd713d')+box(x,y,w,h*.68,'#ffce7a')+path('M'+(x+4)+' '+(y+4)+'h'+(w*.55),'none','#fff2c3',2)
 const books=indices(4,i=>box(26+9*i,i===3?31:26,9,i===3?19:24,['#ed9263','#8ec6b1','#f7c14d','#929aba'][i],1)).join('')
 const furnitureArt=[
  leg(16)+leg(72)+wood(9,50,83,21)+place(21,38,.81,bloom(1))+path('M37 32H72Q72 53 54 53Q37 53 37 32Z','#79bfa9')+circle(55,32,17,5,'#fff5ce')+circle(55,32,12,3,'#75a263'),
  leg(24)+leg(62)+wood(16,13,42,50)+box(21,23,32,24,'#a0cd7e')+wood(15,53,65,17)+path('M54 54H64V41H77V57','#db8a4a')+place(37,35,.42,bloom(1)),
  leg(14)+leg(79)+box(9,12,65,65,'#c97243')+box(14,17,55,54,'#ffedba')+circle(30,28,8,8,'#ed936a','none')+path('M15 60L32 37L44 55L57 29L68 48V69H15Z','#83b6a3','#576c51')+path('M16 66L30 55L39 58L52 45L66 64V69H16Z','#59937e','#426355')+box(72,16,18,62,'#e39256'),
  leg(19)+leg(71)+box(17,32,67,46,'#b65d33')+wood(19,33,60,21)+wood(19,54,60,21)+wood(11,23,78,14)+circle(30,45,4,4,'#ffe593')+circle(30,65,4,4,'#ffe593')+box(24,11,39,12,'#8fb4ac'),
  leg(24)+leg(68)+box(28,19,8,53,'#d59849')+box(66,19,8,53,'#d59849')+wood(10,65,80,12)+wood(14,32,74,11)+place(12,3,.42,sprig(2))+place(48,3,.43,sprig(1))+box(22,26,56,10,'#eca675')+place(26,38,.45,sprig(0))+box(32,58,28,11,'#7fbcad'),
  path('M15 78Q50 98 87 77','none','#824120',10)+path('M15 78Q50 98 87 77','none','#ffb350',5)+leg(27)+leg(67)+path('M24 66L30 37L13 30L23 11L30 17Q52 9 53 45L78 44L88 31Q99 44 80 52L76 68Z','#efae56')+circle(32,26,3,3,'#76412e')+box(46,43,20,14,'#85b3a2')+path('M21 35L38 33','none','#c4533e',3),
  leg(14)+leg(76)+wood(8,48,86,22)+place(7,1,.86,books)+place(77,38,.67,bloom(1))+place(59,44,.44,bloom(2)),
  leg(21)+leg(68)+box(18,11,63,70,'#b95a32')+box(24,17,51,54,'#773c26')+books+wood(14,48,72,9)+wood(10,8,80,11)+place(11,43,.59,books)+wood(13,72,73,12),
  wood(26,76,47,11)+box(43,45,12,32,'#a65732')+box(24,16,54,48,'#f2964c',18)+box(32,17,30,46,'#ffe27b',13)+wood(28,14,46,10)+wood(28,57,46,9)+place(48,39,.61,bloom(1))+path('M35 28V38','none','#fff4bc',4)
 ].map(a=>draw(shadow+a))
 const stool=draw(leg(23)+leg(68)+wood(14,39,72,25)+box(20,33,60,15,'#82b9a0',7)+place(40,47,.39,bloom(0)))
 const bell=draw(path('M45 2V20M45 49V72')+path('M23 47Q21 16 45 16Q69 16 68 46Q42 54 23 47Z','#a5e9ea','#38707c')+
  circle(45,46,24,5,'#78bbc3','#38707c')+circle(45,50,5,6,'#ffcb46')+path('M32 29Q36 23 42 22','none','#fffbe8',4)+place(44,66,1,box(-8,-5,16,33,'#93c9d6',1,'#266178')+path('M0-1V19','none','#fff3cf'),-17))
 const paw=draw(circle(50,65,28,20,'#985324','none')+indices(4,i=>circle(20+20*i,[39,25,25,39][i],9,11,'#985324','none')).join(''))
 const ruler=draw(box(35,1,26,97,'#ffcc78',4)+indices(10,i=>path('M36 '+(7+i*9)+'h'+(i%2?10:17))).join('')+place(61,40,.55,bloom(1)),'24 0 52 100')
 const parcel=draw(box(10,28,80,55,'#ffd88e',5)+box(41,28,14,55,'#e88e69')+place(48,52,.7,bloom(1)))
 const notelet=draw(box(8,26,84,59,'#fff4ca',5)+path('M11 30L50 60L90 30')+place(49,58,.65,bloom(2)))
 const wall=draw(
  box(0,0,320,108,'#e4ad71',0)+box(5,8,310,84,'#ffebbb',0)+box(0,0,320,10,'#b46437',0)+
  indices(5,i=>box([2,64,139,245,310][i],5,8,95,'#b9673d',0)).join('')+
  box(0,95,320,12,'#b26738',0)+box(72,6,68,80,'#7b4530')+
  box(76,10,60,71,'#fbe3aa')+path('M77 63V11H136V64Z','#b7e3d6','none')+
  circle(117,29,10,10,'#fff5c5','none')+path('M77 52L89 36L96 48L105 36L116 51L122 43L136 56V79H77Z','#7bb7a0','none')+
  path('M77 66Q94 53 105 63Q125 51 136 67V79H77Z','#577e64','none')+
  path('M105 10V80M77 28H136M77 64H136','none','#8b4d2c',3)+wood(65,79,82,13)+
  path('M22 6V24M51 5V31')+place(22,28,.66,bloom(1))+place(51,36,.54,bloom(0))+
  box(252,23,51,63,'#895340')+box(256,27,43,58,'#a16541')+path('M264 28V82M275 28V82M287 28V82','none','#8f5032')+
  circle(289,59,3,3,'#ffe492'),'0 0 320 108')
 window.loftHouse=({s,popup,hide,save,sfx,shot})=>{
  const data=s.loft=window.readLoft(s)
  const pet=()=>s.farm.pet==='cat'?'橘饼':s.farm.pet==='dog'?'芝麻':''
  const unlocked=()=>s.kiosk?.count||0
  const ready=p=>p&&p.ready<=Date.now()
  const phase=p=>p?(ready(p)?2:p.ready-Date.now()>time[p.kind]*500?0:1):-1
  const primary=(act,text,extra='')=>'<button class="lfPrimary" data-lf="'+act+'" '+extra+'>'+text+'</button>'
  const btn=(act,text,extra='')=>'<button data-lf="'+act+'" '+extra+'>'+text+'</button>'
  const line=txt=>'<div class="lfLine" role="status">'+txt+'</div>'
  const row=txt=>'<div class="lfRow">'+txt+'</div>'
  const portrait=(key)=>'<span class="lfVisitor">'+(key==='kid'||key==='wood'?window.windowActor(key):window.visitorSprites[key])+'</span>'
  const petColor=()=>window.sewing?.color('home')||'#e4aa69'
  const frames=()=>indices(3,i=>(s.bazaar?.won&data.cards&(1<<i))?'<span>'+(window.bazaar?.postcard(i)||'')+'</span>':'').join('')
  const top=()=>'<div class="lfWall">'+wall+'<div class="lfCurtain">'+(window.sewing?.curtain('home')||'')+'</div>'+
   (data.ruler&&unlocked()?'<span class="lfRuler">'+ruler+'</span>':'')+
   (s.route.frontier>=260?'<span class="lfBell">'+bell+'</span>':'')+
   '<div class="lfFrames">'+frames()+'</div></div>'
  let panel,timer,linkTimer,draft,chosen=-1,suite=0
  const hasBed=i=>Number.isInteger(i)&&i>=0&&i<s.home.level
  function show(title,html,actions,tab=0){
   if(!panel?.isConnected||!$('#dialog').open){
    popup('<div id="lfPanel"></div>',()=>{clearInterval(timer);panel=null;updateLink()})
    panel=$('#lfPanel')
   }
   clearInterval(timer)
   const nav=tab<0?'':'<nav class="lfTabs">'+['窗台','二楼','做客'].map((label,i)=>btn('nav'+i,label,'aria-pressed="'+(i===tab)+'"')).join('')+'</nav>'
   const focus=document.activeElement?.dataset?.lf
   panel.innerHTML='<h2 id="dtitle">'+title+'</h2>'+nav+html
   const clicks={nav0:windowsill,nav1:upstairs,nav2:guests,back:hide,...actions}
   panel.querySelectorAll('[data-lf]').forEach(b=>{
    b.onclick=()=>{
     if(!b.isConnected||!$('#dialog').open)return
     sfx('tap');clicks[b.dataset.lf]?.()
    }
    if(focus&&focus===b.dataset.lf)b.focus({preventScroll:true})
   })
   $('#page').scrollTop=0
  }
  function open(){
   if(data.opened)return windowsill()
   show('门缝里的小信', '<div class="lfLetter">'+portrait(1)+notelet+'</div>'+line('“上回说好的花籽，我带来啦。蓝的那包，是我和阿翎一起种过的「燕子来信」。”')+
   '<div class="lfSeeds">'+kinds.map((name,k)=>'<div>'+pot(k)+'<b>'+name+'</b></div>').join('')+'</div>'+
   line(!s.home.level?'花籽先存好。盖起桃花小筑就能开花箱。':'选花箱播种，花会自己长大。收下后会留种，随时还能再开一茬。')+
    row(btn('back','晚点拆')+primary('take','拆信收下花籽')),{
    take(){data.opened=true;save();sfx('win');windowsill('花籽收好了。'+(s.home.level?'点一只空花箱试试。':'盖好小屋再来。'))}
   },-1)
  }
  const petStation=()=>'<div class="lfStation" style="--lfMat:'+petColor()+'"><span class="lfMat"></span>'+
    (pet()?'<span class="lfPet">'+ruralArt(s.farm.pet)+'</span>':'')+'</div>'
  function scene(visitor=''){
   return '<div class="lfStage">'+top()+petStation()+
    (data.stool&&unlocked()>=3?'<span class="lfStool">'+stool+'</span>':'')+
    '<span class="lfPlate">'+(window.cook?.plate()||'')+'</span>'+
    '<span class="lfHost">'+shot('suit'+s.suit)+'</span>'+visitor+'</div>'
  }
  function windowsill(msg=''){
   const lv=s.home.level
   const orders={pick0:()=>pick(0),pick1:()=>pick(1),bag:inventory,play:visitPet,
    build(){hide();$('#yardTabs [data-room="0"]')?.click()},
    pets(){hide();$('#myPets')?.click()}}
   if(!lv){
    return show('小满的花籽', '<div class="lfLetter">'+portrait(1)+notelet+'</div>'+line('花籽和窗垫都给你留着。先回院里盖一间桃花小筑，20 文就能在窗台养花。')+
     row(btn('back','回小家')+primary('build','去看屋舍')),orders)
   }
   const tiles=indices(2,i=>{
    if(!hasBed(i))return btn('build',pot(-1)+'<b>第二只花箱</b><small>扩建小楼 ›</small>','class="lfBox lfLocked"')
    const p=data.beds[i]
    return btn('pick'+i,pot(p?.kind??-1,phase(p))+'<b>'+(p?kinds[p.kind]:'空花箱')+'</b><small></small>','class="lfBox" data-phase="'+phase(p)+'"')
   }).join('')
   const have=data.stock.reduce((a,b)=>a+b,0)
   show('小满的花籽',scene()+row(tiles)+line(msg||(data.beds.some(ready)?'花开啦！点花箱收花，留下的种子还能再播。':data.beds.some(Boolean)?'离开后也会长大，开了不会谢。':'点空花箱播种。花可以送人，插在米铺，或放进花匣。'))+
    row(btn(pet()?'play':'pets',pet()?'找'+pet():'选宠物')+primary('bag','花匣 · '+have)+btn('back','回小家')),orders)
   const tick=()=>{
    for(let i=0;i<s.home.level;i++){
     const p=data.beds[i],b=panel?.querySelector('[data-lf="pick'+i+'"]')
     if(!b)continue
     if(+b.dataset.phase!==phase(p)){
      b.dataset.phase=phase(p)
      b.querySelector('svg').outerHTML=pot(p.kind,phase(p))
      if(ready(p)){panel.querySelector('.lfLine').textContent=kinds[p.kind]+'开啦，点花箱收花。';updateLink()}
     }
     b.querySelector('small').textContent=p?(ready(p)?'收花 · 留种':Math.ceil((p.ready-Date.now())/1000)+' 秒后花开'):'点这里播种'
    }
   }
   tick();timer=setInterval(tick,500)
  }
  function pick(i){
   const p=data.beds[i]
   if(p){
    if(!ready(p))return windowsill(kinds[p.kind]+'正在长大，可以先照顾宠物，回来再收花。')
    data.beds[i]=null
    data.stock[p.kind]=add(data.stock[p.kind])
    data.picked=add(data.picked);save();sfx('win')
    return inventory(kinds[p.kind]+' +1，种子已经留好啦。',{i,kind:p.kind})
   }
   const actions={cancel:windowsill}
   const choices=kinds.map((name,k)=>{
    actions['sow'+k]=()=>{
     if(!hasBed(i)||data.beds[i])return
     data.beds[i]={kind:k,ready:Date.now()+time[k]*1000}
     save();windowsill('种下了'+name+'，不用浇水，去忙别的也能长大。')
    }
    const n=2-data.beds.filter(b=>b?.kind===k).length
    return btn('sow'+k,pot(k)+'<strong>'+name+'<small>'+seeds[k]+'</small></strong><b>'+time[k]+' 秒<br>种子 × '+n+'</b>')
   }).join('')
   show('挑一包花籽',line('第 '+(i+1)+' 只花箱 · 播种不花钱，收花自动留种。')+'<div class="lfList">'+choices+'</div>'+row(btn('cancel','回窗台')),actions,-1)
  }
  function inventory(msg='',replant){
   const actions={cancel:windowsill,clear(){data.display=-1;save();inventory('花瓶收起啦，原来的陈设还在。')}}
   const helper=s.stalls?.rows?.[0]
   const canSow=replant&&helper?.joined&&!helper.rest
   if(canSow)actions.repeat=()=>{
    const {i,kind}=replant
    if(data.beds[i]||!hasBed(i)||helper.rest)return
    data.beds[i]={kind,ready:Date.now()+time[kind]*1000}
    save();inventory('芋圆用刚留的种子补了一株'+kinds[kind]+'，菜园排班不变。')
   }
   const items=kinds.map((name,k)=>{
    actions['flower'+k]=()=>use(k)
    const stock=data.stock[k]
    return btn('flower'+k,pot(k)+'<strong>'+name+' × '+stock+'<small>'+((data.letters>>k)&1?'阿翎寄来了回信 ›':stock?'装瓶或送给阿翎':'先去窗台种一朵吧')+'</small></strong><b>'+(stock?'取一朵 ›':(data.letters>>k)&1?'读信 ›':'')+'</b>',!stock&&!(data.letters&(1<<k))?'disabled':'')
   }).join('')
   show('晒花小匣',line(msg||'摘下的花会留在这里。每朵只用一次，先看再决定。')+
    '<div class="lfList">'+items+'</div>'+
    (canSow?row(btn('repeat','请芋圆补种'+kinds[replant.kind]+' · 这一次')):'')+
    (data.display<0?'':row(btn('clear','收起铺里的'+kinds[data.display])))+
    row(btn('cancel','回窗台')+primary('back','存好回院里')),actions,-1)
  }
  const letters=['“我把金盏夹在头一封信里，天还没亮就有了太阳。”','“在屋顶看出去，凤仙花和你家的小灯笼一样红。”','“蓝花真开啦。我留一朵夹进给小满的信，再画一朵给你。”']
  function use(k){
   const name=kinds[k],own=!!data.stock[k],sent=!!(data.letters&(1<<k))
   if(!own&&sent)return letter(k)
   show('一朵'+name,'<div class="lfLetter">'+vase(k)+portrait(3)+'</div>'+
    line('确认后用掉 1 朵。'+(data.display>=0?'摆进米铺会替换原来的'+kinds[data.display]+'。':'也可以把花留下来。'))+
    row(primary('place','摆进米铺',data.display===k?'disabled':'')+(sent?btn('letter','回信已收 ›'):primary('send','送给阿翎')))+row(btn('cancel','留在花匣')),{
     cancel:()=>inventory(),letter:()=>letter(k),
     place(){
      if(!data.stock[k]||data.display===k)return
      data.stock[k]--;data.display=k;save();sfx('win')
      show('窗边的'+name,'<div class="lfLetter lfSniff">'+vase(k)+portrait(1)+'</div>'+line('小满停下脚步。“连花都来看你开店了！下回来，我想坐得离它近一点。”')+
       row(btn('bag','回花匣')+primary('back','收好花匣')), {bag:()=>inventory()},-1)
     },
     send(){
      if(!data.stock[k]||(data.letters&(1<<k)))return
      data.stock[k]--;data.letters|=1<<k;s.farm.favor[3]=add(s.farm.favor[3]);save();sfx('win');letter(k,true)
     }
    },-1)
  }
  function letter(k,first=false){
   show('阿翎的回信','<div class="lfLetter">'+portrait(3)+pot(k)+'</div>'+line(letters[k])+
    line(first?'阿翎好感 +1 · 蓝印信笺已收进花匣':'这封信一直夹在'+kinds[k]+'旁边。')+row(btn('bag','回花匣')+primary('back','收好信')), {bag:()=>inventory()},-1)
  }
  function floor(cells,editing=false){
   const route=petPath(cells)
   const bed=indices(12,i=>{
    const f=cells[i],id=f%9
    const body=f>=0?'<i class="lfObject'+(f>=9?' flip':'')+'">'+furnitureArt[id]+'</i>':
     i===perch?'<i class="lfMat"></i>':i===entrance?'<b>门口</b>':editing&&route.includes(i)?'<i class="lfPaw">'+paw+'</i>':''
    const label='第 '+(i+1)+' 格 · '+(f>=0?furniture[id]:i===perch?'窗垫':i===entrance?'门口':'空位')
    const opens=editing&&f>=0&&!route.length&&petPath(cells.map((value,j)=>i===j?-1:value)).length
    return editing?btn('cell'+i,body+(opens?'<i class="lfMove">挪</i>':''),'aria-label="'+label+(opens?' · 移开可通行':'')+'" aria-pressed="'+(id===chosen&&id>=0)+'"'):'<span>'+body+'</span>'
   }).join('')
   return '<div class="lfRoom '+(data.version?'lfDusk ':'')+(editing?'lfEditing':'')+'" style="--lfMat:'+petColor()+'">'+top()+
    '<div class="lfFloor">'+bed+
     (!editing&&pet()?'<span class="lfRunner">'+ruralArt(s.farm.pet)+'</span>':'')+
     (!editing?'<span class="lfLoftCake">'+(window.cook?.plate()||'')+'</span>':'')+'</div></div>'
  }
  function upstairs(msg=''){
   if(s.home.level<2){
    return show('听雨小楼',floor(empty())+
     line('三套共九件家具都给你留着。'+(s.home.level?'花 88 文扩建小楼，解锁二楼和第二只花箱。':'先盖小筑，扩建后就能住进二楼。'))+
     row(btn('back','回院里')+primary('build','去看屋舍')),{build(){hide();$('#yardTabs [data-room="0"]')?.click()}},1)
   }
   const v=data.version
   const switcher=row(['朝花间','暮雨间'].map((title,i)=>btn('room'+i,title,'aria-pressed="'+(i===v)+'"')).join(''))
   const select=i=>{data.version=i;save();upstairs(i?'暮雨间 · 另一套摆法。':'朝花间 · 第一缕阳光照上窗台。')}
   const postcards=s.bazaar?.won?row(btn('frame','挑张早市街景挂起来 ›')):''
   show('听雨小楼',switcher+floor(data.layouts[v])+line(msg||'每间可各存一套布局。窗边给小伙伴留了坐垫，门口要能走得通。')+
    row(btn('back','回院里')+primary('edit','布置房间')+btn('play',pet()?'找'+pet():'选宠物'))+postcards,{
     room0:()=>select(0),room1:()=>select(1),frame:hang,
     edit(){draft=data.layouts[v].slice();chosen=-1;suite=0;edit()},
     play(){if(!pet()){hide();$('#myPets')?.click();return}visitPet(true)}
    },1)
  }
  function hang(){
   const actions={close:()=>upstairs()}
   const cards=indices(3,i=>{
    if(!(s.bazaar?.won&(1<<i)))return ''
    actions['hang'+i]=()=>{data.cards^=1<<i;save();hang()}
    return btn('hang'+i,'<span>'+(window.bazaar?.postcard(i)||'')+'</span><b>'+(data.cards&(1<<i)?'收起':'挂上')+' · '+['巷口书声','早渡炊烟','帘下花影'][i]+'</b>')
   }).join('')
   show('挂一幅街景',floor(data.layouts[data.version])+'<div class="lfList">'+cards+'</div>'+row(primary('close','摆好了')),actions,-1)
  }
  const pos=id=>id<0?-1:draft.findIndex(k=>k%9===id)
  function edit(msg=''){
   const at=pos(chosen),ok=petPath(draft).length>0
   const actions={
    cancel(){
     if(draft.every((k,i)=>data.layouts[data.version][i]===k))return upstairs()
     show('放回原处？',floor(draft)+line('本次试摆还没存好。退出后，屋里恢复到上次保存的样子。')+row(btn('leave','放弃试摆')+primary('stay','接着摆')),{leave:()=>upstairs(),stay:()=>edit()},-1)
    },
    turn(){if(at<0)return;draft[at]=(draft[at]+9)%18;edit(furniture[chosen]+'转了个向。')},
    return(){if(at<0)return;draft[at]=-1;chosen=-1;edit('收回家具柜了。')},
    commit(){
     if(!petPath(draft).length)return edit('窗垫到门口不通。先挪开一件家具吧。')
     data.layouts[data.version]=draft.slice();save();sfx('win');upstairs('布置好啦！另一间的摆法也留着。')
    }
   }
   const tabs=row(suites.map((name,i)=>{
    actions['set'+i]=()=>{suite=i;chosen=-1;edit()}
    return btn('set'+i,name,'aria-pressed="'+(suite===i)+'"')
   }).join(''))
   const rack='<div class="lfRack">'+indices(3,i=>{
    const id=suite*3+i
    actions['pickItem'+id]=()=>{chosen=chosen===id?-1:id;edit()}
    return btn('pickItem'+id,furnitureArt[id]+'<b>'+furniture[id]+'</b>'+(pos(id)>=0?'<i>✓</i>':''),'aria-pressed="'+(id===chosen)+'"')
   }).join('')+'</div>'
   indices(12,i=>{
    actions['cell'+i]=()=>{
     if(i===entrance||i===perch)return edit(i===entrance?'门口要留空，宠物才进得来。':'这里是窗垫，留给橘饼和芝麻。')
     if(draft[i]>=0){
      const found=draft[i]%9
      chosen=chosen===found?-1:found
      if(chosen!==-1)suite=Math.floor(found/3)
      return edit()
     }
     if(chosen<0)return edit('先挑一件家具，再点要摆放的空位。')
     draft[i]=at<0?chosen:draft[at]
     if(at>=0)draft[at]=-1
     edit()
    }
   })
   const unblock=!ok&&draft.some((f,i)=>f>=0&&petPath(draft.map((v,j)=>j===i?-1:v)).length)
   const guide=at>=0?furniture[chosen]+' · 点空格移动，或转向、收起。':chosen>=0?'选了'+furniture[chosen]+'，点空格摆放。':'先挑家具，再点格子。脚印是宠物的小路。'
   show(data.version?'暮雨间':'朝花间',floor(draft,true)+
    line(ok?msg||guide:unblock?'移开任意一件标「挪」的家具，宠物就能走过去。':'窗垫到门口不通。挪开家具，给宠物留条路。')+tabs+rack+
    row(btn('cancel','返回')+btn('turn','转向',at<0?'disabled':'')+btn('return','收起',at<0?'disabled':'')+primary('commit','保存',ok?'':'disabled')),actions,-1)
  }
  function visitPet(inRoom=false){
   const name=pet(),dog=s.farm.pet==='dog',woven=s.sewing?.joined
   const title=dog?(woven?'芝麻拖来软垫':'芝麻捡到了纸包'):(woven?'橘饼在踩奶':'橘饼占了窗台')
   const msg=dog?(woven?'喜欢这块新布？好好好，把垫子拖近点，咱们挨着坐。':'有个纸包掉啦！芝麻叼起纸包，一路跑到门口递给你。'):(woven?'新织的垫子真软，橘饼伸出小爪，左一下，右一下。':'把最后一缕阳光留给橘饼。嘘，别吵醒它。')
   const cells=inRoom?data.layouts[data.version]:empty()
   show(title,'<div class="lfPlay">'+floor(cells)+'</div>'+line(msg)+
    row(btn('again','再看一次')+primary('done',inRoom?'回二楼':'回窗台')),{
     again:()=>visitPet(inRoom),done:()=>inRoom?upstairs():windowsill()
    },-1)
   const runner=panel.querySelector('.lfRunner')
   if(dog){
    if(woven){
     panel.querySelector('.lfMat').style.visibility='hidden'
     runner.insertAdjacentHTML('beforeend','<i class="lfDrag"></i>')
    }else runner.insertAdjacentHTML('beforeend','<i class="lfParcel">'+parcel+'</i>')
    const steps=petPath(cells),dest=steps[steps.length-1]
    const offsets=i=>({left:(i%4*25)+'%',top:Math.floor(i/4)*100/3+'%'})
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&runner.animate){
     runner.classList.add('lfJog')
     runner.animate(steps.map(offsets),{delay:420,duration:steps.length*440,easing:'ease-in-out',fill:'forwards'})
    }else Object.assign(runner.style,offsets(dest))
    panel.querySelector('.lfFloor').insertAdjacentHTML('beforeend','<span class="lfWaiter">'+shot('suit'+s.suit)+'</span>')
   }else{
    runner.classList.add(woven?'lfKnead':'lfNap')
    runner.insertAdjacentHTML('beforeend',woven?'<i></i><i></i>':'<b>z Z</b>')
   }
  }
  function guests(){
   const left=unlocked()
   const gift1=left>=1?(data.ruler?'收起量尺':'挂上量尺'):'预订 1 单 · 量尺'
   const gift2=left>=3?(data.stool?'收起矮凳':'摆上矮凳'):'预订 3 单 · 矮凳'
   const paint=left>=3?(data.stool?'月牙可以试坐啦。':'木伯寄来的回礼到了，试着把矮凳摆出来吧。'):'到米铺的小窗完成预订，领木伯的回礼。'
   if(!s.home.level)return show('窗边来客',scene()+line('小客人的座位先给你留好，盖好桃花小筑再请他们来做客。')+row(btn('back','回院里')),{},2)
   show('窗边来客',scene()+line(paint)+row(btn('rule',gift1,left<1?'disabled':'')+btn('seat',gift2,left<3?'disabled':''))+
    '<div class="lfList">'+['月牙','木伯'].map((name,i)=>btn('invite'+i,portrait(i?'wood':'kid')+'<strong>'+name+'<small>'+(i?'带他看看花架':'邀她来比身高')+'</small></strong><b>'+(data.invited&(1<<i)?'再见面':'请来坐坐')+' ›</b>')).join('')+'</div>'+row(btn('back','回小家')),{
     rule(){if(!left)return;data.ruler=!data.ruler;save();guests()},
     seat(){if(left<3)return;data.stool=!data.stool;save();guests()},
     invite0:()=>invite(0),invite1:()=>invite(1)
    },2)
  }
  function invite(i){
   const measured=data.ruler&&unlocked(),seated=data.stool&&unlocked()>=3
   const shelf=data.layouts[data.version].some(k=>k%9===4)
   const remark=i?(shelf?'“花架摆在这儿好。上层放喜光的金盏，下层留给蓝花。”':'“窗边留个花架吧。你在楼上摆一座，我来帮你看看。”'):
   (seated?'“这张小凳子刚刚好，坐在这儿，连河上的小船都看得见！”':measured?'“阿婆说我又长了一点。量尺上这朵花，刚好到我耳朵！”':'“下次能给我留一把小凳子吗？我想坐着看花。”')
   data.invited|=1<<i;s.home.invites=add(s.home.invites);save()
   const pose=i?'wood':seated?'sit':measured?'measure':'kid'
   const preview=layout(i?[4,-1,2,-1,7,-1,-1,0,-1,-1,1,8]:[8,-1,2,7,0,-1,-1,6,1,-1,4,-1])
   show((i?'木伯':'月牙')+'的摆设图','<div class="lfVisit '+pose+'">'+scene(portrait(i?'wood':'kid'))+'</div>'+line(remark)+
    '<div class="lfSketch">'+floor(preview)+'</div>'+line('送你的摆设图 · '+(i?'窗边花架':'临窗小桌')+'，回来做客还可以看。')+
    row(btn('again','回窗边')+primary('use',s.home.level>=2?'试摆这张图':'先收好')),{
     again:guests,use(){if(s.home.level<2)return guests();chosen=-1;suite=i;draft=preview.slice();edit('先试一试，点保存才会替换当前布局。')}
    },-1)
  }
  function updateLink(){
   clearTimeout(linkTimer)
   const b=$('#loftLink')
   if(!b)return
   const done=data.beds.find(ready)
   const next=data.beds.filter(p=>p&&!ready(p)).map(p=>p.ready-Date.now())
   if(next.length)linkTimer=setTimeout(()=>{if(b.isConnected)updateLink()},Math.min(...next)+50)
   b.classList.toggle('lfNew',!!done||!data.opened)
   b.innerHTML=pot(done?.kind??data.beds.find(Boolean)?.kind??2)+'<b>'+(!data.opened?'小满来信':done?'收花 · 花窗':s.home.level===2?'花窗 · 二楼':'花窗')+'</b>'
  }
  function yard(stage){
   stage.insertAdjacentHTML('beforeend','<button id="loftLink" aria-haspopup="dialog"></button>')
   const b=stage.querySelector('#loftLink')
   updateLink();b.onclick=open
  }
  function shop(room){
   if(data.display>=0)room.insertAdjacentHTML('beforeend','<span class="lfVase">'+vase(data.display)+'</span>')
  }
  function admire(node,guest){
   node.classList.toggle('lfAdmire',guest===1&&data.display>=0)
  }
  return {yard,shop,admire}
 }
})()
