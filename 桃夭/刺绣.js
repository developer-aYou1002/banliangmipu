// 每道绣样用连续的绣线定义，实际解题只约束连接关系，允许反向、换序及重访针孔。
;window.stitchGame=function({root,level,save,state,onWin}){
 const titles=['第一片叶','新芽含露','嫩枝对叶','叶脉初成','三瓣春','四叶风','桃花开','桃花络','歪耳朵','兔儿灯','红领巾','花簪兔']
 const ix=level-1,palette=ix<4?['#377d58','#d9e8ad','#24634b']:ix<8?['#c04560','#ffcdc0','#9e314f']:['#aa573f','#ffddc2','#8f3e21']
 // 坐标在 280 × 280 的绷子上，正负弧度为贝塞尔控制点相对线段中点的偏移。
 function design(){
  if(level===1)return [[[98,220],[70,123],[182,56],[210,155]],'012302',[40,23,44,27,-6]]
  if(level===2)return [[[190,213],[95,187],[60,120],[105,55],[189,89],[225,160],[148,136]],'012345063',[17,19,20,14,20,27,0,5]]
  if(level===3)return [[[140,236],[140,174],[86,173],[42,114],[107,118],[165,110],[216,79],[229,149],[185,176],[140,64]],'012341567819',[2,-18,-10,16,-10,-14,-8,15,11,7,0]]
  if(level===4)return [[[140,237],[140,178],[140,115],[140,40],[71,91],[69,162],[208,91],[211,162]],'05436701426123',[17,18,12,14,16,18,0,10,-4,-4,10,0,0]]
  if(level<=8){
   const count=[3,4,5,5][level-5],points=[[140,140]],route=[0],curves=[],tips=[]
   const point=(angle,r)=>[140+Math.sin(angle)*r,140-Math.cos(angle)*r]
   for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count+(level===6?Math.PI/4:0),j=points.length
    points.push(point(a-.46,63),point(a,97))
    route.push(j,j+1);curves.push(11,20)
    if(count<5){points.push(point(a+.46,63));route.push(j+2);curves.push(20,11)}
    else curves.push(45)
    route.push(0);tips.push(j+1)
   }
   if(level===8){
    // 在桃花的五个瓣尖之间绣一圈花边，弧线外绕以免和针路混淆。
    route.splice(3,0,...tips.slice(1),tips[0]);curves.splice(2,0,...tips.map(()=>59))
   }
   return [points,route,curves]
  }
  if(level===9)return [[[140,213],[55,174],[95,118],[53,87],[128,100],[157,42],[187,107],[226,176]],'012345670',[33,26,19,55,29,40,27,34]]
  if(level===10)return [[[140,198],[55,174],[80,115],[77,52],[140,106],[187,48],[201,113],[226,176],[140,238]],'0123456708',[30,20,37,43,29,40,20,29,0]]
  if(level===11)return [[[140,185],[57,157],[91,110],[72,63],[140,96],[183,45],[192,106],[222,157],[88,208],[191,208],[135,236]],'0123456708A90',[18,12,34,39,34,37,14,19,16,10,14,-8,0]]
  return [[[140,190],[55,166],[82,114],[87,48],[139,106],[177,57],[184,113],[226,164],[231,119],[219,77],[95,215],[140,235],[185,215]],'012345689670ABC0',[25,18,36,42,36,14,-13,-12,-15,21,26,16,15,15,16]]
 }
 const [points,trail,offsets]=design()
 const path=typeof trail==='string'?Array.from(trail,c=>parseInt(c,16)):trail
 const edges=path.slice(1).map((q,i)=>{
  const p=path[i],[x,y]=points[p],[a,b]=points[q],k=(offsets[i]||0)/Math.hypot(a-x,b-y)
  return {p,q,d:'M'+x+' '+y+'Q'+((x+a)/2+(b-y)*k)+' '+((y+b)/2-(a-x)*k)+' '+a+' '+b}
 })
 const starts=path[0],link=(a,b)=>edges.findIndex(e=>(e.p===a&&e.q===b)||(e.p===b&&e.q===a))
 let line=[starts],won=false,hint=-1
 const now=()=>line[line.length-1]
 const used=()=>line.slice(1).map((n,j)=>link(line[j],n))
 const valid=i=>Number.isInteger(i)&&i>=0&&i<points.length&&link(now(),i)!==-1&&!used().includes(link(now(),i))
 if(Array.isArray(state?.line)&&state.line[0]===starts&&state.line.length<=edges.length){
  for(const i of state.line.slice(1)){if(!valid(i))break;line.push(i)}
 }
 root.innerHTML='<section class="threadGame" style="--stColor:'+palette[0]+';--stSoft:'+palette[1]+';--stDark:'+palette[2]+'"><div class="threadTop">'+titles[ix]+'<span></span></div><div class="threadHoop"><svg viewBox="0 0 280 280" aria-hidden="true"></svg>'+points.map(([x,y],i)=>'<button type="button" data-hole="'+i+'" aria-label="针孔 '+(i+1)+'" style="left:'+x/2.8+'%;top:'+y/2.8+'%"></button>').join('')+'</div><div role="status" class="threadNote"></div><div class="threadActions"><button type="button">退一针</button><button type="button">提示</button><button type="button">重绣</button></div></section>'
 const box=root.firstElementChild,board=box.querySelector('.threadHoop'),holes=Array.from(board.querySelectorAll('button')),note=box.querySelector('.threadNote'),art=board.querySelector('svg')
 const [undo,coach,reset]=box.querySelectorAll('.threadActions button')
 // 已用边恰好构成从起点出发的一条线。余边可由当前位置走完，当且仅当都还与当前位置连通。
 function canFinish(seq){
  const taken=seq.slice(1).map((n,i)=>link(seq[i],n))
  const todo=edges.filter((e,i)=>!taken.includes(i)),seen=new Set([seq[seq.length-1]])
  for(const v of seen)for(const {p,q} of todo)if(p===v||q===v)seen.add(p===v?q:p)
  return todo.every(({p})=>seen.has(p))
 }
 function draw(message=''){
  const thread=used(),end=now(),next=holes.map((h,i)=>i).filter(valid)
  art.innerHTML=edges.map(({d},i)=>'<path fill="none" class="'+(thread.includes(i)?'stSewn':'stOpen')+'" d="'+d+'"/>').join('')+
    (ix>=8?'<g stroke="#78452e" stroke-linecap="round" stroke-width="4" fill="none"><path d="M95 142v2m86-2v2m-52 7q5 8 11 0 5 8 11 0"/></g>':'')
  holes.forEach((h,i)=>{
   const active=i===end
   h.className=active?'stHere':i===hint?'stGuide':next.includes(i)?'stNear':line.includes(i)?'stPast':''
   h.textContent=active?(won?'✓':line.length===1?'起':'针'):i===hint?'点':''
   h.setAttribute('aria-label','针孔 '+(i+1)+(active?'，当前':next.includes(i)?'，可连接':''))
   h.setAttribute('aria-pressed',String(active))
  })
  board.classList.toggle('stWon',won)
  box.querySelector('.threadTop span').textContent=thread.length+' / '+edges.length+' 针'
  undo.disabled=reset.disabled=won||line.length===1;coach.disabled=won
  note.textContent=message||(won?'收针，绣好了！':!canFinish(line)?'有一段线被隔开了，试试退一针。':line.length===1?'从「起」出发，点相邻亮孔。每线一次。':'沿虚线继续，走过的孔可以再经过。')
 }
 function step(i){
  if(won)return
  if(now()===i){note.textContent='针在这里，沿虚线点下一个亮孔。';return}
  if(!valid(i)){note.textContent=link(now(),i)<0?'先点有虚线相连的亮孔。':'这段绣过了，试试另一条虚线。';return}
  hint=-1;line.push(i)
  won=line.length===edges.length+1
  draw()
  if(won)setTimeout(()=>{if(box.isConnected)onWin()},matchMedia('(prefers-reduced-motion:reduce)').matches?150:670)
  else save({line:line.slice()})
 }
 holes.forEach((h,i)=>h.onclick=()=>step(i))
 function back(all){
  if(won)return
  line=all?[starts]:line.slice(0,Math.max(1,line.length-1));hint=-1
  save({line:line.slice()});draw()
 }
 undo.onclick=()=>back(false);reset.onclick=()=>back(true)
 coach.onclick=()=>{
  if(won)return
  hint=holes.findIndex((_,i)=>valid(i)&&canFinish([...line,i]))
  draw(hint<0?'余线不通，先退一针。':'金色的孔可以接着绣。')
 }
 draw()
}
