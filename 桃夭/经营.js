// 只存稳定步骤。离店时已结账，切页或重载不会重复领钱。
window.mountDining=({s,art,icon,shot,go,mido,pay,save,sfx,guide,popup,heading,hide,alley,nat})=>{
 const root=document.createElement('section')
 root.id='dining'
 document.querySelector('#counter').append(root)
 const find=q=>root.querySelector(q)
 const stages=['临街早铺','水巷食堂','月下庭院']
 const pantry={rice:'香米',peach:'蜜桃',leaf:'茶叶',yam:'紫薯',berry:'红果',flour:'米粉',shrimp:'鲜虾',carp:'鲤鱼'}
 const menu=[
  ['桃花糕','cake','peach','flour'],['青团','mochi','rice','leaf'],['紫薯糕','cake','yam','flour'],
  ['鲜虾粥','rice','rice','shrimp'],['红果团','mochi','berry','flour'],['茶香鱼','carp','carp','leaf'],
  ['桃花酿丸','mochi','peach','rice'],['双鲜煲','steam','shrimp','carp'],['红果薯泥','yam','berry','yam']]
 const old=s.dining||{},m=s.mido
 const d=s.dining={}
 for(const k of ['served','stars','day','today','income','step','picked','miss'])d[k]=nat(old[k])
 d.recipe=Math.min(8,nat(old.recipe))
 if(d.step>4)d.step=0
 if(d.picked>=3)d.picked=0
 d.miss=Math.min(2,d.miss)
 function today(){
  const now=new Date(),day=now.getFullYear()*10000+now.getMonth()*100+now.getDate()+101
  if(day!==d.day){d.day=day;d.today=d.income=0}
 }
 let timer,phase='',key='',dish,guest,price,paid
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const sceneKey=()=>[m.level,m.wear,m.joined,m.job,s.suit,JSON.stringify(m.walls.shop)].join('/')
 function layout(){
  key=sceneKey()
  root.dataset.stage=m.level
  root.innerHTML='<div class="dnRoom"><div class="dnTop"><button id="dnLedger">'+icon('coin')+'<span></span></button><strong>'+stages[m.level]+'</strong><button id="dnSettings" aria-label="设置">'+icon('gear')+'</button></div>'+
   '<button id="dnStars"></button>'+window.mipuFrame('shop')+
   '<div id="dnHost">'+shot('suit'+s.suit,'桃夭')+'</div>'+
   (m.joined&&m.job!=='rest'?'<div id="dnHelper">'+mido.mouse(m.wear)+'</div>':'')+
   '<div class="dnTables"></div><div id="dnGuest"></div><div id="dnDish"></div><button id="dnTalk"></button><div id="dnCoins"></div><div id="dnPrep"></div><div id="dnHint" aria-live="polite"></div></div>'+
   '<div class="dnDock"><button id="dnHome">'+alley.houseIcon+'小家</button><button id="dnSuit">'+shot('dress')+'衣橱</button><button id="dnAct"></button><button id="dnPlay">'+shot('basket')+'闯关</button><button id="dnShop">'+shot('book')+'铺务</button></div>'
  find('.dnRoom').style.backgroundImage='url("'+art['dining'+m.level]+'")'
  find('.dnTables').style.backgroundImage=find('.dnRoom').style.backgroundImage
  window.lopPose(find('#dnHost img'),s.suit,'suit',true)
  find('#dnShop').onclick=()=>mido.shop()
  find('#dnHome').onclick=()=>go(7)
  find('#dnSuit').onclick=()=>go(3)
  find('#dnPlay').onclick=()=>go(0)
  find('#dnSettings').onclick=guide
  find('#dnLedger').onclick=find('#dnStars').onclick=()=>{
   today()
   const n=m.level
   popup(heading('今日堂食')+'<p>招待 '+d.today+' 位街坊　收入 '+d.income+' 文</p><p>累计 '+d.served+' 单　口碑 ★ '+d.stars+'</p><p class="quote">照食谱挑两样食材，选对得三星。<br>每次拿错少一星，保底一星。<br>每星多得 2 文，不限时。</p><p>'+(n===2?'月下庭院已开张':('堂食与闯关共 '+(s.orders+d.served)+' / '+[5,15][n]+' 单<br>扩建至'+stages[n+1]+'需 '+[90,200][n]+' 文'))+'</p><div class="buttons"><button id="dnManage" class="main">去铺务扩建</button></div>')
   document.querySelector('#dnManage').onclick=()=>{hide();mido.shop()}
  }
  find('#dnAct').onclick=find('#dnTalk').onclick=act
 }
 function setGuest(){
  guest=(d.served+1)%4
  // 扩建时已接的订单保持原食谱
  if(!d.step&&phase!=='leave')d.recipe=(d.served+3*m.level)%(3+3*m.level)
  dish=menu[d.recipe]
  root.classList.toggle('dnRight',!!(d.served%2))
  find('#dnGuest').innerHTML=window.visitorSprites[guest]
 }
 function draw(){
  const stars=3-d.miss
  price=12+m.level*2+stars*2
  const [name,pic,a,b]=dish
  const t=find('#dnTalk'),actButton=find('#dnAct'),prep=find('#dnPrep')
  root.dataset.phase=phase
  find('#dnLedger span').textContent=s.coins
  find('#dnStars').textContent='★ 口碑 '+d.stars+' ›'
  find('#dnShop').classList.toggle('up',s.orders+d.served>=[5,15][m.level]&&s.coins>=[90,200][m.level])
  const lines={
   enter:['迎客','来客啦，准备接单'],
   order:['接单',alley.neighbors[guest][0]+'想吃'+name+' · 最高 '+(18+m.level*2)+' 文'],
   prep:['备料','点选 '+pantry[a]+' 和 '+pantry[b]+' · '+'★'.repeat(stars)],
   cook:['烹饪中',name+'快好啦…'],ready:['上菜','热腾腾的'+name+'，趁热送去吧'],
   serve:['送餐中','小心烫，慢慢吃～'],eat:['用餐中','咬一口，尝尝味道…'],
   bill:['收钱','★'.repeat(stars)+'　收取 '+price+' 文'],leave:['送客','已收 '+paid+' 文 · 欢迎再来！']}
  const [label,hint]=lines[phase]
  actButton.disabled=!['order','ready','bill'].includes(phase)
  actButton.innerHTML=(phase==='bill'||phase==='leave'?icon('coin'):shot(phase==='ready'?pic:'steam'))+label
  find('#dnHint').textContent=hint
  t.hidden=actButton.disabled
  t.innerHTML=phase==='bill'?icon('coin')+'结账啦！':phase==='ready'?'这边～':shot(pic)+'来份'+name
  find('#dnDish').innerHTML=shot(pic)+shot([a,b].find(k=>!['flour','rice',pic].includes(k))||a)+'<i></i><i></i>'
  prep.replaceChildren()
  if(phase==='prep'){
   const other=Object.keys(pantry).filter(k=>k!==a&&k!==b)
   const i=d.served%other.length,items=[a,other[i],b,other[(i+2)%other.length]]
   items.unshift(...items.splice((d.served*3+1)%4))
   for(const k of items){
    const btn=document.createElement('button'),bit=k===a?1:k===b?2:0
    btn.innerHTML=shot(k)+pantry[k]
    btn.disabled=!!(bit&d.picked)
    btn.onclick=()=>{
     if(!btn.isConnected||phase!=='prep')return
     if(!bit){
      d.miss=Math.min(2,d.miss+1);sfx('tap');save()
      find('#dnHint').textContent='再找找 '+pantry[a]+' 和 '+pantry[b]+' · '+'★'.repeat(3-d.miss)
      btn.classList.add('wrong');btn.disabled=true;return
     }
     d.picked|=bit;btn.disabled=true;sfx('pop')
     if(d.picked===3){d.picked=0;run('cook',1450,()=>settle(3))}
     save()
    }
    prep.append(btn)
   }
  }
 }
 function run(next,ms,done){
  phase=next;draw()
  timer=setTimeout(done,reduced?250:ms)
 }
 function settle(step){
  d.step=step;phase=['enter','order','prep','ready','bill'][step];save();draw()
 }
 function arrive(){
  phase='enter';setGuest();find('#dnCoins').replaceChildren()
  run('enter',1650,()=>settle(1))
 }
 function act(){
  if(phase==='order'){sfx('tap');settle(2)}
  else if(phase==='ready'){
   sfx('pop')
   run('serve',1550,()=>run('eat',1700,()=>{sfx('pop');settle(4)}))
  }else if(phase==='bill'){
   today()
   d.served++;d.today++;d.income+=price;d.stars+=3-d.miss;d.step=0;d.miss=0
   paid=price
   pay(price);sfx('pop')
   window.lopPose(find('#dnHost img'),s.suit,'happy',true)
   find('#dnCoins').innerHTML=reduced?'':icon('coin').repeat(4)
   run('leave',1900,arrive)
  }
 }
 function redraw(){
  if(key!==sceneKey()){layout();if(phase==='leave')find('#dnGuest').innerHTML=window.visitorSprites[guest];else setGuest()}
  draw()
 }
 today();layout()
 if(d.step){setGuest();settle(d.step)}
 else{d.miss=0;arrive()}
 return {redraw,destroy(){clearTimeout(timer);root.remove()}}
}
