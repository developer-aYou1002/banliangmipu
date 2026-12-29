// 一天四个时段。只在结清堂食或掌柜主动休息时走时，切后台不扣时间。
;window.townClock=(()=>{
 'use strict'
 const periods=['清晨','晌午','黄昏','入夜'],hosts=[1,0,3,2]
 const light=['晴','小雨','晴','薄雾','薄雾','晴','小雨','晴','小雨','薄雾','晴','晴']
 const notes=[
  ['花铺开门，先把露水抖掉。','早上第一朵桃花，压在你的账本里啦。','露水花签'],
  ['绣坊歇针，带孙女的绣样来。','小兔子绣了两只口袋，一边装针，一边装糖。','兔绣荷包'],
  ['送完最后一封信，来歇歇翅膀。','最后一封是给你的。信封里藏着半片晚霞！','晚霞信封'],
  ['系好末班船，循着灯火来吃饭。','每晚看见窗前这盏灯，我就知道快到家了。','归船灯']
 ]
 const weatherLines=['日头好，来晒一晒。','簌簌的雨声，听着真香。','闻着米香，雾里也找得着。','雪落满了肩，快烤烤火。']
 const skies=['晴','小雨','薄雾','落雪']
 const name=id=>window.alley.neighbors[id][0]
 function read(raw){
  if(raw===undefined)return {tick:0,meals:0,auto:false,met:-1,stamps:0,held:-1,turn:-1}
  const {tick,meals,auto,met,stamps,held=-1,turn=-1}=raw
  if(![tick,meals,met,stamps].every(Number.isSafeInteger)||tick<0||tick>1e9||meals<0||meals>2||
    typeof auto!=='boolean'||met< -1||met>tick||stamps<0||stamps>15)throw Error('桃花巷时辰记录有误')
  if(!Number.isSafeInteger(held)||held< -1||held>3||!Number.isSafeInteger(turn)||turn< -1)throw Error('候位信息有误')
  return {tick,meals,auto,met,stamps,held,turn}
 }
 function init(s){
  try{s.daybook=read(s.daybook)}catch{s.daybook=read()}
 }
 function now(s){
  const {tick}=s.daybook,day=1+Math.floor(tick/4),phase=tick%4,season=Math.floor(tick/12)%4
  const sky=light[(tick+season*2)%light.length]
  return {tick,day,phase,period:periods[phase],season,weather:season===3&&(sky==='小雨'||tick%4===0)?'落雪':sky,guest:hosts[phase]}
 }
 // 约好同桌的客人先来。在座的菜、已显示的候位单均不重排。
 function prefer(s){
  const {tick,guest}=now(s),b=s.daybook
  if(b.held>=0&&s.dining.served===b.turn&&s.dining.seats.length===1)return b.held
  if(b.auto&&b.met!==tick&&!s.dining.seats.some(t=>t.guest===guest))return guest
 }
 function settle(s,t){
  const b=s.daybook,c=now(s)
  if(t.guest===c.guest){
   b.met=c.tick
   if(!(b.stamps>>c.phase&1)){
    const e=document.getElementById('townEntry')
    if(e){
     e.dataset.gift=notes[c.phase][2]+' +1'+(b.stamps?'':' · 点这里逛巷')
     setTimeout(()=>{delete e.dataset.gift},2250)
    }
   }
   b.stamps|=1<<c.phase
  }
  if(++b.meals===3){b.meals=0;b.tick++}
 }
 function skyIcon(c){
  const dark=c.phase===3
  const shapes=[
   dark?'<path d="M27 3A18 18 0 1 0 43 29Q18 32 27 3" fill="#ffeb96"/>':'<path d="M24 2v5m0 34v5M2 24h5m34 0h5M8 8l4 4m24 24 4 4M8 40l4-4m24-24 4-4" stroke="#db8525"/><circle cx="24" cy="24" r="13" fill="#ffbd38"/>',
   '<path d="M14 35l-3 7m13-7-3 7m13-7-3 7" stroke="#518faa"/>' ,
   '<path d="M11 36h25M5 43h23" stroke="#698780"/>',
   '<path d="M15 33v11m-5-8 10 6m0-6-10 6m23-9v11m-5-8 10 6m0-6-10 6" stroke="#6ba2ba"/>'
  ]
  const cloud=c.weather==='晴'?'':'<path d="M11 29C0 29 1 15 12 15C15 1 35 3 35 16C47 17 47 29 36 29Z" fill="#fffdf2" stroke="#537f90"/>'
  return '<svg viewBox="0 0 48 48" stroke="#a75c20" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[skies.indexOf(c.weather)]+cloud+'</svg>'
 }
 // 画在掌柜与客人身后，只给窗外着色。静态模式仍然看得出天气。
 function atmosphere(c){
  const rain=c.weather==='小雨',snow=c.weather==='落雪'
  const drops=(rain||snow)?Array.from({length:24},(_,i)=>'<i style="left:'+(i*37%100)+'%;top:'+(i*19%95)+'%;animation-delay:-'+(i*1.63%5)+'s"></i>').join(''):''
  return '<div class="tcSky tcP'+c.phase+' tcW'+skies.indexOf(c.weather)+'" aria-hidden="true"><div class="tcAir"><b></b>'+drops+'</div></div>'
 }
 const slots=[]
 function mount(api){
  const {s,art,heading,popup,hide,save,sfx,refresh}=api,b=s.daybook
  const $=id=>document.getElementById(id)
  const extras=slots.map(([id,title,label,mod])=>({id,title,label,view:mod.mount(api)}))
  const count=()=>hosts.filter((_,i)=>b.stamps>>i&1).length
  function bind(room){
   const entry=document.createElement('button')
   entry.id='townEntry'
   entry.setAttribute('aria-haspopup','dialog')
   entry.onclick=()=>open()
   room.querySelector('.dnTop').append(entry)
   paint(room.parentNode)
  }
  function paint(root){
   const e=root.querySelector('#townEntry')
   if(!e)return
   window.seasons.paint(root,s)
   if(e.dataset.tick===String(b.tick))return
   const c=now(s)
   e.dataset.tick=c.tick
   e.setAttribute('aria-label','桃花巷 · 第 '+c.day+' 天 · '+c.period+' · '+c.weather)
   e.innerHTML=skyIcon(c)+'<span>桃花巷</span>'
   const room=root.querySelector('.dnRoom')
   room.querySelector('.tcSky')?.remove()
   room.insertAdjacentHTML('afterbegin',atmosphere(c))
   root.dataset.period=c.phase
   root.dataset.weather=c.weather
  }
  function keepQueue(){
   const next=document.querySelector('.dnQueue')
   if(!next||s.dining.seats[0].guest===Number(next.dataset.guest))return
   b.held=Number(next.dataset.guest);b.turn=s.dining.served
  }
  function open(message=''){
   const c=now(s),n=c.phase,g=c.guest,met=b.met===b.tick
   const table=s.dining.seats.some(t=>t.guest===g)
   const line=met?'这顿饭吃得好暖和。':table?'我来啦！等我吃完，送你一份时辰笺。':notes[n][0]
   const plan=hosts.map((id,i)=>'<button data-hour="'+i+'" aria-pressed="'+(i===n)+'">'+window.portraits[id]+'<span>'+periods[i]+'</span><b>'+name(id)+'</b>'+(b.stamps>>i&1?'<em>✓</em>':'')+'</button>').join('')
   const links=extras.map(x=>'<button id="'+x.id+'"><strong>'+x.title+'</strong><small>'+(x.view.summary()||x.label)+' ›</small></button>').join('')
   popup(heading('桃花巷')+'<section id="townHall">'+
    '<div class="tcScene">'+atmosphere(c)+'<strong>'+skyIcon(c)+'春夏秋冬'[c.season]+' · 第 '+c.day+' 天 · '+c.period+' · '+c.weather+'</strong><div>'+window.visitorSprites[g]+'</div><span><b>'+name(g)+'</b>'+line+'</span></div>'+
    '<div class="tcExtras">'+links+'</div><div class="tcLine">街坊作息<span>时辰笺 '+count()+' / 4</span></div><div class="tcHours">'+plan+'</div>'+
    '<div class="tcPaper" id="townStory" aria-live="polite"></div>'+
    '<div class="tcInfo" role="status">'+(message||'再结 '+(3-b.meals)+' 单到'+periods[(n+1)%4]+'。歇一歇也能换时辰，手里的单会保留。')+'</div>'+
    '<div class="buttons"><button class="soft" id="townRest">歇到'+periods[(n+1)%4]+'</button><button class="primary" id="townExit">回米铺</button></div></section>')
   const hall=$('townHall')
   hall.querySelector('.tcScene').style.backgroundImage='url("'+art['dining'+s.mido.level]+'")'
   function preview(i){
    const done=b.stamps>>i&1
    for(const btn of hall.querySelectorAll('[data-hour]'))btn.setAttribute('aria-pressed',String(+btn.dataset.hour===i))
    $('townStory').innerHTML='<div><b>'+(done?notes[i][2]:periods[i]+' · '+name(hosts[i]))+'</b><br>'+(done?notes[i][1]:'在'+periods[i]+'给'+name(hosts[i])+'结账，收下「'+notes[i][2]+'」。')+'</div>'+
     '<button id="townAuto" aria-pressed="'+b.auto+'">'+(b.auto?'按时迎客 ✓':'按时迎客')+'</button>'
    $('townAuto').onclick=()=>{
     keepQueue();b.auto=!b.auto;save();sfx('tap')
     preview(i)
     hall.querySelector('.tcInfo').textContent=b.auto?'已开启。下一次空位优先迎接当时的街坊，已排队和约饭的客人先来。':'已恢复平常顺序，堂食和已经排队的街坊照旧。'
    }
   }
   preview(n)
   for(const btn of hall.querySelectorAll('[data-hour]'))btn.onclick=()=>preview(+btn.dataset.hour)
   $('townRest').onclick=()=>{
    advance(b.tick+1)
    const after=now(s)
    open(weatherLines[skies.indexOf(after.weather)]+' 再结 3 单到'+periods[(after.phase+1)%4]+'。')
   }
   $('townExit').onclick=()=>{hide();refresh()}
   for(const x of extras)$(x.id).onclick=()=>x.view.open(()=>open())
  }
  function advance(tick){
   keepQueue();b.tick=tick;b.meals=0;save();sfx('tap');refresh()
  }
  return {bind,paint,open,advance}
 }
 return {now,init,prefer,read,settle,mount,slots,skyIcon}
})()
