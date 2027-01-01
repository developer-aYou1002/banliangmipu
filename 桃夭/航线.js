// 航线首位为出发点，再按单列出取、送码头。断桥和单向水闸用两个相邻码头表示。
;window.riverGame=function({root,level,slow,onWin,save,state,cargo='',destination='花铺'}){
 const charts=[
  ['638','45 58'],['026','34'],['865','78 34'],
  ['63875','45 14'],['02738','34 58'],['85306','14 67'],
  ['14326','34 45 78'],['37062','03 14 45'],
  ['63028','34','41 52'],['78520','01','43 58 74'],
  ['23168','47','45 14 78 30'],['42860','34 25','10 41 58 67']
 ]
 const [wharfs,closed='',gates='']=charts[level-1]||charts[0]
 const [start,a,b,c,d]=Array.from(wharfs,Number)
 const pair=c!=null,fish=!pair&&cargo==='fish'
 const jobs=pair?[[a,b],[c,d]]:[[a,b]]
 const key=(p,q)=>''+p+q,reverse=code=>code[1]+code[0]
 const channels='01 12 34 45 67 78 03 36 14 47 25 58'.split(' ').filter(code=>!closed.includes(code))
 const allowed=(p,q)=>channels.some(code=>code===key(p,q)||reverse(code)===key(p,q))&&!gates.includes(key(q,p))
 const advance=(st,i)=>jobs.map(([from,to],j)=>st[j]+(st[j]===0&&from===i||st[j]===1&&to===i?1:0))
 const empty=()=>jobs.map(()=>0)
 const ready=st=>st.every(v=>v===2)
 // 每个搜索状态同时记船位和两单各自的取送情况，取货可交错，不锁死取送次序。
 function solve(at,st){
  const seen=new Set(),queue=[{p:at,s:st,path:[]}]
  for(const {p,s,path} of queue){
   if(ready(s))return path
   const id=[p,...s].join('')
   if(seen.has(id))continue
   seen.add(id)
   for(let q=0;q<9;q++)if(allowed(p,q))queue.push({p:q,s:advance(s,q),path:[...path,q]})
  }
  return null
 }
 const best=solve(start,empty())
 const limit=best.length+(level<=2||level===4?1:0)
 const titles=['柳堤','月门','塔湾','桥西','石桥','桥东','小渡','南埠','归船']
 titles[start]='码头';titles[a]=fish?'鱼篓':'米铺';titles[b]=fish?'荷塘':destination
 if(pair){titles[c]='鱼篓';titles[d]='荷塘'}
 const spots=[[43,42],[146,36],[253,43],[49,113],[154,114],[249,122],[40,195],[143,198],[258,191]]
 const active=path=>path[path.length-1]
 const cargoStatus=p=>p.slice(1).reduce(advance,empty())
 const path=[start]
 let sailing=false,hint=-1
 if(Array.isArray(state?.path)&&state.path.length<=limit+1&&state.path[0]===start){
  for(const q of state.path.slice(1)){
   if(!Number.isInteger(q)||q<0||q>8||!allowed(active(path),q)||ready(cargoStatus(path)))break
   path.push(q)
  }
 }
 const midpoint=(p,q)=>spots[p].map((v,j)=>(v+spots[q][j])/2)
 const segment=(p,q)=>'M'+spots[p]+'L'+spots[q]
 const stroke=(width,color)=>'<g fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round">'+channels.map(code=>'<path d="'+segment(...code)+'"/>').join('')+'</g>'
 const gate=code=>{
  const [p,q]=code,[x,y]=midpoint(p,q),[x0,y0]=spots[p],[x1,y1]=spots[q]
  return '<g transform="translate('+x+','+y+') rotate('+Math.atan2(y1-y0,x1-x0)*180/Math.PI+')"><path d="M-9-4H0V-10L12 0 0 10V4H-9Z" fill="#bf4629" stroke="#fff4d6" stroke-width="1.8"/></g>'
 }
 const tree=(x,y,r)=>'<g transform="translate('+x+','+y+') scale('+r+')" stroke="#4c885b" stroke-width="1.5"><path d="M-3 14V3H4V14Z" fill="#dc9d4d"/><path d="M-5 7C-16 5-14-4-9-7-10-16 6-17 8-7 17-5 13 8 4 7Z" fill="#8acb7e"/><path d="M-6-6q1-4 5-4" stroke="#e7f991" stroke-width="3" stroke-linecap="round" fill="none"/></g>'
 const landscape='<rect width="300" height="230" fill="#f7e5af"/>'+
  [[88,76,.85],[109,70,.63],[196,75,.8],[213,83,.63],[81,158,.76],[98,153,.62],[193,161,.67],[207,154,.96]].map(a=>tree(...a)).join('')+
  '<g fill="none" stroke="#bd9e5e" stroke-dasharray="2 5" stroke-width="2"><path d="M17 25H282V209H17Z"/></g>'+
  stroke(29,'#b89956')+stroke(25,'#fff6c6')+stroke(20,'#4da4a0')+stroke(15,'#7fd4cb')
 const getLeft=i=>spots[i][0]/3+'%',getTop=i=>spots[i][1]/2.3+'%'
 const boat='<svg viewBox="0 0 54 32" aria-hidden="true"><path d="M3 18Q25 23 51 17L43 28H12Z" stroke="#853f18" stroke-width="2" fill="#d17e37"/><path d="M10 20V9Q12 0 26 3 39 2 42 10V20Z" stroke="#813711" stroke-width="2" fill="#ffda84"/><path d="M29 19V11Q31 2 37 6 41 8 42 14V19Z" fill="#8e451e"/><path stroke="#be7732" stroke-width="2" d="M20 4Q15 10 17 19m10-15q-5 5-4 15"/><path stroke="#784425" stroke-width="2" d="M46 25 51 5"/><path d="M50 6 41 8 49 12Z" fill="#cf3c2c"/></svg>'
 const names=jobs.map(([f,t])=>titles[f]+' → '+titles[t])
 const gateArt=gates?gates.split(' ').map(gate).join(''):''
 const dots=spots.map((xy,i)=>'<button type="button" data-pier="'+i+'" style="left:'+getLeft(i)+';top:'+getTop(i)+'">'+titles[i]+'</button>').join('')
 root.innerHTML='<section class="rvDeck"><div class="rvTop"></div><div class="rvMap"><svg viewBox="0 0 300 230" class="rvArt" aria-hidden="true">'+landscape+'<g class="rvPlan"></g>'+gateArt+'</svg>'+dots+'<div class="rvBoat">'+boat+'</div></div><div class="rvUnits"></div><div class="rvNote" role="status"></div><div class="rvBar"><button type="button">退一步</button><button type="button">问浮浮</button><button type="button" class="rvGo">开船送达</button></div></section>'
 const box=root.firstElementChild,get=sel=>box.querySelector(sel),board=get('.rvMap'),note=get('.rvNote'),skiff=get('.rvBoat')
 const buttons=Array.from(board.querySelectorAll('button')),[undo,guide,go]=box.querySelectorAll('.rvBar button')
 const move=i=>{skiff.style.left=getLeft(i);skiff.style.top=getTop(i)}
 const steps=()=>limit-path.length+1
 function advice(){
  const solution=solve(active(path),cargoStatus(path))
  return solution&&solution.length<=steps()?solution[0]:-1
 }
 function paint(message=''){
  const cur=active(path),st=cargoStatus(path),full=ready(st),next=advice()
  move(cur)
  buttons.forEach((el,j)=>{
   const can=allowed(cur,j)&&!full&&steps()>0
   const from=jobs.findIndex(v=>v[0]===j),to=jobs.findIndex(v=>v[1]===j)
   el.className=(from>=0?'rvPick':to>=0?'rvDrop':'')+(cur===j?' rvHere':can?' rvReach':'')+(hint===j?' rvGuide':'')
   el.setAttribute('aria-label',titles[j]+(cur===j?'，当前位置':can?'，可到达':''))
   el.setAttribute('aria-current',String(cur===j))
  })
  get('.rvPlan').innerHTML=path.slice(1).map((v,i)=>'<path d="'+segment(path[i],v)+'" stroke="#fffacc" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 6"/>').join('')
  get('.rvTop').innerHTML=names.map((name,i)=>'<span class="rvJob'+st[i]+'">'+name+' <b>'+['待取','在船','已送'][st[i]]+'</b></span>').join('')
  get('.rvUnits').innerHTML='<span>余程 <b>'+steps()+'</b> / '+limit+'</span><span>船舱 '+st.filter(v=>v===1).length+' / 2</span>'+(gates?'<span>箭头单向</span>':'<span>顺河道走</span>')
  undo.disabled=path.length===1
  go.classList.toggle('rvReady',full)
  note.textContent=full?'路线画好了，点开船送达。':message||(next<0?'余程不够，退一步试试别的路线。':path.length===1?level===1?'点上方的「'+titles[a]+'」取货，再送到'+titles[b]+'。':pair?'点相邻码头，先取后送，可一次装两盒。':'点河道尽头的码头，先取再送。':'正在'+titles[cur]+'，选下一站。')
 }
 function step(j){
  if(sailing||ready(cargoStatus(path)))return
  const cur=active(path)
  if(!steps()){note.textContent='走满啦，点「退一步」重新规划。';return}
  if(!allowed(cur,j)){
   note.textContent=cur===j?'你就在这里，点相邻码头。':allowed(j,cur)?'这是单向水闸，只能顺箭头走。':'河道不相通，点相邻的亮圈码头。'
   return
  }
  const before=cargoStatus(path),after=advance(before,j)
  const k=before.findIndex((v,i)=>v!==after[i])
  hint=-1;path.push(j)
  let message=''
  if(k>=0)message=after[k]===1?'取到了，送往'+titles[jobs[k][1]]+'。':'已送一单，接着走！'
  else if(jobs.some((v,i)=>v[1]===j&&before[i]===0))message='经过'+titles[j]+'，还得先去取货。'
  save({path:path.slice()});paint(advice()<0?'':message)
 }
 buttons.forEach((el,j)=>el.onclick=()=>step(j))
 undo.onclick=()=>{
  if(sailing||path.length<=1)return
  hint=-1;path.pop();save({path:path.slice()});paint()
 }
 guide.onclick=()=>{
  if(sailing||ready(cargoStatus(path)))return
  hint=advice()
  paint(hint<0?'走不通了，先退一步。':'浮浮挥挥翅膀，下一站去「'+titles[hint]+'」。')
 }
 go.onclick=()=>{
  if(sailing)return
  if(!ready(cargoStatus(path))){note.textContent='先把每份货物送到对应的码头。';return}
  sailing=true;note.textContent='浮浮领航，沿途送货中…'
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches
  const ms=slow?230:146
  skiff.style.transition='none';move(start);void skiff.offsetWidth
  skiff.style.transitionDuration=(still?0:ms)+'ms'
  if(!still)path.slice(1).forEach((j,i)=>setTimeout(()=>{if(box.isConnected)move(j)},i*ms))
  setTimeout(()=>{if(box.isConnected)onWin()},still?130:(path.length-1)*ms+150)
 }
 paint()
}
