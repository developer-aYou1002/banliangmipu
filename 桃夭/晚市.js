// 晚市单独计时、结账。只在收摊时补发当日的差额，不更改常规堂食的任何单据。
;window.nightMarket=(()=>{
 const duration=30000
 const patience=[7000,6000,5500,5000,4500,4000,3500,3000]
 const portions=[1,1,2,2,2,3,3,3]
 const worth=n=>2+(n>=3?1:0)+(n>=5?1:0)
 const maxScore=n=>Array.from({length:n},(_,k)=>worth(k+1)).reduce((a,b)=>a+b,0)
 const cap=maxScore(portions.length)
 const dateId=()=>{
  const now=new Date()
  return 10000*now.getFullYear()+100*(now.getMonth()+1)+now.getDate()
 }
 // 同一张夜市单据只存随机种子、已送份数和计时。读档不会重排剩下的菜。
 function line(seed){
  const random=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
  const first=random(4),dir=random(2)?1:3
  let last=-1
  return portions.map((count,i)=>{
   const dishes=[]
   for(let j=0;j<count;j++){
    const choices=[0,1,2,3,4,5].filter(k=>!dishes.includes(k)&&k!==last)
    last=choices[random(choices.length)]
    dishes.push(last)
   }
   return {guest:(first+i*dir)%4,dishes}
  })
 }
 function read(value,level){
  function check(ok){if(!ok)throw Error('无效的水巷晚市存档')}
  const integer=(n,max,min=0)=>{check(Number.isInteger(n)&&n>=min&&n<=max);return n}
  check(value&&typeof value==='object'&&!Array.isArray(value))
  const m={day:integer(value.day,99991231),best:integer(value.best,cap),run:null}
  if(value.run!==null){
   const r=value.run
   check(level&&r&&typeof r==='object')
   const next=integer(r.next,portions.length-1),served=integer(r.served,next)
   m.run={seed:integer(r.seed,2147483646,1),next,served,streak:integer(r.streak,served),
    score:integer(r.score,maxScore(served),2*served),index:integer(r.index,portions[next]-1),
    spent:integer(r.spent,patience[next]-1),elapsed:integer(r.elapsed,duration-1)}
   check(r.spent<=r.elapsed)
  }
  return m
 }
 function init(s){
  try{if(s.market)s.market=read(s.market,s.mido?.level)}
  catch{s.market=null}
  if(!s.market)s.market={day:0,best:0,run:null}
 }
 function open({s,art,icon,shot,popup,heading,hide,save,sfx,pay,draw}){
  if(s.mido.level<1){
   popup(heading('水巷晚市')+'<p>扩建到水巷食堂后，就能来这里摆摊了。</p><button class="primary" id="nmBack">回米铺</button>')
   document.querySelector('#nmBack').onclick=hide
   return
  }
  const m=s.market
  const $=q=>document.querySelector(q),dialog=$('#dialog'),plate=window.diningPlate
  const name=i=>alley.neighbors[i][0],dish=k=>specials.menu[k][0]
  const today=()=>{if(m.day<dateId()){m.day=dateId();m.best=0}}
  const slow=s.slow ? .75 : 1
  let running=false,closed=false,queue,at,timer,lastSave,field
  function stop(){running=false;clearInterval(timer)}
  function close(){
   if(running)tick()
   stop();closed=true
   window.removeEventListener('mipupause',suspend)
   window.removeEventListener('blur',suspend)
   window.removeEventListener('pagehide',suspend)
   document.removeEventListener('visibilitychange',visibility)
   dialog.classList.remove('nmDialog')
   save();draw()
  }
  today()
  popup('<section id="nmMarket"></section>',close)
  dialog.classList.add('nmDialog')
  field=$('#nmMarket')
  field.style.setProperty('--nmNight','url("'+art.dining2+'")')
  window.addEventListener('mipupause',suspend)
  window.addEventListener('blur',suspend)
  window.addEventListener('pagehide',suspend)
  document.addEventListener('visibilitychange',visibility)
  function visibility(){if(document.hidden)suspend()}
  function suspend(){
   if(!running||closed)return
   tick()
   if(!running)return
   stop();save();rest()
  }
  const sparks='<i class="nmFire"></i><i class="nmFire"></i><i class="nmFire"></i>'
  const top='<div class="nmSky">'+sparks+heading('水巷晚市')
  const feature=top+'<div class="nmCrowd">'+visitorSprites[1]+shot('suit'+s.suit,'桃夭')+visitorSprites[2]+'</div></div>'
  const rules='<div class="nmRules">照菜签<b>从左到右</b>点菜。点错断连，耐心用完换下一位，堂食客人会等你。<br>每客 2 文，连上第 3 位起每位多 1 文，第 5 位起多 2 文。</div>'
  function rest(){
   const r=m.run
   today()
   const ticket=r&&line(r.seed)[r.next]
   const next=r?'<div class="nmResume"><b>第 '+(r.next+1)+' 位 · '+name(ticket.guest)+'　还要 '+(ticket.dishes.length-r.index)+' 份</b><div>'+
     ticket.dishes.slice(r.index).map(k=>'<span>'+plate(k)+dish(k)+'</span>').join('<i>›</i>')+'</div></div>':rules
   field.dataset.mode=r?'pause':'intro'
   field.innerHTML=feature+'<div class="nmCard">'+
    '<strong>'+(r?'已暂停 · 还剩 '+Math.ceil((duration-r.elapsed)/1000)+' 秒':'赶一趟灯船，招呼八位街坊')+'</strong>'+
    '<div class="nmTally">'+(r?'已招待 '+r.served+' 位　连上 '+r.streak+' 位　本局 '+r.score+' 文':'30 秒一场　·　今日已收 '+m.best+' / '+cap+' 文')+'</div>'+
    next+'<small>'+(s.slow?'慢速已开 · ':'')+(r?'接着上菜，离开会自动暂停。':'重玩只补差额，离开自动暂停。')+'</small>'+
    '<button id="nmPlay" class="primary">'+(r?'继续上菜':'点灯开市')+'</button>'+
    '<div class="nmFooter"><button id="nmBack">'+(r?'保存回铺':'回米铺')+'</button>'+(r?'<button id="nmEnd">提前收摊</button>':'')+'</div></div>'
   $('#nmPlay').onclick=play
   $('#nmBack').onclick=hide
   if(r)$('#nmEnd').onclick=()=>{
    if(m.run!==r||running||closed)return
    today()
    const gain=Math.max(0,r.score-m.best)
    field.querySelector('.nmFooter').innerHTML='<button id="nmCancel">再想想</button><button id="nmConfirm">确认收摊 · '+(gain?'可得 '+gain+' 文':'无差额')+'</button>'
    $('#nmCancel').onclick=rest
    $('#nmConfirm').onclick=()=>finish(r,'提前收摊')
   }
  }
  function play(){
   if(running||closed||document.hidden)return
   if(!m.run)m.run={seed:1+Math.floor(Math.random()*2147483646),next:0,served:0,score:0,index:0,elapsed:0,spent:0,streak:0}
   const r=m.run
   // 防止开市时的连点误中下方菜盘，或已送出的菜被误判成下一位点错。
   const tapStart=performance.now()+230
   let lastBtn,lastTap
   queue=line(r.seed)
   save()
   field.dataset.mode='active'
   field.innerHTML=top+'<span id="nmTime"></span><button id="nmPause">暂停</button><div id="nmLine"></div></div>'+
    '<div class="nmSlip"><div id="nmWho"></div><div id="nmOrder"></div>'+
    '<div id="nmWait"><span>耐心</span><i><b></b></i><span></span></div></div>'+
    '<div id="nmNote" role="status"></div><div id="nmMenu">'+specials.menu.slice(0,6).map(([label],i)=>'<button data-nm-dish="'+i+'">'+plate(i)+label+'</button>').join('')+
    '</div><div id="nmCount"></div>'
   $('#nmPause').onclick=suspend
   for(const btn of field.querySelectorAll('[data-nm-dish]'))btn.onclick=()=>{
    if(!running||!btn.isConnected||performance.now()<tapStart)return
    if(btn===lastBtn&&performance.now()-lastTap<240)return
    const old=r.next
    tick()
    if(!running||r.next!==old)return
    lastBtn=btn;lastTap=performance.now()
    take(btn,r)
   }
   customer(r,'从左到右，先点 '+dish(queue[r.next].dishes[r.index]))
   at=tapStart;lastSave=r.elapsed
   running=true;timer=setInterval(tick,80)
  }
  function customer(r,note){
   const {guest}=queue[r.next]
   $('#nmLine').innerHTML='<div class="nmFront">'+visitorSprites[guest]+'</div>'+
    queue.slice(r.next+1,r.next+3).map(({guest},i)=>'<div>'+visitorSprites[guest]+'<b>'+(i?'候位':'下一位')+'</b></div>').join('')
   $('#nmWho').textContent='第 '+(r.next+1)+' / 8 位　·　'+name(guest)
   update(r,note)
   clock(r)
  }
  function update(r,note){
   $('#nmOrder').innerHTML=queue[r.next].dishes.map((k,i)=>'<span class="'+(i<r.index?'packed':i===r.index?'wanted':'')+'">'+plate(k)+dish(k)+'</span>').join('<i>›</i>')
   $('#nmNote').textContent=note
   $('#nmCount').innerHTML='<span>已上 '+r.served+' 位</span><span>连上 '+r.streak+' 位</span><span>'+icon('coin')+'本局 '+r.score+' 文</span>'
  }
  function clock(r){
   const seconds=Math.ceil((duration-r.elapsed)/1000)+' 秒'
   if($('#nmTime').textContent!==seconds)$('#nmTime').textContent=seconds
   const left=patience[r.next]-r.spent,wait=$('#nmWait')
   wait.classList.toggle('urgent',left<1500)
   wait.querySelector('b').style.transform='scaleX('+left/patience[r.next]+')'
   wait.lastElementChild.textContent=(Math.ceil(left/100)/10).toFixed(1)+' 秒'
  }
  function tick(){
   if(!running)return
   const r=m.run,now=performance.now()
   const ms=Math.max(0,Math.floor((now-at)*slow))
   at+=ms/slow
   r.elapsed+=ms;r.spent+=ms
   if(r.elapsed>=duration)return finish(r,'灯船到岸')
   const prev=r.next
   while(r.spent>=patience[r.next]){
    r.spent-=patience[r.next];r.next++;r.index=r.streak=0
    if(r.next===queue.length)return finish(r,'灯船到岸')
   }
   if(prev!==r.next)customer(r,'上一位赶船去啦，请招呼 '+name(queue[r.next].guest))
   else clock(r)
   if(prev!==r.next||r.elapsed-lastSave>=1000){save();lastSave=r.elapsed}
  }
  function take(btn,r){
   const order=queue[r.next].dishes
   if(+btn.dataset.nmDish!==order[r.index]){
    r.streak=0;sfx('tap')
    btn.classList.add('nmWrong')
    setTimeout(()=>btn.classList.remove('nmWrong'),300)
    update(r,'点错啦，先上 '+dish(order[r.index]))
   }else{
    sfx('pop');r.index++
    if(r.index<order.length)update(r,'下一道，点 '+dish(order[r.index]))
    else{
     const amount=worth(++r.streak)
     r.served++;r.score+=amount;r.next++;r.index=r.spent=0
     if(r.next===queue.length)return finish(r,'八位都到过啦')
     customer(r,(r.streak>=3?'连上 '+r.streak+' 位！':'上菜成功！')+' +'+amount+' 文')
     const tip=document.createElement('span')
     tip.className='nmTip';tip.textContent='+'+amount+' 文'
     $('#nmLine').append(tip)
     setTimeout(()=>tip.remove(),680)
    }
   }
   save()
  }
  function finish(r,title){
   if(!r||m.run!==r||closed)return
   stop();today()
   const amount=Math.max(0,r.score-m.best)
   // 撤去单据和入账在同一次保存内完成，刷新和重复点击都不会补发。
   m.best+=amount;m.run=null
   if(amount){pay(amount);sfx('win');draw()}else save()
   field.dataset.mode='result'
   field.innerHTML=feature+'<div class="nmCard"><strong>'+title+'</strong>'+
    '<div class="nmTally">招待 '+r.served+' / 8 位　·　本局 '+r.score+' 文</div>'+
    '<div class="nmPrize">'+icon('coin')+(amount?'已入账 +'+amount+' 文':'本局未超今日纪录')+'</div>'+
    '<small>今日已收 '+m.best+' / '+cap+' 文，重玩只补最高分差额。</small>'+
    '<button id="nmBack" class="primary">回米铺</button><div class="nmFooter"><button id="nmAgain">再逛一场</button></div></div>'
   // 最后一份菜的连续点击不能关掉账单。
   const ready=performance.now()+240
   $('#nmBack').onclick=()=>{if(performance.now()>=ready)hide()}
   $('#nmAgain').onclick=()=>{if(performance.now()>=ready)rest()}
  }
  rest()
 }
 return {open,read,init}
})()
