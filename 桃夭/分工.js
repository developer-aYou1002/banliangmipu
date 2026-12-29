// 米兜与栗栗各守一道工序。没有离线结账，也不替掌柜决定是否加菜。
;window.shopCrew=(()=>{
 const roles={help:'随行',counter:'守柜',runner:'跑堂',rest:'休息'}
 const hedgehog={pick:'备菜',guard:'验菜',rest:'休息'}
 const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k)
 const lili=()=>window.riverActor(4,{crew:true})
 function init(m,old,locked){
  m.lili=has(hedgehog,old.lili)?old.lili:'rest'
  // 在闯关途中调整堂食班次时，闯关沿用开单时的岗位，避免同单拆箱又赚守柜加成。
  if(m.joined&&locked()&&has(roles,old.inPlay))m.inPlay=old.inPlay
 }
 function entry(m){
  return '<button id="mdCrew">'+lili()+'<span>伙计分工<small>'+(m.joined?'米兜 · '+roles[m.job]+'　':'')+'栗栗 · '+hedgehog[m.lili]+'</small></span><strong>排班 ›</strong></button>'
 }
 function show({m,heading,popup,main,tool,hide,mouse,shop,locked,commit,sfx,due,s,meet,mode}){
  const shifts={help:'消消乐中积攒 3 次消除，能拆箱或补货。',counter:'点「代收」收齐餐费。闯关交单另加 '+due()+' 文。',runner:'点「帮送」给已出锅的桌子上菜，两桌齐备时和桃夭各送一桌。',rest:'米兜歇歇脚，暂停帮忙和积累好感。'}
  const tasks={pick:'备料时点栗栗的「帮拣」，帮你挑第一份食材。另一份留给你。',guard:'每桌首次选错食材，栗栗帮你拦下，不扣星。',rest:'「掌柜，我去河边洗苹果啦！」'}
  const options=(names,key)=>'<div class="mdJobs">'+Object.entries(names).map(([k,v])=>'<button data-'+key+'="'+k+'">'+v+'</button>').join('')+'</div>'
  const card=(pic,name,body)=>'<div class="crCard"><div class="crFace">'+pic+'<b>'+name+'</b></div><div>'+body+'</div></div>'
  const previous=m.inPlay||m.job
  let job=m.job,liliJob=m.lili,smile
  popup('<section class="mdShop" id="crList">'+heading('伙计分工')+
   '<small>掌柜随时可以亲自备菜、上菜和收钱</small>'+
   card(mouse(m.wear),'米兜',m.joined?options(roles,'post')+'<span id="crMouse"></span>':s.orders>=5?tool('crMeet','请米兜来帮忙 ›'):'闯过第 5 关，可请米兜随行、守柜或跑堂。')+
   card(lili(),'栗栗',options(hedgehog,'lili')+'<span id="crFruit"></span>')+
   (m.joined&&locked()?'<small>这单闯关仍按「'+roles[previous]+'」结算，堂食马上换班。</small>':'')+
   '<div class="buttons">'+tool('crBack','回铺务')+main('crApply','确认排班')+'</div></section>')
  const root=document.getElementById('crList'),find=q=>root.querySelector(q)
  window.alleyBook.workEntry(root,shop)
  const post=root.querySelectorAll('[data-post]'),pick=root.querySelectorAll('[data-lili]')
  function refresh(){
   if(m.joined)find('#crMouse').textContent=shifts[job]
   find('#crFruit').textContent=tasks[liliJob]
   for(const b of post)b.setAttribute('aria-pressed',String(job===b.dataset.post))
   for(const b of pick)b.setAttribute('aria-pressed',String(liliJob===b.dataset.lili))
   find('#crApply').textContent=liliJob===m.lili&&job===m.job?(mode()===8?'继续经营':'继续游戏'):'确认排班'
  }
  refresh()
  for(const b of post)b.onclick=()=>{job=b.dataset.post;refresh();sfx('tap')}
  for(const b of pick)b.onclick=()=>{
   liliJob=b.dataset.lili;refresh();sfx('tap')
   const picture=find('.liArt').parentElement
   picture.classList.add('rxHappy')
   clearTimeout(smile)
   smile=setTimeout(()=>picture.classList.remove('rxHappy'),1000)
  }
  if(find('#crMeet'))find('#crMeet').onclick=meet
  find('#crBack').onclick=()=>shop()
  find('#crApply').onclick=()=>{
   if(!root.isConnected)return
   if(m.joined&&locked()&&job!==previous)m.inPlay=previous
   else delete m.inPlay
   m.job=job;m.lili=liliJob
   commit();hide();sfx('pop')
  }
 }
 // 栗栗只点击本桌的一份常备食材，沿用手选的校验和存档。
 function tray(m,prep,t){
  if(m.lili==='rest')return
  const pick=m.lili==='pick'
  let icon=prep.querySelector('.crFruit')
  if(!icon){
   icon=document.createElement(pick?'button':'span')
   icon.className='crFruit'
   icon.innerHTML=lili()+'<b></b>'
   if(pick)icon.onclick=()=>{
    if(!icon.isConnected||t.picked||t.step!==2)return
    prep.querySelector('[data-first]')?.click()
   }
   prep.prepend(icon)
  }
  const used=pick?!!t.picked:!!t.wrong
  if(pick)icon.disabled=used
  const text=pick?(used?'已备一份':'帮拣'):used?(t.miss?'已验菜':'已拦下'):'自动验菜'
  icon.classList.toggle('liUsed',used)
  icon.classList.toggle('rxHappy',used)
  icon.querySelector('b').textContent=text
  icon.setAttribute('aria-label','栗栗 · '+text)
 }
 return {init,roles,entry,show,tray,lili}
})()
