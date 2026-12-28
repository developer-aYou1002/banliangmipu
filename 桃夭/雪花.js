// 份量以勺为单位。轻点刨冰添一勺，长按连刨，松开还落一勺余雪。
;window.iceGame=function({root,level,slow,onWin,save,state}){
 const flavours=[
  ['甜米','#fff2bd','#edb659','#9b5c08'],
  ['翠叶','#dcf7b6','#84c98f','#266644'],
  ['紫薯','#f5d7ff','#c084cd','#80418e']
 ]
 const recipes=[
  ['0',[4]],['1',[6]],['2',[5]],['0',[8]],
  ['01',[3,5]],['21',[6,3]],['02',[4,7]],['12',[7,5]],
  ['012',[3,4,4]],['120',[5,3,6]],['201',[6,5,4]],['210',[5,6,5]]
 ]
 const [colors,portions]=recipes[level-1]||recipes[0]
 const total=portions.reduce((a,b)=>a+b),unit=137/(total+3)
 let index=Number.isInteger(state?.index)&&state.index>=0&&state.index<portions.length?state.index:0
 let height=Number.isInteger(state?.height)&&state.height>=0&&state.height<=portions[index]+3?state.height:0
 let hold=null,won=false
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
 root.innerHTML='<section class="iceSnow"><div class="iceOrder"></div><div class="iceArt"></div><div class="iceMsg" role="status"></div><div class="iceTools"><button type="button">刮平 −1</button><button type="button" class="iceShave">按住刨冰</button><button type="button">添一勺</button></div><button type="button" class="iceNext"></button></section>'
 const box=root.firstElementChild,art=box.querySelector('.iceArt'),msg=box.querySelector('.iceMsg')
 const [minus,shave,plus,ok]=box.querySelectorAll('button')
 const goal=()=>portions[index]
 const layer=(idx,n,base)=>{
  const top=base-n*unit,[,light,dark]=flavours[colors[idx]]
  if(!n)return ''
  const y=top.toFixed(1),b=base.toFixed(1),low=Math.min(4,n*unit*.4)
  let chips=''
  for(let j=0;j<n;j++){
   for(let k=0;k<5;k++){
    const x=51+k*32+((j+1)*(k+3)*13)%19,l=base-(j+.28)*unit
    chips+='<path d="M'+x+' '+l+'l3 -3 2 3-3 1Z" fill="#fff" opacity=".75"/>'
   }
  }
  return '<path d="M43 '+b+'h168V'+y+'H43Z" fill="'+dark+'"/><path d="M43 '+y+'h168v'+low+'q-7 6-14 1t-14 2-14 -2-14 0-14 1-14 0-14 -1-14 1-14 0-14 0-14 0-14 -1Z" fill="'+light+'"/>'+chips
 }
 function paint(){
  const target=goal(),diff=target-height,base=161-portions.slice(0,index).reduce((a,b)=>a+b,0)*unit
  const line=base-unit*target,y=base-unit*height
  const flavour=flavours[colors[index]],jammed=height>=target+3,ready=diff===0&&!hold
  box.querySelector('.iceOrder').innerHTML=portions.map((n,i)=>{
   const [taste,light,,ink]=flavours[colors[i]]
   const style='--milk:'+light+';--jam:'+ink
   return '<div style="'+style+'" class="'+(i===index?'iceNow':'')+'">'+taste+' '+(i<index?'✓':(i===index?height+'/':'')+n+' 勺')+'</div>'
  }).join('')
  let layers='',b=161,ticks=''
  for(let i=0;i<=index;i++){
   const fill=i<index?portions[i]:height
   layers+=layer(i,fill,b)
   b-=unit*fill
  }
  for(let k=0;k<=target+3;k++)ticks+='<path d="M222 '+(base-unit*k)+'h'+(k%2?6:10)+'" stroke="#55968b" stroke-width="1.4"/>'
  const topper=(won||ready&&index===portions.length-1)?'<g transform="translate(128 '+y+')"><path d="M0-7Q2-23 15-26" stroke="#823824" fill="none" stroke-width="3"/><path d="M4-18q-5-10-16-7 0 10 16 7" fill="#87be67" stroke="#467547" stroke-width="1.5"/><circle cy="-7" r="10" fill="#fa5b51" stroke="#a63829" stroke-width="2"/><circle cx="-3" cy="-11" r="3" fill="#ffeedd"/></g>':''
  art.innerHTML='<svg aria-hidden="true" viewBox="0 0 265 205"><defs><clipPath id="iceCupClip"><path d="M46 20H208L192 145Q190 161 170 161H84Q65 161 62 145Z"/></clipPath></defs>'+
   '<ellipse fill="#619c8e" opacity=".23" cx="127" cy="188" rx="87" ry="10"/>'+
   '<g stroke="#49837c" stroke-width="2.4" fill="#d5f2e6"><path d="M113 160Q122 176 85 180C70 182 65 192 127 192S182 182 169 180Q133 176 141 160Z"/><path d="M46 20H208L192 145Q190 161 170 161H84Q65 161 62 145Z"/><rect x="39" y="14" width="176" height="11" rx="5" fill="#e5ffff"/></g>'+
   '<g clip-path="url(#iceCupClip)">'+layers+'<path d="M70 25 86 154m83 0 17-129" stroke-width="9" stroke="#fff" opacity=".27"/></g>'+
   '<path d="M48 26 63 145Q66 161 84 161H170Q190 161 192 145L207 26" fill="none" stroke="#49837c" stroke-width="2.4"/>'+
   '<path d="M57 29 70 136" stroke="#fff" opacity=".7" stroke-width="4" stroke-linecap="round"/>'+ticks+
   '<g fill="'+(ready?'#27734f':'#b4502f')+'"><path d="M40 '+line+'h192" stroke="currentColor" color="'+(ready?'#27734f':'#b4502f')+'" stroke-width="2.3" stroke-dasharray="6 4"/><path d="M238 '+line+'l12-6v12Z"/><path d="M15 '+line+'l-12-6v12Z"/><text x="26" y="'+(line+4)+'" text-anchor="middle" font-size="13">线</text></g>'+
   topper+'</svg>'
  box.classList.toggle('iceFalling',!!hold)
  minus.disabled=won||height===0||!!hold
  plus.disabled=won||jammed||!!hold
  ok.textContent=index+1===portions.length?'端给客人':'铺下一层'
  ok.classList.toggle('iceReady',ready)
  msg.textContent=won?'开吃啦！':hold?'提前松开，余雪还会落一勺。':ready?flavour[0]+'正好，点「'+ok.textContent+'」。':diff<0?'高了 '+(-diff)+' 勺，点「刮平」修一修。':height===0?'刨到虚线，松手还会落一勺。':'还差 '+diff+' 勺，轻点「添一勺」补齐。'
 }
 function change(by){
  if(won)return
  height=Math.max(0,Math.min(goal()+3,height+by))
  save({index,height})
  paint()
 }
 const stop=(cancel=false)=>{
  if(!hold)return
  const last=hold
  hold=null;clearTimeout(last.timer)
  if(cancel)paint()
  else change(1)
 }
 function inactive(){return !box.isConnected||box.closest('dialog:not([open])')||document.hidden}
 function start(id){
  if(won||hold)return
  if(height>=goal()+3){msg.textContent='杯子满啦，先刮平。';return}
  hold={id}
  const drop=()=>{
   if(!hold)return
   if(inactive())return stop(true)
   change(1)
   if(height>=goal()+3)return stop(true)
   hold.timer=setTimeout(drop,(slow?510:278)-(level>8?50:0))
  }
  hold.timer=setTimeout(drop,slow?590:360)
  paint()
 }
 // 手指滑出仍能停下。后台或弹窗收起即中止，不会偷偷补上余雪。
 shave.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  shave.setPointerCapture(e.pointerId);start(e.pointerId)
 }
 shave.onpointerup=e=>{if(hold?.id===e.pointerId)stop(inactive())}
 shave.onpointercancel=shave.onlostpointercapture=e=>{if(hold?.id===e.pointerId)stop(true)}
 shave.oncontextmenu=e=>e.preventDefault()
 shave.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)start('key')}}
 shave.onkeyup=e=>{if(hold?.id==='key'&&(e.key===' '||e.key==='Enter')){e.preventDefault();stop(inactive())}}
 shave.onblur=()=>stop(true)
 shave.onclick=e=>{if(!e.detail&&!hold)change(1)}
 minus.onclick=()=>change(-1);plus.onclick=()=>change(1)
 ok.onclick=()=>{
  if(won||hold)return
  if(height!==goal()){
   msg.textContent=height<goal()?'还需 '+(goal()-height)+' 勺才到线。':'先刮掉 '+(height-goal())+' 勺。'
   return
  }
  if(index<portions.length-1){index++;height=0;change(0);return}
  won=true;paint()
  box.classList.add('iceServed')
  setTimeout(()=>{if(box.isConnected)onWin()},reduce?120:560)
 }
 const abort=()=>{if(document.hidden)stop(true)}
 const leave=()=>stop(true)
 const observer=new MutationObserver(()=>{
  if(inactive())stop(true)
  if(!box.isConnected){
   observer.disconnect();window.removeEventListener('pagehide',leave)
   document.removeEventListener('visibilitychange',abort)
  }
 })
 const dialog=box.closest('dialog')
 observer.observe(dialog||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
 window.addEventListener('pagehide',leave)
 document.addEventListener('visibilitychange',abort)
 paint()
}
