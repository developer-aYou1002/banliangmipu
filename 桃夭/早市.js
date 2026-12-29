// 开窗日和堂食、晚市各有自己的单子。额外原料只在交到客人手中时才扣。
;(()=>{
 const themes=['上学路','渡口班','花间茶'],scenes=['巷口书声','早渡炊烟','帘下花影','窗边群像']
 const hours=['小书包排到窗前了','第一班摇橹船还在等','檐下的花刚刚开好']
 const crew=['米兜','栗栗','芋圆','冰啵','笼仔','绵绵']
 const jobs=['递纸袋','核客单','挑花叶','配茶饮','分软糕','换搭配']
 const extras=['多带了一只小纸袋','把邻桌那份也记上了','挑了片带露水的叶子','又添了一杯冰茶','小块刚好分给朋友','照着帘子选了花样']
 const pantry=['rice','yam','leaf'],crops=['水稻','紫薯','青菜']
 // 取餐人、主打牌、客人愿望、插画、园中食材、原料钱、售价、合适做法、另一选项、熟手、回访
 const orders=[
  ['月牙','月牙软糕','我想和新同桌一人一袋。','mochi',0,3,8,'分两小袋','装一大袋',0,'明早还一起上学！'],
  ['阿婆','双喜对装','一对儿，别忘了爷爷那份。','yam',1,4,10,'两只并排','只装一只',1,'赶集时再带一对。'],
  ['木伯','青叶包','手里拿着尺，给我留个提手吧。','leaf',2,3,8,'叶柄朝上','叶柄收起',2,'明天来量新窗。'],
  ['阿笼','渡头船点','船上颠，切小些就不掉了。','cake',0,4,10,'分成四块','整块包好',4,'回程还给船娘带一份。'],
  ['浮浮','双扣食盒','这盒要过两座桥，系紧点。','bag',2,4,10,'系双扣','敞着装',0,'晚船还靠这儿。'],
  ['冰啵','紫薯凉饮','船舱热，给师傅带杯凉的。','yam',1,3,8,'添碎冰','趁热灌',3,'下回拿一壶来装。'],
  ['小满','金盏茶糕','想吃和那丛黄花一样的。','mochi',0,3,8,'选金盏','选蓝花',2,'花开时带你看。'],
  ['阿翎','燕子回信糕','把信夹在帘边，别让它碰着茶。','leaf',2,3,8,'夹上短帘','垫在杯底',5,'下次还来捎信。'],
  ['铃枝','桃花绣饼','我照着糕印绣朵桃花。','peach',1,4,10,'压桃花印','压叶脉印',4,'绣好了就带给你。']
 ]
 const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n
 const num=(x,n)=>valid(x,n)?x:0
 const bits=n=>[0,1,2].filter(i=>n&(1<<i)).length
 // 同一套食盒图用在主打牌、取餐台和递出动作里。盘子上方留出一小块加点位。
 let serial=0
 function platter(n,side=false){
  const id='bzFood'+(++serial)
  const cake=(x,y,color,mark)=>'<g transform="translate('+x+' '+y+')"><rect x="-15" y="-10" width="30" height="24" rx="8" fill="#e99d54"/><rect x="-15" y="-13" width="30" height="21" rx="8" fill="'+color+'"/>'+mark+'</g>'
  const petals=fill=>Array.from({length:5},(_,i)=>'<ellipse rx="3" ry="5.2" cy="-5" fill="'+fill+'" stroke-width="1" transform="rotate('+72*i+')"/>').join('')+'<circle r="3" fill="#ffcd66" stroke-width="1"/>'
  const moon='<path d="M2-9A9 9 0 1 0 9 2Q-4 4 2-9" fill="#f6b547" stroke-width="1.5"/>'
  const twinkle='<path fill="#fff2a5" d="M0-7L2-2 7 0 2 2 0 7-2 2-7 0-2-2Z" stroke-width="1.2"/>'
  const leaf='<path d="M-8 4Q-9-8 9-7Q6 8-8 4ZM-8 4L1-2" stroke-width="1.3" fill="#7abd76"/>'
  const cup='<path d="M-9-8H9L7 8Q0 11-7 8Z" fill="#fbdba2"/><ellipse rx="10" ry="4" cy="-8" fill="#a35d4a"/>'
  const garnish=[
   '<g transform="translate(40,39) scale(1.4)">'+cake(0,0,'#fff4d3',moon)+'</g>',
   cake(25,43,'#f7c5e0',twinkle)+cake(53,38,'#fff5d2',twinkle),
   '<path fill="#8eba61" d="M17 44Q17 26 40 13Q61 25 63 45Q42 66 17 44Z"/><path d="M21 35L50 51M57 32L32 52M40 16Q34 4 23 9Q23 18 40 16Q48 4 56 11Q51 19 40 16" fill="#fbd68e"/>',
   cake(40,28,'#fff0c5',twinkle)+cake(24,44,'#ffd6ac',twinkle)+cake(55,44,'#ffe8be',twinkle)+'<path fill="#cc8246" d="M6 43Q40 56 74 43L62 59H18Z"/>',
   '<rect x="16" y="22" width="48" height="34" rx="8" fill="#a6413e"/><rect x="12" y="17" width="56" height="17" rx="6" fill="#f88257"/><path fill="#ffc954" d="M35 17H45V56H35Z"/><path fill="#ffdf72" d="M40 18C12 16 32-7 40 18C57-8 69 16 40 18Z"/>',
   '<path fill="#ab88d6" d="M21 23H59L53 55Q40 65 27 55Z"/><ellipse cy="24" cx="40" rx="20" ry="7" fill="#f6eaff"/><path d="M46 27L52 5 61 8" stroke="#498a7f" stroke-width="6" fill="none"/><path d="M29 20L37 14 42 21 34 26Z" fill="#c2eaff"/><path d="M29 39Q41 43 53 38" stroke="#ffeaae" fill="none"/>',
   '<g transform="translate(37,39) scale(1.5)">'+cake(0,0,'#ffe6b4',petals('#ffa730'))+'</g>',
   cake(24,46,'#bcd684',leaf)+'<g transform="translate(49 33) rotate(10)"><rect x="-19" y="-14" width="38" height="29" rx="4" fill="#fff6db"/><path d="M-17-10L0 2 17-10" fill="none"/><circle r="5" fill="#e25557"/></g>',
   '<g transform="translate(40,38) scale(1.55)">'+cake(0,0,'#ffc5c0',petals('#ee7980'))+'</g>',
   cake(40,42,'#fff4d8',leaf)
  ][n]
  return '<svg class="bzPlate" viewBox="0 0 80 74" aria-hidden="true"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="#fffdde"/><stop offset="1" stop-color="#ffd599"/></linearGradient></defs><g stroke="#894724" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="40" cy="56" rx="32" ry="14" fill="#519584"/><ellipse cx="40" cy="51" rx="36" ry="14" fill="url(#'+id+')"/>'+garnish+(side?'<g transform="translate(67 52)">'+cup+'</g>':'')+'</g></svg>'
 }
 function price(r,i,kind){
  const o=orders[r.t*3+i],special=kind!==0
  const cost=kind===1?o[5]:0
  const extra=special&&r.main===i?3:0
  const help=special&&r.team.includes(o[9])?2:0
  const income=special?o[6]+extra+help:2
  return {cost,income,extra,help,net:income-cost}
 }
 window.readBazaar=v=>{
  const b=v.bazaar||{},won=num(b.won,7)
  function read(x,finish){
   if(!valid(x?.t,2)||!valid(x.main,2)||!Array.isArray(x.sales))return null
   const team=[...new Set(Array.isArray(x.team)?x.team.filter(n=>valid(n,5)):[])].slice(0,2)
   const sales=[]
   for(const j of x.sales)if(valid(j?.i,2)&&valid(j.kind,2)&&!sales.some(k=>k.i===j.i))sales.push({i:j.i,kind:j.kind})
   if(finish!==(sales.length===3))return null
   const look=x.look&&team.includes(5)?window.readSewing({...v,sewing:{...v.sewing,sets:[x.look]}}).sets[0]:null
   return {t:x.t,main:x.main,team,sales,look}
  }
  const sunny=b.sunny===true&&!b.street&&v.route?.edition===4&&v.route.frontier>=400&&v.orders>=400
  return {won,street:!!b.street,...(sunny?{sunny:true}:{}),run:read(b.run,false),last:read(b.last,true),rounds:num(b.rounds,999999)}
 }
 window.mountBazaar=api=>{
  const {s,popup,heading,shot,hide,save,pay,sfx,art}=api,b=s.bazaar
  const $=q=>document.querySelector(q),eligible=()=>s.kiosk.count>0,finished=()=>s.route.frontier>=300
  const openCrew=()=>[s.mido.joined,true,s.stalls.rows[0].joined,s.stalls.rows[1].joined,s.cook.joined,s.sewing.joined]
  const actor=(i,x)=>[()=>api.mido.mouse(s.mido.wear),()=>window.shopCrew.lili(),()=>window.alleyBook.avatar(1),
    ()=>window.alleyBook.avatar(2),()=>window.cook.portrait(x.cook),()=>window.sheepArt(x.sheep,['#dba968','#e9a02d','#d56468','#557dbc'][x.shop.tint])][i]()
  const faces=[()=>window.windowActor('kid'),()=>window.visitorSprites[0],()=>window.windowActor('wood'),()=>window.visitorSprites[2],
   ()=>window.alleyBook.avatar(0),()=>window.alleyBook.avatar(2),()=>window.visitorSprites[1],()=>window.visitorSprites[3],()=>window.alleyBook.avatar(3)]
  function face(i,passing=false){
   const art=passing&&i===0?window.windowActor('kid',false):faces[i]()
   return '<span class="bzFace">'+art+'</span>'
  }
  const btn=(key,label,active=false,off=false)=>'<button data-bz="'+key+'" class="'+(active?'on':'')+'" '+(off?'disabled':'')+'>'+label+'</button>'
  const row=(...items)=>'<div class="bzRow">'+items.join('')+'</div>'
  const text=msg=>'<p class="bzSlip">'+msg+'</p>'
  function page(title,body,handlers,t=0){
   popup('<section id="bz" class="bzT'+t+'">'+heading(title)+body+'</section>')
   const respond=window.counterGreeting(document.querySelector('#bz .bzStage'))
   for(const el of document.querySelectorAll('#bz .bzStage [data-greet]')){
    el.setAttribute('aria-label','招呼'+el.dataset.greet)
    window.bindGreeting(el,()=>respond(el))
   }
   for(const el of document.querySelectorAll('#bz [data-bz]'))el.onclick=()=>{if(el.isConnected)handlers[el.dataset.bz]?.()}
  }
  let back=hide
  function menu(root,ret){
   const link=(id,label,fn)=>{
    const el=document.createElement('button')
    el.className='bzLink';el.id=id;el.innerHTML=label+'<strong>›</strong>';root.prepend(el);el.onclick=fn
   }
   if(finished())link('bzLane','百窗全景 <small>'+(b.sunny?'雨过桃花巷':b.street?'百窗夜景':'换个外景')+'</small>',()=>lane(ret))
   if(eligible())link('bzMenu','开窗日 <small>'+(b.run?themes[b.run.t]+' · 续摊 '+b.run.sales.length+'/3':'办早市 · 街景 '+bits(b.won)+'/3')+'</small>',()=>open(ret))
  }
  function paint(){
   const room=$('.dnRoom')
   if(!room)return
   room.querySelector('.laneStrip')?.remove()
   if(finished()&&(b.street||b.sunny))room.insertAdjacentHTML('afterbegin','<div class="laneStrip">'+window.laneView(true,true,!!b.sunny)+'</div>')
  }
  function lane(ret,fromRack=false){
   if(!finished())return
   const leave=btn('back',fromRack?'回伞架':'回店匾')
   // 先在大图上看两种景色。只有选定时才改进度，关掉或返回不动米铺。
   if(s.route.frontier>=400){
    function hang(kind){
     b.street=kind==='night'
     if(kind==='sunny')b.sunny=true
     else delete b.sunny
     save();paint();hide()
    }
    function preview(sunny){
     const active=sunny?b.sunny:b.street
     page(sunny?'雨过桃花巷':'桃花巷百窗夜景',window.laneView(true,false,sunny)+
      text(sunny?'桃夭弯下腰，河里也藏着一道小彩虹。':'每一盏都是街坊为你亮的灯。')+
      row(btn('sunny','雨过桃花巷',sunny),btn('night','百窗夜景',!sunny))+
      row(leave,btn('day','换回白天',false,!(b.street||b.sunny)),btn('hang',active?'已挂上':'挂到米铺',!active,active)),{
       back:ret,sunny:()=>preview(true),night:()=>preview(false),day:()=>hang('day'),hang:()=>hang(sunny?'sunny':'night')
      },sunny?1:0)
    }
    preview(!b.street)
    return
   }
   page('桃花巷百窗全景',window.laneView(true)+text('每一盏都是街坊为你亮的灯。')+row(leave,btn('toggle',b.street?'换回白天':'挂上夜景',true)),{
    back:ret,toggle(){b.street=!b.street;save();paint();hide()}
   })
  }
  function open(ret=hide){
   if(!eligible())return
   back=ret
   if(b.run)queue()
   else book()
  }
  function book(){
   const actions={back,album,log:()=>receipt(b.last,false),try:()=>window.previewRoute(book,281)}
   const choices=themes.map((name,t)=>{
    actions['day'+t]=()=>prep({t,main:0,team:[],sales:[],look:null})
    return '<button class="bzDay" data-bz="day'+t+'"><span>'+face(t*3)+'</span><b>'+name+'<small>'+hours[t]+'</small></b><i>'+(b.won&(1<<t)?'再开':'开摊')+' ›</i></button>'
   }).join('')
   page('桃花巷开窗日',text('三客一早市 · 不限时，收起可续摊')+choices+
    row(btn('album','街景册 '+bits(b.won)+'/3'),b.last?btn('log','上回账本'):'')+row(btn('back','回米铺'),btn('try','试学第 281 关')),actions)
  }
  function prep(r,msg=''){
   const t=r.t,look=window.sewing.take(),stock=s.farm.produce
   const actions={back:book,start(){
    if(b.run)return
    b.run=r;save();queue()
   }}
   const specials=[0,1,2].map(i=>{
    const o=orders[3*t+i]
    actions['main'+i]=()=>{r.main=i;prep(r)}
    return btn('main'+i,platter(3*t+i)+o[1]+'<small>'+crops[o[4]]+' ×1 或 '+o[5]+'文</small>',i===r.main)
   })
   const team=crew.map((name,i)=>{
    const has=r.team.includes(i),ok=openCrew()[i]
    actions['help'+i]=()=>{
     if(has){r.team=r.team.filter(n=>n!==i);if(i===5)r.look=null}
     else if(r.team.length<2)r.team.push(i)
     else return prep(r,'最多两位，再点已选的伙伴就能换人。')
     prep(r)
    }
    return btn('help'+i,(ok?'<span class="bzFace">'+actor(i,look)+'</span>':'')+name+'<small>'+(ok?jobs[i]:['第5关相识','','去蒸笼','去刨冰','去套印','去裁衣'][i])+'</small>',has,!ok)
   })
   const sets=r.team.includes(5)?s.sewing.sets.map((x,i)=>{
    actions['look'+i]=()=>{r.look=r.look===x?null:x;prep(r)}
    return btn('look'+i,x?'搭配'+(i+1)+' · '+ROLE.outfits[x.suit][0]:'第'+(i+1)+'套待存',x&&x===r.look,!x)
   }).join(''):''
   page(themes[t]+' · 挂主打牌',text('备料 '+pantry.map((k,i)=>crops[i]+stock[k]).join('　')+'　'+s.coins+'文')+
    row(...specials)+'<p>客人点主打会加一杯茶，多收 3 文。基础糕免费借。</p><b>请谁值窗？选 0～2 位</b>'+
    '<div class="bzTeam">'+team.join('')+'</div>'+row(sets)+
    '<p>'+(msg||'熟手帮对单多收 2 文，收摊各回原岗。')+'</p>'+row(btn('back','换主题'),btn('start','挂好，开窗！',true)),actions,t)
  }
  function stage(r,id,passing=false,basic=false){
   const x=r.look||window.sewing.take(),team=r.team.filter(i=>!(id===5&&i===3))
   return '<div class="bzStage bzBg'+r.t+(passing?' giving':'')+'" style="--room:url(&quot;'+art['dining'+s.mido.level]+'&quot;)">'+
    '<div class="bzAides">'+team.map(i=>'<span class="bzFace"'+(i>=1&&i<=3?' data-greet="'+crew[i]+'"':'')+'>'+(i===0?api.mido.mouse(s.mido.wear,'dining'):actor(i,x))+'</span>').join('')+'</div>'+
    '<div class="bzHost" data-suit="'+x.suit+'">'+shot('suit'+x.suit)+(x.apron?'<i>'+window.needle.emblem(x.apron)+'</i>':'')+'</div><div class="bzBar"></div>'+
    '<div class="bzGuest'+(passing?' rxHappy"':'" data-greet="'+orders[id][0]+'"')+'>'+face(id,passing)+'</div><div class="bzDish">'+platter(basic?9:id,!basic&&id%3===r.main)+'</div>'+window.sewing.fabric(x.shop)+'</div>'
  }
  function queue(){
   const r=b.run,t=r.t,actions={pause:hide,cancel:cancel}
   let first=-1
   const tickets=[0,1,2].map(i=>{
    const id=t*3+i,o=orders[id],j=r.sales.find(x=>x.i===i)
    if(!j&&first===-1)first=id
    actions['serve'+i]=()=>choose(i)
    const c=price(r,i,1)
    return '<button class="bzDay" data-bz="serve'+i+'" '+(j?'disabled':'')+'>'+face(id)+'<b>'+o[0]+' · '+o[1]+'<small>'+
     (j?'已交 · 净赚 '+price(r,i,j.kind).net+' 文':crops[o[4]]+' 或 '+c.cost+'文　收 '+c.income+'文')+'</small></b><i>'+(j?'✓':i===r.main?'主打':'接单')+'</i></button>'
   }).join('')
   page(themes[t]+' · 已交 '+r.sales.length+'/3',stage(r,first)+tickets+row(btn('cancel','收摊'),btn('pause','暂停回铺'))+
    '<p>想先做哪张都可以。店匾里能接着做。</p>',actions,t)
  }
  function cancel(){
   page('今天先收摊？',text('已卖 '+b.run.sales.length+' 份，钱照收。未交单没有扣钱扣菜，值窗伙伴回原岗。下次从第一客重开。')+
    row(btn('go','继续做',true),btn('end','确认收摊')),{go:queue,end(){b.run=null;save();book()}})
  }
  function choose(i,wrong=false){
   const r=b.run,id=r.t*3+i,o=orders[id],helper=r.team.includes(o[9])
   const option=n=>btn(n?'right':'other',o[n?7:8],helper&&n)
   const correct=(r.main+id)%2===0
   const choices=correct?row(option(1),option(0)):row(option(0),option(1))
   page(o[0]+'的'+o[1],stage(r,id)+text('“'+o[2]+'”')+choices+
    '<p>'+(wrong?'再听听客人的话，换个做法吧。':helper?crew[o[9]]+'已经备好「'+o[7]+'」，搭把手多收 2 文。':'按客人的心愿做，还可以用自家的菜。')+'</p>'+
    row(btn('back','换张单'),btn('free','基础糕 · 收 2 文')),{back:queue,right:()=>pick(i),other:()=>choose(i,true),free:()=>pick(i,true)},r.t)
  }
  function pick(i,basic=false){
   const r=b.run,id=r.t*3+i,o=orders[id],k=pantry[o[4]],n=s.farm.produce[k],c=price(r,i,1)
   const actions={back:()=>choose(i),buy:()=>deliver(r,i,1),crop:()=>deliver(r,i,2),base:()=>deliver(r,i,0),plain:()=>pick(i,true)}
   const details=basic?'借糕盘 · 不用钱和菜 · 收 2 文':'收 '+c.income+' 文 = 售价 '+o[6]+(c.extra?' ＋ 加茶 3':'')+(c.help?' ＋ '+crew[o[9]]+' 2':'')
   page('交给'+o[0],stage(r,id,false,basic)+text(details)+(basic?'':('<p>'+o[7]+'　'+crops[o[4]]+'余 '+n+'　铜钱 '+s.coins+' 文</p>'+
    row(btn('crop','用一份'+crops[o[4]]+'<small>净赚 '+c.income+' 文</small>',true,!n),btn('buy','买料 '+c.cost+' 文<small>净赚 '+c.net+' 文</small>',!n,c.cost>s.coins))))+
    row(btn('back','再想想'),basic?btn('base','交基础糕',true):btn('plain','改用基础糕')),actions,r.t)
  }
  function deliver(r,i,kind){
   if(b.run!==r||r.sales.some(x=>x.i===i))return
   const id=r.t*3+i,o=orders[id],k=pantry[o[4]],c=price(r,i,kind)
   if(c.cost>s.coins||(kind===2&&!s.farm.produce[k]))return pick(i)
   if(kind===2)s.farm.produce[k]--
   r.sales.push({i,kind})
   const last=r.sales.length===3,first=last&&!(b.won&(1<<r.t))
   if(last){
    b.run=null;b.last=r;b.rounds=Math.min(999999,b.rounds+1)
    b.won|=1<<r.t
   }
   pay(c.net);api.refresh();sfx(last?'win':'tap')
   page(o[0]+'接过了'+(kind?o[1]:'基础糕'),stage(r,id,true,!kind)+text(c.help?crew[o[9]]+extras[o[9]]+'。':'“'+o[10]+'”')+
    '<p>入账 '+c.income+' 文，料钱 '+c.cost+' 文，净赚 '+c.net+' 文。</p>'+
    row(btn('next',last?'打开账本':'下一位',true)),{next:()=>last?receipt(r,first):queue()},r.t)
  }
  function receipt(r,first){
   let income=0,cost=0
   const list=r.sales.map(({i,kind})=>{
    const o=orders[r.t*3+i],c=price(r,i,kind)
    income+=c.income;cost+=c.cost
    return '<div class="bzBill"><b>'+o[0]+' · '+(kind?o[1]:'基础糕')+'</b><span>收 '+c.income+' 文</span><small>'+
     (kind===2?crops[o[4]]+'一份':'料钱 '+c.cost+' 文')+(c.extra?' · 主打茶 +3':'')+(c.help?' · '+crew[o[9]]+' +2':'')+'</small></div>'
   }).join('')
   const j=r.sales.find(x=>x.i===r.main&&x.kind)||r.sales[2],o=orders[3*r.t+j.i]
   page(themes[r.t]+' · 收摊账本',list+text('共收 '+income+'，料钱 '+cost+'，净赚 '+(income-cost)+' 文')+
    '<p>'+o[0]+'约好再来，“'+o[10]+'”</p><b>'+(first?'新街景 · '+scenes[r.t]:'已收藏 · '+scenes[r.t])+'</b>'+
    window.morningArt(r.t)+row(btn('back','回到早市'),btn('photo','挂墙或保存'))+
    (b.won===7?row(btn('all',first?'月牙还有话说 ›':'再看窗边群像',true)):''),{
     back:book,photo:()=>window.showGathering(9+r.t),all:ending
   },r.t)
  }
  function ending(){
   page('矮一寸的窗',window.morningArt(3)+text('木伯问，窗台还要再低一寸吗？')+
    '<div class="bzEnd">'+face(0)+'<i>凳</i>'+face(2)+'</div><p>月牙摇摇头，把小凳子推给身后更矮的小客人。</p><b>“明天，我带个朋友来。”</b>'+
    row(btn('back','街景册'),btn('group','保存窗边群像',true)),{back:album,group:()=>window.showGathering(12)})
  }
  function album(){
   const actions={back:book,all:ending}
   const cards=scenes.slice(0,3).map((name,i)=>{
    actions['photo'+i]=()=>window.showGathering(9+i)
    return btn('photo'+i,(b.won&(1<<i)?window.morningArt(i):'办完'+themes[i])+'<small>'+name+'</small>',false,!(b.won&(1<<i)))
   })
   page('开窗日 · 街景册',row(...cards)+(b.won===7?row(btn('all','窗边群像 ›',true)):text('三场都办过，月牙还有一个小秘密。'))+row(btn('back','回到早市')),actions)
  }
  return {menu,paint,open,lane,postcard:window.morningArt}
 }
})()
