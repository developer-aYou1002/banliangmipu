// 同一个食盒用于暖阁与试吃摊。落槌、裹粉、入盒都在操作当下落盘，动画不结算。
;window.pound=(()=>{
 'use strict'
 // 题名、两只米团的目标锤数、翻面顺序（空为自由）、粉料、出锅顺序。
 const rounds=[
  ['第一声咚',3,0,'','',-1],
  ['翻过月牙',4,0,'','',-1],
  ['捣出细丝',5,0,'','',-1],
  ['花生滚衣',3,0,'','花',-1],
  ['先软后硬',2,3,'00111','',-1],
  ['两边轮流',3,3,'010101','',-1],
  ['先右再左',3,2,'11000','花',-1],
  ['芝麻点雪',2,3,'10101','芝芝',-1],
  ['一人一味',3,2,'','花芝',-1],
  ['急送花生',3,2,'','芝花',1],
  ['双份赶船',3,4,'1010101','花芝',-1],
  ['檐下团圆',4,4,'','芝花',-1]
 ]
 const name=i=>['花生','芝麻'][i]+'糍粑'
 const side=i=>i?'右':'左'
 const empty=()=>({done:0,box:[0,0],day:0,slow:false,apron:false,run:null})
 const valid=(n,hi,lo=0)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
 const pair=x=>Array.isArray(x)&&x.length===2
 const complete=(r,i)=>r.hits[i]===rounds[r.i][1+i]
 const finished=(r,i)=>complete(r,i)&&(!rounds[r.i][4][i]||!!(r.wrap>>i&1))
 function next(r){
  const [,a,b,seq,,first]=rounds[r.i]
  if(first>=0&&!finished(r,first))return first
  if(seq&&r.hits[0]+r.hits[1]<a+b)return +seq[r.hits[0]+r.hits[1]]
  if(finished(r,0))return 1
  if(finished(r,1))return 0
  return -1
 }
 function allowed(r,i){return !finished(r,i)&&(next(r)===-1||next(r)===i)}
 function read(raw){
  if(raw===undefined)return empty()
  const {done,box,day,slow,apron,run}=raw
  const check=ok=>{if(!ok)throw Error('捣糍粑的记录不完整')}
  check(valid(done,12)&&valid(day,250000001)&&typeof slow==='boolean'&&typeof apron==='boolean')
  check((!apron||done===12)&&(!day||done>=4)&&pair(box)&&box.every(v=>valid(v,250000002)))
  check(box[0]+box[1]<=day+1&&(!box[1]||done>=8&&box[1]<=day)&&(!box[0]||done>0))
  const out={done,box:box.slice(),day,slow,apron,run:null}
  if(run!==null){
   const {i,hits,pick,wrap}=run
   check(valid(i,Math.min(11,done))&&valid(pick,1,-1)&&valid(wrap,3)&&pair(hits))
   const [,a,b,seq,pow,first]=rounds[i]
   check(valid(hits[0],a)&&valid(hits[1],b))
   if(seq)check(seq.slice(0,hits[0]+hits[1]).split('0').length-1===hits[0])
   if(first>=0&&!finished(run,first))check(!hits[1-first])
   for(const j of [0,1]){
    if(wrap>>j&1)check(pow[j]&&complete(run,j))
    if(pick===j)check(!complete(run,j)&&allowed(run,j))
   }
   check(!finished(run,0)||!finished(run,1))
   out.run={i,hits:hits.slice(),pick,wrap}
  }
  return out
 }
 function init(s){try{s.pound=read(s.pound)}catch{s.pound=empty()}}
 function use(s,i){
  if(!valid(i,1)||!(s.pound.box[i]>0))return false
  s.pound.box[i]--
  return true
 }
 function sweet(i){
  const dots=Array.from({length:13},(_,n)=>'<ellipse cx="'+(24+(n*23)%51)+'" cy="'+(34+(n*19)%21)+'" rx="2" ry="3" fill="'+(i?'#4f3831':'#b56920')+'"/>').join('')
  return '<svg viewBox="0 0 100 86" aria-hidden="true"><ellipse cx="50" cy="58" rx="44" ry="20" fill="#96c69d" stroke="#70502c" stroke-width="3"/><path d="M15 54Q18 18 50 21Q82 16 85 54C80 72 19 72 15 54Z" fill="'+(i?'#cec3b8':'#ffce79')+'" stroke="#92512b" stroke-width="3"/>'+dots+'<path d="M27 33L41 28" stroke="#fff6ce" stroke-width="6" stroke-linecap="round"/></svg>'
 }
 // 原画的表情与头饰继续交给角色骨架，两个袖口和木槌在同一张操作台上动作。
 function stage(s,mido,shot){
  return '<div id="pdScene"><div id="pdRabbit">'+shot('suit'+s.suit,'桃夭')+'</div><div id="pdMouse">'+mido.mouse(0)+'</div>'+
  '<svg class="pdStage" viewBox="0 0 700 378" aria-hidden="true" stroke="#975029" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+
  '<defs><linearGradient id="pdWood" x2=".2" y2="1"><stop stop-color="#ffda90"/><stop offset=".47" stop-color="#d6903d"/><stop offset="1" stop-color="#a75324"/></linearGradient><linearGradient id="pdStone" x2=".2" y2="1"><stop stop-color="#f9ebcd"/><stop offset=".6" stop-color="#dabda1"/><stop offset="1" stop-color="#b89887"/></linearGradient></defs>'+
  (s.pound.apron?'<g class="pdApron"><path d="M474 171Q524 207 574 170L624 283Q526 325 430 283Z" fill="#408e81"/><path d="M466 255Q516 269 588 254L594 273Q525 293 457 273Z" fill="#fff3c5"/><path d="M489 213H560V241Q525 258 489 241Z" fill="#f6d791"/><path d="M518 207L528 222L540 207" fill="none" stroke="#ffd39b"/></g>':'')+
  '<path d="M0 268Q326 255 700 268V378H0Z" fill="url(#pdWood)"/><path d="M0 287H700M0 357H700" stroke="#d98949"/><ellipse cx="359" cy="355" rx="150" ry="16" fill="#70381c" opacity=".35" stroke="none"/>'+
  '<path d="M251 277L265 341Q353 378 441 340L455 277Z" fill="url(#pdStone)"/><ellipse cx="353" cy="277" rx="102" ry="28" fill="#ffe7c4"/><ellipse cx="353" cy="279" rx="84" ry="17" fill="#915330"/>'+
  '<path d="M273 303L281 328M291 308L296 332M410 330L415 306M427 326L433 301" stroke="#996d57"/><path d="M352 306Q325 323 352 344Q379 323 352 306Z" fill="#fff4ca"/>'+
  '<g id="pdRice"><path d="M282 276Q292 235 330 250Q348 219 370 244Q415 232 424 276Q346 302 282 276Z" fill="#fff3cd" stroke="#d19d57"/><path d="M315 259L324 258M346 251L358 247M392 258H400" stroke="#fff" stroke-width="9"/></g>'+
  '<g class="pdLift"><path d="M160 200Q213 171 251 244L214 262L177 250Z" fill="#febba3"/><path d="M235 221L278 244" stroke="#9a592b" stroke-width="15"/><path d="M235 221L278 244" stroke="#ffd592" stroke-width="9"/><ellipse cx="209" cy="229" rx="30" ry="24" fill="#fff0dc"/><path d="M260 224Q306 235 314 257Q317 277 267 252Z" fill="#ffdf92"/></g>'+
  '<g class="pdArm"><path d="M530 220Q483 242 451 193L461 166Q509 151 531 191" fill="'+(s.pound.apron?'#70b7a3':'#ffde95')+'"/><path d="M486 160Q461 183 477 217L449 212Q433 172 459 149Z" fill="#ffebc7"/>'+
  '<path d="M513 181L360 127" stroke="#85421d" stroke-width="24"/><path d="M513 181L360 127" stroke="#f1b661" stroke-width="15"/><path d="M337 77Q373 71 403 98L370 184Q337 188 304 161Z" fill="url(#pdWood)"/><path d="M348 108L333 146" stroke="#ffe3a0" stroke-width="7"/><ellipse cx="336" cy="171" rx="35" ry="11" transform="rotate(18 336 171)" fill="#fbd79a"/><ellipse cx="444" cy="153" rx="30" ry="24" fill="#fff1dc"/></g>'+
  '<g id="pdSplash" stroke="#fffbca" stroke-width="10"><path d="M272 227L249 211M267 244L240 238M431 221L444 202M441 241L469 229"/></g></svg></div>'
 }
 function mount(api){
  const {s,save,hide,popup,heading,sfx,shot,art,mido}=api
  const h=s.pound,$=n=>document.getElementById('pd'+n)
  const today=()=>window.townClock.now(s).day
  const btn=(key,txt,style='')=>'<button id="pd'+key+'" class="'+style+'">'+txt+'</button>'
  const on=(n,fn)=>{const e=$(n);if(e)e.onclick=()=>{if(e.isConnected)fn()}}
  const row=html=>'<div class="pdRow">'+html+'</div>'
  const summary=()=>h.run?'续捣第 '+(h.run.i+1)+' 题':h.done?'已捣 '+h.done+'/12 题':'翻面与落槌 · 12 题'
  const count=()=>h.box[0]+h.box[1]
  let back=hide
  function frame(title,html,cleanup){
   popup(heading(title)+'<section id="pdPage">'+html+'</section>',cleanup)
   if($('Scene')){
    $('Scene').style.backgroundImage='linear-gradient(#60411a2b,#ffe8b963),url("'+art.dining0+'")'
    window.lopPose($('Rabbit').querySelector('img'),s.suit,'suit')
   }
   on('Exit',hide);on('Back',back);on('List',list)
  }
  const boxLabel=()=>count()?'食盒 · '+count()+' 份':'食盒 · 做点心'
  function list(){
   const n=h.run?.i??Math.min(h.done,11)
   const tiles=rounds.map(([nm],i)=>'<button data-pd-round="'+i+'" aria-label="第 '+(i+1)+' 题 '+nm+'" '+(i>h.done?'disabled':'')+' class="'+(i===n?'pdGreen':'')+'">'+(i+1)+(i<h.done?' ✓':'')+'</button>').join('')
   const award=h.done<4?'第 4 题领花生食谱':h.done<8?'第 8 题领芝麻食谱':h.done<12?'第 12 题领青穗围裙':h.apron?'已系上青穗围裙':'已收好青穗围裙'
   frame('米兜捣糍粑',stage(s,mido,shot)+'<div class="pdMsg">'+(h.done||h.run?'已过 '+h.done+'/12 · '+award:(s.mido.joined?'米兜':'体验搭档米兜')+'说，等你翻面，我再落槌！')+'</div><div class="pdRounds">'+tiles+'</div>'+
   row(btn('Play',(h.run?'继续':'开始')+'第 '+(n+1)+' 题','pdGreen')+btn('Basket',boxLabel()))+
   row(btn('Back','返回')+(h.done===12?btn('Apron',h.apron?'解下围裙':'系上围裙'):'')+btn('Exit','回米铺')))
   on('Play',()=>start(n));on('Basket',()=>basket(list));on('Apron',()=>{h.apron=!h.apron;save();list()})
   for(const b of $('Page').querySelectorAll('[data-pd-round]'))b.onclick=()=>start(+b.dataset.pdRound)
  }
  function start(i,replace=false){
   if(i>h.done||i>11)return
   if(h.run&&h.run.i!==i&&!replace){
    frame('换一道练习？','<p>将放下第 '+(h.run.i+1)+' 题的进度，已入盒的点心和食谱会保留。</p>'+row(btn('List','先不换')+btn('Change','换到第 '+(i+1)+' 题','pdGreen')))
    return on('Change',()=>start(i,true))
   }
   if(!h.run||h.run.i!==i)h.run={i,hits:[0,0],pick:-1,wrap:0}
   save();play()
  }
  function play(){
   const r=h.run,i=r.i,[title,a,b,seq,pow,first]=rounds[i],n=b?2:1
   const balls=Array.from({length:n},(_,k)=>'<button data-pd-ball="'+k+'"><i></i><span></span></button>').join('')
   let timer,waiting=false,gesture=null
   frame((i+1)+' · '+title,stage(s,mido,shot)+'<div id="pdNote" role="status"></div><div id="pdBalls">'+balls+'</div><div id="pdChoices"></div>'+
    row(btn('List','题册')+btn('Mode',h.slow?'逐步 ✓':'逐步练习')+btn('Exit','稍后继续')),()=>clearTimeout(timer))
   $('Mode').setAttribute('aria-pressed',String(h.slow))
   const el=$('Scene'),bar=$('Choices'),note=t=>{$('Note').textContent=t}
   const order=()=>r.hits[0]+r.hits[1]
   const direction=k=>(order()+k+i)%2?-1:1
   const message=()=>r.pick>=0?'桃夭已收爪，点「落槌」！':first>=0&&!finished(r,first)?'右边赶船，先捣好再裹花生粉。':
    (next(r)<0?'选一团':n===2?'轮到'+side(next(r))+'边':'米兜抬好槌啦')+'，点一下或顺着箭头滑动翻面。'
   function draw(){
    el.classList.remove('pdHit')
    const ready=[0,1].filter(k=>allowed(r,k)&&complete(r,k))
    const coat=r.pick<0&&ready.length&&((next(r)>=0)||ready.length===n||r.hits[0]+r.hits[1]===a+b)
    const k=coat?ready[0]:-1
    el.dataset.pose=r.pick>=0?'ready':'lift'
    el.dataset.taste=k>=0?pow[k]:''
    $('Rice').style.setProperty('--pdSmooth',String(1-.22*order()/(a+b)))
    for(const u of $('Balls').children){
     const j=+u.dataset.pdBall,need=rounds[i][1+j],done=finished(r,j),flip=r.pick===j
     u.dataset.state=done?'done':flip?'light':complete(r,j)?'coat':'dark'
     u.setAttribute('aria-pressed',String(flip||!done&&r.pick===-1&&allowed(r,j)&&(k<0||j===k)))
     u.querySelector('span').textContent=(done?'已好 ✓':flip?'已翻面':complete(r,j)?(pow[j]==='芝'?'裹芝麻':'裹花生'):direction(j)>0?'右滑 →':'← 左滑')+'　'+r.hits[j]+'/'+need
    }
    if(k>=0){
     note((n===2?side(k)+'边的':'这团')+'糍粑好了，裹'+(pow[k]==='花'?'花生粉':'芝麻粉')+'。')
     bar.innerHTML=row(btn('Peanut','花生粉')+btn('Sesame','芝麻粉'))
     const cover=c=>{
      if(c!==pow[k])return note('先看看米团旁的口味，换一碟粉吧。')
      r.wrap|=1<<k
      sfx('pop');advance()
     }
     on('Peanut',()=>cover('花'));on('Sesame',()=>cover('芝'))
    }else{
     note(message());bar.innerHTML=row(btn('Hit',r.pick<0?'落槌 · 先翻面':'落槌！',r.pick<0?'':'pdGreen'))
     on('Hit',strike)
    }
   }
   function advance(){
    if(finished(r,0)&&finished(r,1))return finish()
    save();draw()
   }
   function turn(k,dir=0){
    if(waiting||r.pick>=0)return note(waiting?'等桃夭收好爪，再落槌。':'翻好啦，轮到米兜了。')
    if(finished(r,k))return note('这份已经做好了，试试另一团。')
    if(!allowed(r,k))return note('先照顾'+side(next(r))+'边，再来捣这团。')
    if(complete(r,k))return note($('Peanut')?'先选粉碟，给'+side(k)+'边裹'+(pow[k]==='花'?'花生粉':'芝麻粉')+'。':'米团捣好了，先把另一团捣匀。')
    if(dir&&dir!==direction(k))return note('朝箭头那头翻，轻点也能翻面。')
    r.pick=k;save();sfx('tap');draw()
    if(h.slow||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    waiting=true;el.dataset.pose='turn';note('桃夭翻面中，先别落槌。')
    const hit=$('Hit')
    hit.textContent='等桃夭收爪';hit.classList.remove('pdGreen')
    timer=setTimeout(()=>{
     if(!hit.isConnected)return
     waiting=false;hit.textContent='落槌！';hit.classList.add('pdGreen')
     el.dataset.pose='ready';note(message())
    },410)
   }
   function strike(){
    if(waiting||r.pick<0){note(waiting?'等等，桃夭还没收爪！':'米兜收住了槌。先点米团翻到浅色。');return}
    r.hits[r.pick]++;r.pick=-1;sfx('merge')
    advance()
    if(!el.isConnected)return
    void el.offsetWidth;el.classList.add('pdHit')
   }
   function finish(){
    const firstWin=h.done===i
    h.run=null
    if(firstWin){
     h.done=i+1
     if(!i)h.box[0]++
     if(i===11)h.apron=true
    }
    save();sfx('win')
    const gift=!firstWin?'练习完成 · 原有食谱和食盒保留':!i?'第一份花生糍粑已放进食盒！':i===3?'学会了花生糍粑 · 食盒里可以做啦':i===7?'学会了芝麻糍粑 · 食盒里可以做啦':i===11?'米兜卷起袖口，系上了青穗小围裙。':'新题目已开 · 免费练习不消耗稻穗'
    frame('第 '+(i+1)+' 题出臼啦',stage(s,mido,shot)+'<div id="pdPrize" class="pdMsg">'+gift+'</div>'+row((i<11?btn('Next','下一题','pdGreen'):btn('Apron','查看围裙','pdGreen'))+btn('Box',boxLabel()))+row(btn('List','回题册')+btn('Exit','回米铺')))
    $('Scene').classList.add('pdWin')
    window.lopPose($('Rabbit').querySelector('img'),s.suit,'happy',true)
    on('Next',()=>start(i+1));on('Box',()=>basket(list));on('Apron',list)
   }
   on('Mode',()=>{h.slow=!h.slow;save();play()})
   for(const u of $('Balls').children){
    const j=+u.dataset.pdBall
    u.onclick=e=>{if(!u.moved||!e.detail)turn(j)}
    u.onpointerdown=e=>{u.moved=false;gesture=[e.pointerId,e.clientX];u.setPointerCapture(e.pointerId)}
    u.onpointercancel=()=>{gesture=null}
    u.onpointerup=e=>{
     if(gesture?.[0]!==e.pointerId)return
     const dx=e.clientX-gesture[1];gesture=null
     if(Math.abs(dx)>16){u.moved=true;turn(j,Math.sign(dx))}
    }
   }
   draw()
  }
  function basket(previous=list,selected=-1,after=()=>{}){
   const board=s.merge.board||window.poundTemplate()
   let flavor=0
   function shelf(){
    const date=today(),made=h.day>=date
    const stock=h.box.map((v,j)=>'<b>'+sweet(j)+name(j)+' × '+v+'</b>').join('')
    const menu=btn('Peanut','花生粉'+(h.done<4?' · 过第4题':''))+btn('Sesame','芝麻粉'+(h.done<8?' · 过第8题':''))
    const cells=board.map((v,j)=>'<button data-pd-cell="'+j+'" aria-label="'+(v==='rice'?'稻穗':'不可用')+' 第 '+(j+1)+' 格" '+(v==='rice'?'':'disabled')+'>'+(v?shot(v):'')+'</button>').join('')
    const pick=h.done>=4&&!made&&board.includes('rice')
    const tip=h.done<4?'第 4 题学会食谱后，每个游戏日可做一份。':made?'第 '+date+' 天已做过。明天再来，不按现实时间过期。':pick?'从合成盘选一束稻穗，每个游戏日可做一份。':'合成盘里没有稻穗。去「合米糕」取稻穗。'
    frame('小小食盒','<div class="pdStock">'+stock+'</div><div class="pdMsg">'+tip+'</div>'+
     (pick?row(menu)+'<div id="pdGrid">'+cells+'</div>':'')+
     '<div class="pdSmall">暖阁请客时可选「请吃糍粑」。留在盒里也可以。</div>'+
     row(btn('Return','返回')+btn('Exit','先收好','pdGreen')))
    on('Return',previous)
    if(!pick)return
    const select=i=>{
     if(i===1&&h.done<8)return
     flavor=i
     $('Peanut').setAttribute('aria-pressed',String(!i));$('Sesame').setAttribute('aria-pressed',String(!!i))
    }
    select(flavor)
    on('Peanut',()=>select(0));on('Sesame',()=>select(1));$('Sesame').disabled=h.done<8
    for(const u of $('Grid').children){
     const k=+u.dataset.pdCell
     if(k===selected)u.classList.add('pdChosen')
     u.onclick=()=>{
      if(board[k]!=='rice')return
      selected=k
      frame('用这束稻穗吗？','<div class="pdStock">'+sweet(flavor)+'</div><p>从合成盘第 '+(1+Math.floor(k/4))+' 行、第 '+(k%4+1)+' 列<br>取 1 束稻穗做一份'+name(flavor)+'。<br>今天只能做一次。</p>'+row(btn('Cancel','先不做')+btn('Pack','确认入盒','pdGreen')))
      on('Cancel',shelf)
      on('Pack',()=>{
       if(h.day>=today()||board[k]!=='rice'||s.merge.board&&s.merge.board!==board)return
       if(!s.merge.board)s.merge={board,pocket:null}
       board[k]=null;h.box[flavor]++;h.day=today();save();sfx('pop');after();shelf()
      })
     }
    }
   }
   shelf()
  }
  function open(previous){back=typeof previous==='function'?previous:hide;list()}
  window.poundFromBoard=basket
  return {open,summary}
 }
 return {init,read,mount,name,use,sweet}
})()
