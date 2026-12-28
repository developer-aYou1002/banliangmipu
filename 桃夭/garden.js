// 游园大门、集章与单局结算。花签、订单和旧衣服编号始终独立。
const festival=(()=>{
 'use strict'
 const games=[
  {name:'翻花牌',icon:'mochi',tag:'花牌',start:(r,a)=>window.mountPairs(r,a)},
  {name:'接桃子',icon:'peach',tag:'甜桃',start:(r,a)=>window.mountCatch(r,a)},
  {name:'引水开花',icon:'leaf',tag:'青竹',start:(r,a)=>window.mountBamboo(r,a)}
 ]
 const goals=[1,3,6]
 const number=x=>Number.isSafeInteger(x)&&x>=0?x:0
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
 const sets=f=>Math.min(...f.wins)
 function init(s){
  const old=s.fair||{}
  const list=k=>games.map((g,i)=>number(old[k]?.[i]))
  s.fair={wins:list('wins'),stars:list('stars').map(x=>Math.min(x,3)),rounds:games.map((g,i)=>obj(old.rounds?.[i])?old.rounds[i]:{}),
   seen:!!old.seen,resume:[0,1,2].includes(old.resume)?old.resume:-1}
  goals.forEach((n,i)=>{if(sets(s.fair)>=n&&!s.owned.includes(21+i))s.owned.push(21+i)})
 }
 function settle(s,i,result){
  const f=s.fair,stars=Math.min(3,number(result.stars)),before=sets(f)
  const gold=[0,12,16,20][stars]
  f.rounds[i]={};f.resume=-1
  if(stars){f.wins[i]++;f.stars[i]=Math.max(f.stars[i],stars);s.coins+=gold}
  const pair=sets(f)>before
  if(pair)s.silk.thread++
  const newly=pair?goals.indexOf(before+1):-1
  if(newly>=0&&!s.owned.includes(21+newly))s.owned.push(21+newly)
  return {gold,stars,pair,outfit:newly>=0?21+newly:-1}
 }
 function mount(root,api){
  const {state:s,lesson,shot,icon,tools,tool,main,popup,heading,hide,save,sfx,refresh,spark,note,openCloset,looks}=api
  const f=s.fair,$=sel=>document.querySelector(sel)
  let child=null,disposed=false,epoch=0,level=0,current=-1,report=null
  f.seen=true
  const stampRow=goal=>'<div class="fg-stamps">'+games.map((g,i)=>'<div class="'+(f.wins[i]>=goal?'stamped':'')+'">'+shot(g.icon)+'<b>'+g.tag+'</b><span>'+Math.min(goal,f.wins[i])+' / '+goal+'</span></div>').join('')+'</div>'
  const starsHTML=n=>'<span class="fg-stars" aria-label="'+n+' 星">'+[1,2,3].map(i=>'<i class="'+(i<=n?'lit':'')+'">★</i>').join('')+'</span>'
  function status(title,a,b){report=[title,a,b];if(!disposed)redraw()}
  function redraw(){
   if(!report||disposed)return
   const [title,a,b]=report
   const message=current<0?'集章换新衣':games[current].name+' · 第 '+level+' 局'
   $('#order').innerHTML='<span class="ribbon">'+message+'</span><h2>'+title+'</h2><p>'+a+'<br>'+b+'</p>'+
    (current<0?'<div class="feature">'+shot('lantern')+'已集齐 '+sets(f)+' 套章</div>':'')
  }
  function reset(){
   ++epoch;child?.destroy?.();child=null;report=null
   root.replaceChildren();tools.replaceChildren()
   $('#toast').classList.remove('show')
  }
  function refreshLesson(){
   if(disposed)return
   if(current>=0){child?.refreshLesson?.();return}
   // 优先续上没打完的摊位，其次推荐未学过的项目。不改变玩家选中的玩法。
   const fresh=games.findIndex((_,i)=>lesson?.fairActive?.(i))
   const pending=f.rounds.findIndex(r=>Object.keys(r).length>0)
   const i=pending>=0?pending:fresh>=0?fresh:f.wins.indexOf(sets(f))
   const target=root.querySelector('[data-fair="'+i+'"] .fg-sign')
   const active=lesson?.fair?.(-1,games[i].icon,pending>=0?'接着玩「'+games[i].name+'」':'点「'+games[i].name+'」试试','每摊盖一枚章，集齐三种得新衣',target)
   root.querySelectorAll('[data-fair] small').forEach((el,j)=>{
    el.textContent=Object.keys(f.rounds[j]).length?'继续上局':f.wins[j]?'已盖 '+f.wins[j]+' 章':
     !active&&fresh===j&&f.wins.some(Boolean)?'下一站':'去挑战'
   })
  }
  function choose(i){
   if(lesson?.fairActive?.(-1))lesson.fairDone(-1)
   play(i)
  }
  function map(){
   if(disposed)return
   reset();current=-1;f.resume=-1;save()
   const goal=goals.find(n=>n>sets(f))
   status('花朝游园会',goal?'三项各过 '+goal+' 局':'三套新衣已集齐',goal?'得「'+looks[21+goals.indexOf(goal)]+'」':'每套章得 1 锦缎')
   root.innerHTML='<section class="fg-map" aria-label="选择游园摊位">'+shot('fair')+
    games.map((g,i)=>{
     const pending=Object.keys(f.rounds[i]).length>0
     return '<button data-fair="'+i+'" aria-label="'+g.name+(pending?' 继续':'')+'"><span class="fg-sign">'+g.name+'<span aria-hidden="true">›</span></span><small></small></button>'
    }).join('')+'</section>'
   root.querySelectorAll('[data-fair]').forEach(b=>b.onclick=()=>{sfx('tap');choose(Number(b.dataset.fair))})
   tools.innerHTML=tool('fairRules','玩法')+'<button id="fairPass" class="primary">'+shot('lantern')+'游园集章册</button>'+tool('fairDress','新衣')
   root.querySelector('.fg-map').insertAdjacentHTML('beforeend','<button id="acStreet">沿河小摊 ›</button>')
   $('#acStreet').onclick=()=>window.alleyBook.street()
   $('#fairPass').onclick=album
   $('#fairRules').onclick=rules
   $('#fairDress').onclick=()=>openCloset(21+Math.min(2,goals.filter(n=>n<=sets(f)).length))
   refreshLesson()
  }
  function rules(){
   popup(heading('游园小笺')+'<div class="help fg-rules">'+[
    ['mochi','翻花牌','先记位置，再配对。翻两张算一步，「看一眼」也算一步。步数超了仍能集章。'],
    ['peach','接桃子','拖动篮子或点按移动，'+(s.slow?30:20)+' 秒内接桃子 +1 分、樱桃 +3 分，石头 −2 分。6、13、20 分分别得一至三星。'],
    ['leaf','引水开花','点击竹管转动一格，从左到右连通水路。遇到难题可用提示。'],
    ['lantern','集章','每局一至三星分别获得 12、16、20 文。通关盖一枚章，三种章各一枚组成一套，自动得 1 锦缎。多出的章留着下次凑套。']
   ].map(([k,title,t])=>'<section>'+shot(k)+'<p><b>'+title+'</b>　'+t+'</p></section>').join('')+'</div>'+main('fgOk','去游园'))
   $('#fgOk').onclick=hide
  }
  function album(){
   const completed=sets(f),goal=goals.find(n=>n>completed)||completed+1
   popup(heading('游园集章册')+'<div class="fg-pass"><p>每项各过一局，凑成一套章</p>'+stampRow(goal)+
    '<p>累计 '+completed+' 套 · 每套自动得 '+spool+' 1 锦缎</p>'+
    '<div class="fg-outfits">'+goals.map((n,j)=>'<button data-pass="'+(21+j)+'">'+shot('suit'+(21+j))+'<b>'+looks[21+j]+'</b><span>'+(completed>=n?'已入柜':n+' 套章')+'</span></button>').join('')+'</div>'+
    '<p>点新衣试穿 · 收集的章不消耗</p>'+
    '<div class="fg-scores">'+games.map((g,i)=>'<button data-play="'+i+'"><b>'+g.name+'</b>'+starsHTML(f.stars[i])+'<small>去玩 ›</small></button>').join('')+'</div></div>')
   $('#page').querySelectorAll('[data-pass]').forEach(b=>b.onclick=()=>openCloset(Number(b.dataset.pass)))
   $('#page').querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>{hide();choose(Number(b.dataset.play))})
  }
  function play(i){
   if(disposed)return
   reset();current=i;f.resume=i;save()
   level=f.wins[i]+1
   const id=epoch
   tools.innerHTML=tool('fairBack','‹ 游园')
   $('#fairBack').onclick=map
   const round=f.rounds[i]
   child=games[i].start(root,{...api,level,round,status:(...args)=>{if(id===epoch)status(...args)},finish(result){
    if(disposed||epoch!==id)return
    ++epoch
    const earned=settle(s,i,result)
    const guided=lesson?.fairActive?.(i)
    if(guided&&earned.stars)lesson.fairDone(i)
    if(!earned.stars)report=['再试一次','接桃子得 '+result.score+' 分','6 分就能集章']
    save()
    refresh()
    // 先入账再显示结算。关闭弹窗、刷新、连点都不能重复领奖。
    showResult(i,result,earned,guided)
   }})
  }
  function showResult(i,result,{stars,gold,pair,outfit},guided){
   if(stars){sfx('win');spark()}else sfx('tap')
   const unlocked=outfit>=0
   const needed=sets(f)+1
   const next=stars?f.wins.indexOf(needed-1):(i+1)%games.length
   const message=unlocked?'限定新衣入柜':pair?'三印成套':stars?games[i].tag+'章到手啦':'差一点点'
   const summary=result.summary+(i===1?' · '+result.score+' 分':'')
   const desc=stars?'<div class="reward">'+icon('coin')+' +'+gold+' 文　'+shot(games[i].icon)+games[i].tag+'章 +1'+(pair?'　'+spool+' +1':'')+'</div>':'<p>接够 6 分就能盖章，再试一次吧。</p>'
   const extra=unlocked?'<div class="fg-gift">'+shot('suit'+outfit)+'<b>'+looks[outfit]+'</b><span>已集齐 '+sets(f)+' 套章</span></div>':stampRow(needed)
   const tip=guided&&stars?'<p class="fg-tip">'+(pair?'三种章凑成一套，锦缎已到账':'再去「'+games[next].name+'」盖一枚不同的章')+'</p>':''
   popup(heading(message)+'<section class="fg-end">'+starsHTML(stars)+'<p>'+summary+'</p>'+desc+extra+tip+
    '<div class="buttons">'+tool('fgReplay','再来一局')+main('fgNext',unlocked?'换上新衣':'去'+games[next].name)+'</div><button id="fgMap">返回游园</button></section>',()=>{if(!disposed)map()})
   $('#fgReplay').onclick=()=>{hide();play(i)}
   $('#fgNext').onclick=()=>{
    if(unlocked){s.suit=outfit;save();hide();refresh();sfx('win');note('换上了「'+looks[outfit]+'」')}
    else {hide();play(next)}
   }
   $('#fgMap').onclick=hide
  }
  if(f.resume>=0)play(f.resume)
  else map()
  return {redraw,map,refreshLesson,pace(){child?.pace?.()},pause(){child?.pause?.()},destroy(){disposed=true;reset();f.resume=-1;save()}}
 }
 return {mount,init,goals,sets,settle}
})()
