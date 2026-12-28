// 三位客人的点心、桂花碟、荷叶依次占据的格号。0～8 按行编号。
// 口味位 1 为桂花，2 为荷叶。最后一栏为固定的物品编号。
;window.steamGame=function({root,level,save,state,onWin}){
 const puzzles=[
  ['0138','011'],['0136','110'],['0641','010'],['0382','111'],
  ['04216','220'],['02458','120'],['02431','212'],['40276','021'],
  ['01473','310','3'],['50236','321','0'],['10325','032','34'],['50271','331','04']
 ]
 const [start,tastes,locks='']=puzzles[level-1]||puzzles[0]
 const letters=str=>Array.from(str,Number)
 const first=letters(start),want=letters(tastes),fixed=letters(locks),lotus=first.length===5
 const valid=a=>Array.isArray(a)&&a.length===first.length&&new Set(a).size===a.length&&a.every(i=>Number.isInteger(i)&&i>=0&&i<9)&&fixed.every(i=>a[i]===first[i])
 let pos=valid(state?.pos)?state.pos.slice():first.slice(),sel=-1,drag=null,hint=-1,won=false
 const guests=['阿笼','小满','栗栗'],food=['白馒头','桃包','金馒头','桂花碟','荷叶'],taste=['原味','桂花','荷香','双香']
 const drawing=[
  '<path fill="#fff4d3" d="M6 34C5 16 17 9 31 9s25 9 25 25C56 50 43 52 31 52S6 50 6 34Z"/><path fill="#fffdfa" stroke="none" d="M9 32C13 1 53 8 53 32q-23 24-44 0"/><path stroke="#dea464" fill="none" d="M17 23q2-6 7-7m0 9q2-7 8-10m0 10 6-7"/>',
  '<path fill="#ffadad" d="M31 3C31 13 6 12 7 35 7 48 17 53 30 53s25-6 25-19C55 15 40 13 31 3Z"/><path fill="#ffe7be" stroke="none" d="M9 34q24-11 44 0Q48 52 31 51T9 34"/><path fill="none" d="M25 17q-6 3-8 9" stroke="white"/><path fill="#8cc073" d="M22 51Q1 53 3 37q15 0 19 14m14 1q6-13 21-14-2 16-21 14Z"/>',
  '<path fill="#ffcf65" d="M6 37C6 23 15 14 30 11Q55 11 56 36 55 52 31 52T6 37"/><path fill="#ffe791" d="M31 10Q11 0 14 17q9 6 17-1 6 8 15 2 4-13-15-8Z"/><ellipse fill="#fff9d4" stroke="none" cx="17" cy="24" rx="4" ry="2"/>',
  '<ellipse fill="#eea451" cx="31" cy="40" rx="25" ry="12"/><ellipse fill="#fff6d9" cx="31" cy="35" rx="26" ry="14"/><path fill="#f6a328" d="M31 12C25-3 5 11 16 23 3 22 6 42 21 35 16 48 43 50 39 35 54 42 60 21 45 22 56 11 38 0 31 12Z"/><circle cx="31" cy="25" r="7" fill="#fff0a2"/>',
  '<path stroke="#456334" fill="#94ca71" d="M52 17C37-2 4 9 5 30 3 56 52 61 56 34L33 30Z"/><path stroke="#4f843e" fill="none" d="M47 43 31 30 24 11m12 40-5-21-19 12m5-25 14 13L8 29m30-18-7 19 19-14"/><circle stroke="#fff" fill="#c5fdf3" cx="20" cy="23" r="4"/>'
 ]
 const pic=i=>'<svg viewBox="0 0 62 60" aria-hidden="true" fill="#733713" stroke="#753a1d" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">'+drawing[i]+(i<3?'<path d="M23 33v2m15-2v2m-11 2q3 4 6 0" fill="none"/><path stroke="#f69481" stroke-width="4" d="M17 37h2m22 0h2"/>':'')+'</svg>'
 const distance=(a,b)=>(a%3-b%3)**2+((a/3|0)-(b/3|0))**2
 const scent=(i,a)=>+(distance(i,a[3])===1)+(lotus&&distance(i,a[4])===2?2:0)
 const done=a=>want.every((n,i)=>scent(a[i],a)===n)
 const intro=()=>level===1?'先点右下桂花碟，再点正中间。':level===5?'荷叶给斜角添香，原味要避开两种香。':fixed.length?'两香重叠是双香，红钉格不能动。':'点中再换位，也能直接拖动。'
 root.innerHTML='<section class="sgPot"><div class="sgOrders">'+guests.map((g,i)=>'<div>'+pic(i)+'<b>'+g+'</b><span>'+taste[want[i]]+'</span></div>').join('')+'</div><div class="sgTray">'+Array.from({length:9},(_,i)=>'<button type="button" data-cell="'+i+'"></button>').join('')+'</div><div class="sgSpices"><span>桂花 ＋ 上下左右</span>'+(lotus?'<span>荷叶 × 四个斜角</span>':'<span>无香为原味</span>')+'</div><div class="sgMsg" role="status"></div><div class="sgActs"><button type="button">重摆</button><button type="button">提示</button><button type="button">开蒸</button></div></section>'
 const box=root.firstElementChild,grid=box.querySelector('.sgTray'),msg=box.querySelector('.sgMsg'),[reset,coach,ok]=box.querySelectorAll('.sgActs button')
 const tile=i=>['左上','上方','右上','左边','中间','右边','左下','下方','右下'][i]
 const announce=s=>{msg.textContent=s}
 function paint(a=pos,note=''){
  Array.from(grid.children).forEach((el,j)=>{
   const i=a.indexOf(j),lock=fixed.includes(i),f=i<3?scent(j,a):0
   el.className='sgS'+f+(lock?' sgPin':'')+(i>=0&&sel===i?' sgSel':'')+(hint===j?' sgHint':'')
   el.innerHTML=(i<0?'':pic(i))+(f?'<span>'+['','桂','荷','双'][f]+'</span>':'')
   el.setAttribute('aria-label',tile(j)+'，'+(i<0?'空':food[i])+(i<3?'，'+taste[f]:'')+(lock?'，固定':''))
   el.setAttribute('aria-pressed',String(i>=0&&sel===i))
  })
  want.forEach((n,i)=>{
   const card=box.querySelector('.sgOrders').children[i],match=scent(a[i],a)===n
   card.classList.toggle('sgDone',match)
   card.lastElementChild.textContent=taste[n]+(match?' ✓':'')
   card.setAttribute('aria-label',guests[i]+'的'+food[i]+'想要'+taste[n]+'，现在是'+taste[scent(a[i],a)])
  })
  ok.classList.toggle('sgGo',done(a))
  announce(done(a)?'三位都满意啦，点「开蒸」！':note||intro())
 }
 function swap(i,j){
  const a=pos.slice(),other=a.indexOf(j)
  if(other>=0)a[other]=pos[i]
  a[i]=j
  return a
 }
 function tap(j){
  if(won)return
  const i=pos.indexOf(j)
  if(fixed.includes(i))return announce('有钉子，试着移动别的点心。')
  if(sel<0&&i<0)return announce('先选点心或香碟，再点这里。')
  hint=-1
  if(sel<0){sel=i;return paint(pos,level===1&&i===3&&pos.join('')===start?'点正中间，看看谁能沾上桂花香。':'已选'+food[i]+'，点另一格换位。')}
  if(sel!==i){pos=swap(sel,j);save({pos:pos.slice()})}
  sel=-1;paint(pos,'看客签上的勾，还差谁的口味？')
 }
 // 穷举至多 15120 种摆法，找最接近当前摆法的一个解。提示只挪一件。
 coach.onclick=()=>{
  if(won||done(pos))return
  let closest,score=10
  function solve(a,cost){
   if(cost>=score)return
   const i=a.length
   if(i===pos.length){if(done(a)){score=cost;closest=a}return}
   for(let j=0;j<9;j++){
    if((fixed.includes(i)&&j!==first[i])||a.includes(j))continue
    solve([...a,j],cost+(pos[i]!==j))
   }
  }
  solve([],0)
  const i=pos.findIndex((n,k)=>closest[k]!==n)
  sel=i;hint=closest[i]
  paint(pos,'已选'+food[i]+'，点'+tile(hint)+'的虚线格。')
 }
 reset.onclick=()=>{if(!won){pos=first.slice();sel=hint=-1;save({pos:pos.slice()});paint()}}
 ok.onclick=()=>{
  if(won)return
  if(!done(pos)){
   const i=want.findIndex((v,j)=>v!==scent(pos[j],pos))
   return announce(guests[i]+'要'+taste[want[i]]+'，'+food[i]+'现在是'+taste[scent(pos[i],pos)]+'。')
  }
  won=true;sel=hint=-1;paint();box.classList.add('sgServe')
  announce('揭盖啦！一人一只，趁热吃。')
  ;[...grid.children].forEach((el,j)=>{
   const k=pos.indexOf(j)
   if(k<0||k>=3)return
   const from=el.getBoundingClientRect(),to=box.querySelector('.sgOrders').children[k].getBoundingClientRect()
   el.style.setProperty('--sx',to.x+to.width/2-from.x-from.width/2+'px')
   el.style.setProperty('--sy',to.y+to.height/2-from.y-from.height/2+'px')
   el.classList.add('sgPlate')
  })
  setTimeout(()=>{if(box.isConnected)onWin()},matchMedia('(prefers-reduced-motion:reduce)').matches?150:670)
 }
 const at=e=>{
  const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]')
  return cell&&grid.contains(cell)?Number(cell.dataset.cell):-1
 }
 grid.onpointerdown=e=>{
  const j=at(e),i=pos.indexOf(j)
  if(won||!e.isPrimary||e.button!==0||i<0||fixed.includes(i))return
  drag={id:e.pointerId,i,x:e.clientX,y:e.clientY,over:j,held:false}
  grid.setPointerCapture(e.pointerId)
 }
 grid.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id||won)return
  if(!drag.held&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return
  drag.held=true
  const j=at(e);if(j===drag.over)return
  drag.over=j;hint=-1;sel=drag.i
  if(j<0||fixed.includes(pos.indexOf(j)))paint(pos,'松开取消换位。')
  else paint(swap(sel,j),'松开就摆好啦。')
 }
 grid.onpointercancel=()=>{drag=null;sel=hint=-1;paint()}
 grid.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const {held,i}=drag,j=at(e);drag=null
  if(!held){tap(pos[i]);return}
  if(j<0||fixed.includes(pos.indexOf(j))){sel=-1;paint();return}
  sel=i;tap(j)
 }
 grid.onclick=e=>{
  const el=e.target.closest('[data-cell]')
  if(!el)return
  const j=Number(el.dataset.cell),i=pos.indexOf(j)
  if(!e.detail||i<0||fixed.includes(i))tap(j)
 }
 paint(pos,done(pos)?'':pos.join('')===start?intro():'接着摆，三张客签都打勾就能开蒸。')
}
