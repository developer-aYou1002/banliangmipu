// 装修只改外观，累计口碑不会被扣除。各席按收钱时的排期计数。
;window.shopIdentity=(()=>{
 'use strict'
 const parts={sign:'店匾',light:'灯饰',cloth:'桌布'}
 const limits=[0,3,12,24]
 const banquets=[
  {name:'清明踏青席',need:6,goal:3,prize:12,rule:'收下三份三星餐费',match:t=>!t.miss},
  {name:'夏至荷风席',need:15,goal:2,prize:18,rule:'结算两桌自家加菜',match:t=>!!t.fresh},
  {name:'白露赏月席',need:30,goal:2,prize:24,rule:'结算两桌合口味的招牌菜',match:t=>t.signature}
 ]
 function read(o,stars){
  const check=ok=>{if(!ok)throw Error('铺子记录有误')}
  function number(n,cap){
   check(Number.isSafeInteger(n)&&n>=0&&n<=cap);return n
  }
  check(o&&typeof o==='object'&&!Array.isArray(o))
  const a={active:number(o.active,3),claimed:number(o.claimed,7)}
  for(const key in parts){
   a[key]=number(o[key],3)
   check(limits[a[key]]<=stars)
  }
  check(Array.isArray(o.counts)&&o.counts.length===3)
  a.counts=banquets.map((b,i)=>{
   const n=number(o.counts[i],b.goal)
   if(n||a.active===i+1)check(stars>=b.need)
   if(a.active===i+1)check(n<b.goal)
   if(a.claimed&(1<<i))check(n===b.goal)
   return n
  })
  return a
 }
 function init(s){
  if(s.decor){
   try{s.decor=read(s.decor,s.dining?.stars||0);return}catch{}
  }
  s.decor={sign:0,light:0,cloth:0,active:0,counts:[0,0,0],claimed:0}
 }
 function mount({s,root,find,popup,heading,hide,sfx,save,pay,draw,events}){
  const a=s.decor,stars=()=>s.dining.stars
  const ready=i=>a.counts[i]===banquets[i].goal&&!(a.claimed&(1<<i))
  const progress=i=>a.counts[i]+'/'+banquets[i].goal
  function anticipate(t){
   const b=banquets[a.active-1]
   if(!b)return ''
   return b.match(t)?b.name+' · 结账可添一桌':b.name+' · 这桌照常收钱'
  }
  function record(t){
   const i=a.active-1,b=banquets[i]
   if(!b||!b.match(t))return ''
   a.counts[i]++
   if(ready(i)){a.active=0;return b.name+'已满席，点店匾领宴赏'}
   return b.name+' · '+progress(i)
  }
  function status(){
   if(banquets.some((_,i)=>ready(i)))return '点这里领宴赏'
   if(a.active)return banquets[a.active-1].name+' · '+progress(a.active-1)
   if(a.claimed===7)return '三席圆满 · 宴帖已集齐'
   return '已完成 '+a.counts.filter((n,i)=>n===banquets[i].goal).length+' / 3'
  }
  function banner(){
   const i=a.active-1
   return i<0?'':banquets[i].name.slice(0,2)+'席 '+progress(i)
  }
  function hud(){
   const sign=find('#dnEvents')
   sign.classList.toggle('sdNew',banquets.some((_,i)=>ready(i)))
   sign.setAttribute('aria-label','我的米铺 · 布置店铺 · '+status())
  }
  function entries(){
   const n=limits.filter(v=>v<=stars()).length-1
   return '<div class="sdEntry"><button id="dnDress"><span>'+shopDecor.icon('sign',a.sign||1)+'</span>布置米铺<small>已解锁 '+n*3+' / 9 件</small></button>'+
    '<button id="dnFeast"><span>'+window.diningPlate(6)+'</span>节气宴席<small>'+status()+'</small></button></div>'
  }
  function bind(){
   const by=id=>document.getElementById(id)
   by('dnDress').onclick=edit
   by('dnFeast').onclick=list
  }
  function list(){
   popup(heading('节气宴席')+'<section id="sdList"><p>口碑 ★ '+stars()+'　只计开席后的结账<br>可随时换席，已完成的桌数保留。</p>'+
    banquets.map((b,i)=>{
     const n=i+1,done=a.claimed&(1<<i),locked=b.need>stars(),active=a.active===n
     const action=done?'<b>已领赏</b>':ready(i)?'<button class="primary" data-prize="'+n+'">宴赏 '+b.prize+' 文</button>':
      '<button class="'+(active?'soft':'primary')+'" data-feast="'+(active?0:n)+'" '+(locked?'disabled':'')+'>'+(active?'暂停':locked?'★ '+b.need+' 开':'开席')+'</button>'
     return '<div class="sdBanquet" data-active="'+active+'"><aside>'+shopDecor.icon('light',n)+'</aside>'+
      '<div><strong>'+b.name+'</strong><small>'+b.rule+'</small><small>'+(active?'开席中 · ':'')+progress(i)+'　赏 '+b.prize+' 文</small></div>'+action+'</div>'
    }).join('')+'<div class="buttons"><button class="soft" id="sdListBack">我的米铺</button><button class="primary" id="sdReturn">回去招待</button></div></section>')
   const panel=document.getElementById('sdList')
   panel.querySelector('#sdListBack').onclick=events
   panel.querySelector('#sdReturn').onclick=hide
   for(const btn of panel.querySelectorAll('[data-feast]'))btn.onclick=()=>{
    const n=Number(btn.dataset.feast),b=banquets[n-1]
    if(!panel.isConnected||n&&(!b||b.need>stars()||a.counts[n-1]>=b.goal))return
    a.active=n;save();sfx('pop');hide();draw()
   }
   for(const btn of panel.querySelectorAll('[data-prize]'))btn.onclick=()=>{
    const i=Number(btn.dataset.prize)-1
    if(!panel.isConnected||!ready(i))return
    a.claimed|=1<<i
    pay(banquets[i].prize);sfx('win');draw();list()
   }
  }
  function edit(){
   hide()
   const room=find('.dnRoom'),dock=find('.dnDock'),history=[]
   let part='sign'
   const draft={sign:a.sign,light:a.light,cloth:a.cloth}
   const locked=()=>Object.keys(parts).filter(k=>limits[draft[k]]>stars())
   const controls=document.createElement('section')
   controls.id='sdEdit'
   room.inert=dock.inert=true;root.classList.add('sdEditing')
   controls.innerHTML='<div class="sdActions"><button id="sdCancel">取消</button><button id="sdUndo">撤销</button><span id="sdInfo" role="status"></span><button id="sdSave">保存</button></div>'+
    '<div class="sdDrawer"><div class="sdTabs">'+Object.entries(parts).map(([k,v])=>'<button data-part="'+k+'">'+v+'</button>').join('')+
    '</div><div id="sdChoices"></div></div>'
   root.append(controls)
   const q=s=>controls.querySelector(s)
   function paint(){
    const blocked=locked()
    q('#sdChoices').dataset.series=part
    shopDecor.paint(room,draft)
    q('#sdUndo').disabled=!history.length
    q('#sdSave').disabled=!!blocked.length
    q('#sdInfo').innerHTML=blocked.length?'仅试摆 · '+parts[blocked[0]]+'<br>口碑 ★ '+limits[draft[blocked[0]]]+' 解锁':'口碑 ★ '+stars()+'<br>装饰免费'
    for(const btn of controls.querySelectorAll('[data-part]'))btn.setAttribute('aria-pressed',String(btn.dataset.part===part))
    q('#sdChoices').innerHTML=shopDecor.names[part].map((name,i)=>
     '<button data-look="'+i+'" aria-pressed="'+(draft[part]===i)+'"><span>'+(i?shopDecor.icon(part,i):'↺')+'</span><b>'+name+'</b><small>'+
     (limits[i]>stars()?'★ '+limits[i]+' 试摆':a[part]===i?'已摆放':shopDecor.themes[i])+'</small></button>').join('')
    for(const btn of controls.querySelectorAll('[data-look]'))btn.onclick=()=>{
     const next=Number(btn.dataset.look)
     if(!btn.isConnected||draft[part]===next)return
     history.push([part,draft[part]])
     draft[part]=next;sfx('tap');paint()
    }
   }
   function close(){
    controls.remove()
    room.inert=dock.inert=false;root.classList.remove('sdEditing')
    shopDecor.paint(room,a);draw()
   }
   for(const btn of controls.querySelectorAll('[data-part]'))btn.onclick=()=>{part=btn.dataset.part;sfx('tap');paint()}
   q('#sdCancel').onclick=close
   q('#sdUndo').onclick=()=>{
    if(history.length){const [k,value]=history.pop();part=k;draft[k]=value;paint()}
   }
   q('#sdSave').onclick=()=>{
    if(!controls.isConnected||locked().length)return
    Object.assign(a,draft);save();sfx('pop');close()
   }
   controls.onkeydown=e=>{if(e.key==='Escape')close()}
   paint();q('#sdCancel').focus({preventScroll:true})
  }
  return {entries,bind,hud,record,list,banner,anticipate}
 }
 return {init,read,mount}
})()
