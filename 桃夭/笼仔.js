// 笼仔的花糕铺。空白模刮去旧色，彩模盖在前一层上。题册与真实食材分开记。
;(()=>{
 'use strict'
 const molds=['兔耳','花窗','船帆']
 const puzzles=[
  ['春芽',[1,0],[1,2,5,6],[12,13,18,19]],
  ['燕尾',[3,1],[2,7,11,15,20],[8,14,18,22]],
  ['一朵桃花',[1,2],[2,6,7,8,11,12],[13,16,17,18,22]],
  ['兔耳尖尖',[2,3],[1,6,10,11,12,16],[3,8,13,14,18,22]],
  ['半弯月亮',[1,3],[2,3,6,7,8,10,11,12,13,15,16,17,21,22],[3,8,12,13,17]],
  ['石桥下',[2,2],[2,6,7,8,10,11,12,13,14,15,16,17,18,19,20,24],[12,16,17,18,22]],
  ['漏花窗',[3,1,2],[0,1,2,3,4,5,6,7,10,11,12,15,16,20],[8,9,13,14,17,18,19,21,22,23,24],[1,6,7,8,16,17,18,22]],
  ['花窗月影',[1,2,3],[1,2,3,5,6,7,8,9,10,11,12],[13,14,15,16,17,18,19,21,22,23],[2,6,8,16,18,21]],
  ['小樱桃',[1,2],[10,11,15,16,18,19,23,24],[2,6,7,8,13]],
  ['花满枝',[3,1],[1,5,6,7,11,12,13,14,18],[8,12,16,17,21,22]],
  ['双鱼戏水',[2,3,1],[0,1,5,6,7,10,11],[3,8,12,13,14,18,23],[13,16,17,18,19,21,22]],
  ['小船归来',[1,2,3],[2,7,11,12,15,16,17],[8,13,14,18,19],[10,15,20,21,22,23,24]]
 ]
 const bounded=(n,m)=>Number.isInteger(n)&&n>=0&&n<=m?n:0
 const clean=window.cleanCook=old=>{
  const stars=bounded(old?.stars,12),joined=stars>0&&old.joined===true
  let run=null
  const n=bounded(old?.run?.n,Math.min(12,stars+1))
  if(n){
   const size=puzzles[n-1][1].length
   const turns=Array.from({length:size},(_,i)=>bounded(old.run.turns?.[i],3))
   const undo=Array.isArray(old.run.undo)?old.run.undo.slice(-64).filter(k=>Number.isInteger(k)&&k>=0&&k<size):[]
   run={n,turns,undo}
  }
  return {stars,joined,on:joined&&old.on!==false,tray:joined&&old.tray===true,display:bounded(old?.display,Math.floor(stars/4)),run}
 }
 function stamp(n,turns){
  const [,answer,...parts]=puzzles[n-1]
  const cake=Array(25).fill(0),layers=parts.map((indices,i)=>{
   const ink=i===parts.length-1&&n>=5?n<=8?3:2:1
   const layer=Array(25).fill(0)
   for(let cell of indices){
    for(let j=(turns[i]+4-answer[i])%4;j>0;j--)cell=cell%5*5+4-Math.floor(cell/5)
    layer[cell]=ink
    cake[cell]=ink===3?0:ink
   }
   return layer
  })
  return {cake,layers}
 }
 // 找离当前盘最近的一种拼法，不要求照示例作答。三模至多 64 种摆法。
 function advice(n,turns,goal){
  let best,least=Infinity
  const search=(i,steps,trial)=>{
   if(steps>=least)return
   if(i===turns.length){
    if(stamp(n,trial).cake.every((x,j)=>x===goal[j])){best=trial;least=steps}
    return
   }
   for(let k=0;k<4;k++)search(i+1,steps+k,trial.concat((turns[i]+k)%4))
  }
  search(0,0,[])
  const k=best.findIndex((v,i)=>v!==turns[i])
  return k<0?'对齐啦，点「压花」就好。':'点第 '+(k+1)+' 枚糕模，再转 '+((best[k]+4-turns[k])%4)+' 次。'
 }
 const svg=(cls,box,items)=>'<svg aria-hidden="true" class="'+cls+'" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg">'+items+'</svg>'
 const sign=(color,x,y)=>{
  if(color===0)return '<circle cx="'+x+'" cy="'+y+'" r="2.5" fill="#c3945d" opacity=".45"/>'
  const glyph=['','<circle r="7.7" fill="#e76656" stroke="#a43021" stroke-width="1.1"/><circle cx="-2" cy="-2" r="2.5" fill="#ffb597"/>','<path d="M-8 0Q-2-4 0-9Q4-2 8 0Q2 4 0 9Q-3 2-8 0Z" fill="#2c8977" stroke="#145942"/>','<circle r="7" stroke="#855427" stroke-width="1.6" stroke-dasharray="3 2" fill="#fffdf6"/><path d="M-4 0H4" stroke-width="2" stroke="#855427"/>']
  return '<g transform="translate('+x+' '+y+')">'+glyph[color]+'</g>'
 }
 const plot=(cells,wrong=[])=>svg('ckPlot','0 0 100 100',cells.map((c,i)=>{
  const x=i%5*20+10,y=Math.floor(i/5)*20+10
  return sign(c,x,y)+(wrong[i]?'<rect x="'+(x-9)+'" y="'+(y-9)+'" width="18" height="18" rx="4" fill="none" stroke="#95210e" stroke-width="2"/>':'')
 }).join(''))
 function sweet(i){
  const pattern=['<path d="M31 57Q18 27 31 24Q42 24 44 47Q48 23 58 25Q71 29 59 55Q68 71 47 72Q24 72 31 57Z" fill="#fff8dc"/><path d="M38 58h1m13 0h1" stroke-linecap="round" stroke-width="6"/>',
   '<path d="M50 23Q66 21 63 34Q84 31 75 47Q84 65 63 61Q66 78 50 72Q33 78 37 61Q17 66 25 47Q16 30 37 34Q34 21 50 23Z" fill="#fff8dc"/><path d="M50 31L66 47L50 63L34 47Z" fill="#ebae41"/>',
   '<path d="M23 56H78L63 70H34ZM48 23V52H27ZM54 29V52H73Z" fill="#fff8dc"/>'][i]
  const colors=[['#f6b1a5','#a14938'],['#fce79f','#ab5419'],['#ace1d4','#256055']][i]
  return svg('ckSweet','0 0 100 100','<ellipse cx="50" cy="59" rx="47" ry="36" fill="#387b60" stroke="#285942" stroke-width="3"/><path d="M12 55Q13 79 50 80T88 55" stroke="#f2f3b4" stroke-width="4" fill="none"/><rect x="10" y="10" width="80" height="77" rx="31" stroke="'+colors[1]+'" stroke-width="3" fill="'+colors[0]+'"/><rect x="14" y="14" width="72" height="63" rx="28" stroke="#fffadc" stroke-width="3" fill="none"/><g stroke="'+colors[1]+'" stroke-width="2.8" stroke-linejoin="round">'+pattern+'</g>')
 }
 // 从河畔四邻取笼仔，保留原画的脸颊、爪子、尾巴和手里的蒸笼。
 function mountArt(art){
  if(document.getElementById('ckAtlas'))return
  const sheet=document.createElementNS('http://www.w3.org/2000/svg','svg')
  sheet.setAttribute('style','position:absolute;width:0;height:0;overflow:hidden')
  sheet.setAttribute('aria-hidden','true')
  const masks={
   tail:'M1152 568C1204 388 1348 438 1317 603Q1289 717 1178 724Z',
   body:'M1031 202C979 177 1006 102 1062 117C1096 74 1157 94 1172 129C1230 129 1245 222 1169 218L1160 244Q1294 190 1273 295Q1273 306 1248 337Q1268 356 1235 363Q1241 378 1256 385Q1259 403 1236 411Q1240 452 1161 472Q1213 516 1197 605L1187 620L1211 678L1190 695Q1186 774 1152 773Q1074 781 1071 725H1032Q1024 766 986 769Q901 782 927 732L909 691L886 676L914 604Q836 603 872 511L900 491Q900 463 946 462L945 440Q870 392 896 366Q870 343 886 326L918 310Q891 287 916 277Q880 104 1032 225Z',
   tray:'M902 492Q899 472 947 462Q945 416 995 436Q1010 413 1037 440Q1075 427 1083 466Q1117 474 1112 535Q1145 545 1138 588Q1134 615 1096 602L1079 591Q1003 601 917 584Q886 598 874 565Q859 531 902 521Z'
  }
  sheet.innerHTML='<defs><image id="ckAtlas" width="1774" height="879" href="'+art.riverFriends+'"/>'+
   Object.entries(masks).map(([key,d])=>'<clipPath id="ck'+key+'"><path d="'+d+'"/></clipPath>').join('')+
   '<linearGradient id="ckSilk" x2="0" y2="1"><stop stop-color="#fbc96f"/><stop offset="1" stop-color="#dc6525"/></linearGradient></defs>'
  document.body.append(sheet)
 }
 const original=key=>'<g clip-path="url(#ck'+key+')"><use href="#ckAtlas"/></g>'
 function portrait(dress=window.cookSkin?.()===true){
  const petals=Array.from({length:5},(_,j)=>'<ellipse transform="rotate('+j*72+')" cy="-21" rx="13" ry="18" fill="#ffe895"/>').join('')
  const silk='<g stroke="#753d1d" stroke-width="7" stroke-linejoin="round"><path d="M1029 221Q1094 208 1167 248L1174 213Q1112 166 1035 191Z" fill="url(#ckSilk)"/><path d="M1097 115C1068 58 1100 50 1112 90Q1165 50 1163 93Q1139 108 1097 115Z" fill="#78944f"/><path d="M1100 457Q1201 457 1202 557Q1203 594 1178 607L1135 539Z" fill="#b8352c"/><path d="M942 565L911 597L891 673Q1035 744 1208 679L1180 605L1113 561Z" fill="url(#ckSilk)"/><path d="M906 644Q1026 707 1196 649L1204 676Q1036 733 893 674Z" fill="#ffeab2"/><path d="M936 656Q942 633 954 641C946 612 999 611 991 645Q1008 633 1013 668M1093 664Q1096 642 1111 651Q1110 617 1143 624Q1167 629 1154 648Q1178 631 1176 662" fill="#ffe5a7" stroke="#a74c19" stroke-width="4"/><g class="ckTie"><path d="M1054 629L1015 715L1046 708L1053 720L1062 658L1081 729L1095 708L1116 714L1071 621Z" fill="#c74134"/></g><g transform="translate(1102 201)">'+petals+'<circle r="10" fill="#f88821"/></g><g transform="translate(1059 620)">'+petals+'<circle r="11" fill="#eb8522"/></g></g>'+original('tray')
  const steam='<g class="ckMist" fill="none" stroke="#fff6d9" stroke-opacity=".88" stroke-width="11" stroke-linecap="round"><path d="M959 431Q946 416 961 402T956 362M1053 431Q1043 412 1057 396T1054 356"/></g>'
  const lid='<g class="ckLid" stroke="#733518" stroke-width="6" stroke-linejoin="round"><path d="M892 445Q1000 352 1115 445L1117 470Q1004 501 892 468Z" fill="#da7630"/><ellipse cx="1004" cy="444" rx="112" ry="35" fill="#ffc977"/><ellipse cx="1004" cy="443" rx="89" ry="24" fill="#eb9f50" stroke-width="4"/><path d="M980 438Q1002 374 1026 438Z" fill="#ca6225"/><path d="M908 447Q993 485 1106 448" stroke="#ffe097" fill="none"/></g>'
  return svg('ckActor','842 36 500 755','<g class="ckTail">'+original('tail')+'</g>'+original('body')+(dress?silk+steam+lid:''))
 }
 window.cookClub=api=>{
  const {s,art,popup,heading,hide,save,shot,pay,sfx,head,note,go,mode,refresh,lesson}=api
  const data=s.cook=clean(s.cook)
  mountArt(art)
  const $=sel=>document.querySelector(sel)
  const button=(id,label,primary=false)=>'<button class="'+(primary?'primary':'soft')+'" id="ck'+id+'">'+label+'</button>'
  const row=(l,r)=>'<div class="buttons">'+l+r+'</div>'
  const bind=(id,fn)=>{
   const b=$('#ck'+id)
   if(b)b.onclick=()=>{if(b.isConnected){sfx('tap');fn()}}
  }
  const shell=(title,content)=>popup('<section class="ckBook">'+heading(title)+content+'</section>')
  const wrap=(html)=>'<div class="ckStory">'+portrait()+'<div>'+html+'</div></div>'
  const pair=()=>s.ferry?.armed?null:window.kiosk?.pair?.()||null
  const available=i=>data.stars>=4*(i+1)
  const room=()=>Array.isArray(s.merge?.board)&&s.merge.board.indexOf(data.tray?null:'mochi')!==-1
  const shelf=()=>s.route?.frontier>=240?'<div class="ckShelf"><i></i><i></i><i></i>第 240 关 · 竹筛架</div>':''
  let back=hide
  function open(previous=hide){back=typeof previous==='function'?previous:hide;book()}
  const duty=()=>data.joined&&data.on
  const setOn=on=>{if(data.joined){data.on=!!on;save();badge()}}
  function invite(){
   if(!data.stars)return
   data.joined=true
   setOn(true)
   book()
  }
  function tray(){
   if(mode()!==1||!data.joined||!data.tray&&!duty())return
   const from=data.tray?null:'mochi',index=s.merge.board.indexOf(from)
   if(index<0)return book(data.tray?'先在盘里合出一个空位。':'盘里还没有桂花糕。')
   s.merge.board[index]=from?null:'mochi'
   data.tray=!data.tray
   save();refresh();badge();hide()
   note(data.tray?'笼仔已收下一块桂花糕 · 袖袋仍可用':'桂花糕放回第 '+(Math.floor(index/4)+1)+' 行第 '+(index%4+1)+' 列。')
  }
  function book(msg=''){
   const n=data.run?.n||Math.min(data.stars+1,12)
   const stages=puzzles.map((p,i)=>'<button aria-label="第 '+(i+1)+' 题 '+p[0]+'" data-ck-stage="'+(i+1)+'" class="'+(i<data.stars?'ckDone':'')+'" '+(i>=data.stars+1?'disabled':'')+'>'+(i+1)+(i<data.stars?' ✓':i+1===n?' ›':'')+'</button>').join('')
   const gifts=molds.map((v,i)=>'<span class="'+(available(i)?'':'ckLocked')+'">'+sweet(i)+(available(i)?'已得':4*(i+1)+' 题')+' · '+v+'</span>').join('')
   const active=pair(),kitchen=mode()===1
   const txt=!data.stars?'我叫笼仔，教你用糕模把彩米粉撒成花。完成第一题，就能请我帮厨。':!data.joined?'邀我当帮厨吧！专用托盘能替你留一块桂花糕。':data.tray?'托盘里留着一块桂花糕。就算我歇着，掌柜也能取走。':!duty()?'我在休息。叫我回来帮厨，就能暂存桂花糕。':'托盘还空着。盘里的桂花糕能先放一块在我这儿。'
   const status=active?'小窗要两枚'+molds[active.mold]+'糕，合两块桂花糕就能分装。':s.ferry?.armed?'这一笼先留给浮浮，之后再分装。':'套印练习不花钱，也不用盘里的食材。'
   const work=data.stars?row(button('Hire',!data.joined?'邀请笼仔':duty()?'休息一下':'回来帮厨',!data.joined),
    !kitchen?button('Kitchen','去合米糕'):data.joined&&(data.tray||duty())?button('Tray',data.tray?'取回桂花糕':'暂存桂花糕',room()):button('Home','点心盘')):''
   shell('笼仔的花糕铺',wrap('<b>花糕套印　'+data.stars+' / 12</b><small>'+txt+'</small>')+work+
    '<p class="ckNote" role="status">'+(msg||status)+'</p>'+
    '<div class="ckLevels">'+stages+'</div><div class="ckGifts">'+gifts+'</div>'+shelf()+
    row(button('Back','返回'),button('Start',(data.run?'继续':data.stars===12?'重玩':'开始')+'第 '+n+' 题',true))+
    (data.stars>=4&&kitchen&&data.joined&&(data.tray||duty())?'<button id="ckHome">看看小家的点心盘 ›</button>':''))
   bind('Back',back);bind('Start',()=>start(n));bind('Hire',()=>{if(!data.joined)return invite();setOn(!data.on);book()})
   bind('Kitchen',()=>{hide();go(1,{recipe:"cake"})});bind('Tray',tray);bind('Home',()=>home(book))
   for(const b of document.querySelectorAll('[data-ck-stage]'))b.onclick=()=>start(+b.dataset.ckStage)
  }
  function start(n,reset=false){
   if(n>data.stars+1||!puzzles[n-1])return
   const [name,answer]=puzzles[n-1]
   if(data.run?.n!==n&&data.run?.undo.length&&!reset){
    shell('换一道题？','<p>第 '+data.run.n+' 题的摆法会清空。做过的题和糕模都会保留。</p>'+row(button('No','保留进度'),button('Yes','换题',true)))
    bind('No',()=>book());bind('Yes',()=>start(n,true));return
   }
   if(reset||data.run?.n!==n)data.run={n,turns:answer.map(()=>0),undo:[]}
   save()
   const run=data.run
   const goal=stamp(n,answer).cake
   const rule=n<=4?'点下方糕模顺时针转动，让右边的红点对齐左图。':n<=8?'最后一枚是留白模。空心圈盖住的地方不沾粉。':'最后一枚撒青米粉。青色菱形会盖住红点。'
   shell('套印 · '+name,'<div class="ckMini">第 '+n+' / 12 题　·　免费练习</div>'+
    '<div class="ckBoards"><div><b>客人画的</b>'+plot(goal)+'</div><span>›</span><div><b>合在一起</b><div id="ckMix"></div></div></div>'+
    '<p class="ckRule">'+rule+'</p><div id="ckTurn">'+answer.map((v,i)=>'<button data-turn="'+i+'"><span></span><b></b></button>').join('')+'</div>'+
    '<p id="ckHelp" role="status"></p><div class="buttons">'+button('Undo','撤销')+button('Hint','提示')+button('Check','压花',true)+'</div><button id="ckBack">保存摆法，回题册 ›</button>')
   function show(check=false){
    const {cake,layers}=stamp(n,run.turns)
    const wrong=goal.map((v,i)=>v!==cake[i]),errors=wrong.filter(Boolean).length
    if(check&&!errors)return solved(n)
    $('#ckMix').innerHTML=plot(cake,check?wrong:[])
    $('#ckMix').classList.toggle('done',!errors)
    const buttons=document.querySelectorAll('[data-turn]')
    layers.forEach((cells,i)=>{
     const btn=buttons[i],name=['','红粉','青粉','留白'][Math.max(...cells)]
     btn.setAttribute('aria-label','顺时针转动第 '+(i+1)+' 枚'+name+'模')
     btn.querySelector('span').innerHTML=plot(cells)
     btn.querySelector('b').textContent=(i+1)+' · '+name+' ↻'
    })
    $('#ckHelp').textContent=errors===0?'两幅一样啦！点「压花」定型。':check?'框里还有 '+errors+' 处不同，可以继续转。':n===1&&!run.undo.length?'试着点一下第 1 枚糕模。':'还差 '+errors+' 格。每点一次，转四分之一圈。'
    $('#ckCheck').classList.toggle('ckReady',!errors)
    $('#ckUndo').disabled=!run.undo.length
   }
   const turn=(i,k)=>{run.turns[i]=(run.turns[i]+k)%4;save();show()}
   for(const btn of document.querySelectorAll('[data-turn]'))btn.onclick=()=>{
    const i=Number(btn.dataset.turn)
    run.undo.push(i)
    if(run.undo.length>64)run.undo.shift()
    sfx('tap');turn(i,1)
   }
   bind('Undo',()=>{if(run.undo.length)turn(run.undo.pop(),3)})
   bind('Hint',()=>{$('#ckHelp').textContent=advice(n,run.turns,goal)})
   bind('Check',()=>show(true));bind('Back',()=>book())
   show()
  }
  function solved(n){
   const first=n===data.stars+1,which=n/4-1
   if(first)data.stars=n
   data.run=null;save();badge();sfx('win')
   const prize=first&&n%4===0,hire=!data.joined&&n===1
   shell(prize?'得到'+molds[which]+'糕模':puzzles[n-1][0]+' · 压好啦',wrap('<b>'+(hire?'要我留下来帮忙吗？':prize?'这枚糕模送给你。':'这朵印得刚刚好。')+'</b><small>'+(hire?'我会帮你留一块桂花糕，不占桃夭的袖袋。':prize?'分装单能直接套用，也能摆进小家的点心盘。':'已过 '+data.stars+' / 12 题。练习不会消耗食材。')+'</small>')+
    (prize?'<div class="ckUnlock">'+sweet(which)+'</div>':'')+
    row(button('Back','回题册'),hire?button('Hire','邀请笼仔',true):n<12?button('Next','第 '+(n+1)+' 题 ›',true):button('Plate','摆盘看看',true)))
   bind('Back',()=>book());bind('Hire',invite);bind('Next',()=>start(n+1));bind('Plate',()=>home(book))
  }
  function badge(){
   const sign=$('#ckSign')
   if(!sign)return
   sign.classList.toggle('ckHas',data.tray)
   sign.setAttribute('aria-label','笼仔的花糕套印'+(data.tray?'，托盘有一块桂花糕':''))
   sign.innerHTML=portrait()+'<b>'+(data.tray?'取糕':data.joined?'笼仔':'套印')+'</b>'
  }
  function mount(){
   const bar=$('#tools')
   if(!bar||$('#ckSign'))return
   bar.insertAdjacentHTML('beforeend','<button id="ckSign"></button>')
   $('#ckSign').onclick=()=>open()
   badge()
  }
  function plate(){return data.display?sweet(data.display-1):''}
  function home(previous=hide){
   const sel=data.display
   const sample=molds.map((m,i)=>'<button data-ck-plate="'+(i+1)+'" aria-pressed="'+(i+1===sel)+'" '+(available(i)?'':'disabled')+'>'+sweet(i)+m+(available(i)?'':' · '+(i+1)*4+'题')+'</button>').join('')
   shell('小家的点心盘','<p>'+(sel?'盘里摆着'+molds[sel-1]+'糕。':'每过四题，就有一种新糕样。')+'</p>'+
    '<div class="ckPlates">'+sample+'</div><p class="ckNote">试摆不花食材。小家伙只来闻闻香味，喂食请回菜园。</p>'+
    row(button('HomeBack','返回'),button('Clear','收起糕样'))+(mode()===7?button('Learn','去花糕套印',true):''))
   $('#ckClear').disabled=!sel
   const choose=n=>{data.display=n;save();if(mode()===7)head();home(previous)}
   bind('Clear',()=>choose(0))
   bind('HomeBack',previous);bind('Learn',()=>open(()=>home(previous)))
   for(const b of document.querySelectorAll('[data-ck-plate]'))b.onclick=()=>choose(+b.dataset.ckPlate)
  }
  // 选择期间食材留在原处。确认时再次核对小窗单号和两块糕，外送留笼始终优先。
  function ask(commit){
   const ticket=pair()
   if(!ticket)return false
   const {name,mold}=ticket
   const method=available(mold)?'用已收集的'+molds[mold]+'糕模':'客人带了'+molds[mold]+'纸样，免费试用'
   shell('这一笼怎么卖？',wrap('<b>'+name+' · '+molds[mold]+'糕两枚</b><small>'+method+'。小窗分装多赚 4 文。</small>')+
    '<div class="ckOrder">'+sweet(mold)+sweet(mold)+'</div>'+
    '<p class="ckNote">两块桂花糕，现做最多花 16 文。<br>分装交单收 24 文，整笼卖 20 文。<br>选择整笼，小窗预订单会保留。</p>'+
    row(button('Whole','整笼 20 文'),button('Split','分装 24 文',true))+'<button id="ckBack">先不合，留在盘里</button>')
   bind('Whole',()=>{hide();commit('whole')})
   bind('Split',()=>{hide();commit(ticket)})
   bind('Back',hide)
   return true
  }
  function approve(ticket){
   if(!pair()||!window.kiosk.press(ticket.id,ticket.mold)){
    note('预订已变，桂花糕留在盘里。');return false
   }
   return true
  }
  function settle({name,mold}){
   s.cakes++;pay(24);head();sfx('win')
   if(!lesson?.sold(name,true))note(name+'收下两枚'+molds[mold]+'糕 · +24 文')
  }
  return {mount,open,home,plate,portrait,pair,ask,approve,settle,joined:()=>data.joined,on:duty,setOn}
 }
})()
