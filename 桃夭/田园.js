// 桃花巷的菜园、猫狗和茶会。时间只决定成熟与否，收菜和花用都要掌柜亲自点。
;window.farmstead=(()=>{
 'use strict'
 const $=q=>document.querySelector(q)
 const crops=['rice','leaf','yam'],seconds={rice:40,leaf:50,yam:60},plants={rice:'水稻',leaf:'青菜',yam:'紫薯'}
 const companions={cat:['橘饼','蹭蹭你的手，把小爪子搭了上来。','在田边扑了一圈蝴蝶。'],dog:['芝麻','叼着小木枝，尾巴摇成了花。','把小水壶叼到菜地里啦。']}
 const keepsakes=[
  '这条绣帕上的小屋就是你家。哪天想家了，把它摊开看看。',
  '我把铺子里第一束花压成了书签。你翻到哪儿，花就开在哪儿。',
  '船头的小铃铛送你。哪天想过河，摇两下，我就来。',
  '给你的信，今天不用拆。我想当面说，谢谢你总给我留盏灯。'
 ]
 const gifts=[
  ['yam','烤熟了分你一半。小心烫手！','这双小布鞋，绣的是你家院子里的花。'],
  ['leaf','叶子绿得发亮，我给它配一朵黄花。','花铺门前那把小椅子，专门给你留的。'],
  ['rice','明早捏两个饭团，带上船吃。','船头挂了只兔子灯。看见灯亮，就来坐船吧。'],
  ['yam','赶路时藏一块在怀里，暖乎乎的。','别人都等着收信，只有你会等我歇一歇。']
 ]
 // 六对街坊有各自的茶点和小故事。数组位置即存档中的约定位置。
 const pairs=[
  [0,1,'leaf','小满带来一枝桃花，阿婆说想把它绣进手帕。','花开又谢，阿婆的绣花帕却一直开在小满的围裙上。','绣坊和花铺合开了个小摊，买一枝花，送一枚绣花扣。'],
  [0,2,'rice','阿笼不敢说袖口漏风，阿婆已经拿出了针线。','船篷下多了个软垫。阿笼说，阿婆坐这儿看得最远。','从此每逢赶集，第一班船总在绣坊窗下轻轻摇两下铃。'],
  [0,3,'yam','阿翎把信念给阿婆听，紫薯烤得滋滋响。','阿婆缝了只小信袋，雨天再也淋不湿信了。','阿翎拆开一封写给自己的信。阿婆画了两只歇在一起的燕子。'],
  [1,2,'leaf','阿笼想买一束不怕水的花。小满递给他一朵睡莲。','小满搭船去看睡莲，一不留神，捞回一船月光。','河上有了会走的花铺。小满包花，阿笼慢慢摇船。'],
  [1,3,'yam','小满捡到一片蓝羽毛。阿翎认领时红了脸。','阿翎把沿路的花籽藏进信封，送给了小满。','花铺开出一片蓝色小花。小满给它取名叫「燕子来信」。'],
  [2,3,'rice','阿翎翅膀沾了雨，阿笼说能捎她一程。','阿翎从天上认出一条近路，带阿笼穿过了芦苇荡。','桥头有了水上信箱。阿笼管河这边，阿翎管山那边。']
 ]
 const natural=n=>Number.isSafeInteger(n)&&n>0?n:0
 const add=(v,n)=>Math.min(Number.MAX_SAFE_INTEGER,v+n)
 const validPet=k=>k==='cat'||k==='dog'
 function init(s){
  const f=s.farm||{},list=(k,n)=>Array.from({length:n},(_,i)=>natural(f[k]?.[i]))
  const plots=[0,1,2].map(i=>{
   if(!s.farm&&!i)return {crop:'rice',ready:1,watered:true}
   const p=f.plots?.[i]
   if(!crops.includes(p?.crop)||!natural(p.ready)||(i===2&&!s.home.level))return null
   return {crop:p.crop,ready:Math.min(p.ready,Date.now()+seconds[p.crop]*1000),watered:p.watered===true}
  })
  const guests=pairs.find(([a,b])=>s.home.level&&a===f.guests?.[0]&&b===f.guests?.[1]&&alley.knownGuest(s,a)&&alley.knownGuest(s,b))
  const produce=Object.fromEntries(crops.map(k=>[k,natural(f.produce?.[k])]))
  s.farm={plots,produce,pet:validPet(f.pet)?f.pet:'',feeds:natural(f.feeds),catFeeds:natural(f.catFeeds),
   favor:list('favor',4),bonds:list('bonds',6),guests:guests?guests.slice(0,2):[]}
 }
 const points=(s,i)=>add(alley.visits(s,i),s.farm.favor[i])
 const relation=n=>n>=10?'知己':n>=5?'好友':n?'相识':'初见'
 const closeWords=(s,i)=>points(s,i)>=10?keepsakes[i]:points(s,i)>=5?gifts[i][2]:''
 const bond=n=>n>=6?'知己':n>=3?'好友':n?'相识':'初见'
 const heart=(n,label)=>'<span class="friend-heart">♥ '+n+' · '+label+'</span>'
 const friendship=(s,i)=>heart(points(s,i),relation(points(s,i)))
 const ripe=p=>p&&p.ready<=Date.now()
 function portion(s,goal){
  const items={}
  for(const k of crops){
   const take=Math.min(s.farm.produce[k],(goal[k]||0)-(s.progress[k]||0))
   if(take>0)items[k]=take
  }
  return items
 }
 function mount(api,{draw,meet,invitePair}){
  const {s,names,current,readOrder,shot,tool,main,heading,popup,hide,save,sfx,go,lesson}=api
  const f=s.farm,bag=f.produce,art=window.ruralArt
  const name=i=>alley.neighbors[i][0],face=i=>'<span class="neighbor-face">'+window.portraits[i]+'</span>'
  const field=k=>k==='cat'?'catFeeds':'feeds'
  const yieldSize=()=>3+Number(!!f.pet&&f[field(f.pet)]>=3)+Number(s.home.level===2)
  const basket=()=>'<div class="g-basket">'+crops.map(k=>'<span>'+shot(k)+names[k]+' × '+bag[k]+'</span>').join('')+'</div>'
  const caption=t=>'<p class="g-result" role="status">'+t+'</p>'
  const tile=(attr,pic,title,sub,style='')=>'<button '+attr+' class="g-tile '+style+'"><span>'+art(pic)+'</span><b>'+title+'</b><small>'+sub+'</small></button>'
  const bind=(selector,fn)=>document.querySelectorAll('#page ['+selector+']').forEach(b=>b.onclick=()=>{if(b.isConnected)fn(b.getAttribute(selector))})
  // 局部刷新保留焦点与滚动位置，并让计时器跟随弹窗的关闭回收。
  let timer
  function pane(id,html){
   clearInterval(timer)
   if($('#'+id)&&$('#dialog').open)$('#'+id).innerHTML=html
   else popup('<section id="'+id+'" class="g-pane">'+html+'</section>',()=>clearInterval(timer))
  }
  function plant(i){
   if(f.plots[i]||(i===2&&!s.home.level))return
   const {goal}=current()
   pane('seedShop',heading('种点什么？')+'<p>种子免费，浇一次水能早熟 20 秒。</p><div class="g-row">'+crops.map(k=>{
    const need=Math.max(0,(goal[k]||0)-(s.progress[k]||0)-bag[k])
    return tile('data-seed="'+k+'"',k,plants[k]+' · '+seconds[k]+'秒',need?'还缺 '+need+' '+names[k]:'收获'+names[k],need?'pick-me':'')
   }).join('')+'</div>'+basket()+tool('leaveSeeds','回菜园'))
   $('#leaveSeeds').onclick=()=>garden()
   bind('data-seed',k=>{
    if(f.plots[i]||!crops.includes(k))return
    f.plots[i]={crop:k,ready:Date.now()+seconds[k]*1000,watered:false}
    save();sfx('tap');garden('种下了'+plants[k]+'，现在可以浇水啦。')
   })
  }
  function plot(i){
   if(i===2&&!s.home.level)return tile('disabled','soil','再添一畦','盖屋后解锁','locked')
   const p=f.plots[i],attr='data-plot="'+i+'"'
   if(!p)return tile(attr,'soil','空地','＋ 播种')
   const ready=ripe(p),left=Math.ceil((p.ready-Date.now())/1000)
   return tile(attr,ready?p.crop:'sprout',plants[p.crop],ready?'收获 × '+yieldSize():!p.watered?'浇水 ‧ '+left+'秒':left+'秒后成熟',ready?'ripe':p.watered?'waiting':'')
  }
  function tend(i){
   const p=f.plots[i]
   if(!p)return plant(i)
   if(ripe(p)){
    const k=p.crop,n=yieldSize()
    if(bag[k]>Number.MAX_SAFE_INTEGER-n)return garden('菜篮装满啦，先去做份订单吧。')
    bag[k]+=n;f.plots[i]=null;const extra=window.alleyBook.sow(i);save();sfx('win');draw()
    return garden(names[k]+' +'+n+'，收进菜篮啦！'+extra)
   }
   if(!p.watered){
    p.watered=true;p.ready-=20000;save();sfx('tap')
    return garden(ripe(p)?'长好啦，点一下收菜吧。':'浇好水啦！提早 20 秒成熟。')
   }
   garden('已经浇过水啦，离开菜园也会长大。')
  }
  function garden(msg){
   const meal=api.meal
   const {name:dish,goal}=current(),customer=current().guest
   const missing=Object.entries(goal).filter(([k,n])=>n>(s.progress[k]||0)).map(([k,n])=>names[k]+' × '+(n-(s.progress[k]||0)))
   const useful=Object.keys(portion(s,goal)).length
   const hint=crops.some(k=>goal[k]>(s.progress[k]||0))?'在订单里确认用菜':'水果要在消消乐里收集'
   const tip=f.plots.some(ripe)?'点金色田地收菜，空地可以免费播种。':f.plots.some(p=>p&&!p.watered)?'点幼苗浇水，能早熟 20 秒。':'点空地播种，离开游戏也会生长。'
   pane('gardenBook',heading('屋前小菜园')+caption(msg||tip)+
    '<div class="g-row">'+[0,1,2].map(plot).join('')+'</div>'+basket()+
    (meal?'<div class="g-paper">'+face(meal.guest)+'<span><b>'+meal.label+'</b><small>收菜后回铺，确认加菜才取用</small></span></div>':
    '<div class="g-paper">'+face(customer.id)+'<span><b>'+customer.name+' · '+dish+'</b><small>还差 '+missing.join('、')+'</small></span></div>')+
    '<p class="g-sub">每块地收 '+yieldSize()+' 份 · '+(meal?'任选 1 份，结账多 4 文':hint)+'</p>'+
    '<div class="buttons">'+tool('toPets','看宠物')+main('toOrder',meal?'回铺加菜':useful?'去补订单':'查看订单')+'</div>')
   window.alleyBook.workEntry($('#gardenBook'),()=>garden(),true)
   bind('data-plot',i=>tend(+i))
   $('#toOrder').onclick=()=>{hide();if(meal)return go(8,{addSide:true});go(0);readOrder()}
   $('#toPets').onclick=()=>pets()
   timer=setInterval(()=>{
    for(const b of document.querySelectorAll('#gardenBook [data-plot]')){
     const i=+b.dataset.plot,p=f.plots[i]
     if(!p||b.classList.contains('ripe'))continue
     if(ripe(p)){garden(plants[p.crop]+'长好啦，点一下收菜吧！');return}
     b.querySelector('small').textContent=!p.watered?'浇水 ‧ '+Math.ceil((p.ready-Date.now())/1000)+'秒':Math.ceil((p.ready-Date.now())/1000)+'秒后成熟'
    }
   },500)
  }
  function pets(msg){
   const pet=f.pet,level=f[field(pet)],title=pet?companions[pet][0]:''
   pane('petBook',heading('院里的小伙伴')+
    '<div class="g-row pets">'+['cat','dog'].map(k=>tile('data-pet="'+k+'" aria-pressed="'+(k===pet)+'"',k,companions[k][0]+' · ♥ '+f[field(k)],k===pet?'摸摸它':pet?'换它作伴':'带回家',k===pet?'pick-me':'')).join('')+'</div>'+
    caption(msg||(pet?title+'在院子里等你，点头像摸摸它。':'选一只带回家，随时能换，亲密度各自保留。'))+
    (pet?'<p class="g-sub">选一份收成做点心，亲密 +1，早熟 8 秒<br>'+(level>=3?'一起看园中，每块地多收 1 份！':'再喂 '+(3-level)+' 次，作伴时每块地多收 1 份')+'</p>'+
     '<div class="g-feed">'+crops.map(k=>'<button data-feed="'+k+'" '+(bag[k]?'':'disabled')+'>'+shot(k)+'<span>'+({rice:'米饼',leaf:'菜团',yam:'薯泥'})[k]+'<small>'+names[k]+' '+bag[k]+'</small></span></button>').join('')+'</div>':'')+
    '<div class="buttons">'+tool('petYard','回小家')+main('petGarden','去菜园')+'</div>')
   $('#petYard').onclick=hide
   $('#petGarden').onclick=()=>garden()
   bind('data-pet',k=>{
    if(!validPet(k))return
    sfx('tap')
    if(k===pet)return pets(title+companions[k][1])
    f.pet=k;save();draw();pets(companions[k][0]+'跑进院子啦！')
   })
   bind('data-feed',k=>{
    if(!pet||!crops.includes(k)||!bag[k])return
    bag[k]--;f[field(pet)]=add(level,1)
    for(const p of f.plots)if(p&&!ripe(p))p.ready=Math.max(1,p.ready-8000)
    save();sfx('win');draw();pets(title+companions[pet][2]+' ♥ +1')
   })
  }
  function gift(id,back){
   const [k,reply]=gifts[id],n=points(s,id)
   return {
    html:'<div class="g-paper gift-box">'+shot(k)+'<span><b>喜欢'+names[k]+' · 有 '+bag[k]+' 份</b><small>送一份，好感 +2</small></span>'+
     '<button class="soft" id="sendGift">'+(bag[k]?'送一份':'去种菜')+'</button></div>',
    bind(){
     $('#sendGift').onclick=()=>{
      if(!bag[k])return garden('种'+plants[k]+'能收获'+names[k]+'，'+name(id)+'很喜欢。')
      if(!alley.knownGuest(s,id)||n!==points(s,id))return
      bag[k]--;f.favor[id]=add(f.favor[id],2);save();sfx('win')
      popup(alley.face({face:window.portraits[id]})+heading(name(id))+
       caption('收下了'+names[k]+'，好感 +2　'+friendship(s,id))+
       '<p class="quote">「'+(closeWords(s,id)||reply)+'」</p>'+main('afterGift','回街坊簿'))
      $('#afterGift').onclick=back
     }
    }
   }
  }
  const pairFaces=(a,b)=>'<span class="g-pair">'+face(a)+face(b)+'</span>'
  const together=()=>pairs.findIndex(([a,b])=>a===f.guests[0]&&b===f.guests[1])
  const storyIndex=i=>f.bonds[i]>=6?2:f.bonds[i]>=3?1:0
  const story=i=>pairs[i][storyIndex(i)+3]
  const chapters=i=>storyIndex(i)?'<div class="g-chapters">'+['初遇','好友','知己'].slice(0,storyIndex(i)+1).map((label,j)=>
    '<button data-chapter="'+j+'" aria-pressed="'+(j===storyIndex(i))+'">'+label+'</button>').join('')+'</div>':''
  function readStories(i){
   bind('data-chapter',ch=>{
    $('#page .quote').textContent=pairs[i][3+Number(ch)]
    for(const b of document.querySelectorAll('[data-chapter]'))b.setAttribute('aria-pressed',String(b.dataset.chapter===ch))
   })
  }
  function teaList(){
   const available=s.home.level&&alley.neighbors.filter((_,i)=>alley.knownGuest(s,i)).length>=2
   pane('teaBook',heading('巷口茶会')+caption(!s.home.level?'先盖好小屋，就能摆茶席啦。':!available?'交单或送糕，认识两位街坊再来吧。':'选两位街坊，用两份收成备一桌茶点。')+
    '<div class="g-list">'+pairs.map(([a,b,k],i)=>{
     const met=alley.knownGuest(s,a)&&alley.knownGuest(s,b),v=f.bonds[i]
     return '<button data-pair="'+i+'" '+(!met||!s.home.level?'disabled':'')+'>'+pairFaces(a,b)+'<span><b>'+name(a)+'和'+name(b)+'</b><small>'+(met?heart(v,bond(v)):'等两人都来过米铺')+'</small></span>'+
      '<em>'+(i===together()?'做客中':names[k]+' × 2')+'</em></button>'
    }).join('')+'</div>'+tool('teaBack','回街坊簿'))
   $('#teaBack').onclick=meet
   bind('data-pair',i=>tea(+i))
  }
  function tea(i){
   const [a,b,k]=pairs[i],n=f.bonds[i],can=bag[k]>=2
   pane('teaTable',pairFaces(a,b)+heading(name(a)+'和'+name(b))+
    caption('两人交情　'+heart(n,bond(n)))+chapters(i)+
    '<p class="quote">'+(n?story(i):'两人还没一起喝过茶。想听听他们会聊什么吗？')+'</p>'+
    '<p class="g-sub">'+(n<6?'交情到 '+(n<3?3:6)+'，能听下一段故事':'三个故事都听完啦')+'</p>'+
    '<div class="g-paper">'+shot(k)+'<span><b>备茶点用'+names[k]+' × 2 · 有 '+bag[k]+' 份</b><small>两人交情 +1，各自对你好感 +1</small></span></div>'+
    '<div class="buttons">'+tool('teaAgain','换一桌')+main('startTea',can?'开席 · 用 2 份':'去种'+plants[k])+'</div>')
   readStories(i)
   $('#teaAgain').onclick=teaList
   $('#startTea').onclick=()=>{
    if(!can)return garden('茶点还缺'+names[k]+'，种点'+plants[k]+'吧。')
    if(!s.home.level||!alley.knownGuest(s,a)||!alley.knownGuest(s,b)||bag[k]<2||f.bonds[i]!==n)return
    bag[k]-=2;f.bonds[i]=add(n,1);f.guests=[a,b]
    for(const id of f.guests)f.favor[id]=add(f.favor[id],1)
    s.home.invites=add(s.home.invites,2);save();sfx('win');lesson.finishHome()
    invitePair(name(a)+'和'+name(b)+'来做客啦','交情 +1 · 点两位客人，听听他们的故事')
    chat(i,true)
   }
  }
  function chat(i,justMet){
   const [a,b]=pairs[i],n=f.bonds[i]
   pane('teaStory',pairFaces(a,b)+heading(name(a)+'和'+name(b))+
    caption((justMet?'两人交情 +1　':'两人交情　')+heart(n,bond(n)))+chapters(i)+
    '<p class="quote">'+story(i)+'</p><p class="g-sub">'+(justMet?'两位街坊对你的好感各 +1':n>=6?'他们已经是知己啦':'再喝 '+((n>=3?6:3)-n)+' 次茶，听下一段故事')+'</p>'+
    '<div class="buttons">'+tool('teaDone','送客')+main('teaStay','一起坐坐')+'</div>')
   readStories(i)
   window.needle.meeting(a,b)
   $('#teaStay').onclick=hide
   $('#teaDone').onclick=()=>{f.guests=[];save();hide();draw('茶会散啦','下回再请他们来讲故事吧')}
  }
  function stage(el){
   const pair=together()
   el.insertAdjacentHTML('beforeend','<div class="g-doors"><button id="myGarden">'+art('garden')+'<b>菜园</b></button>'+
    '<button id="myPets">'+art('pets')+'<b>宠物</b></button></div>')
   const scene=el.querySelector('.yard-art')
   if(f.pet){
    scene.insertAdjacentHTML('beforeend','<button id="yardPet" aria-label="照顾'+companions[f.pet][0]+'">'+art(f.pet)+'</button>')
    $('#yardPet').onclick=()=>pets()
   }
   if(pair>=0){
    scene.classList.add('g-party')
    scene.insertAdjacentHTML('beforeend',f.guests.map(i=>'<button data-visitor="'+i+'" aria-label="听'+name(i)+'的故事">'+window.visitorSprites[i]+window.needle.worn(i)+'</button>').join(''))
    scene.querySelectorAll('[data-visitor]').forEach(b=>b.onclick=()=>chat(pair,false))
   }
   $('#myGarden').onclick=()=>garden()
   $('#myPets').onclick=()=>pets()
   update()
  }
  function update(){
   const btn=$('#myGarden')
   if(btn)btn.classList.toggle('has-crop',f.plots.some(ripe))
  }
  const clock=setInterval(update,1000)
  return {stage,garden,teaList,gift,dispose(){clearInterval(clock);clearInterval(timer)}}
 }
 return {init,mount,portion,friendship,closeWords}
})()
