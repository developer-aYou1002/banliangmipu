// 听雨廊。曲目记录的是器皿编号，与玩家把它摆在哪一侧无关。
// 3 是一拍留白。末组的蓝色水滴交给伙伴，接错可从上一个落点继续。
;window.rainHome=(()=>{
 'use strict'
 const chapters=[
  ['檐前两滴',[0,1]],['荷叶滚珠',[2,0]],['竹篱轻响',[0,2,1]],['小溪回头',[1,0,1]],
  ['雨歇一会',[0,3,2,1]],['左邻右舍',[2,0,2,3,0]],['青石台阶',[1,3,0,2,1]],['两阵春雨',[0,1,3,2,0,3,1]],
  ['伸爪试试',[1,0,2,1],[1]],['接住啦',[0,2,1,2,0],[1,3]],['借你一滴',[2,0,3,1,0,2],[1,4]],['明天还来',[1,2,0,3,1,2,0],[1,4,5]]
 ]
 const int=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
 const fresh=()=>({done:0,order:[0,1,2],decor:[0,1,2,3],styles:0,favorite:-1,slow:false,marks:false,round:null,photos:[-1,-1],story:null})
 const seen=s=>s.rainHome.photos.some(n=>n>=0)
 function read(v){
  if(v===undefined)return fresh()
  const check=ok=>{if(!ok)throw Error('听雨廊记录有误')}
  const perm=(a,n)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(i=>int(i,0,n-1))
  check(v&&int(v.done,0,12)&&perm(v.order,3)&&perm(v.decor,4))
  check(int(v.styles,0,(1<<Math.floor(v.done/4))-1)&&int(v.favorite,-1,v.done-1))
  check(typeof v.slow==='boolean'&&typeof v.marks==='boolean')
  check(Array.isArray(v.photos)&&v.photos.length===2&&v.photos.every(n=>int(n,-1,31)&&(n<0||v.done>0)))
  const r={done:v.done,order:v.order.slice(),decor:v.decor.slice(),styles:v.styles,favorite:v.favorite,slow:v.slow,marks:v.marks,round:null,photos:v.photos.slice(),story:null}
  if(v.round!==null){
   const {level,pos}=v.round
   check(int(level,0,Math.min(v.done,11))&&int(pos,0,chapters[level][1].length-1))
   r.round={level,pos}
  }
  if(v.story!==null){
   const {path,step}=v.story
   check(v.done>0&&int(path,0,1)&&int(step,0,2))
   r.story={path,step}
  }
  return r
 }
 const svg=(body,box='0 0 100 100')=>'<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="'+box+'" aria-hidden="true" stroke="#834625" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
 const path=(d,c='none',w=3.4,stroke='#834625')=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 const ellipse=(x,y,w,h,c,edge='#834625',size=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+size+'"/>'
 const plum=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r+')" stroke-width="1.8">'+[0,72,144,216,288].map(a=>'<ellipse transform="rotate('+a+')" cx="0" cy="-7" rx="5.4" ry="7.3" fill="#ffd1ab"/>').join('')+'<circle r="4" fill="#ffc04c"/></g>'
 // 回家时与第一天借出的伞相同，伞扣、伞绳和伞骨保持一致。
 const canopy=alt=>window.umbrella.parasol(alt?3:1,3).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" ')
 const wrapped=()=>svg(path('M10 35L50 19L90 35V75L50 88L10 75Z','#f7c88a')+path('M10 35L50 49L90 35M50 49V88')+path('M29 29L69 42V80M70 29L30 42V80','none',6,'#bc5936')+plum(50,37,1.2))
 const shelves=['旧伞架','榉木凳','小纸灯','软绵窝']
 const favors=['桃花盂','荷叶凳','萤火灯']
 const names=['陶钵','竹杯','云盏','歇']
 function vessel(i,pretty){
  const colors=[pretty?'#ff978c':'#dd8654','#b8c979','#8acdc3'],h=[50,33,45][i],w=[42,26,36][i]
  const shape=[
   path('M8 50Q10 90 42 92L58 92Q89 91 92 50Z',colors[i])+path('M18 69Q50 88 82 69','none',5,'#ffdb96')+(pretty?plum(50,77,.9):path('M30 84H70','none',3,'#bc5226')),
   path('M24 33L27 85Q50 98 73 85L76 33Z',colors[i])+path('M25 57Q50 69 75 57M26 64Q50 77 74 64','none',4,'#618256')+path('M35 49L37 82','none',5,'#edf1a3'),
   path('M14 45Q13 74 41 81L37 87Q50 94 63 87L59 81Q87 74 86 45Z',colors[i])+path('M23 62Q34 72 40 61Q47 73 54 62Q65 72 78 61','none',5,'#fff6de')
  ]
  return svg(ellipse(50,92,w-3,6,'#5d312c55','none')+shape[i]+ellipse(50,h,w,14,'#fff4d3')+ellipse(50,h+2,w-6,8,'#5dc2cd','#52828a',2)+path('M38 '+(h+1)+'q5 -3 13 -2','none',3,'#f2fffd'))
 }
 function decor(i,style){
  return svg([
   path('M12 11L46 82L52 79L42 5L32 17L24 11L20 20Z','#ffb53c')+path('M21 21L44 73M33 22L49 73M68 66L81 17Q85 5 90 15','none',5)+path('M20 48H84L77 89Q54 94 27 89Z','#b7714e')+path('M23 54H82M27 83H77','none',5,'#ffcb72')+plum(52,69,.9),
   path('M22 44L16 88H28L40 42M78 44L84 88H72L60 42Z','#be7148')+path('M14 32H86V57H14Z','#d38a4b')+ellipse(50,33,41,15,style?'#8cc29a':'#ffdb8e')+(style?path('M17 36L48 32L74 25M70 40L48 32L26 27','none',2,'#45845c'):''),
   path('M46 72H54L59 91H41Z','#fbb94d')+path('M31 22Q50 0 69 22L62 28H38Z','#ed9743')+path('M27 22H73Q98 48 73 74H27Q2 48 27 22Z',style?'#9edcc0':'#fc8964')+ellipse(50,48,22,27,style?'#fff3bb':'#ffcc67')+plum(50,46,.97),
   path('M11 72Q9 26 34 17L31 4Q48 8 51 19L73 5L71 22Q92 30 90 72Z','#f4b465')+ellipse(50,57,27,27,'#633326')+ellipse(50,77,44,16,'#ffa594')+path('M18 73Q50 90 82 73','none',4,'#ffefbf')
  ][i])
 }
 const photoNames=['花扣伞 · 一路有你','蓝邮绳 · 一路有你']
 const vector=markup=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup.replace('width="100%" height="100%"','width="640" height="640"'))
 async function portrait(i,suit){
  const load=async src=>{const im=new Image();im.src=src;await im.decode();return im}
  const [bg,bunny,guest,parasol,box]=await Promise.all([ART.dining2,ART['suit'+suit],vector(window.paintedGuest(i?3:1,{standalone:true})),vector(canopy(i)),vector(wrapped())].map(load))
  const canvas=document.createElement('canvas')
  canvas.width=1200;canvas.height=660
  const ctx=canvas.getContext('2d')
  ctx.drawImage(bg,0,0,bg.width,bg.height*.79,0,0,1200,660)
  ctx.fillStyle='#274b5f69';ctx.fillRect(0,0,1200,660)
  ctx.strokeStyle='#fff3d985';ctx.lineWidth=2
  for(let n=0;n<102;n++){
   const x=n*349%1200,y=n*223%553
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-6,y+18);ctx.stroke()
  }
  ctx.save();ctx.translate(i?665:695,430);ctx.rotate(i?-.10:-.25)
  ctx.drawImage(parasol,-336,-531,672,672);ctx.restore()
  ctx.drawImage(guest,568,172,397,397)
  ctx.drawImage(bunny,218,150,411,411)
  if(i)ctx.drawImage(box,369,396,114,114)
  ctx.fillStyle='#643821';ctx.fillRect(0,563,1200,97)
  ctx.fillStyle='#ffeab4';ctx.fillRect(0,571,1200,79)
  ctx.textAlign='center';ctx.fillStyle='#763720';ctx.font='bold 43px serif'
  ctx.fillText('桃夭 与 '+(i?'阿翎':'小满')+'　·　今天我送你回家',600,625)
  return canvas.toDataURL('image/jpeg',.94)
 }
 function init(s){
  try{s.rainHome=read(s.rainHome)}catch{s.rainHome=fresh()}
  // 扩展早市留影的读取器，保留第 0～12 号的原图、相框和顺序。只存拍照时的衣装。
  const old=window.rememberPic,images=new Map(),memo=new Map()
  const owned=id=>id>=13&&id<=14&&s.rainHome.photos[id-13]>=0
  window.rememberPic={
   names:old.names.concat(photoNames),
   ids:()=>old.ids().concat([13,14].filter(owned)),
   source:id=>id<13?old.source(id):images.get(id)||'',
   ready(id){
    if(id<13)return old.ready(id)
    if(!owned(id))return Promise.resolve('')
    if(!memo.has(id))memo.set(id,portrait(id-13,s.rainHome.photos[id-13]).then(src=>{images.set(id,src);return src}).catch(e=>{memo.delete(id);throw e}))
    return memo.get(id)
   }
  }
 }
 let enter
 function yard(tabs){
  if(!tabs||!enter)return
  const b=document.createElement('button')
  b.id='rainDoor';b.textContent='听雨廊';b.setAttribute('aria-haspopup','dialog')
  b.onclick=()=>enter()
  tabs.append(b)
 }
 function mount({s,popup,heading,hide,save,sfx,shot,art,refresh}){
  const r=s.rainHome,$=id=>document.getElementById('rh'+id)
  const pet=()=>s.farm.pet
  const buddy=()=>({cat:'橘饼',dog:'芝麻'})[pet()]||'桃夭'
  const bin=n=>n===0&&(r.styles&1)?favors[0]:names[n]
  const canEnd=()=>r.done>0&&s.umbrella.first>0&&window.umbrella.canEnd(s)
  const summary=()=>seen(s)?'回家合照 · '+r.photos.filter(i=>i>=0).length+'/2':canEnd()?'有人来接你啦':'接雨点 · '+r.done+'/12'
  const button=(id,label,style='',disabled=false)=>'<button id="rh'+id+'" class="'+style+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
  const row=(...content)=>'<div class="rhActions">'+content.join('')+'</div>'
  const on=(id,fun)=>{$(id).onclick=fun}
  const say=t=>{$('Line').textContent=t}
  const text=t=>'<div id="rhLine" role="status">'+t+'</div>'
  const drops=Array.from({length:21},(_,i)=>'<i style="left:'+i*5+'%;top:'+(31*i%100)+'%;animation-delay:-'+(i*.21%1.4)+'s"></i>').join('')
  const fellow=()=>pet()?window.ruralArt(pet())+(pet()==='dog'?'<b class="rhTowel"></b>':'<b class="rhPaw"></b>'):shot('suit'+s.suit,'桃夭')
  const scene=(view='home',order=r.order,props=r.decor,styles=r.styles)=>{
   const furniture=props.map(i=>'<button data-shelf="'+i+'" aria-label="'+shelves[i]+'">'+decor(i,i===1?styles&2:i===2?styles&4:false)+'</button>').join('')
   const vessels=order.map((i,j)=>'<button data-basin="'+i+'" aria-label="'+(j+1)+'号 '+(i===0&&(styles&1)?favors[0]:names[i])+'">'+
    '<b class="rhSplash"></b>'+vessel(i,styles&1)+'<span>'+(j+1)+' '+(i===0&&(styles&1)?favors[0]:names[i])+'</span></button>').join('')
   const shelf=view==='play'?'':'<div id="rhShelf">'+furniture+'</div>'
   return '<div id="rhScene" class="rhScenery" data-view="'+view+'"><div class="rhRain">'+drops+'</div><div class="rhTiles"></div>'+
    '<div class="rhBench"></div>'+shelf+'<div id="rhBuddy" class="rhPet '+pet()+'">'+fellow()+'</div>'+
    '<div id="rhPots">'+vessels+'</div></div>'
  }
  let back,clock,remove
  function cancel(){clearTimeout(clock);clearTimeout(remove)}
  function later(fn,delay){clearTimeout(clock);clock=setTimeout(fn,delay)}
  function panel(title,body){
   popup(heading(title)+'<section id="rhPage">'+body+'</section>',cancel)
   if($('Scene')){
    $('Scene').style.backgroundImage='url("'+art[s.home.level?'dining2':'dining1']+'")'
    const rabbit=$('Buddy')?.querySelector('img')
    if(rabbit)window.lopPose(rabbit,s.suit,'suit')
   }
  }
  function open(close){
   back=typeof close==='function'?close:null;home()
  }
  enter=open
  function home(msg){
   panel('听雨廊',scene()+text(msg||(!s.home.level?'米铺檐下也能接雨。':'暖阁外下雨啦！')+(pet()==='cat'?'橘饼伸爪试雨，点软窝让它躲一躲。':pet()==='dog'?'芝麻叼来了干布，点软窝让它躲雨。':'先看水花，再照顺序点器皿。'))+
    row(button('Go',r.round?'继续第 '+(r.round.level+1)+' 题':r.done===12?'再接一阵雨':'接雨点 '+r.done+'/12','rhGreen'),button('Levels','选题'),button('Decor','摆一摆'))+
    row(button('Window',r.favorite===-1?'窗台 · 未收藏':'窗台 · 重演第 '+(r.favorite+1)+' 题'),button('Final',r.story?'继续回家':seen(s)?'回看合照':'打烊回家',canEnd()||seen(s)?'rhGold':''))+
    row(button('Exit',back?'回伞架':'回小家')))
   on('Go',()=>challenge(r.round?.level??(r.done===12?0:r.done)))
   on('Levels',levels)
   on('Decor',arrange)
   on('Window',()=>r.favorite===-1?say('每过一题，点「留在窗台」就能重演水花。'):playback())
   on('Final',endMenu)
   on('Exit',()=>{hide();back?.()})
   for(const b of $('Shelf').children)b.onclick=()=>{
    const id=+b.dataset.shelf
    if(id===3&&pet()){
     const bed=b.getBoundingClientRect(),actor=$('Buddy')
     actor.classList.toggle('rhSleep')
     actor.style.left=actor.classList.contains('rhSleep')?(bed.left+bed.width/2-$('Scene').getBoundingClientRect().left)/$('Scene').clientWidth*100+'%':'50%'
     say(actor.classList.contains('rhSleep')?buddy()+'钻进窝里，眯着眼睛听雨。':buddy()+'又来和你接雨点了！')
    }else if(id===0)endMenu()
    else arrange()
   }
   for(const b of $('Pots').children)b.onclick=()=>{flash(+b.dataset.basin);say('来跟着水花试一题吧。')}
  }
  function levels(){
   panel('雨声小笺','<div id="rhLevels">'+chapters.map(([name],i)=>'<button data-rain="'+i+'" '+(i>r.done?'disabled':'')+'><b>'+(i+1)+' · '+name+'</b><small>'+(i===r.round?.level?'继续':i===r.favorite?'已收藏':i<r.done?'已接住':i===r.done?'来试试':'待开启')+'</small></button>').join('')+'</div>'+
    text('每四题得一件摆设。前四题记位置，中间学停顿，最后和'+buddy()+'轮流接。')+row(button('Back','回听雨廊')))
   for(const b of $('Levels').children)b.onclick=()=>{
    const n=+b.dataset.rain
    if(r.round&&n!==r.round.level&&r.round.pos>0){
     panel('换一场雨？',text('切换后，第 '+(r.round.level+1)+' 题会从头接。已收的摆设和窗台上的雨都在。')+row(button('Back','先不换'),button('New','切换','rhGreen')))
     on('Back',levels);on('New',()=>challenge(n))
    }else challenge(n)
   }
   on('Back',()=>home())
  }
  function arrange(){
   let order=r.order.slice(),props=r.decor.slice(),styles=r.styles,selected=null
   function draw(msg){
    const modes=favors.map((name,i)=>button('Fav'+i,(r.done<4*i+4?'第 '+(4*i+4)+' 题':(styles>>i&1)?'已换上':'换上')+'<br>'+name,(styles>>i&1)?'rhGreen':'',r.done<4*i+4))
    panel('檐下摆一摆',scene('edit',order,props,styles)+text(msg||'点两件摆设互换。接雨的三只器皿也能互换位置。')+row(...modes)+
     row(button('Back','取消'),button('Reset','重排'),button('Save','摆好','rhGreen')))
    for(const [id,list] of [['Shelf',props],['Pots',order]]){
     const bar=$(id)
     Array.from(bar.children).forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(selected?.id===id&&selected.i===i))
      b.onclick=()=>{
       if(!selected||selected.id!==id){selected={id,i};draw('再点同排另一件就能换位。');return}
       const j=selected.i
       ;[list[j],list[i]]=[list[i],list[j]]
       selected=null;draw(i===j?'已取消选中。':'换好啦。点「摆好」留在这里。')
      }
     })
    }
    for(let i=0;i<3;i++)on('Fav'+i,()=>{styles^=1<<i;draw(favors[i]+((styles>>i&1)?'已摆上。':'已收起。'))})
    on('Reset',()=>{order=[0,1,2];props=[0,1,2,3];selected=null;draw('已恢复原先位置。')})
    on('Back',()=>home())
    on('Save',()=>{r.order=order;r.decor=props;r.styles=styles;save();home(r.favorite>=0?'已经摆好。点「窗台」看看新位置的雨。':'已经摆好。每接一题都能选一场雨留在窗台。')})
   }
   draw()
  }
  function clear(){
   if(!$('Pots'))return
   for(const b of $('Pots').children)b.classList.remove('rhLit','rhAuto')
   $('Buddy')?.classList.remove('rhCatch')
   $('Pause')?.classList.remove('rhLit')
  }
  function flash(i,other=false){
   clearTimeout(remove);clear()
   const b=i===3?$('Pause'):$('Pots').querySelector('[data-basin="'+i+'"]')
   void b.offsetWidth
   b.classList.add('rhLit')
   if(other){b.classList.add('rhAuto');$('Buddy').classList.add('rhCatch')}
   remove=setTimeout(clear,r.slow?900:515)
  }
  const marker=i=>i===3?'歇':String(r.order.indexOf(i)+1)
  const label=i=>i===3?'歇一拍':marker(i)+'号'+bin(i)
  function memory(level,preview,pos,manual){
   const [,seq,other=[]]=chapters[level]
   $('Trail').innerHTML=seq.map((n,i)=>'<span class="'+(i<pos?'rhFilled ':'')+(i===pos?'rhNow ':'')+(other.includes(i)?'rhFriend':'')+'">'+
    (r.marks||level===0||i<pos||i===pos&&(preview||manual&&other.includes(i))?marker(n):'·')+'</span>').join('')
  }
  function watch(level,done){
   cancel();clear()
   const [,seq,partner=[]]=chapters[level]
   let index=0
   const step=()=>{
    if(index===seq.length){clear();done();return}
    const i=seq[index],guest=partner.includes(index)
    memory(level,true,index,false)
    flash(i,guest)
    say((index+1)+' / '+seq.length+'　'+(guest?buddy()+'接住':'看水花')+' · '+label(i))
    index++;later(step,r.slow?1320:800)
   }
   memory(level,false,0,false)
   say('先看一遍，再按相同顺序接。')
   later(step,410)
  }
  function playback(){
   const level=r.favorite
   panel('窗台留雨',scene('play')+'<div id="rhTrail"></div>'+text('')+row(button('Pause','歇一拍'),button('Again','再听一次'),button('Back','回听雨廊')))
   for(const b of $('Pots').children)b.disabled=true
   $('Pause').disabled=true;$('Pause').hidden=!chapters[level][1].includes(3)
   const start=()=>watch(level,()=>{memory(level,true,chapters[level][1].length,false);say('第 '+(level+1)+' 题 · '+chapters[level][0]+'。下次还在这里等你。')})
   on('Back',()=>home());on('Again',start);start()
  }
  function challenge(level){
   if(!int(level,0,Math.min(11,r.done)))return
   const [name,seq,other=[]]=chapters[level]
   const run=r.round=r.round?.level===level?r.round:{level,pos:0}
   save()
   panel((level+1)+' · '+name,scene('play')+'<div id="rhTrail"></div>'+text('')+row(button('Again','重看'),button('Slow','放慢'),button('Mark','编号'))+
    row(button('Back','先休息'),button('Pause','歇一拍'),button('Start','我来接','rhGreen')))
   let busy
   function state(v){
    busy=v
    for(const b of $('Pots').children)b.disabled=v
    $('Pause').hidden=!seq.includes(3)
    $('Pause').disabled=v
    $('Start').hidden=!v
   }
   const marks=()=>{
    $('Slow').setAttribute('aria-pressed',String(r.slow))
    $('Mark').setAttribute('aria-pressed',String(r.marks))
    $('Slow').textContent=r.slow?'慢速 ✓':'放慢'
    $('Mark').textContent=r.marks?'编号 ✓':'编号'
   }
   const accept=()=>{
    cancel();clear()
    if(run.pos===seq.length){win(level);return}
    const i=seq[run.pos],guest=other.includes(run.pos)
    state(guest);$('Start').hidden=true
    memory(level,false,run.pos,true)
    if(guest){
     say('轮到'+buddy()+'接 '+label(i)+' 了。')
     later(()=>{flash(i,true);next()},r.slow?850:450)
    }else say((run.pos?'已接 '+run.pos+' 拍。':'轮到你。')+(i===3?'请点「歇一拍」。':r.marks||level===0?'请点 '+label(i)+'。':'点器皿。忘了可开编号。'))
   }
   const again=()=>{state(true);watch(level,accept)}
   function next(){
    run.pos++
    // 最后一滴立即存档，不能在动画期间关闭或休息而丢掉整题。
    if(run.pos===seq.length){win(level);return}
    save()
    memory(level,false,run.pos,true)
    if(busy||other.includes(run.pos)){state(true);$('Start').hidden=true;later(accept,480)}
    else{
     const i=seq[run.pos]
     say(i===3?'该点「歇一拍」啦。':r.marks||level===0?'请点 '+label(i)+'。':'对啦，继续接。')
    }
   }
   function receive(i){
    if(busy)return
    if(i!==seq[run.pos]){say('差一点！这里是 '+label(seq[run.pos])+'。接着来就好。');return}
    flash(i);sfx('tap');next()
   }
   on('Start',accept);on('Again',again)
   on('Slow',()=>{r.slow=!r.slow;save();marks();again()})
   on('Mark',()=>{r.marks=!r.marks;save();marks();if(!busy)accept()})
   on('Pause',()=>receive(3))
   on('Back',()=>home('水花已经记住，下次还能接着来。'))
   for(const b of $('Pots').children)b.onclick=()=>receive(+b.dataset.basin)
   marks();again()
  }
  function win(level){
   const fresh=level===r.done
   r.done=Math.max(r.done,level+1);r.round=null
   const gift=fresh&&r.done%4===0?favors[r.done/4-1]:''
   save();sfx('win')
   panel('接住一场雨',scene('play')+'<div id="rhTrail"></div>'+text(gift?'解锁「'+gift+'」，去摆一摆就能换上。':'第 '+(level+1)+' 题 · '+chapters[level][0]+'。在窗台留一段喜欢的雨吧。')+
    row(button('Keep',r.favorite===level?'已留在窗台':'留在窗台'),button('Decor','摆一摆'))+
    row(button('Back','回听雨廊'),button('Next',level<11?'下一题':'打烊回家','rhGreen')))
   for(const b of $('Pots').children)b.disabled=true
   memory(level,true,chapters[level][1].length,false)
   flash(chapters[level][1].at(-1))
   on('Keep',()=>{r.favorite=level;save();$('Keep').textContent='已留在窗台';say('已记下。换了器皿位置，水花也跟着走。')})
   on('Decor',arrange);on('Next',()=>level<11?challenge(level+1):endMenu());on('Back',()=>home())
  }
  function endMenu(){
   if(!canEnd()&&!seen(s)){
    const tasks=[['街坊接力 '+(s.relay?.finished||0)+'/3',s.relay?.finished===3],['捣一次糍粑',s.pound?.done],['试摆一次小摊',s.rainStall?.practiced],['接一场雨',r.done]]
    const go=[
     ()=>!s.dining.served?say('先回米铺结清第一桌堂食，再点门边的伞。'):s.umbrella.seen?window.rainDesk.enter('rainRelay',endMenu):window.rainDesk.rack(),
     ()=>window.rainDesk.enter('rainPound',endMenu),
     ()=>window.rainDesk.enter('rainStall',endMenu),
     ()=>challenge(r.round?.level??0)
    ]
    panel('打烊回家',text('点还没完成的小事，就能去帮忙。都做好了，有人会来接你。')+
     '<div class="rhTasks">'+tasks.map(([title,done],i)=>button('Task'+i,done?'✓ '+title:title+' ›','',!!done)).join('')+'</div>'+
     row(button('Back','回听雨廊'),button('Exit',back?'回伞架':'回小家','rhGreen')))
    go.forEach((fn,i)=>on('Task'+i,fn))
    on('Back',()=>home());on('Exit',()=>{hide();back?.()});return
   }
   if(r.story){story();return}
   const first=s.umbrella.first===3?1:0
   const path=seen(s)?(r.photos[first]<0?first:1-first):first
   const route=i=>i?'阿翎':'小满'
   const any=seen(s)
   panel('今天我送你回家','<div class="rhParasol">'+canopy(path)+'</div>'+text(any?'重看另一条路，不会改掉最先借伞的朋友和原来的留影。':'收好店里的灯，'+route(first)+'在屋檐下等你。要一起走吗？手里的堂食还会留着。')+
    (any?[0,1].map(i=>row(button('Replay'+i,route(i)+(r.photos[i]<0?' · 补故事':' · 重温')),button('Pic'+i,'看合照','rhGreen',r.photos[i]<0))).join(''):'')+
    row(button('Back','再坐一会'),any?'':button('Close','打烊回家','rhGreen')))
   const begin=path=>{r.story={path,step:0};save();story()}
   if(any){
    for(let i=0;i<2;i++){
     on('Replay'+i,()=>begin(i))
     on('Pic'+i,()=>window.showGathering(13+i))
    }
   }else on('Close',()=>begin(first))
   on('Back',()=>home())
  }
  function story(){
   const {path:i,step}=r.story
   const [actor,words]=[
    ['小满',['桃夭把最后一盏灯吹灭。门边的花苗下，露出一只湿漉漉的耳朵。','小满把伞往长耳朵那边偏了偏。“不许低头，今天轮到我来撑！”','雨在花扣上滚了一圈。她的耳朵又湿了一只，可是她笑得好开心。']],
    ['阿翎',['桃夭抱着小纸包刚推开门，阿翎就踮起脚，把小黄伞举过了耳尖。','“这回换我护送掌柜啦！”阿翎抬了抬伞，蓝邮绳在风里摇晃。','风停了。小纸包一点也没湿，拆开来，正好够两个人分。']]
   ][i]
   panel('今天我送你回家','<div id="rhScene" class="rhScenery rhRoad" data-path="'+i+'" data-step="'+step+'"><div class="rhRain">'+drops+'</div>'+
    '<div class="rhArc">'+canopy(i)+'</div><div id="rhBun">'+shot('suit'+s.suit,'桃夭')+'</div><div class="rhGuide">'+window.visitorSprites[i?3:1]+'</div>'+
    (i?'<div class="rhBundle">'+wrapped()+'</div>':'')+'</div>'+
    '<div class="rhNarrative"><strong>'+actor+' · '+(step+1)+'/3</strong>'+words[step]+'</div>'+
    row(button('Rest','先停一下'),button('Turn',step===2?(r.photos[i]>=0?'回看留影':'拍张合照'):'往前走','rhGreen')))
   $('Scene').style.backgroundImage='url("'+art.dining2+'")'
   window.lopPose($('Bun').querySelector('img'),s.suit,step===2?'happy':'suit')
   on('Rest',()=>home(actor+'在这里等你。随时可以继续。'))
   on('Turn',()=>{
    if(step<2){r.story.step++;save();story();return}
    r.story=null
    if(r.photos[i]===-1)r.photos[i]=s.suit
    save();refresh();sfx('win')
    window.showGathering(13+i)
   })
  }
  return {open,summary}
 }
 return {init,read,mount,seen,yard}
})()
