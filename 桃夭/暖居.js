// 暖阁与院中陈设共用已购家具的图样。自由布局只在点下「摆好」后写进存档。
;window.cozyRoom=(()=>{
 'use strict'
 const hosts=[
  ['桥头阿婆','想靠着软软的东西，给你讲个故事。','来，手冷不冷？','捂手茶','冰蜜水','这只靠垫里藏着桃花瓣。讲个春天的故事给你听。','绣花枕'],
  ['小满','从花铺带了一枝春天，想找只瓶子。','这杯要和花一样香。','桂花酿','淡盐水','花瓶里留半杯水，明天还会开一朵呢。','小满花篮'],
  ['阿笼','船头的风真大，有把热茶壶就好啦！','刚摇船回来，肚子咕咕叫。','香米团','一杯水','一口热茶下去，船上的雾都散了。','船头小桨'],
  ['阿翎','天色暗的时候，找一盏灯就认得你家。','刚送完信，好想润润嗓子。','梨子汤','脆锅巴','我认得每家的灯，只有这一盏会等我。','羽毛信笺']
 ]
 const basics=['云朵靠垫','桃枝花瓶','暖茶壶','莲花灯']
 const drawings=[
  '<path d="M14 56Q4 43 13 26Q20 17 36 23Q48 8 62 23Q95 14 88 47Q101 71 66 70Q50 83 33 71Q2 74 14 56Z" fill="#f0b777"/><path d="M16 51Q10 26 34 29Q47 12 62 29Q87 17 85 46Q89 66 61 60Q50 73 32 61Q11 63 16 51Z" fill="#fff1d1"/><path d="M23 46H35Q38 38 45 44Q59 33 64 47H72" stroke="#f19c77" fill="none"/>',
  '<path d="M52 54Q40 19 18 24M49 41Q65 21 73 13M49 40Q51 23 48 17" fill="none"/><path d="M37 44H63Q58 51 69 61Q77 77 61 82H39Q23 77 32 62Q42 49 37 44" fill="#7fc6b5"/><path d="M35 68H65M39 50H61" stroke="#fff3cd"/><path d="M53 35Q54 12 68 26Q62 36 53 35M41 33Q21 15 28 40Z" fill="#82bc69"/>',
  '<path d="M65 42Q96 24 87 58Q80 66 67 64M29 52Q13 52 10 36L20 33L32 44" fill="#ffdb98" stroke-width="6"/><path d="M32 32Q4 68 38 76H63Q90 64 68 33Z" fill="#77b9a3"/><ellipse cx="50" cy="33" rx="23" ry="7" fill="#caeac8"/><circle cx="50" cy="22" r="6" fill="#ffc052"/><path d="M33 65H66" stroke="#fee6a7"/>',
  '<path d="M50 7V87" stroke-width="5"/><path d="M50 77V91M44 83V93M56 83V93" stroke="#cc5030"/><rect x="31" y="15" width="38" height="59" rx="8" fill="#d96d3c"/><rect x="18" y="22" width="64" height="44" rx="19" fill="#ffb340"/><ellipse cx="50" cy="44" rx="18" ry="22" fill="#ffe385"/><path d="M50 60Q28 57 30 43Q43 39 50 52Q55 39 70 43Q70 58 50 60" fill="#ff9980"/>',
  '<path d="M10 40Q6 19 27 22L75 27Q99 22 90 44Q99 76 74 68L27 72Q6 80 10 55Z" fill="#ef9973"/><path d="M22 35Q46 38 78 39L79 56L22 59Z" fill="#fff1b3"/>',
  '<ellipse cx="50" cy="45" rx="22" ry="31" fill="none" stroke-width="8"/><path d="M18 44H82L73 80H27Z" fill="#f0b060"/><path d="M24 54H76M25 63H75M30 73H70" stroke="#fff0b0"/>',
  '<path d="M13 63Q43 70 84 47Q69 83 37 78Z" fill="#d98843"/><path d="M46 59V15L17 53Z" fill="#fff4ce"/><path d="M80 10L59 62L44 68L53 49Z" fill="#f6b84e"/>',
  '<path d="M12 30H85V78H12Z" fill="#fff2cc"/><path d="M12 30L48 58L85 30" fill="none"/><path d="M42 52Q44 23 86 10Q88 39 42 52L28 63" fill="#95bac7"/>',
  '<ellipse cx="50" cy="58" rx="42" ry="26" fill="#df9a53"/><ellipse cx="50" cy="48" rx="41" ry="23" fill="#f8bc7c"/><ellipse cx="50" cy="50" rx="32" ry="14" fill="#fff1d1"/><path d="M18 63Q50 80 82 63" fill="none" stroke="#fff1d1"/>'
 ]
 const bloom=(x,y)=>'<g transform="translate('+x+' '+y+')" stroke="#a95539" fill="#ffafa0" stroke-width="1.6">'+[0,72,144,216,288].map(r=>'<ellipse transform="rotate('+r+')" cy="-6" rx="4.9" ry="6"/>').join('')+'<circle r="3.5" fill="#ffdf62"/></g>'
 const stems=[[],[[21,25],[71,17],[46,13]],[[50,50]],[],[[49,49]],[[26,38],[46,27],[67,40]],[],[[48,55]],[]]
 const artFor=id=>id>=9?window.furnishings[id-9].art:'<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#814321" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">'+drawings[id]+stems[id].map(p=>bloom(...p)).join('')+'</g></svg>'
 const name=id=>id>=9?window.furnishings[id-9].name:id===8?'软绵小窝':id>=4?hosts[id-4][6]:basics[id]
 const starter=()=>[[0,17,68],[1,22,31],[2,82,67],[3,80,23]]
 const fresh=()=>({items:starter(),visits:[0,0,0,0],last:[-1,-1,-1,-1],play:[0,0],guest:null})
 const nat=n=>Number.isSafeInteger(n)&&n>=0
 const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b
 const near=(a,b)=>Math.abs(a[1]-b[1])<17&&Math.abs(a[2]-b[2])<17
 function read(raw){
  if(raw===undefined)return fresh()
  const out=fresh(),check=x=>{if(!x)throw Error('暖阁记录有误')}
  check(raw&&Array.isArray(raw.items)&&raw.items.length<=8)
  out.items=[]
  for(const p of raw.items){
   check(Array.isArray(p)&&p.length===3&&int(p[0],0,20)&&int(p[1],11,89)&&int(p[2],16,86))
   check(!out.items.some(q=>q[0]===p[0]||near(q,p)))
   out.items.push(p.slice())
  }
  for(const key of ['visits','last','play']){
   const list=raw[key]
   check(Array.isArray(list)&&list.length===out[key].length&&list.every(n=>nat(n)||key==='last'&&n===-1))
   out[key]=list.slice()
  }
  for(let i=0;i<4;i++)check((out.visits[i]===0)===(out.last[i]===-1))
  if(raw.guest!==null){
   const {id,step}=raw.guest
   check(int(id,0,3)&&int(step,0,1)&&(!step||out.items.some(p=>p[0]===id)))
   out.guest={id,step}
  }
  return out
 }
 const count=s=>s.cozyRoom.visits.reduce((v,n)=>Math.min(Number.MAX_SAFE_INTEGER,v+n),0)
 function inventory(s){
  const r=s.cozyRoom
  return [0,1,2,3,...[4,5,6,7].filter(i=>r.visits[i-4]),...(r.play.some(x=>x>=3)?[8]:[]),...s.home.owned.map(v=>9+v)]
 }
 function init(s){
  try{s.cozyRoom=read(s.cozyRoom)}catch{s.cozyRoom=fresh()}
  const own=inventory(s)
  s.cozyRoom.items=s.cozyRoom.items.filter(p=>own.includes(p[0]))
  if(!s.home.level)s.cozyRoom.guest=null
 }
 let enter
 function yard(tabs){
  if(!tabs||!enter)return
  const link=document.createElement('button')
  link.textContent='暖阁'
  link.id='cozyDoor'
  link.setAttribute('aria-haspopup','dialog')
  link.onclick=()=>enter()
  tabs.append(link)
 }
 function mount({s,popup,heading,hide,save,sfx,shot,go,refresh}){
  const r=s.cozyRoom
  const $=id=>document.getElementById(id)
  const time=()=>window.townClock.now(s)
  const pet=()=>s.farm.pet
  const petName=()=>pet()==='cat'?'橘饼':'芝麻'
  const increment=v=>Math.min(Number.MAX_SAFE_INTEGER,v+1)
  const summary=()=>r.guest?hosts[r.guest.id][0]+'在等你':'已收 '+r.visits.filter(Boolean).length+'/4 份伴手礼'
  let back,mode,chosen,draft,undo,offset,petX,petY
  const btn=(id,text,style='')=>'<button id="cz'+id+'" class="'+style+'">'+text+'</button>'
  const bind=(id,handler)=>{$('cz'+id).onclick=handler}
  function open(exit){
   back=exit
   petX=49;petY=83
   show(r.guest?'visit':'home')
  }
  enter=open
  const close=()=>{hide();if(back)back()}
  const sign=text=>{$('czTip').textContent=text}
  function show(view,msg){
   mode=view
   const t=time(),guest=r.guest
   const landscape='<div class="czMoon"><i></i></div><div class="czScreen"></div><div class="czFloor"></div><div class="czRug"></div>'
   const host='<div id="czHost" class="bzHost">'+shot('suit'+s.suit,'桃夭')+'</div>'
   const visitor=guest?'<div class="czVisitor" data-social="tell">'+window.visitorSprites[guest.id]+'</div>':''
   const animal=pet()?'<button id="czAnimal" aria-label="摸摸'+petName()+'" style="left:'+petX+'%;top:'+petY+'%">'+window.ruralArt(pet())+'</button>':''
   const title=guest?hosts[guest.id][0]+'来做客':s.home.level===2?'听雨暖阁':s.home.level?'小筑暖阁':'米铺小厢房'
   popup(heading(title)+'<section id="czRoom" data-view="'+mode+'"><div id="czScene" data-phase="'+t.phase+'" data-weather="'+t.weather+'">'+landscape+
    (mode==='edit'?'':host+visitor+animal)+'<div id="czStuff"></div></div><div id="czTip" role="status"></div><div id="czBar"></div></section>')
   if($('czHost')){
    if(mode==='visit')Object.assign($('czHost').dataset,{welcome:'hello',since:performance.now(),toward:'right'})
    window.lopPose($('czHost').querySelector('img'),s.suit,'suit')
   }
   if($('czAnimal'))$('czAnimal').onclick=e=>{e.stopPropagation();if(mode==='play')play(true);else if(!guest)show('play');else sign(petName()+'也来陪'+hosts[guest.id][0]+'啦。')}
   renderObjects()
   const bar=$('czBar')
   if(mode==='home'){
    sign(msg||'拖动布置，陪宠物玩。'+(s.home.level?'熟客会带着礼物来。':'盖好桃花小筑就能请客。'))
    bar.innerHTML='<div class="czActions">'+btn('Edit','布置')+btn('Pet',pet()?'陪'+petName():'领宠物')+btn('Invite','请客','czGo')+'</div><div class="czActions">'+btn('Album',summary())+btn('Exit',back?'返回':'回小院')+'</div>'
    bind('Edit',edit)
    bind('Pet',()=>show('play'))
    bind('Invite',()=>show('invite'))
    bind('Album',()=>show('album'))
    bind('Exit',close)
   }else if(mode==='edit')editor(msg)
   else if(mode==='play')petPanel(msg)
   else if(mode==='invite'||mode==='album')pickGuest(mode==='album')
   else visit(msg)
  }
  function renderObjects(){
   const items=mode==='edit'?draft:r.items
   $('czStuff').innerHTML=items.map(([id,x,y])=>'<button class="czPiece'+(y<=43?(id===3||id>=18?' czHung':' czShelf'):'')+'" data-item="'+id+'" aria-label="'+name(id)+'" style="left:'+x+'%;top:'+y+'%;z-index:'+y+'" aria-pressed="'+(mode==='edit'&&id===chosen)+'">'+artFor(id)+'</button>').join('')
   for(const b of $('czStuff').children){
    const id=+b.dataset.item
    if(mode==='edit')drag(b,id)
    else b.onclick=e=>{
     if(mode==='play')return
     e.stopPropagation()
     if(mode==='visit')tryItem(id)
     else if(mode==='home'){edit();select(id)}
     else sign(name(id)+' · 可从「布置」移动或收起。')
    }
   }
  }
  function edit(){
   chosen=-1;offset=0
   undo=[]
   draft=r.items.slice()
   show('edit')
   if(r.guest&&!draft.some(p=>p[0]===r.guest.id))select(r.guest.id)
  }
  function select(id){
   chosen=id
   offset=Math.max(0,Math.floor(inventory(s).indexOf(id)/4)*4)
   renderObjects();editor()
  }
  function move(id,x,y){
   const at=[id,Math.min(89,Math.max(11,Math.round(x))),Math.min(86,Math.max(16,Math.round(y)))]
   chosen=id
   const rest=draft.filter(p=>p[0]!==id)
   if(rest.length===8){renderObjects();return editor('最多摆八件，先选中一件收起来。')}
   if(rest.some(p=>near(p,at))){renderObjects();return editor('这里有点挤，换处空地试试。')}
   undo.push(draft)
   draft=[...rest,at]
   renderObjects();editor(name(id)+'摆在这里了，点「摆好」保存。')
  }
  function drag(b,id){
   let start
   b.onpointerdown=e=>{
    if(start||!e.isPrimary)return
    const box=$('czScene').getBoundingClientRect()
    const [,x,y]=draft.find(p=>p[0]===id)
    start={x,y,box,atX:e.clientX,atY:e.clientY,held:false}
    b.setPointerCapture(e.pointerId)
   }
   b.onpointermove=e=>{
    if(!start||!e.isPrimary)return
    const dx=e.clientX-start.atX,dy=e.clientY-start.atY
    if(!start.held&&Math.hypot(dx,dy)<4)return
    start.held=true
    b.classList.remove('czHung','czShelf')
    b.style.zIndex=120
    b.style.left=(start.x+100*dx/start.box.width)+'%'
    b.style.top=(start.y+100*dy/start.box.height)+'%'
   }
   b.onlostpointercapture=b.onpointercancel=()=>{if(start){start=null;renderObjects()}}
   b.onpointerup=e=>{
    if(!start||!e.isPrimary)return
    const {held,x,y,box,atX,atY}=start
    start=null
    if(held)move(id,x+100*(e.clientX-atX)/box.width,y+100*(e.clientY-atY)/box.height)
   }
   b.onclick=e=>{e.stopPropagation();select(id)}
   b.onkeydown=e=>{
    const delta={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key]
    if(!delta)return
    e.preventDefault()
    const [,x,y]=draft.find(p=>p[0]===id)
    move(id,x+delta[0],y+delta[1])
    $('czStuff').querySelector('[data-item="'+id+'"]').focus()
   }
  }
  function editor(msg){
   const available=inventory(s),here=draft.some(p=>p[0]===chosen)
   // 窄屏触摸常把空处的点按吸附到邻近家具。取出新物时整块场景用来落位。
   $('czStuff').classList.toggle('czHolding',chosen>=0&&!here)
   sign(msg||(chosen>=0?name(chosen)+' · 点空处摆放或直接拖动。':'选家具后点空处，或拖动房中的物件。院中买过的家具也能用。'))
   $('czScene').onclick=e=>{
    if(chosen<0)return sign('先点下面的家具，再点屋里的空地。')
    if(e.target!==$('czScene'))return
    const rect=e.currentTarget.getBoundingClientRect()
    move(chosen,100*(e.clientX-rect.left)/rect.width,100*(e.clientY-rect.top)/rect.height)
   }
   const choices=available.slice(offset,offset+4).map(id=>'<button data-czpick="'+id+'" aria-pressed="'+(chosen===id)+'">'+artFor(id)+name(id)+'</button>').join('')
   $('czBar').innerHTML='<div class="czRack">'+choices+(available.length>4?btn('More','换排<small>'+(offset/4+1)+'/'+Math.ceil(available.length/4)+'</small>'):'')+'</div>'+
    '<div class="czActions">'+btn('Cancel','取消')+btn('Undo','撤销')+btn('Store','收起')+btn('Save','摆好','czGo')+'</div>'
   for(const item of document.querySelectorAll('[data-czpick]'))item.onclick=()=>select(+item.dataset.czpick)
   if($('czMore'))bind('More',()=>{offset=offset+4>=available.length?0:offset+4;editor()})
   const done=()=>show(r.guest?'visit':'home',r.guest?null:'已回到暖阁。')
   bind('Cancel',done)
   $('czUndo').disabled=!undo.length
   bind('Undo',()=>{draft=undo.pop();renderObjects();editor('已经撤销上一步。')})
   $('czStore').disabled=!here
   bind('Store',()=>{undo.push(draft);draft=draft.filter(p=>p[0]!==chosen);renderObjects();editor('收好啦，随时都能再摆。')})
   bind('Save',()=>{
    if(r.guest&&!draft.some(p=>p[0]===r.guest.id))return sign('这位客人需要'+name(r.guest.id)+'，先把它摆好吧。')
    r.items=draft;save();sfx('tap')
    show(r.guest?'visit':'home',r.guest?null:'摆好啦！再来时东西还在原位。')
   })
  }
  function petPanel(msg){
   const bar=$('czBar')
   if(!pet()){
    sign('选一只回家作伴。以后去院里「宠物」也能换，不花铜钱。')
    bar.innerHTML='<div class="czActions">'+btn('Cat',window.ruralArt('cat')+'橘饼')+btn('Dog',window.ruralArt('dog')+'芝麻')+btn('Back','返回')+'</div>'
    for(const [key,id] of [['cat','Cat'],['dog','Dog']])bind(id,()=>{
     s.farm.pet=key;save();sfx('win');refresh?.()
     show('play',petName()+'跟你回家啦！点地面或摸摸它。')
    })
    bind('Back',()=>show('home'))
    return
   }
   const n=r.play[pet()==='cat'?0:1]
   sign(msg||('点空地抛'+(pet()==='cat'?'毛球':'木枝')+'，也可以摸摸'+petName()+'。'))
   bar.innerHTML='<div class="czLine">'+petName()+' · 陪玩 '+n+' 次　'+(r.play.some(x=>x>=3)?'软绵小窝已入柜':'再玩 '+(3-n)+' 次得小窝')+'</div><div class="czActions">'+btn('Pat','摸摸头')+btn('Fetch',pet()==='cat'?'抛毛球':'丢木枝','czGo')+btn('Back','返回')+'</div>'
   bind('Back',()=>show('home'))
   bind('Pat',()=>play(true))
   bind('Fetch',()=>play(false,petX>50?20:80,75))
   $('czScene').onclick=e=>{
    const box=e.currentTarget.getBoundingClientRect()
    play(false,100*(e.clientX-box.left)/box.width,100*(e.clientY-box.top)/box.height)
   }
  }
  function play(pat,x,y){
   const animal=$('czAnimal'),cat=pet()==='cat',slot=cat?0:1
   if(animal.classList.contains('czMoving'))return
   const won=r.play[slot]===2&&!r.play.some(x=>x>=3)
   r.play[slot]=increment(r.play[slot]);save()
   if(!pat){
    petX=Math.min(89,Math.max(11,x));petY=Math.min(86,Math.max(57,y))
    animal.style.left=petX+'%';animal.style.top=petY+'%'
   }
   const toy=document.createElement('b')
   toy.className='czToy'
   toy.innerHTML=pat?'♥':cat?'<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#ff9e89" stroke="#904338" stroke-width="3"/><path d="M6 17Q25 11 31 30M6 26Q13 16 23 35M18 6L12 12M26 7L20 14M31 11L26 16" fill="none" stroke="#fff1be" stroke-width="3"/></svg>':'<svg viewBox="0 0 40 40"><path d="M6 32L32 8M23 18L19 7" stroke-linecap="round" stroke="#803923" stroke-width="8"/><path d="M6 32L32 8M23 18L19 7" stroke-linecap="round" stroke="#ee984a" stroke-width="4"/></svg>'
   toy.style.left=petX+'%';toy.style.top=petY+'%'
   $('czScene').append(toy)
   animal.classList.add('czMoving')
   setTimeout(()=>{toy.remove();animal.classList.remove('czMoving')},matchMedia('(prefers-reduced-motion:reduce)').matches?280:850)
   sfx(won?'win':'tap')
   petPanel(won?'新家具「软绵小窝」已入柜，去布置里找找。':petName()+(pat?(cat?'眯起眼睛，呼噜呼噜。':'翻过身来，把肚子露给你。'):(cat?'按住毛球，悄悄推给了你。':'叼住树枝，等你再来一次！')))
  }
  function pickGuest(album){
   const list=hosts.map(([title],i)=>{
    const status=album?r.visits[i]?'看'+name(i+4):'还没收到':!s.home.level?'先盖小筑':!window.alley.knownGuest(s,i)?'先结识':r.last[i]===time().tick?'稍后再约':'请进来'
    return '<button data-czinvite="'+i+'">'+window.portraits[i]+'<span>'+title+'<small>'+status+'</small></span></button>'
   }).join('')
   const ready=!!s.home.level
   sign(album?'第一次招待每位街坊，会收到一件能摆进暖阁的礼物。':!ready?'先结一单，在小家花 20 文盖好桃花小筑。布置和宠物都会保留。':'每个时段可请每位熟客一次。备好座位，再选一样茶点。')
   $('czBar').innerHTML='<div class="czGuests">'+list+'</div><div class="czActions">'+btn('Back','返回')+
    (!album?btn('Go',ready?'回铺结识':'去小家','czGo'):'')+'</div>'
   bind('Back',()=>show('home'))
   if(!album)bind('Go',()=>{hide();go(ready?8:7)})
   for(const b of document.querySelectorAll('[data-czinvite]'))b.onclick=()=>{
    const i=+b.dataset.czinvite
    if(album)return sign(r.visits[i]?name(i+4)+' · 招待 '+r.visits[i]+' 回。'+hosts[i][5]:'请'+hosts[i][0]+'来做客，就能收到礼物啦。')
    if(!s.home.level)return sign('桃花小筑要 20 文，先去小家的「屋舍」看看吧。')
    if(!window.alley.knownGuest(s,i))return sign('先在米铺招待'+hosts[i][0]+'一回，或送一份点心。')
    if(r.last[i]===time().tick)return sign('这个时段已经招待过啦。换位朋友，或下个时段再请。')
    r.guest={id:i,step:0};save();sfx('tap')
    show('visit')
   }
  }
  function tryItem(id){
   const g=r.guest
   if(!g||g.step)return
   if(g.id!==id)return sign(hosts[g.id][0]+'想要的是'+name(g.id)+'，再找找看。')
   g.step=1;save();sfx('tap')
   visit()
  }
  function visit(msg){
   const g=r.guest,h=hosts[g.id],available=r.items.some(p=>p[0]===g.id)
   const choices=[btn('Yes',h[3]),btn('No',h[4])]
   if((time().tick+g.id)%2)choices.reverse()
   if(s.pound.box.some(Boolean))choices.push(btn('Snack','请吃糍粑'))
   sign(msg||(g.step?h[2]+'　选一样招待我吧。':h[1]+(available?'点对应的物件。':'「布置」里找找？')))
   $('czBar').innerHTML='<div class="czActions">'+(g.step?choices.join(''):btn('Edit','去布置')+btn('Bring','递'+name(g.id),'czGo'))+'</div><div class="czActions">'+btn('Leave','改天再约')+btn('Later','稍后继续')+'</div>'
   bind('Later',close)
   bind('Leave',()=>{
    if($('czLeave').textContent!=='确认送客'){sign('这次招待会取消，没有花费。要留下进度可选「稍后继续」。');$('czLeave').textContent='确认送客';return}
    r.guest=null;save();show('home','把客人送到门口。下次随时可以再请。')
   })
   if(g.step){
    if(!$('czTray')){
     const tray=document.createElement('div')
     tray.id='czTray'
     tray.innerHTML=window.ruralArt('tea')
     $('czScene').append(tray)
     Object.assign($('czHost').dataset,{welcome:'pass',since:performance.now(),toward:'right'})
    }
    bind('No',()=>sign('谢谢你呀，我更想要一份'+h[3]+'。'))
    bind('Yes',()=>finish(g))
    if($('czSnack'))bind('Snack',()=>{
     sign('点一种糍粑招待'+h[0]+'。吃下一份才从食盒里扣除。')
     const cakes=s.pound.box.map((n,i)=>n?btn('Cake'+i,window.pound.name(i)+' × '+n,'czGo'):'').join('')
     $('czBar').innerHTML='<div class="czActions">'+cakes+'</div><div class="czActions">'+btn('UndoSnack','收回食盒')+'</div>'
     bind('UndoSnack',()=>visit())
     for(const i of [0,1])if($('czCake'+i))bind('Cake'+i,()=>{
      if(g!==r.guest||!window.pound.use(s,i))return
      finish(g,i)
     })
    })
   }else{
    bind('Edit',edit)
    bind('Bring',()=>available?tryItem(g.id):sign('先在「布置」中把'+name(g.id)+'摆进屋，点「摆好」保存。'))
   }
  }
  function finish(g,cake=-1){
   if(r.guest!==g||g.step!==1)return
   const i=g.id,first=!r.visits[i],h=hosts[i]
   r.last[i]=time().tick
   r.visits[i]=increment(r.visits[i])
   r.guest=null
   s.home.invites=increment(s.home.invites)
   if(first)s.farm.favor[i]=increment(s.farm.favor[i])
   save();sfx('win')
   const friend=Object.entries(s.friendships.pairs).filter(([k,v])=>k.includes(i)&&v.dates).sort((a,b)=>b[1].dates-a[1].dates)[0]
   const partner=friend?+friend[0].split('').find(x=>+x!==i):-1
   const again=['茶还温着。你呀，留客的本事越来越大啦！','花瓶里的那枝花，又结了个小花苞。','隔着半条河就闻到茶香，我又划过来啦。','今晚飞得再远，也看得见你这盏灯。']
   const line=partner>=0&&r.visits[i]%2===0?'上回和'+hosts[partner][0]+'约饭，也聊到了你家的'+name(i)+'。':first?h[5]:again[i]
   $('czTray')?.remove()
   Object.assign($('czHost').dataset,{welcome:'cheer',since:performance.now(),toward:'right'})
   mode='result'
   $('czRoom').dataset.view='result'
   const gift=document.createElement('div')
   gift.className='czGift'
   gift.innerHTML=first?artFor(i+4):window.ruralArt('tea')
   $('czScene').append(gift)
   window.lopPose($('czHost').querySelector('img'),s.suit,'happy',true)
   sign(cake>=0?h[0]+'吃了一份'+window.pound.name(cake)+'。'+['软软的，正合我的口味！','嘴角沾了粉，像花蕊一样。','这口糯米真顶饿！','吃完还有一封信要送呢！'][i]:line)
   $('czBar').innerHTML='<div class="czLine">'+(first?'收到'+h[6]+' · '+h[0]+'好感 +1':'第 '+r.visits[i]+' 次招待'+h[0]+' · 下回见！')+'</div><div class="czActions">'+btn('Back','送到门口')+btn('Gift',first?'去摆礼物':'看伴手礼','czGo')+'</div>'
   bind('Back',()=>show('home','下个时段还能再约，也可以请别的街坊。'))
   bind('Gift',()=>{if(!first)return show('album');edit();select(i+4)})
  }
  return {open,summary:()=>r.guest||count(s)?summary():'布置家，邀街坊'}
 }
 return {init,read,count,mount,yard}
})()
