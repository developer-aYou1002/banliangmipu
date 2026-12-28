// 每张请帖只记录一次筹备。堂食替办认真实结账数，同一桌不能抵两件。
;(()=>{
 const $=s=>document.querySelector(s)
 const max=(x,k=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=k?x:0
 const list=(v,count,k,alt)=>Array.isArray(v)&&v.length===count&&new Set(v).size===count&&v.every(x=>x===max(x,k))?[...v]:[...alt]
 const fest=v=>[0,1].map(i=>v?.[i]===1?1:0)
 const helpers=['米兜','栗栗','芋圆','冰啵']
 const jobs=['留饭','蒸点','冰品','刺绣','送餐']
 const friends=['浮浮','冰啵','铃枝'],beside=['阿笼','栗栗','阿婆']
 const souvenirs=['桂花笼盖','初雪银匙','叶脉','柳堤早船']
 const prizes=s=>s.stalls.rows.filter(x=>x.n>=4).length
 const done=s=>[!!s.letters.done,...s.stalls.rows.map(x=>!!x.n)]
 const meets=s=>{
  const [boat,pig,ice,deer,trip]=done(s)
  return [boat||trip,pig,ice,deer].filter(Boolean).length
 }
 const nightReady=s=>s.route.frontier>=200
 const label=(i)=>['莲塘采香','月港司灯'][i]
 function detail(t){
  const d=t?.decor
  return {food:list(t?.food,3,8,[0,1,2]),seats:list(t?.seats,3,2,[0,1,2]),team:list(t?.team,2,3,[0,1]),
   decor:{sign:max(d?.sign,3),light:max(d?.light,3),cloth:max(d?.cloth,3)},
   mouse:max(t?.mouse,5),night:t?.night===true,all:t?.all===true,fest:fest(t?.fest)}
 }
 function read(v){
  const d=v.dinner,step=max(d?.step,9)
  const served=max(v.dining?.served)
  let tasks=Array.from(new Set(Array.isArray(d?.tasks)?d.tasks.filter(i=>i===max(i,4)):[])).slice(0,3)
  const subs=Array.isArray(d?.subs)?tasks.filter(i=>d.subs.includes(i)):[]
  const receipt=Math.min(max(d?.receipt),served)
  const party=d?.party&&typeof d.party==='object'?{...detail(d.party),
    stage:max(d.party.stage,2),suit:max(d.party.suit,31),cloth:max(d.party.cloth,3),apron:max(d.party.apron,3),
    gift:max(d.party.gift,3),to:max(d.party.to,3),frame:max(d.party.frame,3)}:null
  return {round:max(d?.round),step:step>1&&tasks.length<3?1:step>=5&&!party?4:step,tasks,subs,receipt,party,
   food:list(d?.food,3,8,[0,1,2]),seats:list(d?.seats,3,2,[0,1,2]),team:list(d?.team,2,3,[0,1]),
   night:d?.night===true,fest:fest(d?.fest)}
 }
 window.tableLog={read,detail}
 window.farewellPrint=async t=>{
  await window.dinnerArt.ready(t)
  const c=document.createElement('canvas')
  window.dinnerArt.draw(c,t,4,1.3)
  return c.toDataURL('image/jpeg',.94)
 }
 window.startTable=({s,popup,hide,save,heading,shot,sfx,go,mode})=>{
  const d=s.dinner=read(s),book=window.alleyBook
  const {bind,btn,avatar}=book
  const earned=()=>prizes(s)===4
  if(!earned())d.fest=[0,0]
  if(!nightReady(s))d.night=false
  const ink=(id,txt)=>btn(id,txt,'primary')
  const remain=()=>Math.max(0,(s.dining?.served||0)-d.receipt)
  const faces=()=>'<div class="ftFaces">'+[0,1,2,3].map(avatar).join('')+'</div>'
  const info=()=>d.step?(d.step===9?'饭后合照':d.step===1?'已备 '+d.tasks.length+' / 3 件':'接着摆席'):meets(s)<2?'结识新朋友 '+meets(s)+' / 2':d.round?'再聚一桌':'米兜捎来一张请帖'
  let back=hide
  function open(home=hide){back=home;show()}
  function forward(step){d.step=step;save();show()}
  const footer=(text,prev=true)=>'<div class="buttons">'+btn('ftPrev',prev?'上一步':'回去')+ink('ftNext',text)+'</div>'
  function page(title,inside,advance,prev,cleanup){
   popup('<section class="alSheet ft">'+heading(title)+inside+
    (d.step&&d.step<9?btn('ftPause','存好进度，晚点再来','alText'):'')+'</section>',cleanup)
   bind('ftPrev',prev||(()=>forward(d.step-1)))
   bind('ftPause',hide)
   bind('ftNext',advance)
   bind('ftCloset',()=>closet(show))
   bind('ftMemory',()=>window.showGathering(d.night&&s.keepsakes[2]?7:6))
   bind('ftEveryone',()=>window.showGathering(8))
  }
  function start(){
   d.tasks=[];d.subs=[];d.receipt=s.dining.served;d.party=null
   forward(1)
  }
  const closetBtn=()=>btn('ftCloset','伙伴节服 · 回礼 '+prizes(s)+'/4','alText')
  function intro(){
   const seen=meets(s),can=seen>=2
   const note=can?'阿翎送完了所有请帖。最后这张，他让米兜亲手塞进了你的围裙口袋。'+((s.regulars.stamps[3]&276)===276?'这回，信封上的名字轮到你啦。':''):'认识沿河的四位朋友，结识任意两位就能开席。'
   page('收摊后的长桌饭',faces()+'<p class="alPaper">'+note+'</p>'+
    (can?'<p>“掌柜，收摊后别急着走。今晚给我留把椅子，靠你那边的。”</p>':
     '<p>给阿笼留饭或试航认识浮浮。蒸点、刨冰、刺绣各过一题，就能认识芋圆、冰啵和铃枝。</p>')+
    footer(can?(d.round?'再办一桌':'收下请帖'):'去沿河小摊',false)+closetBtn()+(s.keepsakes[1]?btn('ftMemory','上次合照','alText'):''),
    ()=>can?start():book.street(()=>open(back)),back)
  }
  function prep(){
   const complete=done(s),n=d.tasks.length
   page('备三样 · '+n+' / 3','<p>选三件已有成果，或从接帖起，每结一桌堂食替办一件。食材和回礼都留在原处。</p><div class="ftTasks">'+jobs.map((x,i)=>{
    const got=d.tasks.includes(i)
    return '<button data-task="'+i+'" aria-pressed="'+got+'" '+(!got&&n===3?'disabled':'')+'>'+[avatar(0),avatar(1),avatar(2),avatar(3),avatar(0)][i]+'<b>'+x+'</b><span>'+(got?'✓ 已备 · 撤回':complete[i]?'用已有成果':remain()?'用一桌堂食':'去完成 ›')+'</span></button>'
   }).join('')+'</div><small>可替办 '+remain()+' 件 · '+(n===3?'三样齐了':'任意玩法第一题即可')+'</small>'+
    footer('去点菜',false)+btn('ftServe','回米铺接堂食 ›','alText'),()=>forward(2),back)
   $('#ftNext').disabled=n<3
   bind('ftServe',()=>{hide();if(mode()!==8)go(8)})
   for(const b of document.querySelectorAll('[data-task]'))b.onclick=()=>{
    if(!b.isConnected)return
    const i=+b.dataset.task
    if(d.tasks.includes(i)){
     d.tasks=d.tasks.filter(k=>k!==i)
     if(d.subs.includes(i)){d.receipt=Math.max(0,d.receipt-1);d.subs=d.subs.filter(k=>k!==i)}
     save();prep();return
    }
    if(d.tasks.length===3)return
    if(!complete[i]&&!remain())return i?book.visit(i-1,prep):book.open(prep)
    if(!complete[i]){d.receipt++;d.subs.push(i)}
    d.tasks.push(i);save();sfx('tap');prep()
   }
  }
  function menu(){
   const count=3+3*s.mido.level
   const names=specials.menu
   const bar=d.food.map(i=>names[i][0]).join(' · ')
   page('今晚吃什么？','<p class="alPaper">'+bar+'</p><div class="ftMenu">'+names.slice(0,count).map(([x],i)=>
    '<button data-dish="'+i+'" aria-pressed="'+d.food.includes(i)+'">'+window.diningPlate(i)+'<span>'+(d.food.includes(i)?(d.food.indexOf(i)+1)+' · ':'')+x+'</span></button>').join('')+'</div><p>'+(count===3?'早铺三道菜，依次点选可换上菜顺序。扩建后有更多选择。':'选三道，点新菜换掉最早点的一道。')+'</p>'+footer('去排座'),()=>forward(3))
   for(const b of document.querySelectorAll('[data-dish]'))b.onclick=()=>{
    const i=+b.dataset.dish
    d.food=[...d.food.filter(k=>k!==i),i].slice(-3);save();menu()
   }
  }
  function seats(){
   page('谁和谁坐？','<p>点右边的人换座，看看大家为邻座带了什么。</p><div class="ftSeats">'+friends.map((x,i)=>{
    const k=d.seats[i]
    return '<button data-seat="'+i+'">'+avatar([0,2,3][i])+'<b>'+x+'</b><span>'+(i===k?['一只食盒','一颗红果','一只耳铃'][i]:'聊聊天')+'</span><strong>'+beside[k]+' ⇄</strong></button>'
   }).join('')+'</div>'+footer('分工')+btn('ftRestore','按伙伴的心愿坐','alText'),()=>forward(4))
   bind('ftRestore',()=>{d.seats=[0,1,2];save();seats()})
   for(const b of document.querySelectorAll('[data-seat]'))b.onclick=()=>{
    const i=+b.dataset.seat,j=d.seats.indexOf((d.seats[i]+1)%3)
    ;[d.seats[i],d.seats[j]]=[d.seats[j],d.seats[i]]
    save();seats()
   }
  }
  function synopsis(){
   const t=detail({food:d.food,seats:d.seats,team:d.team,mouse:s.mido.wear,decor:s.decor,fest:d.fest,night:d.night})
   return {...t,...s.thread,stage:s.mido.level,suit:s.suit}
  }
  function crew(){
   const picked=d.team.map(i=>helpers[i])
   page('今晚谁来搭把手？','<p class="alPaper">'+picked[0]+'端菜，'+picked[1]+'分碗筷。只帮这一晚，不改平时的排班。</p>'+
    '<div class="ftTeam">'+helpers.map((x,i)=>'<button data-team="'+i+'" aria-pressed="'+d.team.includes(i)+'">'+(d.team.includes(i)?['端菜 · ','分碗 · '][d.team.indexOf(i)]:'')+x+'</button>').join('')+'</div>'+
    (nightReady(s)?btn('ftNight',d.night?'百家灯火 · 换回本店':'本店景色 · 点亮百家灯火','alText'):'<small>第 200 关另送夜景。现在就能开席。</small>')+
    footer('开席')+closetBtn(),()=>{d.party=synopsis();forward(5)})
   for(const b of document.querySelectorAll('[data-team]'))b.onclick=()=>{
    const i=+b.dataset.team;d.team=[...d.team.filter(k=>k!==i),i].slice(-2);save();crew()
   }
   bind('ftNight',()=>{d.night=!d.night;save();crew()})
  }
  const special=['浮浮把食盒往阿笼那边推。两双筷子，一双刚好是小鸭子用的短筷子。','栗栗在雪山顶放了颗红果。冰啵小心翼翼地滑过来，这回一滴也没洒。','阿婆轻轻解开铃枝耳朵上的布。叮！原来这串铃是她小时候缝的。']
  const titles=['开一只旧食盒','雪山上的红果','听见耳铃啦','最后一把椅子','给掌柜留个座']
  const motion=()=>!s.slow&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  function animate(el,paint){
   let frame=0,last=-80
   const draw=ms=>{
    if(!el.isConnected)return
    if(ms-last>=46){paint(motion()?ms/1000:1.25);last=ms}
    if(motion()&&ms<7000)frame=requestAnimationFrame(t=>draw(t-started))
   }
   const started=performance.now();draw(0)
   return ()=>cancelAnimationFrame(frame)
  }
  function toast(){
   const t=d.party,beat=d.step-5,final=beat===4
   const picId=t.night?7:6,prior=s.keepsakes[picId]
   const differs=prior&&JSON.stringify(detail(prior))!==JSON.stringify(detail(t))||prior&&['suit','stage','apron','cloth','gift','to','frame'].some(k=>prior[k]!==t[k])
   const paired=beat>=3||t.seats[beat]===beat
   const title=paired?titles[beat]:friends[beat]+'和'+beside[t.seats[beat]]
   const text=beat===3?'桃夭又要往灶台走。米兜拽了拽她的袖子，把椅子拉出来一点。<br>“掌柜，你那碗要凉啦。”':
    final?'桌上放着半块桃花糕，大的一半朝着她。'+(differs?'相册还留着上次的合照。':'合照可以挂到照片墙啦。'):
    paired?special[beat]:title+'聊起了白天的事。说好明天一起赶早市，把今天吃的再做一份。'
   const staff=['捧来','端来','分好','摆上']
   const helper=beat<3?helpers[t.team[beat%2]]+staff[t.team[beat%2]]+specials.menu[t.food[beat]][0]:''
   let stop
   page(title,'<canvas width="1080" height="595" id="ftStage" role="img" aria-label="'+title+'"></canvas><small id="ftHint">'+helper+'</small><p class="alPaper">'+text+'</p>'+
    (final?'<div class="buttons">'+btn('ftClose','回米铺')+ink('ftMemory','看合照')+'</div>'+(differs?btn('ftRetake','用这桌换掉旧照 ›','alText'):'')+closetBtn()+btn('ftAgain','再办一桌','alText'):
    '<div class="buttons">'+btn('ftReplay','再看一次')+ink('ftNext',beat===3?'坐下合照':'下一幕')+'</div>'),()=>{
     if(beat<3)return forward(d.step+1)
     d.round++;d.step=9
     const id=t.night?7:6
     window.needle.capture(id,[2,0],t).catch(()=>{})
     save();sfx('win');toast()
    },null,()=>stop?.())
   bind('ftClose',()=>{d.step=0;d.party=null;save();hide();if(mode()!==8)go(8)})
   bind('ftAgain',start)
   bind('ftRetake',()=>{
    page('更新这张合照？','<p>相册、米铺和小家里的这张照片都会换成今晚的。想保留两张，可以先把旧照保存到手机。</p>'+footer('换成今晚的',false),async()=>{
     const next=$('#ftNext');next.disabled=true
     await window.needle.capture(picId,[2,0],t,true)
     if(next.isConnected)toast()
    },toast)
   })
   bind('ftReplay',toast)
   const c=$('#ftStage'),next=$('#ftNext')||$('#ftMemory')
   next.disabled=true
   window.dinnerArt.ready(t).then(()=>{
    if(!c.isConnected)return
    stop=animate(c,time=>window.dinnerArt.draw(c,t,beat,time));next.disabled=false
   }).catch(()=>{if(c.isConnected)$('#ftHint').textContent='画面没加载好，重开这张请帖试试。'})
  }
  function closet(done){
   if(earned()&&!uniforms[1])dress()
   const ok=earned(),first=!s.keepsakes[3]
   let stop
   page('沿河伙伴的节服','<canvas width="600" height="300" id="ftLook" aria-label="芋圆和冰啵的衣装"></canvas>'+
    '<div class="ftTeam">'+[0,1].map(i=>'<button data-fest="'+i+'" aria-pressed="'+!!d.fest[i]+'" '+(ok?'':'disabled')+'>'+label(i)+'<small>'+(ok?(d.fest[i]?'换回日常':'换上节服'):'第 4 题回礼')+'</small></button>').join('')+'</div>'+
    (ok?'<p>四份回礼到齐！点衣服切换，伙伴在当班时也会穿。</p>'+btn('ftEveryone',first?'拍全员福照':'看全员福照','primary')+(!first?btn('ftGroup','重拍','alText'):''):
     '<p>四个小摊各完成四题，拿齐四份回礼就能换装、拍全员福照。</p><small>'+souvenirs.map((x,i)=>(s.stalls.rows[i].n>=4?'✓ ':'○ ')+x).join('　')+'</small>')+
    btn('ftDressBack','返回','alText'),null,null,()=>stop?.())
   bind('ftDressBack',done)
   if(ok)bind('ftGroup',()=>page('重拍全员福照？','<p>换上现在的衣装重拍，墙上的全员照也会一起更新。</p>'+footer('确定重拍',false),async()=>{
    const b=$('#ftNext');b.disabled=true
    await window.needle.capture(8,[2,0],{...synopsis(),all:true},true)
    if(b.isConnected)window.showGathering(8)
   },()=>closet(done)))
   if(ok)bind('ftEveryone',async()=>{
    $('#ftEveryone').disabled=true
    await window.needle.capture(8,[2,0],{...synopsis(),all:true})
    if($('#ftEveryone'))window.showGathering(8)
   })
   for(const b of document.querySelectorAll('[data-fest]'))b.onclick=()=>{
    if(!earned())return
    const i=+b.dataset.fest;d.fest[i]=1-d.fest[i];save();closet(done)
   }
   const c=$('#ftLook')
   window.festivalCrew.ready().then(()=>{
    if(!c.isConnected)return
    const ctx=c.getContext('2d')
    stop=animate(c,t=>{
     ctx.clearRect(0,0,600,300)
     for(let i=0;i<2;i++){
      ctx.save();ctx.translate(300*i,0)
      window.festivalCrew.draw(ctx,i+1,!ok||!!d.fest[i],t);ctx.restore()
     }
    })
   })
  }
  function show(){[intro,prep,menu,seats,crew,toast,toast,toast,toast,toast][d.step]()}
  function link(root,home){
   const b=document.createElement('button')
   b.id='ftInvite';b.innerHTML='<span>长桌饭</span><small>'+info()+'</small><b>›</b>';b.onclick=()=>open(home)
   root.prepend(b)
  }
  const uniforms=[]
  function dress(){
   window.festivalCrew.ready().then(()=>{
    for(let id=1;id<=2;id++){
     const c=document.createElement('canvas')
     c.width=c.height=300
     window.festivalCrew.draw(c.getContext('2d'),id,true,.4)
     uniforms[id]=c.toDataURL('image/png')
    }
   })
  }
  if(earned())dress()
  function uniform(id){
   if(![1,2].includes(id)||!d.fest[id-1]||!uniforms[id])return ''
   return '<img class="alActor ftUniform" alt="'+label(id-1)+'" src="'+uniforms[id]+'">'
  }
  return {info,open,link,closet,uniform}
 }
})()
