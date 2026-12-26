;(function(){
'use strict'
const $=s=>document.querySelector(s), row=(id,html)=>$(id).innerHTML=html
const tray=$('#square'),pet=$('#pet'),ham=$('#ham'),tools=$('#tools'),dialog=$('#dialog')
const art=ART
document.documentElement.style.setProperty('--shop','url("'+art.shop+'")')
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>'
const shot=(k,alt='')=>'<img draggable="false" alt="'+alt+'" src="'+art[k]+'">'
const names={rice:'稻穗',peach:'桃子',leaf:'翠叶',yam:'紫薯',berry:'樱桃',bag:'米袋',flour:'米粉',mochi:'桂花糕',cake:'桃花糕笼',carp:'金锦鲤',blue:'青鱼',shrimp:'大虾',pink:'粉兰寿'}
const price=[0,30,65,108,168],looks=['稻穗青衫','桃花春衫','竹溪钓客','新春掌柜','月桂仙衣']
const about=['袖口的稻穗，和家门前种的一样。','刚躲过春雨，耳边落了一朵桃花。','斗笠小了点，刚好够一只耳朵躲雨。','红包藏在袖子里，腮帮子里是年糕。','今晚的月亮好甜，像一口桂花糖。']
const sayings=['你那半，我一口都没动。','今天的米香，飘到桥那头啦！','右边藏米糕，左边留给你。','你看，小鱼也来闻米香了。','一粒米也能蒸出好梦。']
const entries=[
 ['春日桃糕',{rice:6,peach:3}],['青团新绿',{leaf:6,rice:6}],['紫薯甜粥',{yam:6,rice:9}],['樱桃酪',{berry:9,leaf:6}],
 ['桃花拼盘',{peach:6,berry:6,yam:3}],['荷叶包饭',{rice:9,leaf:9}],['樱桃糯米糍',{berry:9,rice:9}],['山色三味',{yam:9,leaf:6,peach:6}],
 ['紫薯团子',{rice:12,yam:9}],['桃叶茶点',{peach:9,leaf:9,rice:6}],['双果糕',{peach:12,berry:12}],['桥头小宴',{rice:12,yam:9,berry:9}]
]
const tales=[
 ['木门初开','桥那头的阿婆订了一笼桃糕。米半两把铺子的第一枚铜钱系在了腰上。'],
 ['一封春信','一片花瓣落进蒸笼。客人说，原来春天也有味道。'],
 ['水巷飘香','来买米糕的船停满了河湾。小掌柜在岸边留了一个钓鱼的位置。'],
 ['月下灯会','最后一笼桃糕卖完了。米半两悄悄从窗台下端出一只小碟，往你跟前推了推。']
]
const tasks=[
 ['开门见喜','完成第 1 单',s=>s.orders,1,10,0],
 ['有点甜','蒸出一笼桃花糕',s=>s.cakes,1,16,1],
 ['鱼跃小桥','收齐 4 种鱼获',s=>s.foundFish(),4,24,2],
 ['春衫初试','拥有 2 套衣装',s=>s.owned.length,2,12,3],
 ['邻里相传','累计完成 6 单',s=>s.orders,6,30,0],
 ['稳稳当当','完美提竿 3 次',s=>s.fish.perfectCount||0,3,32,2],
 ['糕香满巷','蒸出 5 笼桃花糕',s=>s.cakes,5,36,1],
 ['水乡小宴','累计完成 12 单',s=>s.orders,12,45,0],
 ['满柜春秋','收齐 5 套衣装',s=>s.owned.length,5,50,3]
]
const keys=Object.keys(names),fishes=keys.slice(9)
const STORE='miban-shop.v1'
function blank(){return {coins:6,orders:0,progress:{},match:{},merge:{},fish:{},cakes:0,bonus:0,found:{},owned:[0],suit:0,claimed:[],sound:true}}
let s=blank(),storage=true,mode=-1,engine=null,selected=0,book=0,leaving=false,dialogCleanup=null
try{
 const old=JSON.parse(localStorage.getItem(STORE)||'null')
 if(old&&old.match&&old.merge&&old.fish&&old.owned?.includes(0)&&Number.isSafeInteger(old.orders)&&old.orders>=0&&Number.isSafeInteger(old.coins))Object.assign(s,old)
}catch{storage=false}
s.foundFish=()=>fishes.filter(k=>s.found[k]).length
function save(){try{localStorage.setItem(STORE,JSON.stringify(s));storage=true}catch{storage=false}}
let ac
function unlock(){
 if(!s.sound)return
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
document.addEventListener('pointerdown',unlock,{passive:true})
function sfx(key){
 if(!s.sound||!ac||ac.state!=='running')return
 const [start,end,sec,vol,type='sine']={tap:[700,540,.078,.039],pop:[350,940,.115,.069],cast:[610,180,.25,.042],merge:[505,1160,.195,.054],fail:[240,125,.166,.033,'triangle'],win:[630,1400,.295,.055,'triangle']}[key]||[420,700,.1,.04]
 const osc=ac.createOscillator(),g=ac.createGain(),now=ac.currentTime
 osc.type=type;osc.frequency.setValueAtTime(start,now);osc.frequency.exponentialRampToValueAtTime(end,now+sec*.83)
 g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(vol,now+.009);g.gain.exponentialRampToValueAtTime(.0001,now+sec)
 osc.connect(g).connect(ac.destination);osc.start();osc.stop(now+sec+.02)
}
const animate=(node,c)=>{node.classList.remove(c);void node.offsetWidth;node.classList.add(c)}
let snooze,starTime
function note(msg){
 if(leaving)return
 clearTimeout(snooze)
 const box=$('#toast');box.textContent=msg;box.classList.add('show')
 snooze=setTimeout(()=>box.classList.remove('show'),2250)
}
function spark(){
 if(leaving||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const box=$('#spark');box.innerHTML=''
 for(let i=0;i<16;i++){
  const a=document.createElement('i')
  a.style.cssText='left:'+(i*6+5)+'%;--sx:'+(Math.random()*21-10)+'cqw;--delay:'+(Math.random()*.32)+'s;background:'+['#ffda4d','#e86958','#fc9799','#fff1b3'][i%4]
  box.append(a)
 }
 clearTimeout(starTime);starTime=setTimeout(()=>box.innerHTML='',1700)
}
function showMoney(){
 $('#gold').textContent=s.coins
 $('#cash').setAttribute('aria-label',s.coins+' 枚铜钱')
 $('#cash').style.fontSize=s.coins>=10000?'3cqw':''
 const list=$$('#tabs button')
 list[4]?.classList.toggle('badge',tasks.some(isReady))
}
const $$=selector=>Array.from(document.querySelectorAll(selector))
function pay(n){s.coins+=n;showMoney();animate($('#cash'),'paid');animate(ham,'nod');save()}
function isReady(t,i){return t[2](s)>=t[3]&&!s.claimed.includes(i)}
function discover(k,n=1){s.found[k]=(s.found[k]||0)+n}
const ribbon=t=>'<span class="ribbon">'+t+'</span>'
const feature=t=>'<div class="feature">'+t+'</div>'
const prize=t=>'<div class="prize">'+t+'</div>'
function current(){
 const [name,recipe]=entries[s.orders%entries.length],batch=Math.floor(s.orders/entries.length),goal={}
 for(const [k,n] of Object.entries(recipe))goal[k]=n+Math.min(batch,3)*3
 return {name,goal,fee:24+Math.min(24,Math.floor(s.orders/2)*3)}
}
const targets=()=>Object.entries(current().goal).filter(([k,n])=>(s.progress[k]||0)<n).map(([k])=>k)
function head(){
 pet.src=art['suit'+(mode===3?selected:s.suit)]
 pet.alt='米半两 · '+looks[mode===3?selected:s.suit]
 ham.setAttribute('aria-label',mode===1?'小掌柜腮袋，点击存取食材':'和米半两说话')
 let html=''
 if(mode===0){
  const {name,goal,fee}=current()
  html=ribbon('第 '+(s.orders+1)+' 单')+'<h2>'+name+'</h2><div class="needs">'+Object.entries(goal).map(([k,n])=>{
   const have=s.progress[k]||0
   return '<div class="need">'+shot(k,names[k])+'<b class="'+(have>=n?'done':'')+'">'+(have>=n?icon('tick'):'')+have+'/'+n+'</b></div>'
  }).join('')+'</div>'+prize('交单奖励 '+icon('coin')+' '+fee)
 }else if(mode===1){
  html=ribbon('后厨')+'<h2>桃花糕笼</h2><p>两个相同的合一合<br>选好食材戳我暂存</p>'+feature(shot('cake')+'每笼 '+icon('coin')+' 20')
 }else if(mode===2){
  html=ribbon('石桥垂钓')+'<h2>春溪鱼篓</h2><p>鱼咬钩时点提竿<br>金色区里有加赏</p>'+feature('已钓 '+(s.fish.total||0)+' 尾 · '+s.foundFish()+'/4 种')
 }else if(mode===3){
  html=ribbon(!s.owned.includes(selected)?'试穿中':selected===s.suit?'穿戴中':'已拥有')+'<h2>'+looks[selected]+'</h2><p>'+about[selected]+'</p>'
 }else {
  const chapter=Math.min(Math.floor(s.orders/4),3)
  html=ribbon('掌柜手账')+'<h2>'+tales[chapter][0]+'</h2><p>交单 '+s.orders+' 份　出笼 '+s.cakes+' 次</p>'+feature('图鉴 '+keys.filter(k=>s.found[k]).length+'/13 · 衣装 '+s.owned.length+'/5')
 }
 row('#order',html);showMoney()
}
function popup(html,cleanup=null){
 if(dialog.open)hide()
 dialogCleanup=cleanup
 $('#toast').classList.remove('show')
 row('#page',html);dialog.showModal();$('#page').scrollTop=0
}
function hide(){
 if(dialog.open)dialog.close()
 const fn=dialogCleanup;dialogCleanup=null;fn?.()
}
dialog.addEventListener('cancel',e=>{e.preventDefault();hide()})
dialog.querySelector('form').onsubmit=e=>{e.preventDefault();hide()}
dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))hide()})
const heading=t=>'<h2 id="dtitle">'+t+'</h2>'
function collectOrder(counts,combo){
 const {name,goal,fee}=current(),wants=targets()
 let goods=[]
 for(const [k,n] of Object.entries(counts)){
  discover(k,n)
  if(wants.includes(k)){
   const before=s.progress[k]||0
   s.progress[k]=Math.min(before+n,goal[k])
   goods.push(names[k]+' +'+(s.progress[k]-before))
  }
 }
 if(targets().length){
  head();save()
  if(goods.length){note((combo>1?combo+' 连消！':'')+goods.join('　'));animate(ham,'nod')}
  else note('消掉订单里的食材就能交单啦')
  return
 }
 s.orders++;s.progress={};s.bonus+=2
 const extra=Math.min(combo-1,5)*2
 pay(fee+extra);head()
 if(leaving){return}
 sfx('win')
 if(s.orders===12){ending(fee+extra);return}
 const title=s.orders%4===0&&s.orders<=12?tales[s.orders/4][0]:'第 '+s.orders+' 单完成'
 const text=s.orders%4===0&&s.orders<=12?tales[s.orders/4][1]:['第一单送到啦，去衣橱试试桃花春衫吧！','把新米送去后厨，能磨出更多米粉。','腮帮子藏了半块，你那半。'][Math.min(2,s.orders-1)]
 popup('<div class="gift">'+shot('cake')+'</div>'+heading(title)+'<p>'+name+'已送达</p><div class="reward">'+icon('coin')+' +'+(fee+extra)+(extra?'（含连消 '+extra+'）':'')+shot('bag')+' 米袋补给 × 2</div><p>'+text+'</p><div class="buttons"><button id="visit" class="soft">'+(s.orders===1?'试新衣':'去合成')+'</button><button id="more" class="primary">下一单</button></div>')
 $('#more').onclick=hide;$('#visit').onclick=()=>{hide();go(s.orders===1?3:1)}
}
function pouch(key,chosen){
 const a=$('#cheek');a.hidden=false
 a.innerHTML=key?shot(key,names[key]):chosen?'存这里':'腮袋'
 a.classList.toggle('ready',chosen)
 ham.setAttribute('aria-label',key?'点我取回'+names[key]:'点我暂存选中的食材')
}
function bonus(){
 if(!s.bonus)return false
 s.bonus--;mergeTools();return true
}
function sell(){
 s.cakes++;pay(20);spark();sfx('win')
 note('桃花糕出笼！铜钱 +20')
}
function caught(key,perfect){
 const fresh=!s.found[key],coin=(perfect?12:6)+(fresh?4:0)
 discover(key);pay(coin);head()
 if(fresh||perfect)spark()
 note((fresh?'新图鉴 · ':'')+names[key]+'　铜钱 +'+coin)
}
function action(text,busy){const b=$('#cast');if(b){b.disabled=busy;b.textContent=text}}
const base={state:s,art,hamster:ham,note,save,sfx,discover,pouch,bonus,targets,action}
const tool=(id,label,pic='')=>'<button id="'+id+'" class="soft">'+(pic?icon(pic):'')+label+'</button>'
const main=(id,label)=>'<button id="'+id+'" class="primary">'+label+'</button>'
const tip=t=>'<div class="tip">'+t+'</div>'
function mergeTools(){
 tools.innerHTML=tool('recipe','食谱')+main('add',s.bonus?'取米袋 · 余 '+s.bonus+"次":'取稻穗')+tool('stash',s.merge.pocket?'取回':'暂存')
 $('#recipe').onclick=recipe
 $('#add').onclick=()=>engine.add()
 $('#stash').onclick=()=>engine.pocket()
}
function recipe(){
 popup(heading('一笼桃花糕')+'<div class="chain">'+['rice','bag','flour','mochi','cake'].map((k,i)=>'<span>'+shot(k)+['稻穗','米袋','米粉','桂花糕','桃花糕'][i]+'</span>').join('')+'</div><p>把两份相同的食材合成下一种。拖到一起，或依次点选两格都可以。最后一笼会自动卖出，赚 20 枚铜钱。</p><p>点「取稻穗」免费补货。每交一份消除订单，接下来两次补货改送更好的米袋。</p><p>选一格，再点米半两存进腮袋。再点一下就能取回。腮袋和所选格里各有食材时可以互换，相同就能合成。</p>'+main('ok','知道啦'))
 $('#ok').onclick=hide
}
function go(index){
 if(index===mode)return
 leaving=true;engine?.destroy?.();engine=null;leaving=false
 tray.replaceChildren();tools.replaceChildren()
 $('#cheek').hidden=true;$('#toast').classList.remove('show');$('#spark').innerHTML=''
 mode=index;$('#counter').dataset.mode=index
 $$('#tabs button').forEach((b,i)=>b.setAttribute('aria-current',String(index===i)))
 if(mode===3)selected=s.suit
 head()
 if(mode===0){
  tools.innerHTML=tip('交换相邻食材，连成三个')+tool('hint','提示','bulb')+tool('swap','重排','shuffle')
  engine=window.mountMatch(tray,{...base,collect:collectOrder})
  $('#hint').onclick=()=>engine.hint();$('#swap').onclick=()=>engine.shuffle()
 }else if(mode===1){
  mergeTools()
  engine=window.mountMerge(tray,{...base,collect:sell,pouch:(k,b)=>{pouch(k,b);$('#stash').textContent=k?'取回':'暂存'}})
 }else if(mode===2){
  tools.innerHTML=tip(shot('carp')+'上钩 6 文 · 完美 12 文')+main('cast','抛竿')
  engine=window.mountFish(tray,{...base,collect:caught});$('#cast').onclick=()=>engine.cast()
 }else if(mode===3)closet()
 else ledger()
}
ham.onclick=()=>{
 animate(ham,'nod')
 if(mode===1){engine.pocket();return}
 sfx('pop');note(sayings[Math.floor(Math.random()*sayings.length)])
}

