// 进货只给堂食添香。货筐存每份的买入价，接单时按桌留下那一份，结账时才记手艺和赚头。
;window.merchant=(()=>{
 const crew=['米兜','栗栗','芋圆','冰啵','笼仔','绵绵']
 const expert=[2,0,1,1,0,2]
 const ranks=['小货筐','双层货架','雕花货柜','金穗老字号']
 const costs=[0,24,80,180],goal=[0,3,10,24],space=[3,5,8,12]
 const goods=['桂花蜜','春茶油','荷叶盏']
 const buy=[5,5,3],sale=[8,9,5]
 const sweet=[0,2,4,6,8]
 const match=recipe=>sweet.includes(recipe)?0:1
 const tier=n=>n>=10?2:n>=3?1:0
 const hands=['学徒','熟手','师傅']
 const total=m=>m.xp.reduce((a,b)=>a+b,0)
 const count=s=>s.merchant?total(s.merchant):0
 const used=m=>m.stock.reduce((n,a)=>n+a.length,0)
 const empty=()=>({rank:0,auto:true,who:1,stock:[[],[],[]],xp:crew.map(()=>0),hold:[null,null],net:0,last:null})
 function read(v){
  if(v===undefined)return empty()
  const ok=x=>{if(!x)throw Error('米铺进货账不完整')}
  const nat=(n,max=100000000)=>Number.isInteger(n)&&n>=0&&n<=max
  const vec=(v,n)=>Array.isArray(v)&&v.length===n
  ok(v&&nat(v.rank,3)&&nat(v.who,5)&&typeof v.auto==='boolean'&&nat(v.net,Number.MAX_SAFE_INTEGER))
  ok(vec(v.stock,3)&&vec(v.xp,6)&&vec(v.hold,2)&&v.xp.every(n=>nat(n))&&total(v)>=goal[v.rank])
  const price=(k,c)=>c===buy[k]||c===buy[k]-1
  const stock=v.stock.map((a,k)=>{
   ok(Array.isArray(a)&&a.length<=space[v.rank]&&a.every(c=>price(k,c)))
   return [...a]
  })
  ok(used(v)<=space[v.rank])
  const receipt=r=>{
   if(r===null)return null
   const {guest,recipe,k,who,paid,extra}=r
   ok(nat(guest,3)&&nat(recipe,8)&&nat(k,2)&&(k===2||k===match(recipe))&&nat(who,5)&&price(k,paid))
   ok(nat(extra,sale[k]+v.rank+3)&&extra>=sale[k])
   return {guest,recipe,k,who,paid,extra}
  }
  const n=total(v)
  ok(n*2<=v.net&&v.net<=n*11&&(n===0)===(v.last===null))
  return {rank:v.rank,auto:v.auto,who:v.who,stock,xp:[...v.xp],hold:v.hold.map(receipt),net:v.net,last:receipt(v.last)}
 }
 function init(s){
  try{s.merchant=read(s.merchant)}catch{s.merchant=empty()}
  const m=s.merchant
  m.hold.forEach((r,i)=>{
   const t=s.dining?.seats?.[i]
   if(r&&(!t||t.step<2||r.recipe!==t.recipe||r.guest!==t.guest))m.hold[i]=null
  })
 }
 const joined=s=>[s.mido.joined,true,s.stalls.rows[0].joined,s.stalls.rows[1].joined,s.cook.joined,s.sewing.joined]
 function quote(m,k){
  const skill=tier(m.xp[m.who])
  return sale[k]+m.rank+skill+(skill&&expert[m.who]===k?1:0)
 }
 function pick(m,recipe){
  if(!m.auto)return -1
  const k=match(recipe)
  return m.stock[k].length?k:m.stock[2].length?2:-1
 }
 function reserve(s,t){
  const m=s.merchant,i=s.dining.seats.indexOf(t),k=pick(m,t.recipe)
  if(i<0||t.step!==1||m.hold[i]||k<0)return
  if(!joined(s)[m.who])m.who=1
  m.hold[i]={guest:t.guest,recipe:t.recipe,k,who:m.who,paid:m.stock[k].shift(),extra:quote(m,k)}
 }
 function bonus(s,t){
  const m=s.merchant
  if(t.step>=2)return m.hold[s.dining.seats.indexOf(t)]?.extra||0
  const k=pick(m,t.recipe)
  return k<0?0:quote(m,k)
 }
 function finish(s,t){
  const m=s.merchant,i=s.dining.seats.indexOf(t),r=m.hold[i]
  if(!r||t.step!==4)return
  m.hold[i]=null
  m.last=r;m.net+=r.extra-r.paid;m.xp[r.who]++
 }
 // 徽记挂在店匾里。加价写在接单键上，避免盖住客人的对白和食材按钮。
 function paint(s,root,v,phase,t){
  const m=s.merchant,btn=root.querySelector('#dnAct'),sign=root.querySelector('.dnTop strong')
  const rank=String(m.rank)
  if(sign.dataset.merch!==rank){
   sign.dataset.merch=rank
   sign.querySelector('.mcGrains')?.remove()
   if(m.rank){
    const stamp='<svg viewBox="0 0 28 30" stroke="#8f4b28" stroke-width="1.4" fill="#ffe47d"><path d="M14 2Q5 6 14 16Q23 6 14 2ZM3 7Q1 16 13 19Q13 9 3 7ZM25 7Q27 16 15 19Q15 9 25 7ZM2 17Q1 28 13 27Q14 18 2 17ZM26 17Q27 28 15 27Q14 18 26 17Z"/></svg>'
    sign.insertAdjacentHTML('beforeend','<span aria-hidden="true" class="mcGrains">'+stamp.repeat(m.rank)+'</span>')
   }
  }
  const r=m.hold[s.dining.active]
  const k=phase==='order'?pick(m,t.recipe):r?.k
  const text=k>=0&&['order','prep','ready','bill'].includes(phase)?goods[k]+' +'+bonus(s,t):''
  if(text)btn.dataset.mExtra=text
  else delete btn.dataset.mExtra
 }
 // 按时段变化的批货价。退货按原买入价，不靠来回倒货赚差价。
 function prices(s){
  const now=window.townClock.now(s)
  const discount=now.phase===3?2:now.weather==='小雨'||now.phase===1?1:0
  return buy.map((c,i)=>c-Number(i===discount))
 }
 function jar(k){
  const [rim,body,wash]=[['#a95524','#f6a629','#ffdf67'],['#397368','#78af78','#c4dc7d'],['#387662','#5fac7c','#bee489']][k]
  const line=(d,fill,stroke='#713f21',w=3)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
  const flower=(x,y,z)=>'<g transform="translate('+x+' '+y+') scale('+z+')">'+
   line('M0 -6Q10 -24 14 -9Q15 -6 10 -3Q30 1 14 10L7 8Q6 27 -4 13L-5 9Q-26 17 -15 1L-10 0Q-17 -18 -4 -12Z','#fff6cd','#ad6035',2)+'<circle r="5" fill="#ef8b2e"/></g>'
  const leaf=line('M46 72Q46 43 75 41Q76 70 46 72Z',wash,rim,2.4)+line('M46 71Q32 40 16 46Q16 70 46 71Z',wash,rim,2.4)
  return '<svg viewBox="0 0 96 96" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="48" cy="86" rx="37" ry="6" fill="#693827" opacity=".22"/>'+
   (k===2?line('M10 44Q4 16 40 21Q61 4 77 22Q105 30 77 61Q41 73 10 44Z','#bfd682')+
    line('M11 37Q31 53 46 41Q52 22 65 35Q76 41 87 35Q82 84 47 85Q14 84 11 37Z',body)+
    line('M45 82Q48 64 46 42M45 77L23 53M49 73L72 48','none',rim,3)+flower(71,66,.95):
    line('M26 22H70V31Q84 37 82 60L76 79Q71 89 26 84Q18 82 14 60Q11 40 26 31Z',body)+
    line('M17 51Q41 58 80 51L74 74Q45 82 22 74Z','#fff7d6',rim,2)+
    line('M25 12Q50 6 71 12L68 20H28Z','#e69c48')+
    line('M22 18H74Q87 24 79 34Q70 37 64 31Q55 39 47 32Q38 40 29 32Q12 39 14 27Z',k===0?'#ee7858':'#58a79b')+
    line('M20 23Q50 18 76 23','none','#ffe498',3)+
    line('M23 47Q24 41 30 39','none','#fff5bf',4)+
    (k?leaf:flower(48,63,.88))+flower(70,31,.63))+'</svg>'
 }
 function mount({s,art,mido,popup,heading,hide,save,sfx,pay,refresh}){
  const m=s.merchant,el=id=>document.getElementById(id)
  const name=r=>window.specials.menu[r][0]
  const face=i=>[()=>mido.mouse(s.mido.wear),()=>window.shopCrew.lili(),()=>window.alleyBook.avatar(1),()=>window.alleyBook.avatar(2),()=>window.cook.portrait(),()=>window.sheepArt()][i]()
  const room=()=>space[m.rank]-used(m)
  const btn=(key,label,cls='',off=false)=>'<button id="mc'+key+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>'
  const done=()=>{save();refresh();sfx('pop')}
  function orderedRecipe(t){
   const sp=s.regulars.special
   return t.step<2&&window.specials.likes(t.guest,sp)?sp:t.recipe
  }
  function open(back){
   if(!joined(s)[m.who])m.who=1
   let tab=0,sel=match(orderedRecipe(s.dining.seats[s.dining.active])),task=''
   const pending=()=>{
    const i=s.dining.active,t=s.dining.seats[i]
    const r=m.hold[i],recipe=orderedRecipe(t)
    const k=pick(m,recipe)
    const hint=r?'已配'+goods[r.k]+' +'+r.extra:t.step>=2?'已接单，不再配货':k<0?'宜配'+goods[match(recipe)]:'可添'+goods[k]
    return (s.dining.seats.length>1?(i?'右桌 ':'左桌 '):'')+name(recipe)+' · '+hint
   }
   function stock(){
    const pricesToday=prices(s),price=pricesToday[sel],n=m.stock[sel].length
    const possible=Math.min(room(),Math.floor(s.coins/price),3)
    const offer=goods.map((g,k)=>btn('Kind'+k,jar(k)+'<b>'+g+' ×'+m.stock[k].length+'</b><small>'+(k<2?k?'青团等':'糕点等':'全菜')+' · '+pricesToday[k]+' 文</small>'+(pricesToday[k]<buy[k]?'<i>惠</i>':''),k===sel?'mcPick':'')).join('')
    const now=window.townClock.now(s)
    const quoteText=goods[sel]+'　进 '+price+' 文　收 +'+quote(m,sel)+' 文　净赚 '+(quote(m,sel)-price)+' 文'
    const desc=sel===2?'所有菜都能用，先用相配的蜜或油。':window.specials.menu.flatMap((a,i)=>match(i)===sel?[a[0]]:[]).join('、')
    const txt='新单先接先用货，已接单不变。'
    return '<div class="mcBar"><span>'+now.period+' · '+now.weather+'</span>'+btn('Auto',m.auto?'自动添香 ✓':'暂停中 · 开启',m.auto?'mcPick':'')+'</div>'+
     '<div class="mcPromote">'+pending()+'</div><div class="mcShelf">'+offer+'</div><div class="mcMoney">'+quoteText+'</div>'+
     '<div class="mcExplain">'+desc+'</div><div class="mcRow">'+btn('Buy','进一份', 'mcGreen',possible<1)+
     btn('Multi','进三份','',possible<3)+btn('Return','退一份','',!n)+'</div>'+
     '<div class="mcExplain">'+(!room()?'仓位已满，可原价退货或升级。':!possible&&used(m)===0?'铜钱不够了，普通单也能赚铜钱。':m.auto?txt:'已暂停，开启后从下一份新单用货。')+'</div>'
   }
   function train(){
    const joinedList=joined(s)
    const list=crew.map((h,i)=>btn('Who'+i,'<span class="mcFace">'+face(i)+'</span><b>'+h+'</b><small>'+(joinedList[i]?hands[tier(m.xp[i])]+' · '+m.xp[i]+' 单':'未入伙')+'</small>',i===m.who?'mcPick':'',!joinedList[i])).join('')
    const who=m.who,x=m.xp[who],r=tier(x)
    return '<div class="mcPeople">'+list+'</div><div class="mcMoney">'+crew[who]+' · '+hands[r]+'　擅长'+goods[expert[who]]+'</div>'+
     '<div class="mcExplain">'+(r===2?'每单多赚 2 文':r===1?'每单多赚 1 文，再做 '+(10-x)+' 单升师傅':'再做 '+(3-x)+' 单成熟手，每单多赚 1 文')+'。熟手、师傅做擅长的货，再多 1 文。</div>'+
     '<div class="mcExplain">点伙伴换徒弟，不改原排班。用货结账练一次手艺，已接单仍由原徒弟跟完。</div>'
   }
   function upgrade(){
    const r=m.rank,n=r+1,a=total(m),last=m.last
    const next=goal[n]
    const list=ranks.slice(1).map((title,j)=>{
     const i=j+1
     return '<div class="mcGrade '+(n===i?'next':'')+'"><span>'+title+'<small>仓位 '+space[i]+' 格 · 每单 +'+i+' 文</small></span><b>'+(r>=i?'已建好':goal[i]+' 单 · '+costs[i]+' 文')+'</b></div>'
    }).join('')
    return '<div class="mcMoney">添香 '+a+' 单 · 扣除货本共赚 '+m.net+' 文</div><div class="mcExplain">'+(last?'上次 '+name(last.recipe)+' · '+crew[last.who]+' · 净赚 '+(last.extra-last.paid)+' 文':'用货结账后，这里会记下每单的赚头。')+'</div>'+list+
     (n<4?btn('Build',a<next?'还差 '+(next-a)+' 单添香'+(s.coins<costs[n]?' · '+(costs[n]-s.coins)+' 文':' · 钱已够'):s.coins<costs[n]?'还差 '+(costs[n]-s.coins)+' 文':'花 '+costs[n]+' 文升级', 'mcGreen mcFull',a<next||s.coins<costs[n]):'<div class="mcMoney">金穗满堂 · 三重匾已挂起</div>')
   }
   function ask(){
    const n=task==='Multi'?3:1,build=task==='Build',ret=task==='Return'
    const amount=build?costs[m.rank+1]:ret?-m.stock[sel][m.stock[sel].length-1]:prices(s)[sel]*n
    const title=build?'升级为'+ranks[m.rank+1]:ret?'退回一份'+goods[sel]:'进'+n+'份'+goods[sel]
    const detail=build?'仓位增加到 '+space[m.rank+1]+' 格，店匾加一颗金穗。以后接新单添香，每单再多赚 1 文。':ret?'退回最近进的那份货，按原价退钱。':(m.auto?'新接的合适订单会自动用货，货尽照常接单。':'已暂停添香，启用后才会用货。')+'未用的货可原价退。'
    const expand=[90,200][s.mido.level]
    const plan=expand&&amount>0&&(build||s.coins>=expand&&s.coins-amount<expand)?'<div class="mcPromote">铺务扩建另需 '+expand+' 文，'+(s.coins-amount<expand?'付款后还差 '+(expand-s.coins+amount)+' 文':'还能留足钱')+'。</div>':''
    return '<div class="mcCheck">'+(build?'<b>金穗添新</b>':jar(sel))+'<b>'+title+'</b><div class="mcMoney">'+s.coins+' 文 → '+(s.coins-amount)+' 文</div><div class="mcExplain">'+detail+'</div>'+plan+'</div>'+
     '<div class="mcRow">'+btn('Cancel','再想想')+btn('Spend',amount<0?'退回 '+(-amount)+' 文':'付 '+amount+' 文','mcGreen')+'</div>'
   }
   function show(msg=''){
    const title=['进货','带徒','升级']
    const tabs='<div class="mcRow mcTabs">'+title.map((t,i)=>btn('Tab'+i,t,i===tab?'mcPick':'')).join('')+'</div>'
    const banner='<div class="mcScene" data-up="'+m.rank+'"><span class="mcFace">'+face(m.who)+'</span><div class="mcStore"><b>'+ranks[m.rank]+' · '+crew[m.who]+'</b><span>'+s.coins+' 文　存货 '+used(m)+' / '+space[m.rank]+'</span></div></div>'
    const html=heading('米铺大掌柜')+'<section id="mc">'+banner+(task?ask():tabs+(tab===2?'<div class="mcRow">'+btn('Stall','雨棚小摊 · '+(s.rainStall.open?'接着摆':'多蒸两份吗')+' ›','mcGreen')+'</div>':'')+[stock,train,upgrade][tab]())+
     '<div role="status">'+msg+'</div>'+(task?'':'<div class="mcRow">'+btn('Back','回桃花巷')+btn('Exit','回去招待','mcGreen')+'</div>')+'</section>'
    if(el('mc'))el('page').innerHTML=html
    else popup(html)
    const box=el('mc')
    box.querySelector('.mcScene').style.setProperty('--mcRoom','url("'+art['dining'+s.mido.level]+'")')
    const on=(id,f)=>{const b=el('mc'+id);if(b)b.onclick=()=>{if(!b.disabled&&box.isConnected)f()}}
    title.forEach((t,i)=>on('Tab'+i,()=>{tab=i;show()}))
    goods.forEach((g,i)=>on('Kind'+i,()=>{sel=i;show()}))
    crew.forEach((h,i)=>on('Who'+i,()=>{m.who=i;done();show(h+'跟下一份添香单。')}))
    on('Stall',()=>window.rainDesk.enter('rainStall',()=>show()))
    on('Auto',()=>{m.auto=!m.auto;done();show(m.auto?'已恢复添香':'新单先不用货')})
    for(const key of ['Buy','Multi','Return','Build'])on(key,()=>{task=key;show()})
    on('Cancel',()=>{task='';show()})
    on('Spend',()=>{
     let amount=0,msg=''
     const n=task==='Multi'?3:1,p=prices(s)[sel],next=m.rank+1
     if(task==='Build'&&next<4&&total(m)>=goal[next]&&s.coins>=costs[next]){
      amount=costs[next];m.rank=next;msg=ranks[next]+'建好啦！'
     }else if(task==='Return'&&m.stock[sel].length){
      amount=-m.stock[sel].pop();msg='退回 '+(-amount)+' 文'
     }else if(['Buy','Multi'].includes(task)&&room()>=n&&s.coins>=p*n){
      amount=p*n;m.stock[sel].push(...Array(n).fill(p));msg=goods[sel]+'入库 '+n+' 份'
     }
     if(amount){pay(-amount);done()}
     task='';show(msg)
    })
    on('Back',back||hide);on('Exit',hide)
   }
   show()
  }
  return {open,summary:()=>!total(m)&&!used(m)&&!m.hold.some(Boolean)?'进货，带徒弟':ranks[m.rank]+' · '+used(m)+'/'+space[m.rank]+' 格'}
 }
 return {init,read,count,mount,reserve,bonus,finish,paint}
})()
