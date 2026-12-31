// 堂食的接待表演与订单分离。进度仍由经营.js 保存，每桌只控制自己的客人和一只盘。
window.welcomeTables=(root,reduced)=>{
 const host=root.querySelector('#dnHost'),helper=root.querySelector('#dnHelper')
 const room=root.querySelector('.dnRoom')
 const actors=new Map(),pending=new Set(),moves=new Set()
 const aside=v=>v.node.classList.contains('side1')?'right':'left'
 const first=root.dataset.stage==='0'
 const after=(ms,fn)=>{
  const key=setTimeout(()=>{pending.delete(key);fn()},ms)
  pending.add(key)
 }
 // 正在托盘时不打断双爪动作。另一桌仍可以迎客、回礼或招呼掌柜。
 function play(el,beat,side,duration=1350){
  if(!el||!el.isConnected)return
  const prev=actors.get(el)
  if(prev?.beat==='pass'&&beat!=='pass')return
  if(prev?.beat==='cheer'&&beat==='hello')return
  if(prev?.beat==='receive'&&beat==='cheer')return
  const cue={beat}
  actors.set(el,cue)
  el.dataset.since=performance.now()
  el.dataset.toward=side
  el.dataset.welcome=beat
  after(reduced.matches?240:duration,()=>{
   if(actors.get(el)!==cue)return
   actors.delete(el)
   delete el.dataset.welcome
   delete el.dataset.toward
   delete el.dataset.since
  })
 }
 const reply=(v,beat)=>{
  const side=aside(v),node=v.node
  const answerer=beat==='thanks'&&v.runner&&helper?helper:host
  const partner=answerer===host?helper:host
  const otherSide=first?'left':side
  if(beat==='cheer'&&v.phase==='serve')return
  play(node,beat,side)
  play(answerer,beat,otherSide)
  if(partner)after(reduced.matches?0:185,()=>{
   if(!node.isConnected||node!==v.node||node.dataset.welcome!==beat)return
   play(partner,beat,partner===helper&&!first?'right':otherSide)
  })
 }
 function hello(v){
  const node=v.node
  // 临近落脚才互相招呼，打招呼不延长可接单时间。
  after(reduced.matches?0:530,()=>{
   if(node===v.node&&v.phase==='enter')reply(v,'hello')
  })
 }
 function animate(element,frames){
  const anim=element.animate(frames,{duration:2000,fill:'none'})
  moves.add(anim)
  anim.onfinish=anim.oncancel=()=>moves.delete(anim)
  return anim
 }
 const pendingTrays=new Set()
 const observer=typeof ResizeObserver==='function'&&new ResizeObserver(()=>{
  for(const reflow of pendingTrays)reflow()
 })
 if(observer)observer.observe(room)
 function pass(v){
  const node=v.node,guest=node.querySelector('.dnGuest'),dish=node.querySelector('.dnDish')
  const who=v.runner&&helper?helper:host
  const toRight=aside(v)==='right',dir=toRight?-1:1
  const toward=toRight?'right':'left'
  v.resetGreeting()
  play(node,'receive',toward,2000)
  play(who,'pass',toward,2000)
  // 两人联送时后一桌会接管自己的送餐员，不会把第一桌的盘抢走。
  const partner=who===helper?host:helper
  if(partner)play(partner,'receive',partner===helper&&!first?'right':toward)
  if(reduced.matches)return
  const runner=who===helper
  function path(){
   // 用当下桌位和爪心定位，不依赖手机长宽比。坐标以 .dnRoom 左上角为原点。
   const u=guest.offsetWidth/35.4 // 与客人、托盘共用同一绘制比例，平板画面比角色活动区宽
   const gx=guest.offsetLeft, gy=guest.offsetTop
   const sx=who.offsetLeft,sy=who.offsetTop,sw=who.offsetWidth,sh=who.offsetHeight
   const hand=guest.querySelector('.peMeal')
   const endX=gx,endY=gy-guest.offsetHeight/2+(Number(hand.dataset.palm)-315)*guest.offsetWidth/600
   // 交接处两方都握住盘沿。小店里桃夭绕出柜台，双桌时米兜从左边走过来。
   const lane=first?0:root.dataset.stage==='1'?(toRight?7:6.35):5.35
   const gap=runner?(first?15.6:14.2):(first?17.6:17.2)
   const gripX=gx+dir*(gap-lane)*u,gripY=endY-2.25*u
   const edge=runner ? .14 : .18
   const size=runner?7.8:first?11.5:10
   const dx=gripX+dir*(edge*sw+(runner?3.95:2.1)*u)-sx,dy=gripY+(runner?sh*.415:sw*.22+size*u*.5)-sy
   const pickupX=room.clientWidth*(first ? .47 : toRight ? .58 : .42)
   const pickupY=room.clientHeight*(first?.60:.55)-dish.offsetHeight/2
   const stageX=runner?(first?pickupX+11*u:pickupX-dir*7*u):sx-dir*sw*.04
   const stageY=runner?pickupY+1*u:sy-sw*.22-size*u*.5
   dish.style.setProperty('--trayWidth',runner?'125%':'138%')
   node.style.setProperty('--catch',runner?(first?'188px':'170px'):'203px')
   const actorFrames=[],dishFrames=[],guestFrames=[]
   // 杯碟与掌心各有自己的抓握点，交换时杯底和盘沿相接。计算一次即可交给浏览器合成。
   const mix=(a,b,t)=>a+(b-a)*t
   const ease=x=>{const t=Math.min(1,Math.max(x,0));return t*t*(3-2*t)}
   // 从备餐位取盘 → 两小步 → 停稳 → 客人往回收手 → 退回。两条轨迹共用同一时钟。
   for(let j=0;j<=100;j++){
    const t=j/100,pick=ease(t/.25),walk=ease((t-.25)/.35),give=ease((t-.70)/.24),back=ease((t-.79)/.21)
    const f=(t-.25)/.35
    const step=t>.25&&t<.60?Math.sin(f*Math.PI*2)**2:Math.sin(back*Math.PI)**2*.7
    const bob=-step*u*.92
    const aX=runner?stageX-sx:0,aY=runner?stageY+sh*.337-sy:0
    const x=mix(aX*pick,dx,walk)*(1-back),y=mix(aY*pick,dy,walk)*(1-back)+bob
    const shift=dir*(.8*step-1.5*walk*(1-back))
    actorFrames.push({offset:t,transform:`translate(-50%,-100%) translate(${x}px,${y}px) rotate(${shift}deg) scale(${runner?1+(.14*pick+.21*walk)*(1-back):1})`})
    const px=mix(mix(mix(pickupX,stageX,pick),gripX,walk),endX,give)
    const py=mix(mix(mix(pickupY,stageY,pick)-Math.sin(pick*Math.PI)*u,gripY,walk)+bob,endY,give)
    guestFrames.push({offset:t,transform:`translate(-50%,-100%) translateX(${-dir*lane*u*walk*(1-give)}px)`})
    const scale=mix(mix(1,size/16,pick),.694,give)
    dishFrames.push({offset:t,transform:`translate(-50%,-50%) translate(${px}px,${py}px) scale(${scale})`,opacity:1-ease((t-.795)/.05)})
   }
   return {actorFrames,guestFrames,dishFrames}
  }
  if(first&&runner)animate(host,[
   {transform:'translate(-50%,-100%)'},
   {offset:.24,transform:'translate(-76%,-100%)'},
   {offset:.57,transform:'translate(-76%,-100%)'},
   {transform:'translate(-50%,-100%)'}
  ])
  const initial=path()
  const actor=animate(who,initial.actorFrames)
  const guestMove=first?null:animate(guest,initial.guestFrames)
  const tray=animate(dish,initial.dishFrames)
  // 转屏或收起工具栏时，只重算交接坐标，不重播动画或再次结单。
  if(observer&&tray.effect?.setKeyframes){
   const reflow=()=>{
    const next=path()
    actor.effect.setKeyframes(next.actorFrames)
    guestMove?.effect.setKeyframes(next.guestFrames)
    tray.effect.setKeyframes(next.dishFrames)
   }
   pendingTrays.add(reflow)
   const done=()=>pendingTrays.delete(reflow)
   tray.addEventListener('finish',done,{once:true})
   tray.addEventListener('cancel',done,{once:true})
  }
 }
 return {hello,pass,cheer:v=>reply(v,'cheer'),thanks:v=>reply(v,'thanks'),
  destroy(){
   if(observer)observer.disconnect()
   pendingTrays.clear()
   pending.forEach(clearTimeout)
   pending.clear()
   moves.forEach(a=>a.cancel())
   moves.clear()
   actors.clear()
  }}
}

