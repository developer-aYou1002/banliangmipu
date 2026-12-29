// 桃花巷漫游。每个时段保存一张逛街签，重开仍是同一位路人、同一份委托。
;window.stroll=(()=>{
 'use strict'
 const shops=[
  ['小满','花铺','青菜','leaf',1,'这枝给桃夭，没开的那朵给明天。'],
  ['桥头阿婆','绣坊','紫薯','yam',0,'针脚密密的，连风也钻不进来。'],
  ['阿笼','渡口','稻穗','rice',2,'船稳啦！下趟带你去数桥洞。'],
  ['阿翎','驿站','紫薯','yam',3,'回信我来送，一定赶在茶凉前！']
 ]
 const finds=[
  ['月牙','一只纸兔子躲在门后。','一起折耳朵','纸兔书签','它现在听得见你来啦！','画两颗眼睛','小兔画片','它盯着你的耳朵看呢！'],
  ['木伯','正修一把吱呀响的椅子。','扶稳椅脚','榫头小马','剩的小木头，做匹小马送你。','递上木蜡','松木小梳','来，给兔耳梳梳毛。'],
  ['浮浮','把刚捞起的叶子排成了队。','折一条船','绿叶小舟','第一艘就叫桃夭号！','捏一顶帽','荷叶凉帽','一顶给你，一顶给我。'],
  ['铃枝','正为新绣样挑颜色。','选霞光红','霞色盘扣','把这一小片天别在袖口吧。','选柳叶绿','柳芽盘扣','看，风一吹，柳枝就活啦。']
 ]
 const words=[
  ['晒花瓣','晾席面','收遮阳棚','数星星'],
  ['接檐下的雨','在棚下躲雨','撑伞等船','听雨点敲窗'],
  ['找雾里的招牌','等雾散开','摸着栏杆看河','提灯照路'],
  ['堆雪兔','拍落檐雪','扫净石阶','围炉烘手']
 ]
 const actors=[()=>window.windowActor('kid'),()=>window.windowActor('wood'),()=>window.alleyBook.avatar(0),()=>window.alleyBook.avatar(3)]
 const cards=[['粉桃','金桂','白梅'],['花扣','叶扣','云扣'],['一斤','二斤','三斤'],['花铺','绣坊','渡口']]
 const range=(n,length)=>Number.isSafeInteger(n)&&n>=0&&n<length
 const fresh=()=>({at:0,tick:-1,pick:0,seed:0,choice:-1,visits:[0,0,0,0],done:0,album:0,first:true})
 function read(raw){
  if(raw===undefined)return fresh()
  const {at,tick,pick,seed,choice,visits,done,album,first}=raw
  if(!range(at,4)||!(tick===-1||range(tick,Number.MAX_SAFE_INTEGER))||!range(pick,4)||!range(seed,6)||
   ![-1,0,1].includes(choice)||!Array.isArray(visits)||visits.length!==4||!visits.every(n=>range(n,1000000000))||
   !range(done,16)||!range(album,256)||typeof first!=='boolean'||(choice!==-1&&!(album&1<<(pick*2+choice)))||
   visits.some((n,i)=>!n&&(done&1<<i)))throw Error('桃花巷漫游记录不完整')
  return {at,tick,pick,seed,choice,visits:visits.slice(),done,album,first}
 }
 function init(s){try{s.stroll=read(s.stroll)}catch{s.stroll=fresh()}}
 const count=s=>s.stroll?.visits?.reduce((a,b)=>a+b,0)||0
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const g=(x,y,inside,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+inside+'</g>'
 const path=(d,c,b='#854627',w=1.5)=>'<path d="'+d+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>'
 const line=(d,c,w)=>path(d,'none',c,w)
 const rect=(x,y,w,h,c,r=0,b='#854627')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'" stroke="'+b+'" stroke-width="1.4"/>'
 const disc=(x,y,r,c,b='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+b+'" stroke-width="1.4" fill="'+c+'"/>'
 const flower=(c,r=6)=>repeat(5,i=>g(0,0,disc(0,-r,r*.85,c),i*72))+disc(0,0,r*.66,'#ffbd35')
 const motives=[
  line('M1 14L-1 -3','#42714a',3)+path('M0 13Q2 3 14 3Q13 12 0 13','#b7d568','#558142')+g(-3,-3,flower('#f47e77')),
  disc(0,0,12,'#ffe9c9')+line('M-10 3Q0 13 10 -4','#c95057',3)+line('M-6 -9L8 7','#639586',3)+g(0,0,flower('#ff9e93',3)),
  path('M-15 3H15Q11 14 0 13Q-12 12 -15 3ZM-7 3V-12L8 1H-7','#f8bd57','#ab6031')+line('M-13 14Q-7 17 0 14T13 14','#baf4f0',2),
  rect(-14,-9,28,20,'#fff4c9',2)+line('M-13 -7L0 3L13 -7','#bc6e41',2)+disc(0,2,4,'#db5456')
 ]
 const svg=(body,box='-18 -18 36 36')=>'<svg viewBox="'+box+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+body+'</svg>'
 const colors=['#ba4b42','#347d72','#376897','#ac6737']
 const emblem=i=>svg(disc(0,0,17,colors[i],'#804327')+motives[i])
 const lantern=x=>line('M'+x+' 0v40','#ac4528',2)+rect(x-7,7,14,22,'#e95b3b',6)+rect(x-5,6,10,3,'#ffcb54',1)+rect(x-5,28,10,3,'#ffcb54',1)+disc(x-1,16,4,'#ffcb72')
 function house(i,lit){
  const c=colors[i],lat=lit?'#ffcf70':'#ffebb9'
  const pane=x=>g(x,96,rect(-22,0,44,49,lat,2)+repeat(4,j=>line('M'+(j*9-13.5)+' 0v49','#ae643d',2))+line('M-21 8h42M-21 35h42','#a35837',2.8))
  const details=[
   repeat(3,n=>g(130+16*n,157,rect(-8,-12,16,14,'#b95438',3)+line('M0 -12l-4 -20M0 -12l8 -27','#437d4b',3)+g(-5,-31,flower('#ffb6ab',5))+g(8,-35,flower('#fff3d4',5)))),
   repeat(4,n=>g(122+13*n,97,rect(0,0,12,43+n%2*9,['#b44145','#ffc76e','#8884ba','#61987d'][n],1)+g(6,16,flower('#fff0ba',2)))),
   g(138,138,path('M-25 2L43 -2Q33 13 12 14Q-15 16 -25 2','#c47b38')+path('M-10 0Q-8 -33 17 -28Q32 -26 35 -2','#e8b452')+line('M7 -26Q15 -17 14 0M18 -24Q23 -18 23 -1','#bb6b35',3)),
   g(144,130,rect(-4,3,8,25,'#9e5b34')+rect(-18,-17,36,31,'#ba4738',4)+line('M-13 -10h26','#7d382d',4)+g(0,3,motives[3],0,.65))
  ][i]
  return rect(4,63,180,95,'#fbe5bb',4)+rect(61,72,60,86,'#673a26',6)+rect(65,91,52,65,'#9d5f40',3)+pane(33)+pane(151)+
   repeat(4,j=>g([6,60,121,183][j],79,rect(-4,0,8,79,'#b46539',1)+rect(-7,69,14,11,'#bda182',2)))+
   rect(-2,155,194,8,'#b88a5e',3)+rect(49,158,84,9,'#e1b97c',2)+g(-125,2,details)+
   path('M-10 74Q32 67 43 41H146Q155 66 199 74L196 81H-8Z',i%2?'#4b726f':'#5d6473')+
   repeat(17,j=>line('M'+(44+j*6.3)+' 44Q'+(30+j*8)+' 60 '+(j*12-1)+' 74','#a9b7af',2))+
   path('M-11 72Q93 85 199 72L197 82Q100 95 -10 82Z','#773f2f')+
   line('M-10 75Q95 88 198 75','#dda574',2)+path('M31 38Q94 45 157 38L154 44H34Z','#416863')+
   g(12,82,lantern(0))+g(173,82,lantern(0))+
   repeat(6,j=>g(19+24*j,84,rect(0,0,24,16,j%2?c:'#ffe1a1',6)+rect(0,-1,24,8,j%2?c:'#ffe1a1',0,'none')))+
   rect(45,53,98,36,'#6e3520',7)+rect(48,56,92,30,c,5,'#ffdb82')+g(66,70,motives[i],0,.83)+
   '<text x="85" y="79" fill="#fff4ce" font-family="serif" font-weight="900" font-size="22">'+shops[i][1]+'</text>'
 }
 function street(clock,lit){
  const light=clock.phase===3
  const sky=['#9ad7d6','#72cade','#ffac82','#394976'][clock.phase]
  const water=['#73c6bd','#75cfc6','#d69978','#498490'][clock.phase]
  const floor=['#f6ca93','#f6cf9f','#efae77','#d69966'][clock.phase]
  const wall=repeat(5,i=>g(20+214*i,0,
   path('M0 143Q36 128 24 52M22 76Q-8 68 -13 43','none','#8c5035',6)+
   repeat(16,j=>disc(15+Math.sin(j*5.1)*31,35+Math.cos(j*2.5)*23,17,['#eb8d8c','#6eafa1','#76b7a3','#dad5db'][clock.season]))+
   repeat(24,j=>g(12+Math.sin(j*2.3)*38,34+Math.cos(j*3.9)*24,flower(['#ffbcb9','#fdfff3','#ffd464','#fffdfd'][clock.season],3+j%3)))))
  const ombre='<defs><linearGradient id="swWash" x2="0" y2="1"><stop stop-color="#fff8ab" stop-opacity=".13"/><stop offset=".56" stop-color="#ffdfbb" stop-opacity=".11"/><stop offset=".92" stop-color="#b33f17" stop-opacity=".2"/></linearGradient></defs>'
  const body=ombre+rect(0,0,960,232,sky,0,'none')+disc(147,31,19,light?'#ffedab':'#fff7cb')+
   repeat(10,i=>g(101*i,0,path('M-73 128Q-18 -65 78 128',light?'#495781':'#82b9af','none')))+wall+
   rect(0,146,960,70,floor,0,'none')+repeat(20,i=>g(48*i,0,rect(0,167,47,16,'#ffdc9c',2,'#d39760')+rect(-24,185,47,16,floor,2,'#d39760')))+
   repeat(4,i=>g(65+i*214,0,house(i,light||clock.phase===2)))+
   repeat(4,i=>g(42+i*214,182,rect(-11,-12,22,12,'#984a28',3)+rect(-13,-15,26,4,'#cf793f',2)+repeat(6,j=>g(0,-12,path('M0 0Q-8 -13 0 -21Q8 -8 0 0',j%2?'#739c47':'#92bc5c','#466532',1),j*27-70))+g(-6,-24,flower('#ffdba3',4))+g(6,-29,flower('#ff9987',5))))+
   rect(0,0,960,211,'url(#swWash)',0,'none')+
   (lit?repeat(24,i=>g(i*42,0,lantern(0),0,.65)):'')+
   rect(0,212,960,24,water,0,'none')+rect(0,202,960,10,'#9c6748')+
   repeat(32,i=>g(i*30,0,line('M3 205H24','#f9c276',2)+line('M0 '+(218+i%3*4)+'h13','#ffe6ac',2)))+
   repeat(7,i=>g(i*151,225,g(0,0,disc(0,0,11,'#6c9958'),0,.88)+g(8,-4,flower('#ffc1ad',5))))
  return svg(body,'0 0 960 232')
 }
 function mount({s,shot,popup,heading,hide,save,sfx}){
  const data=s.stroll,all=()=>data.visits.filter(Boolean).length
  const summary=()=>all()+' / 4 枚店章'
  const $=id=>document.getElementById(id)
  const indices=[0,1,2,3]
  const seen=(i,k)=>data.album&1<<(i*2+k)
  const picked=()=>indices.reduce((n,i)=>n+!!seen(i,0)+!!seen(i,1),0)
  function open(back){
   let node,board,step=0,mode='shop'
   const clock=window.townClock.now(s)
   const weather=Math.max(0,['晴','小雨','薄雾','落雪'].indexOf(clock.weather))
   if(data.tick!==clock.tick){
    data.tick=clock.tick
    data.done=0
    data.choice=-1
    const missing=indices.filter(i=>!seen(i,0)||!seen(i,1))
    // 天气和时段让部分街坊更常露面；先遇见还没集齐纪念的小伙伴。
    const likely=(clock.phase+weather)%4
    const pool=missing.length?missing:indices
    const options=pool.includes(likely)?[...pool,likely]:pool
    data.pick=options[Math.floor(Math.random()*options.length)]
    data.seed=Math.floor(Math.random()*6)
    save()
   }
   const greeting=words[weather][clock.phase]
   const event=finds[data.pick],person=event[0]
   const shopTags=()=>indices.map(i=>'<button data-stop="'+i+'" aria-pressed="'+(data.at===i)+'">'+shops[i][1]+(data.done&1<<i?' ✓':'')+'</button>').join('')
   const forecast=['','rain','fog','snow'][weather]
   const scene='<div class="swView '+forecast+'"><div class="swPan" style="--at:'+data.at+'">'+street(clock,all()===4)+
    indices.map(i=>'<button class="swStore" aria-label="去'+shops[i][1]+'" data-stop="'+i+'" style="left:'+((i*214+65)/9.6)+'%"></button>').join('')+
    indices.map(i=>'<span class="swKeeper" style="left:'+((i*214+160)/9.6)+'%">'+window.visitorSprites[shops[i][4]]+'</span>').join('')+
    '<div class="swRabbit">'+shot('suit'+s.suit,'桃夭')+'</div></div>'+
    (weather?'<div class="swWeather" aria-hidden="true">'+repeat(16,i=>'<i style="left:'+((i*37)%101)+'%;animation-delay:-'+(i%8*.73)+'s"></i>')+'</div>':'')+
    '<button class="swWalker" id="swFind" aria-label="偶遇'+person+'">'+actors[data.pick]()+'<b></b></button></div>'
   popup(heading('桃花巷漫游')+'<section id="swLane"><div class="swMeta"><span>第 '+clock.day+' 天 · '+clock.period+' · '+clock.weather+'</span><button id="swAlbum"></button></div>'+
    scene+'<div id="swStops">'+shopTags()+'</div><div id="swPanel" aria-live="polite"></div>'+
    '<div id="swFoot"><button id="swBack" class="soft">转回巷口</button><button id="swHome" class="soft">回去招待</button></div></section>')
   node=$('swLane');board=$('swPanel')
   const pan=node.querySelector('.swPan')
   const hero=node.querySelector('.swRabbit img')
   window.lopPose(hero,s.suit,'suit')
   function update(){
    for(const [index,k] of [...pan.querySelectorAll('.swKeeper')].entries())k.style.opacity=index===data.at?1:0
    $('swAlbum').textContent='逛巷簿 · '+summary()
    $('swFind').querySelector('b').textContent=(data.choice<0?'偶遇 ':'重温 ')+person
    $('swStops').innerHTML=shopTags()
   }
   const button=(id,label)=>'<button class="primary" id="'+id+'">'+label+'</button>'
   function atShop(message=''){
    const i=data.at,[name,label]=shops[i]
    mode='shop'
    node.classList.remove('swBook')
    const done=data.done&1<<i
    const instruction=data.first?'点街牌带桃夭散步。点左上角的路人聊聊。':name+'在'+greeting+'。'
    board.innerHTML='<div class="swBrief">'+emblem(i)+'<div><b>'+name+'的'+label+'</b><div>'+(message||instruction)+'</div></div></div>'+
     (done?'<div class="swAgain">这会儿帮过忙啦，下个时段再来。</div>':button('swWork',['帮忙扎花','替阿婆穿扣','替阿笼装船','帮阿翎分信'][i]))
   }
   function move(to){
    const from=data.at
    data.at=to;data.first=false;save();sfx('tap')
    pan.style.setProperty('--at',to)
    if(to!==from){
     const rabbit=node.querySelector('.swRabbit')
     rabbit.classList.remove('walking')
     void rabbit.offsetWidth
     rabbit.classList.add('walking')
    }
    update();atShop()
   }
   function challenge(error=false){
    mode='job'
    const i=data.at
    const deck=cards[i],a=(data.seed+i)%3,b=(a+(data.seed%2?1:2))%3
    const choices=[a,b]
    const target=a+b+2
    const title=[
      '扎一束花，先取'+deck[a]+'，再配'+deck[b]+'。',
      '左边穿'+deck[a]+'，右边缀'+deck[b]+'。',
      '船头装了 '+target+' 斤。船尾也放两袋，一样重就行。',
      '阿翎要先到'+deck[a]+'，再飞去'+deck[b]+'。'
    ][i]
    const hint=error?(i===2?'船歪了，换两袋再试。':'没对上，再来一次。'):step?'已选'+deck[step-1]+'，再选一个。':'照嘱咐点两下，选错可重来。'
    board.innerHTML='<div class="swPrompt">'+title+'</div><div class="swChoices">'+deck.map((word,j)=>'<button class="soft" data-card="'+j+'" '+(step===j+1?'disabled':'')+'>'+word+'</button>').join('')+'<button id="swUndo">重来</button></div><span class="swHelp">'+hint+'</span>'
    board.querySelectorAll('[data-card]').forEach((btn,j)=>btn.onclick=()=>{
     if(!btn.isConnected||!valid()||data.done&1<<i)return
     if(!step){
      step=j+1
      challenge()
     }else if(i===2?step+j+1===target:step===choices[0]+1&&j===choices[1]){
      const [name,,food,k,id,ending]=shops[i],first=!data.visits[i]
      data.done|=1<<i
      data.visits[i]=Math.min(999999999,data.visits[i]+1)
      if(first){
       s.farm.produce[k]=Math.min(Number.MAX_SAFE_INTEGER,s.farm.produce[k]+1)
       s.farm.favor[id]=Math.min(Number.MAX_SAFE_INTEGER,s.farm.favor[id]+1)
      }
      save();sfx('win');update()
      window.lopPose(hero,s.suit,'happy',true)
      if(first&&all()===4){
       pan.querySelector('svg').outerHTML=street(clock,true)
      }
      const gain=first?'新店章 · '+food+' +1 · 好感 +1':'第 '+data.visits[i]+' 次帮忙'
      board.innerHTML='<div class="swBrief">'+emblem(i)+'<div><b>'+gain+'</b><div>'+ending+'</div></div></div>'+
       '<div class="swAgain">'+(first?(all()===4?'四家店章齐啦！全巷为你挂起了灯笼。':'已放入菜篮，堂食备料时可加菜。'):'下个时段再来找'+name+'吧！')+'</div>'
     }else{
      step=0;challenge(true)
     }
    })
   }
   function chance(){
    mode='encounter'
    node.classList.remove('swBook')
    const k=data.choice
    board.innerHTML='<div class="swPrompt">'+(k<0?'遇见正在'+greeting+'的'+person+'。'+event[1]:person+'说「'+event[4+k*3]+'」')+'</div>'+
     (k<0?'<div class="swChoices"><button class="soft" data-answer="0">'+event[2]+'</button><button class="soft" data-answer="1">'+event[5]+'</button></div><span class="swHelp">每次选一种，标有「新」的是还没有的纪念。</span>':
      '<div class="swAgain">逛巷簿 · '+event[3+k*3]+'　<button id="swResume">继续逛 ›</button></div>')
    if(k<0){
     for(const btn of board.querySelectorAll('[data-answer]')){
      const fresh=!seen(data.pick,Number(btn.dataset.answer))
      btn.insertAdjacentHTML('beforeend',fresh?'<span class="swFresh">新</span>':'<span class="swKnown">已收</span>')
     }
    }
   }
   function album(){
    mode='album'
    node.classList.add('swBook')
    const stamps=indices.map(i=>'<div '+(data.visits[i]?'':'class="swMissing"')+'>'+emblem(i)+'<b>'+shops[i][1]+'</b><small>'+data.visits[i]+' 次</small></div>').join('')
    const items=finds.map((find,i)=>'<div><b>'+find[0]+'</b><span>'+(seen(i,0)?find[3]:'尚未遇见')+'</span><span>'+(seen(i,1)?find[6]:'尚未遇见')+'</span></div>').join('')
    board.innerHTML='<div class="swStamps">'+stamps+'</div><div class="swHelp">'+(all()===4?'灯笼挂满桃花巷。': '首次帮忙得菜和好感，四章点亮街灯。')+'</div><div class="swFinds"><strong>偶遇纪念 · '+picked()+' / 8</strong>'+items+'</div><button id="swResume">继续逛 ›</button>'
    $('page').scrollTop=0
   }
   function valid(){
    if(window.townClock.now(s).tick===data.tick)return true
    open(back);return false
   }
   node.onclick=e=>{
    const b=e.target.closest('button')
    if(!b||!b.isConnected)return
    if(b.id==='swBack')return back()
    if(b.id==='swHome')return hide()
    if(!valid())return
    if(b.hasAttribute('data-stop'))return move(+b.dataset.stop)
    if(b.id==='swAlbum')return mode==='album'?atShop():album()
    if(b.id==='swFind')return mode==='encounter'?atShop():chance()
    if(b.id==='swResume')return atShop()
    if(b.id==='swWork'||b.id==='swUndo'){
     data.first=false;save()
     step=0;challenge();return
    }
    if(b.hasAttribute('data-answer')&&data.choice<0){
     data.first=false
     data.choice=+b.dataset.answer
     data.album|=1<<(data.pick*2+data.choice)
     save();sfx('win');update();chance()
    }
   }
   let start,swiped=false
   const view=node.querySelector('.swView')
   view.onpointerdown=e=>{start=e.clientX;swiped=false}
   view.onclick=e=>{if(swiped&&e.detail)e.stopPropagation();swiped=false}
   view.onpointerup=e=>{
    if(start===undefined||Math.abs(e.clientX-start)<38)return
    swiped=true
    const next=Math.max(0,Math.min(3,data.at+(e.clientX<start?1:-1)))
    if(next!==data.at)move(next)
    start=undefined
   }
   view.onpointercancel=()=>{start=undefined}
   update();atShop()
  }
  return {open,summary:()=>all()?summary():'逛四家小铺'}
 }
 return {read,init,mount,count}
})()
