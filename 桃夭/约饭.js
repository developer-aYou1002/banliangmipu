// 关系只属于这两位街坊。按来客编号排序，换桌也不会变成另一段交情。
;window.neighborBonds=(()=>{
 const tales={
  '01':{title:'会飞的花样',keepsake:'蜂花手帕',act:'轻抖手帕',chapters:[
   [1,'阿婆，花样借您啦。','这小蜜蜂也借我？','嘘，它在花里打盹呢。','那我把它也绣上。'],
   [0,'小满，拿好这方帕子。','呀，小蜜蜂飞起来啦！','金线只缝了半边翅膀。','等花谢了，它还在呢。']]},
  '02':{title:'一颗糖的船票',keepsake:'两半糖',act:'掰开糖块',chapters:[
   [2,'阿婆，今天免船钱！','我可带了糖。','那就收半颗吧！','剩下半颗呢？'],
   [0,'喏，左边这半给你。','阿婆，右边那半呢？','留给送我回家的船夫。','嘿，那还是我呀！']]},
  '03':{title:'捎一只春燕',keepsake:'春燕绣绷',act:'翻看绣绷',chapters:[
   [3,'小孙女问您想她没。','想呀，替我捎句话？','多长都行，我记得住！','这回得用翅膀拿。'],
   [0,'替我捎去这只春燕。','它也背着小邮包！','里头有一根红丝线。','我懂，牵着你们俩。']]},
  '12':{title:'摇一桨，香一路',keepsake:'薄荷小舟',act:'推小船下水',chapters:[
   [2,'小满，船头空落落的。','种盆薄荷试试？','船晃，怕它晕船。','每天带它划一小圈！'],
   [2,'小满，薄荷坐稳啦！','怎么还多了个小船盆？','木头是修船剩下的。','留在这儿，陪我等你。']]},
  '13':{title:'没有门牌的信',keepsake:'压花信',act:'递出花信',chapters:[
   [1,'阿翎，帮我寄封信。','咦，忘了写门牌？','收信的每天都在飞。','那得追到天上去！'],
   [3,'跑了一圈，没人认领。','看看信里夹的花？','跟我头上这朵一样！','嗯，辛苦啦，收信人。']]},
  '23':{title:'水上的翅膀',keepsake:'羽毛船桨',act:'合力划一桨',chapters:[
   [2,'我要是有翅膀就好啦。','想和我比谁先到？','是想下雨时给你撑伞。','那我借你一根羽毛！'],
   [3,'我的羽毛怎么在桨上？','你看水里，有两只翅膀！','一只在天上，一只在水里。','走，咱俩送信去！']]}
 }
 const keys=Object.keys(tales).sort()
 const points=p=>p.talk+2*p.share
 const name=id=>window.alley.neighbors[id][0]
 const duo=k=>k.split('').map(name).join('和')
 const keyOf=pair=>pair.map(v=>v.t.guest).sort().join('')
 const level=p=>p.dates?'饭搭子':points(p)>=6?'相约':points(p)>=3?'熟络':points(p)?'相识':'未遇见'
 const fresh=()=>({pairs:Object.fromEntries(keys.map(k=>[k,{talk:0,share:0,dates:0}])),line:[],meeting:null})
 // 恢复时不根据个人到店次数推断相遇。旧版、重开半单、备份迁移均沿用原来的排队序号。
 function read(value){
  if(value===undefined)return fresh()
  const ok=x=>{if(!x)throw Error('街坊同桌记录不完整')}
  const nat=n=>Number.isSafeInteger(n)&&n>=0
  const data=fresh()
  for(const k of keys){
   const {talk,share,dates}=value.pairs[k]
   ok([talk,share,dates,talk+2*share].every(nat)&&dates<=Math.floor((talk+2*share)/6))
   data.pairs[k]={talk,share,dates}
  }
  ok(Array.isArray(value.line)&&value.line.length<=keys.length)
  for(const {key,due} of value.line){
   ok(keys.includes(key)&&nat(due)&&!data.line.some(r=>r.key===key))
   const p=data.pairs[key]
   ok(points(p)>=(p.dates+1)*6)
   data.line.push({key,due})
  }
  if(value.meeting!==null){
   const {key,served,talk,share,date}=value.meeting
   ok(keys.includes(key)&&nat(served)&&[talk,share,date].every(v=>typeof v==='boolean'))
   const p=data.pairs[key]
   ok((!talk||p.talk>0)&&(!share||p.share>0)&&(!date||p.dates>0))
   data.meeting={key,served,talk,share,date}
  }
  return data
 }
 function init(s){
  try{s.friendships=read(s.friendships)}catch{s.friendships=fresh()}
 }
 function mount({s,root,art,save,heading,popup,hide,sfx}){
  const {pairs,line}=s.friendships,d=s.dining
  const current=()=>s.friendships.meeting
  let link,timer
  // 候位预览是纯查询，只有真的相遇才销约。早铺在同一单内必须保留已现身的候位者。
  function waiting(){
   const m=current()
   if(m?.date&&m.served===d.served&&d.seats.length===1&&m.key.includes(d.seats[0].guest))
    return Number(m.key.split('').find(i=>+i!==d.seats[0].guest))
   const plan=line[0]
   if(!plan||d.served<plan.due)return
   return plan.key.split('').map(Number).find(id=>!d.seats.some(t=>t.guest===id))
  }
  const dueText=item=>{
   const n=item.due-d.served
   if(n>0)return '再结 '+n+' 单后留座'
   const free=d.seats.map(t=>!item.key.includes(t.guest))
   if(free.length===2&&free[0]!==free[1])return '等'+(free[0]?'左':'右')+'桌结账'
   return '等空位'
  }
  function connect(room){
   clearTimeout(timer)
   link=document.createElement('button')
   link.id='bondLink'
   link.setAttribute('aria-haspopup','dialog')
   link.innerHTML=heart+'<b>同桌簿</b><small></small><i role="status"></i>'
   link.onclick=book
   room.append(link)
   paint()
  }
  function paint(feedback){
   const m=current(),active=m?.served===d.served
   const p=active?pairs[m.key]:null
   const title=m?.date&&active?'赴约中':'同桌簿'
   link.querySelector('b').textContent=title
   link.querySelector('small').textContent=p?points(p):''
   link.setAttribute('aria-label','同桌簿'+(p?'，'+duo(m.key)+'，好感 '+points(p)+'，'+level(p):''))
   link.classList.toggle('hasPlans',line.length>0)
   if(feedback){
    const badge=link.querySelector('i')
    clearTimeout(timer)
    badge.textContent=feedback
    timer=setTimeout(()=>{badge.textContent=''},2200)
   }
  }
  function meet(pair){
   const key=keyOf(pair),m=current()
   if(!keys.includes(key))return
   if(m?.key===key&&m.served===d.served){
    if(m.date)root.dataset.date=key
    paint()
    return
   }
   const date=line[0]?.key===key&&d.served>=line[0].due
   s.friendships.meeting={key,served:d.served,talk:false,share:false,date}
   if(date){
    pairs[key].dates++
    line.shift()
    root.dataset.date=key
   }else delete root.dataset.date
   save()
   paint(date?'相约而来':null)
  }
  function earn(pair,kind,toast){
   const m=current()
   if(!m||m.key!==keyOf(pair)||m.served!==d.served||m[kind])return
   const p=pairs[m.key],before=points(p)
   m[kind]=true
   p[kind]++
   const now=points(p)
   const planned=now>=(p.dates+1)*6&&!line.some(a=>a.key===m.key)
   if(planned)line.push({key:m.key,due:d.served+2})
   const gain=kind==='talk'?'聊天 +1':toast?'碰爪 +2':'分食 +2'
   save()
   paint(gain+(planned?' · 约好啦':before<3&&now>=3?' · 新故事':''))
   return planned
  }
  function conversation(pair,round){
   const m=current()
   if(!m||m.key!==keyOf(pair)||m.served!==d.served||round!==0)return
   const p=pairs[m.key]
   if(m.date)return tales[m.key].chapters[1]
   if(!p.dates&&points(p)>=3)return tales[m.key].chapters[0]
  }
  function leave(){
   delete root.dataset.date
   clearTimeout(timer)
   link.querySelector('i').textContent=''
   paint()
  }
  function menu(node){
   const btn=document.createElement('button')
   btn.id='dnBonds'
   btn.innerHTML=heart+'同桌簿<small>'+(line.length?line.length+' 对等赴约':'已赴约 '+keys.filter(k=>pairs[k].dates).length+' / 6')+' ›</small>'
   btn.onclick=book
   node.prepend(btn)
  }
  const el=id=>document.getElementById(id)
  function book(){
   const m=current()
   const first=m?.served===d.served?m.key:''
   const list=keys.slice().sort((a,b)=>Number(b===first)-Number(a===first))
   const cards=list.map(k=>{
    const p=pairs[k],plan=line.find(r=>r.key===k)
    const state=plan?'已约好':k===first?(m.date?'赴约中':'同桌中'):level(p)
    const fill=plan?100:Math.round(points(p)%6*100/6)
    return '<button data-bond="'+k+'" '+(k===first?'class="here"':'')+'><span>'+
     k.split('').map(id=>window.portraits[id]).join('')+(p.dates?window.friendKeepsake(k):'')+
     '</span><strong>'+duo(k)+'</strong><small>'+heart+points(p)+' · '+state+'</small><span class="bondProgress"><i style="width:'+fill+'%"></i></span></button>'
   }).join('')
   const note=line.length?'<p class="bondNote">'+duo(line[0].key)+'约好啦 · '+dueText(line[0])+(line.length>1?'<span class="bondMore">随后还有 '+(line.length-1)+' 对街坊</span>':'')+'</p>':''
   popup(heading('同桌簿')+'<div id="bondBook"><p>接话 +1，分食或碰爪 +2，每次各记一回。<br>好感满 3 听故事，每满 6 点约一次饭。</p>'+note+
    '<div class="bondPairs">'+cards+'</div></div><button class="primary" id="bondClose">回去招待</button>')
   for(const btn of el('bondBook').querySelectorAll('button'))btn.onclick=()=>detail(btn.dataset.bond)
   if(s.umbrella.seen){
    const link=document.createElement('button')
    link.id='ryBond';link.textContent='借伞记 · '+(s.relay.finished+s.relay.path.length)+' / 6  ›'
    el('bondBook').appendChild(link);link.onclick=()=>window.rainDesk.enter('rainRelay',book)
   }
   el('bondClose').onclick=hide
  }
  function detail(k){
   const p=pairs[k],story=tales[k],n=points(p),plan=line.find(r=>r.key===k)
   const progress=plan?(line[0]===plan?dueText(plan)+'，两人到齐就开席':'已经约好，前面还有 '+line.indexOf(plan)+' 对街坊'):n<3?'再得 '+(3-n)+' 点好感，听上篇':'再得 '+(6-n%6)+' 点好感，'+(p.dates?'再约一次':'解锁约饭')
   const stage=k.split('').map(id=>'<span data-person="'+id+'">'+window.visitorSprites[id]+'</span>').join('')
   popup(heading(duo(k))+'<div id="bondPage"><div class="bondFacts">'+heart+n+' · '+(n?level(p):'初见')+'　聊天 '+p.talk+' · 分享 '+p.share+' · 赴约 '+p.dates+'</div>'+
    '<div class="bondScene">'+stage+'<div class="bondProp" data-item="'+k+'">'+(p.dates?window.friendKeepsake(k):'')+'</div></div>'+
    '<div id="bondText" aria-live="polite"><b>'+story.title+'</b><p>'+progress+'</p></div>'+
    (p.dates?'<div class="bondNote">已珍藏 · '+story.keepsake+'　<button id="bondEarlier">重温上篇</button></div>':'')+
    '<div class="buttons"><button class="soft" id="bondBack">同桌簿</button><button class="primary" id="bondRead" '+(n<3?'disabled':'')+'>'+(p.dates?'听下篇':n<3?'未解锁':'听上篇')+'</button></div></div>')
   const scene=el('bondPage').querySelector('.bondScene')
   scene.style.backgroundImage='linear-gradient(#ffeab633,#ffdc9e2e),url("'+art['dining'+s.mido.level]+'")'
   el('bondBack').onclick=book
   el('bondRead').onclick=()=>readChapter(p.dates?1:0)
   if(p.dates)el('bondEarlier').onclick=()=>readChapter(0)
   function readChapter(chapter){
    const [lead,...lines]=story.chapters[chapter]
    const actors=[...scene.querySelectorAll('[data-person]')]
    const leadIndex=actors.findIndex(a=>+a.dataset.person===lead)
    const next=el('bondRead')||el('bondNext')
    next.id='bondNext'
    const other=el('bondEarlier')
    if(other)other.parentNode.hidden=true
    let at=0
    function step(){
     if(at===lines.length){detail(k);return}
     const speaker=(leadIndex+at)%2
     actors.forEach((a,i)=>{a.dataset.social=i===speaker?'tell':'listen'})
     if(chapter&&at===2){
      scene.dataset.play=k
      sfx('pop')
     }
     el('bondText').innerHTML='<b>'+name(actors[speaker].dataset.person)+' <small>· '+(chapter?'下':'上')+'篇 '+(at+1)+' / 4</small></b><p>'+lines[at]+'</p>'
     at++
     next.textContent=at===4?'听完啦':chapter&&at===2?story.act:'下一句'
    }
    next.onclick=step
    step()
   }
  }
  return {connect,meet,earn,conversation,leave,menu,waiting,destroy(){clearTimeout(timer)}}
 }
 const heart='<svg class="bondHeart" viewBox="0 0 32 30" aria-hidden="true"><path d="M16 27C-13 10 8 -6 16 7C24 -6 45 10 16 27Z" fill="#f77268" stroke="#9d412e" stroke-width="2"/><path d="M7 11Q8 7 11 8" fill="none" stroke="#fff8dd" stroke-width="3" stroke-linecap="round"/></svg>'
 return {init,read,mount}
})()