// 点心窗和早市使用同一套衣装骨骼。纸包递出后，米兜晚半拍向客人点头。
window.counterGreeting=stage=>{
 if(!stage)return
 const bunny=stage.querySelector('.kwBunny,.bzHost')
 const mouse=stage.querySelector('mipu-deckhand')?.parentElement
 const guest=stage.querySelector('.kwKid,.bzGuest')
 const serving=stage.matches('.kwPass,.giving')
 const quiet=matchMedia('(prefers-reduced-motion: reduce)')
 window.lopPose(bunny.querySelector('img'),Number(bunny.dataset.suit),'suit',true)
 let turn=0
 function respond(el,action='cheer'){
  const n=++turn
  const side=el.closest('.bzGuest')?'right':'left'
  const pose=(who,move,toward,ms)=>{
   if(!who||!stage.isConnected||n!==turn)return
   who.dataset.toward=toward
   who.dataset.since=performance.now()
   who.dataset.welcome=move
   setTimeout(()=>{
    if(n!==turn)return
    delete who.dataset.welcome;delete who.dataset.since;delete who.dataset.toward
   },quiet.matches?240:ms)
  }
  pose(bunny,action,side,1500)
  if(mouse)setTimeout(()=>pose(mouse,serving?'thanks':action,stage.matches('.kwScene')?'left':'right',1350),
    quiet.matches?0:serving?470:170)
 }
 respond(guest,serving?'offer':'hello')
 return respond
}
