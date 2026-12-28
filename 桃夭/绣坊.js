// 保存绣样和拍照时的装束编号。合照在本机还原，备份里不存图片。
;(()=>{
 const $=s=>document.querySelector(s)
 const names=['素面','叶脉','桃花','长耳兔'],people=['阿婆','小满','阿笼','阿翎']
 const slots=['cloth','apron','frame'],titles=['桌布','围裙','相框']
 const clean=(n,m)=>Number.isInteger(n)&&n>=0&&n<=m?n:0
 const read=(r,limit=3)=>({
  cloth:clean(r?.cloth,limit),apron:clean(r?.apron,limit),frame:clean(r?.frame,limit),
  gift:clean(r?.gift,limit),to:clean(r?.to,3)
 })
 function load(v){
  const thread=read(v.thread,Math.min(3,Math.floor((v.stalls?.rows?.[2]?.n||0)/4)))
  const keepsakes=Array.from({length:4},(_,k)=>{
   const t=v.keepsakes?.[k]
   if(!t||typeof t!=='object'||!Array.isArray(t.guests)||t.guests.length!==2)return null
   return {...read(t),...(k?window.tableLog.detail(t):{}),suit:clean(t.suit,31),stage:clean(t.stage,2),guests:t.guests.map(n=>clean(n,3))}
  })
  return {thread,keepsakes}
 }
 const emblem=n=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" class="sewn"><circle cx="32" cy="32" r="30" fill="#fff3cc" stroke="#b36638" stroke-width="2"/><circle cx="32" cy="32" r="26" stroke="#ce9665" stroke-width="2" stroke-dasharray="3 3" fill="none"/>'+[
  '', '<path d="M16 47Q8 13 50 12Q52 51 16 47Z" fill="#9bb760" stroke="#42785b" stroke-width="3"/><path d="M12 51L43 20M21 40l-1-10M28 34l12 1M30 31V21" fill="none" stroke="#fdf7c9" stroke-linecap="round" stroke-width="3"/>',
  Array.from({length:5},(_,i)=>'<path transform="rotate('+72*i+' 32 32)" d="M32 35Q14 17 28 10L32 14L36 10Q50 17 32 35" fill="#ffadac" stroke="#bf4763" stroke-width="2"/>').join('')+'<circle cx="32" cy="32" r="6" fill="#ffd451" stroke="#b65639" stroke-width="2"/>',
  '<path d="M20 28Q6 8 19 9Q26 8 30 26H34Q39 4 49 12Q55 17 44 28Q65 52 32 53Q0 52 20 28Z" fill="#fffaf6" stroke="#a85437" stroke-width="3"/><path d="M25 36v4M39 36v4" stroke="#7b422e" stroke-width="4" stroke-linecap="round"/><path d="M29 41h6l-3 4Z" fill="#e46c60"/>'
 ][n]+'</svg>'
 const apron=n=>n?'<span class="ndApron">'+emblem(n)+'</span>':''
 const cloth=n=>n?'<span class="ndCloth">'+emblem(n)+emblem(n)+emblem(n)+'</span>':''
 const frame=n=>n?'<span class="ndFlower">'+emblem(n)+'</span>':''
 const svgSrc=str=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(str.replace('width="100%" height="100%"','width="300" height="300"'))
 async function loadImg(src){const img=new Image();img.src=src;await img.decode();return img}
 async function tea(t,art){
  const out=document.createElement('canvas');out.width=1080;out.height=595
  const c=out.getContext('2d')
  const [room,rabbit,left,right,...badges]=await Promise.all([art['dining'+t.stage],art['suit'+t.suit],...t.guests.map(i=>svgSrc(window.portraits[i])),...[0,1,2,3].map(n=>svgSrc(emblem(n)))].map(loadImg))
  c.drawImage(room,0,0,room.width,room.height*.8,0,0,1080,595)
  c.fillStyle='#ffe9be5a';c.fillRect(0,0,1080,595)
  const put=(im,x,y,w,h=w)=>c.drawImage(im,x-w/2,y,w,h)
  put(rabbit,540,42,448,455)
  if(t.apron)put(badges[t.apron],540,374,79)
  ;[left,right].forEach((im,k)=>{
   const x=k?860:220
   c.fillStyle='#ffe1a3';c.beginPath();c.arc(x,307,166,0,Math.PI*2);c.fill()
   put(im,x,148,319)
   if(t.gift&&t.guests[k]===t.to)put(badges[t.gift],x+85,357,86)
  })
  c.fillStyle='#885038';c.fillRect(0,480,1080,115)
  c.fillStyle='#ffdfaf';c.fillRect(0,489,1080,96)
  c.textAlign='center';c.font='bold 40px serif';c.fillStyle='#83422b'
  c.fillText(people[t.guests[0]]+'  ·  春日茶会  ·  '+people[t.guests[1]],540,550)
  if(t.cloth)for(const x of [115,215,865,965])put(badges[t.cloth],x,498,74)
  return out.toDataURL('image/jpeg',.94)
 }
 window.readNeedle=load
 window.mountNeedle=({s,art,popup,save,heading,shot,sfx,head,hide})=>{
  Object.assign(s,load(s))
  const r=s.thread,cache=new Map()
  const ids=()=>s.keepsakes.flatMap((t,i)=>t?[i+5]:[])
  function ready(id){
   if(!s.keepsakes[id-5])return Promise.resolve('')
   if(!cache.has(id)){
    const t=s.keepsakes[id-5]
    cache.set(id,(id===5?tea(t,art):window.farewellPrint(t,id)).then(url=>art['photo'+id]=url).catch(e=>{cache.delete(id);throw e}))
   }
   return cache.get(id)
  }
  window.rememberPic={ids,names:['绣坊茶会','长桌饭','百家灯火','全员福照'],ready,source:id=>art['photo'+id]||''}
  function capture(id,guests,properties={},retake=false){
   if(retake&&id>5){
    delete art['photo'+id];cache.delete(id);s.keepsakes[id-5]=null
   }
   if(!s.keepsakes[id-5]){
    s.keepsakes[id-5]={...r,guests:[...guests],suit:s.suit,stage:s.mido.level,...properties}
    save()
   }
   return ready(id).then(src=>{
    document.querySelectorAll('[data-gathering="'+id+'"]').forEach(img=>img.src=src)
    return src
   })
  }
  function show(back){
   const count=Math.floor(s.stalls.rows[2].n/4),draft={...r}
   let pos=1,choice=draft.apron||Math.min(count,3),to=1
   const chip=(n,label,tag,on)=>'<button data-'+tag+'="'+n+'" aria-pressed="'+on+'">'+label+'</button>'
   function draw(give=false,msg=''){
    const live={...draft,[slots[pos]]:choice}
    popup('<section class="alSheet nd">'+heading(give?'给谁送绣扣？':'铃枝的小绣坊')+
     '<div class="ndStage" style="background-image:url('+art['dining'+s.mido.level]+')"><span>'+shot('suit'+s.suit)+apron(live.apron)+'</span><span>'+window.portraits[give?to:1]+frame(give?choice:live.frame)+'</span>'+cloth(live.cloth)+'</div>'+
     (give?'<p>第一枚'+names[choice]+'扣送出后就留给这位街坊。请到小家喝茶时，记得一起拍照。</p><div class="ndRow">'+people.map((x,i)=>chip(i,x,'recipient',i===to)).join('')+'</div><div class="buttons"><button id="ndCancel">想一想</button><button id="ndSend" class="primary">送给'+people[to]+'</button></div>':
     '<div class="ndRow">'+titles.map((x,i)=>chip(i,x,'place',i===pos)).join('')+'</div><div class="ndRow">'+names.map((x,i)=>chip(i,emblem(i)+'<small>'+x+'</small>','pattern',choice===i)).join('')+'</div>'+
     '<p role="status">'+(msg||(choice>count?'预览中 · 绣完第 '+choice*4+' 题可用':r.gift?people[r.to]+'一直戴着你送的'+names[r.gift]+'扣。':'第 4、8、12 题各赠一幅绣样。'))+'</p>'+
     '<div class="buttons"><button id="ndBack">返回</button><button class="primary" id="ndSave" '+(choice>count?'disabled':'')+'>用在'+titles[pos]+'</button></div>'+
     (r.gift?(s.keepsakes[0]?'<button class="alText" id="ndPhoto">回看茶会合照</button>':'<small>在小家请'+people[r.to]+'喝茶，一起拍合照。</small>'):choice&&choice<=count?'<button class="alText" id="ndGive">送一枚'+names[choice]+'扣 ›</button>':''))+'</section>')
    const clicks=(tag,fn)=>document.querySelectorAll('.nd [data-'+tag+']').forEach(b=>b.onclick=()=>fn(+b.dataset[tag]))
    if(give){
     clicks('recipient',i=>{to=i;draw(true)})
     $('#ndCancel').onclick=()=>draw()
     $('#ndSend').onclick=()=>{r.gift=choice;r.to=to;save();sfx('win');draw(false,'送给了'+people[to]+'！茶会上会戴来。')}
     return
    }
    clicks('place',i=>{pos=i;choice=draft[slots[pos]];draw()})
    clicks('pattern',i=>{choice=i;draw()})
    $('#ndBack').onclick=back
    $('#ndSave').onclick=()=>{r[slots[pos]]=draft[slots[pos]]=choice;save();sfx('tap');paint();draw(false,titles[pos]+'已换成'+names[choice]+'。')}
    if($('#ndGive'))$('#ndGive').onclick=()=>draw(true)
    if($('#ndPhoto'))$('#ndPhoto').onclick=()=>window.showGathering(5)
   }
   draw()
  }
  function paint(){
   document.querySelectorAll('#dnHost .ndApron,#yardBunny .ndApron,.dnTables .ndCloth,.mount .ndFlower,#ndRunner').forEach(e=>e.remove())
   for(const host of document.querySelectorAll('#dnHost,#yardBunny'))host.insertAdjacentHTML('beforeend',apron(r.apron))
   if(r.cloth)$('.dnRoom')?.insertAdjacentHTML('beforeend','<div id="ndRunner">'+cloth(r.cloth)+'</div>')
   if(r.frame)document.querySelectorAll('.mount').forEach(e=>e.insertAdjacentHTML('beforeend',frame(r.frame)))
  }
  const worn=i=>r.gift&&r.to===i?frame(r.gift):''
  function meeting(a,b){
   if(!r.gift||![a,b].includes(r.to))return
   const host=$('#page .g-pair')
   host?.children[a===r.to?0:1]?.insertAdjacentHTML('beforeend',worn(r.to))
   const button=document.createElement('button')
   button.id='ndTea';button.textContent=s.keepsakes[0]?'回看第一张茶会合照':'拍下'+people[r.to]+'的'+names[r.gift]+'扣'
   button.onclick=async()=>{button.disabled=true;await capture(5,[a,b]);if(button.isConnected)window.showGathering(5)}
   $('#teaStay').parentElement.before(button)
  }
  return {show,paint,worn,meeting,capture,frame:()=>frame(r.frame),emblem}
 }
})()
