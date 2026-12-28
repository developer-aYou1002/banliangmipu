// 米兜与栗栗各守一道工序。没有离线结账，也不替掌柜决定是否加菜。
;window.shopCrew=(()=>{
 const roles={help:'随行',counter:'守柜',runner:'跑堂',rest:'休息'}
 const hedgehog={pick:'备菜',guard:'验菜',rest:'休息'}
 const has=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k)
 // 栗栗来自同一页角色原画右上格。分离篮子、袖口与苹果，移开时补上背刺和围裙。
 const cut=(id,path)=>'<clipPath id="li'+id+'"><path d="'+path+'"/></clipPath>'
 const outline='M723 208Q702 168 725 162Q743 155 756 152Q756 115 771 116Q786 112 800 114Q799 101 810 83Q813 74 854 86Q870 40 900 69Q920 42 925 43Q937 45 952 61Q970 43 984 61L1033 89L1084 121Q1128 102 1118 152Q1164 165 1151 191Q1184 197 1156 235Q1202 258 1160 292Q1200 327 1150 345Q1178 383 1139 393Q1158 430 1111 435Q1129 479 1088 482Q1094 532 1050 529Q1046 540 1026 542Q1020 575 966 563Q953 559 950 548Q929 557 896 550Q891 565 863 566Q825 567 819 547Q806 545 795 534Q751 540 760 490Q719 490 731 450Q684 447 712 399Q689 388 687 381Q686 374 705 341Q649 325 703 278Q682 260 681 244Q682 231 723 208Z'
 const apple='M982 89Q980 54 1014 31Q1042 15 1067 45Q1080 24 1087 25Q1094 27 1094 39L1079 47L1074 54L1088 53C1116 27 1161 48 1153 101L1150 104Q1146 95 1134 94Q1114 93 1104 86Q1106 131 1062 140Q1060 102 1009 122Q1003 85 982 89Z'
 const basket='M715 372Q743 354 765 355Q768 318 811 302Q851 288 887 338Q905 334 918 340Q988 326 1022 397L996 414Q942 424 911 420L900 450Q892 491 835 495L831 502L835 527Q832 541 795 532L802 496Q752 489 738 439Q720 426 743 387Z'
 const sheet=document.createElementNS('http://www.w3.org/2000/svg','svg')
 sheet.setAttribute('aria-hidden','true')
 sheet.style.cssText='position:absolute;width:0;height:0;overflow:hidden'
 sheet.innerHTML='<defs>'+cut('Body',outline)+cut('Apple',apple)+cut('Basket',basket)+
  '<clipPath id="liBase"><path clip-rule="evenodd" d="M650 0H1200V580H650Z'+apple+basket+'"/></clipPath></defs>'
 document.body.append(sheet)
 const part=id=>'<g clip-path="url(#li'+id+')"><use href="#mdOriginal"/></g>'
 function lili(){
  return '<svg class="liArt" viewBox="636 0 566 593" aria-hidden="true"><g class="liBreathe">'+
   '<g clip-path="url(#liBody)"><path fill="#84452b" d="M975 63L1073 99L1094 134L1010 155Z"/><path fill="#fff0d7" d="'+basket+'"/><path fill="#8b492d" d="M716 335L831 454L820 528L710 453Z"/><path fill="#979855" d="M771 401L990 399L941 476L805 495Z"/>'+part('Base')+'</g>'+
   '<g class="liApple">'+part('Apple')+'</g><g class="liBasket">'+part('Basket')+'</g></g></svg>'
 }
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
  let job=m.job,liliJob=m.lili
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
  for(const b of pick)b.onclick=()=>{liliJob=b.dataset.lili;refresh();sfx('tap')}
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
  icon.querySelector('b').textContent=text
  icon.setAttribute('aria-label','栗栗 · '+text)
 }
 return {init,roles,entry,show,tray,lili}
})()
