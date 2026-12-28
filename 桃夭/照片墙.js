// 存档只记录照片编号、格位与相框。两处场景共用原图，各自布置。
window.photoStudio=({m,old,duets,remembered,gatherings,shot,panel,heading,bind,buttons,tool,main,prize,treasure,album,shop,head,save,hide,sfx})=>{
 const places={shop:'米铺',home:'小家'}
 const styles=[['榉木','#8d4829','#ffd58a'],['青瓷','#24716e','#bcf4da'],['桃花','#ae4356','#ffd0ca'],['星月','#323963','#ffd068']]
 // 新照片用 5～8 四个独立编号。原双人奇遇册仍然只有五张，奖品条件不变。
 const titles=['绣坊茶会','长桌饭','百家灯火','全员福照']
 const owned=id=>remembered(id)||gatherings().includes(id)
 const last=()=>gatherings().at(-1)??m.memories.at(-1)
 const walls=m.walls={}
 for(const k of Object.keys(places)){
  const prior=old.frames?.[k],items=old.walls?.[k]
  const cells=walls[k]=Array(6).fill(null)
  if(Array.isArray(items)){
   items.slice(0,6).forEach((v,j)=>{
    if(v&&owned(v.id)&&!cells.some(x=>x?.id===v.id))
     cells[j]={id:v.id,style:Number.isInteger(v.style)&&styles[v.style]?v.style:0}
   })
  }else if(remembered(prior))cells[1]={id:prior,style:0}
 }
 const count=k=>walls[k].filter(Boolean).length
 const label=id=>id<5?duets[id][1]:window.rememberPic?.names?.[id-5]||titles[id-5]
 // 首屏先挂上留影位置。异步生成后同时填充墙、底片和大图，存档只保留元数据。
 const pending=new Map()
 function ready(id){
  if(id<5)return Promise.resolve(ART['photo'+id])
  if(!pending.has(id)){
   const job=Promise.resolve().then(()=>window.rememberPic.source(id)||window.rememberPic.ready(id)).then(src=>{
    if(!src)throw Error('照片尚未生成')
    document.querySelectorAll('[data-gathering="'+id+'"]').forEach(img=>{if(img.getAttribute('src')!==src)img.src=src})
    return src
   }).finally(()=>pending.delete(id))
   pending.set(id,job)
  }
  return pending.get(id)
 }
 function picture(id){
  if(id<5)return shot('photo'+id,label(id))
  const src=window.rememberPic?.source?.(id)
  if(!src)ready(id).catch(()=>{})
  return '<img draggable="false" data-gathering="'+id+'" alt="'+label(id)+'" style="aspect-ratio:20/11;object-fit:contain"'+(src?' src="'+src+'"':'')+'>'
 }
 const $=q=>document.querySelector(q)
 const framed=v=>'<span class="mount wood'+v.style+'">'+picture(v.id)+window.needle.frame()+'</span>'
 function frame(k){
  if(!count(k))return k==='home'&&last()!=null?'<button class="wallPic blankWall" data-open-wall="home">＋ 照片墙</button>':''
  return '<button class="wallPic" data-wall="'+k+'" aria-label="'+places[k]+'照片墙 · '+count(k)+' 张">'+walls[k].map(v=>v?framed(v):'<span></span>').join('')+'</button>'
 }
 function negatives(id){
  const extra=gatherings()
  const old=duets.map((_,i)=>i)
  const ids=extra.length?old.filter(remembered).concat(extra):old
  const grid=extra.length?' style="display:grid;grid-template-columns:repeat('+(ids.length>8?5:4)+',minmax(0,1fr));grid-auto-rows:minmax(32px,auto)"':''
  return '<div class="negatives"'+grid+'>'+ids.map(n=>owned(n)?
   '<button data-print="'+n+'" aria-label="'+label(n)+'" aria-pressed="'+(id===n)+'">'+picture(n)+'</button>':'<span>未收录</span>').join('')+'</div>'
 }
 const exports=what=>'<div class="picOps"><button id="savePic">保存'+what+'</button><button id="sendPic">分享'+what+'</button></div><small id="picStatus" role="status"></small>'
 // 预先解码，分享按钮点击时同步生成文件，保留浏览器的用户手势。
 const images=new Map()
 function prepare(ids,render,name){
  const root=$('#picStatus'),a=$('#savePic'),b=$('#sendPic')
  a.disabled=b.disabled=true
  // 和预览使用同一枚相框绣扣。只在整墙导出时装饰相框，单张保留拍照原貌。
  const emblem=$('.wallBoard .ndFlower svg')
  const badge=emblem?new Image():null
  if(badge)badge.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(emblem.outerHTML)
  const loading=ids.map(async id=>{
   const src=await ready(id)
   if(images.get(id)?.getAttribute('src')!==src){const img=new Image();img.src=src;images.set(id,img)}
   return images.get(id).decode()
  })
  if(badge)loading.push(badge.decode())
  Promise.all(loading).then(()=>{a.disabled=b.disabled=false}).catch(()=>root.textContent='图片加载失败，请重新打开。')
  // 同一张预览只绘制一次。换位、换框或重拍会重新创建预览。
  let png
  const send=async share=>{
   try{
    root.textContent=''
    if(!png)png=render(badge).toDataURL('image/png')
    const fileName='半两米铺-'+name+'.png'
    if(window.mipuPicture){
     if(!window.mipuPicture(fileName,png,share))root.textContent='导出失败，请重试。'
     return
    }
    if(share){
     const bytes=Uint8Array.from(atob(png.split(',')[1]),ch=>ch.charCodeAt(0))
     const file=new File([bytes],fileName,{type:'image/png'})
     if(navigator.share&&navigator.canShare?.({files:[file]})){
      await navigator.share({title:name,files:[file]});return
     }
     root.textContent='请长按下方图片保存或分享，或用保存按钮下载。'
     const preview=new Image();preview.alt=name;preview.src=png;root.append(preview)
     return
    }
    const link=document.createElement('a')
    link.href=png;link.download=fileName;document.body.append(link);link.click();link.remove()
    root.textContent='请在下载中查看。若打开了图片，长按可保存。'
   }catch(e){if(e.name!=='AbortError')root.textContent='操作未完成，请重试或先保存到手机。'}
  }
  a.onclick=()=>send(false);b.onclick=()=>send(true)
 }
 function canvas(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
 }
 function print(k,badge){
  const c=canvas(1536,860)
  const g=c.createLinearGradient(0,0,0,860)
  g.addColorStop(0,k==='shop'?'#fff0cc':'#e4f5dc');g.addColorStop(1,k==='shop'?'#e9b675':'#90c9b8')
  c.fillStyle=g;c.fillRect(0,0,1536,860)
  c.textAlign='center';c.fillStyle='#673c27';c.font='bold 54px serif'
  c.fillText('半两米铺  ·  '+places[k]+'留影',768,81)
  walls[k].forEach((v,i)=>{
   const x=42+i%3*490,y=130+Math.floor(i/3)*346
   const rect=(a,b,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x+a,y+b,w,h)}
   if(!v){c.fillStyle='#ffffff80';c.font='64px serif';c.fillText('✿',x+236,y+156);return}
   const [,edge,trim]=styles[v.style]
   rect(0,9,472,310,'#68361c42');rect(0,0,472,310,edge);rect(8,8,456,294,trim);rect(13,13,446,284,'#fff6df')
   const img=images.get(v.id),scale=Math.min(432/img.naturalWidth,238/img.naturalHeight)
   const w=img.naturalWidth*scale,h=img.naturalHeight*scale
   c.drawImage(img,x+236-w/2,y+139-h/2,w,h)
   c.fillStyle=edge;c.font='bold 26px serif';c.fillText(label(v.id),x+236,y+289)
   c.font='23px serif'
   for(const side of badge?[70]:[70,402])c.fillText(['◆','❖','✿','✦'][v.style],x+side,y+289)
   if(badge)c.drawImage(badge,x+375,y+216,100,100)
  })
  return c.canvas
 }
 function photos(id,wall=false){
  if(!owned(id))return
  panel(heading(id<5?'奇遇留影':'街坊留影')+'<div class="print">'+picture(id)+'<b>'+label(id)+'</b></div>'+negatives(id)+exports('合照')+
   '<div class="hang">'+Object.keys(places).map(k=>'<button data-hang="'+k+'">'+places[k]+'照片墙 ›<small>'+count(k)+' 张 · 去布置</small></button>').join('')+'</div>'+
   (id<5?prize():'')+buttons((id<5?tool('toAlbum','回奇遇册'):'')+main('picDone',wall?'完成':'回铺务')))
  prepare([id],()=>{const img=images.get(id),c=canvas(img.naturalWidth,img.naturalHeight);c.drawImage(img,0,0);return c.canvas},label(id))
  for(const b of document.querySelectorAll('[data-print]'))b.onclick=()=>photos(+b.dataset.print,wall)
  for(const b of document.querySelectorAll('[data-hang]'))b.onclick=()=>edit(b.dataset.hang,id,wall)
  if(id<5){bind('starPrize',treasure);bind('toAlbum',album)}
  bind('picDone',()=>wall?hide():shop())
 }
 function edit(k,id,wall=false,style,notice=''){
  const cells=walls[k],from=cells.findIndex(v=>v?.id===id)
  style=style??cells[from]?.style??0
  const title=places[k]+'照片墙'
  panel(heading(title)+'<div class="wallBoard '+k+'">'+cells.map((v,i)=>
   '<button data-cell="'+i+'" aria-label="第'+(i+1)+'格 · '+(v?label(v.id):'空位')+'" aria-pressed="'+(from===i)+'">'+(v?framed(v):'<span>＋</span>')+'</button>').join('')+
   '</div><small class="wallHint" role="status">'+(notice||(from<0?'点空位挂上，点已有照片替换':'拖动照片换位，或点下方选照再点位置'))+'</small>'+
   negatives(id)+'<div class="picked"><b>'+label(id)+'</b><button id="unpin" '+(from<0?'disabled':'')+'>'+(from<0?'待挂上':'取下')+'</button></div>'+
   '<div class="moulding">'+styles.map(([name],i)=>'<button class="wood'+i+'" data-style="'+i+'" aria-pressed="'+(style===i)+'">'+name+'</button>').join('')+'</div>'+
   (count(k)?exports('整墙'):'')+buttons(tool('onePrint','看单张')+main('wallDone','完成')))
  function update(next,msg){
   save();head();sfx('tap');edit(k,next,wall,undefined,msg)
  }
  function place(to){
   if(to===from)return
   const target=cells[to]
   if(from>=0)cells[from]=target
   cells[to]={id,style}
   update(id,target?(from<0?'已替换，原照仍在相册':'已交换位置'):'已挂好 · 自动保存')
  }
  for(const b of document.querySelectorAll('[data-print]'))b.onclick=()=>edit(k,+b.dataset.print,wall)
  for(const b of document.querySelectorAll('[data-style]'))b.onclick=()=>{
   style=+b.dataset.style
   if(from<0)return edit(k,id,wall,style)
   cells[from].style=style;update(id,'已换上'+styles[style][0]+'相框')
  }
  for(const b of document.querySelectorAll('[data-cell]')){
   const n=+b.dataset.cell
   b.onclick=()=>place(n)
   if(!cells[n])continue
   let start
   b.onpointerdown=e=>{
    if(!e.isPrimary)return
    start={x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId)
   }
   b.onpointermove=e=>{
    if(!start||!e.isPrimary)return
    const dx=e.clientX-start.x,dy=e.clientY-start.y
    if(!start.drag&&Math.hypot(dx,dy)<7)return
    start.drag=true;b.classList.add('moving')
    b.firstElementChild.style.transform='translate('+dx+'px,'+dy+'px)'
   }
   b.onpointercancel=b.onlostpointercapture=()=>{start=null;b.classList.remove('moving');b.firstElementChild.style.transform=''}
   b.onpointerup=e=>{
    if(!start?.drag||!e.isPrimary)return
    const to=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]')
    b.onpointercancel()
    if(!to||to===b){edit(k,id,wall,style);return}
    const j=+to.dataset.cell
    ;[cells[j],cells[n]]=[cells[n],cells[j]]
    update(cells[j].id,'已移动 · 自动保存')
   }
  }
  bind('unpin',()=>{if(from>=0){cells[from]=null;update(id,'已取下，合照仍在相册')}})
  bind('onePrint',()=>photos(id,wall))
  bind('wallDone',()=>wall?hide():shop())
  if(count(k))prepare(cells.filter(Boolean).map(v=>v.id),badge=>print(k,badge),title)
 }
 document.addEventListener('click',e=>{
  const entry=e.target.closest?.('[data-open-wall]')
  if(entry?.isConnected&&last()!=null){
   const k=entry.dataset.openWall
   return edit(k,walls[k].find(Boolean)?.id??last(),k==='home')
  }
  const b=e.target.closest?.('[data-wall]'),k=b?.dataset.wall
  if(b?.isConnected&&walls[k]?.some(Boolean))edit(k,walls[k].find(Boolean).id,!b.closest('.shRoom'))
 })
 window.showGathering=id=>{if(gatherings().includes(id))photos(id,true)}
 window.mipuFrame=frame
 return {photos,frame,count}
}