function closet(){
 head()
 tray.innerHTML='<div class="closet">'+looks.map((name,i)=>{
  const own=s.owned.includes(i)
  return '<button class="look" aria-pressed="'+(selected===i)+'" data-id="'+i+'">'+shot('suit'+i)+'<b>'+name+'</b><span class="'+(s.suit===i?'worn':'')+'">'+(own?(s.suit===i?'穿戴中':'已拥有'):icon('coin')+' '+price[i])+'</span></button>'
 }).join('')+'<button class="look mirror">'+shot('dress')+'<b>试衣镜</b><span>放大看</span></button></div>'
 $$('.look[data-id]').forEach((b,i)=>b.onclick=()=>{selected=i;sfx('tap');animate(ham,'nod');closet()})
 const bought=s.owned.includes(selected)
 tools.innerHTML=tip('我的衣橱　'+s.owned.length+' / '+looks.length)+main('wear',bought?(s.suit===selected?'已穿戴':'换上这套'):icon('coin')+' '+price[selected]+' 购入穿上')
 $('#wear').disabled=selected===s.suit
 $('#wear').onclick=()=>{
  if(!bought){
   if(price[selected]>s.coins){note('还差 '+(price[selected]-s.coins)+' 文，去交单或钓鱼吧');sfx('fail');return}
   s.owned.push(selected);s.suit=selected;pay(-price[selected]);spark()
  }
  s.suit=selected;save();sfx('win');closet();note('换好啦！'+looks[selected])
 }
 $('.mirror').onclick=()=>{
  popup(heading(looks[selected])+'<div class="large">'+shot('suit'+selected)+'</div><p>'+about[selected]+'</p>'+(bought?'<a id="saveLook" class="primary" download="米半两·'+looks[selected]+'.png">保存透明立绘</a>':main('ok','继续试穿')))
  if(bought){
   const c=document.createElement('canvas');c.width=c.height=640
   const pic=new Image();pic.onload=()=>{c.getContext('2d').drawImage(pic,0,0);$('#saveLook')?.setAttribute('href',c.toDataURL())}
   pic.src=art['suit'+selected]
  }else $('#ok').onclick=hide
 }
}
function inspect(k){
 let msg={rice:'点选或滑动相邻两格，连起三束稻穗。',bag:'在后厨合起两束稻穗。',flour:'在后厨把两袋米磨成一碗米粉。',mochi:'两份米粉合到一起，撒上桂花。',cake:'两个桂花糕就能蒸出一笼，卖 20 文。'}[k]
 if(fishes.includes(k))msg='去石桥边钓鱼，等游标进入金色区再提竿。'
 popup(heading(names[k])+'<div class="gift">'+shot(k)+'</div><p>'+(s.found[k]?'累计收集 '+s.found[k]+' 次':'还没收集到')+'</p><p>'+(msg||'在消消乐里把三个'+names[k]+'连成一排。')+'</p>'+main('find','去收集'))
 $('#find').onclick=()=>{hide();go(fishes.includes(k)?2:keys.indexOf(k)>4?1:0)}
}
function ledger(){
 head()
 if(book===2){
  const active=tasks.map((t,i)=>({t,i})).sort((a,b)=>Number(s.claimed.includes(a.i))-Number(s.claimed.includes(b.i))||Number(isReady(b.t,b.i))-Number(isReady(a.t,a.i)))
  tray.innerHTML='<div class="records">'+active.map(({t,i})=>{
   const claimed=s.claimed.includes(i),done=isReady(t,i)
   return '<div class="record"><div><b>'+t[0]+'</b><p>'+t[1]+'　'+Math.min(t[2](s),t[3])+'/'+t[3]+'</p></div><button data-task="'+i+'" '+(claimed?'disabled':'')+' class="'+(done?'primary':'soft')+'">'+(claimed?'已领':done?'领取':'前往')+(claimed?'':icon('coin')+t[4])+'</button></div>'
  }).join('')+'</div>'
  $$('[data-task]').forEach(b=>b.onclick=()=>{
   const i=Number(b.dataset.task),t=tasks[i]
   if(s.claimed.includes(i))return
   if(!isReady(t,i)){go(t[5]);return}
   s.claimed.push(i);pay(t[4]);spark();sfx('win');note('领到 '+t[4]+' 文');ledger()
  })
 }else{
  tray.innerHTML='<div class="album '+(book?'fish-list':'')+'">'+(book?fishes:keys.slice(0,9)).map(k=>'<button class="'+(s.found[k]?'found':'empty')+'" data-thing="'+k+'">'+shot(k)+'<b>'+names[k]+'</b>'+(s.found[k]?'<span>'+s.found[k]+'</span>':'')+'</button>').join('')+'</div>'
  $$('[data-thing]').forEach(b=>b.onclick=()=>inspect(b.dataset.thing))
 }
 tools.innerHTML=['食材','鱼获','成就'].map((t,i)=>'<button class="'+(book===i?'primary':'soft')+'" data-book="'+i+'">'+t+(i===2&&tasks.some(isReady)?'可领':'')+'</button>').join('')
 tools.insertAdjacentHTML('beforeend',tool('diary','故事'));$('#diary').onclick=()=>story()
 $$('[data-book]').forEach((b,i)=>b.onclick=()=>{book=i;sfx('tap');ledger()})
}
function ending(fee){
 popup(heading('月下灯会')+'<div class="last">'+shot('ending','小掌柜把留给你的半块桃糕递到窗前')+'</div><p>'+tales[3][1]+'</p><p class="yours">「你那半，我一口都没动。」</p>'+(fee?'<div class="reward">第 12 单 '+icon('coin')+' +'+fee+'　米袋补给 × 2</div>':'')+'<div class="buttons"><a class="soft" id="memory" download="半两米铺·留给你的半块.webp">收下画片</a>'+main('more','继续开店')+'</div>')
 $('#memory').href=art.ending;$('#more').onclick=hide
}
function story(back=false){
 popup(heading('开店故事')+'<div class="stories">'+tales.map(([name,text],i)=>'<section><h3>'+name+'</h3><p>'+(s.orders>=i*4?text:'完成 '+i*4+' 单后翻开')+'</p></section>').join('')+'</div>'+(s.orders>=12?main('viewEnding','回看灯会画片'):'')+main('ok',back?'回到小记':'合上手账'))
 if(s.orders>=12)$('#viewEnding').onclick=()=>ending(0)
 $('#ok').onclick=back?guide:hide
}
function guide(){
 popup(heading('米铺小记')+'<div class="options">'+tool('audio',s.sound?'音效 · 开':'音效 · 关')+tool('log','开店故事')+'</div><div class="help">'+[
  ['basket','消消乐','交换相邻食材，横竖连成三个就能收下。凑齐订单自动交单。没有步数限制，提示和重排都免费。'],
  ['steam','合米糕','点选两份相同食材合成。选中一格再点小掌柜，可以寄存在腮袋里。桃花糕笼出炉自动售卖。'],
  ['pole','钓鱼','点水面抛竿，咬钩后再点提竿。命中金色区奖 12 文，首次钓到每种鱼获另奖 4 文。'],
  ['dress','衣橱','点造型试穿。用铜钱购买后，可以在试衣镜里保存立绘。'],
  ['book','手账','收集食材与鱼获，完成成就后到「手账」领取铜钱。']
 ].map(v=>'<section>'+shot(v[0])+'<p><b>'+v[1]+'</b>　'+v[2]+'</p></section>').join('')+'</div><p class="muted">'+(storage?'进度自动保存在当前浏览器。换设备或清除浏览数据会失去此处存档。':'当前浏览器限制本地存储，关闭页面后进度可能丢失。')+'</p>'+main('ok','继续开店'))
 $('#audio').onclick=()=>{s.sound=!s.sound;save();$('#audio').textContent='音效 · '+(s.sound?'开':'关');if(s.sound){unlock();sfx('tap')}}
 $('#ok').onclick=hide
 $('#log').onclick=()=>story(true)
}
const games=[['basket','消消乐'],['steam','合米糕'],['pole','钓鱼'],['dress','衣橱'],['book','手账']]
row('#tabs',games.map(([img,name])=>'<button>'+shot(img)+'<b>'+name+'</b></button>').join(''))
$$('#tabs button').forEach((b,i)=>b.onclick=()=>{
 if(i===mode&&i===4){book=tasks.some(isReady)?2:0;ledger();return}
 if(i===4)book=tasks.some(isReady)?2:0
 sfx('tap');go(i)
})
$('#settings').onclick=guide
go(0)
if(!storage)note('浏览器限制存档，本次可继续游玩')
})()

