;(function(){
'use strict'
const $=s=>document.querySelector(s), row=(id,html)=>$(id).innerHTML=html
const tray=$('#square'),pet=$('#pet'),ham=$('#ham'),tools=$('#tools'),dialog=$('#dialog')
const art=ART
document.documentElement.style.setProperty('--shop','url("'+art.shop+'")')
document.documentElement.style.setProperty('--yard','url("'+art.orchard+'")')
const alley=window.alley
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>'
const shot=(k,alt='')=>'<img draggable="false" alt="'+alt+'" src="'+art[k]+'">'
const names={rice:'稻穗',peach:'桃子',leaf:'翠叶',yam:'紫薯',berry:'樱桃',bag:'米袋',flour:'米粉',mochi:'桂花糕',cake:'桃花糕笼',carp:'金锦鲤',blue:'青鱼',shrimp:'大虾',pink:'粉兰寿'}
const price=[0,30,65,108,168],looks=ROLE.outfits.map(item=>item[0]),about=ROLE.outfits.map(item=>item[1])
const {sayings,tales}=ROLE
const entries=[
 ['春日桃糕',{rice:6,peach:3}],['青团新绿',{leaf:6,rice:6}],['紫薯甜粥',{yam:6,rice:9}],['樱桃酪',{berry:9,leaf:6}],
 ['桃花拼盘',{peach:6,berry:6,yam:3}],['荷叶包饭',{rice:9,leaf:9}],['樱桃糯米糍',{berry:9,rice:9}],['山色三味',{yam:9,leaf:6,peach:6}],
 ['紫薯团子',{rice:12,yam:9}],['桃叶茶点',{peach:9,leaf:9,rice:6}],['双果糕',{peach:12,berry:12}],['桥头小宴',{rice:12,yam:9,berry:9}]
]
const tasks=[
 ['开门见喜','完成第 1 单',s=>s.orders,1,10,0],
 ['有点甜','蒸出一笼桃花糕',pastry.cakes,1,16,1],
 ['鱼跃小桥','收齐石桥 4 种鱼获',s=>s.foundFish(),4,24,2],
 ['春衫初试','拥有 2 套衣装',s=>s.owned.length,2,12,3],
 ['邻里相传','累计完成 6 单',s=>s.orders,6,30,0],
 ['稳稳当当','完美提竿 3 次',s=>s.fish.perfectCount||0,3,32,2],
 ['糕香满巷','蒸出 5 笼桃花糕',pastry.cakes,5,36,1],
 ['水乡小宴','累计完成 12 单',s=>s.orders,12,45,0],
 ['满柜春秋','拥有 5 套衣装',s=>s.owned.length,5,50,3],
 ['花朝初游','三项游园各通关 1 次',s=>festival.sets(s.fair),1,20,6],
 ['满园星光','游园三项都摘过三星',s=>s.fair.stars.filter(n=>n===3).length,3,60,6],
 ['灯火相伴','集齐 6 套游园章',s=>festival.sets(s.fair),6,88,6],
 ['初尝新味','做出 3 种后厨新品',pastry.variety,3,12,1],
 ['百味掌柜','集齐 6 种后厨新品',pastry.variety,6,24,1]
]
const keys=Object.keys(names),fishes=keys.slice(9)
const STORE='miban-shop.v1'
function blank(){return {coins:6,orders:0,progress:{},match:{},merge:{},fish:{},cakes:0,bonus:0,found:{},owned:[0],suit:0,claimed:[],sound:true}}
let s=blank(),storage=true,mode=-1,engine=null,selected=0,book=0,leaving=false,dialogCleanup=null
try{
 const old=JSON.parse(localStorage.getItem(STORE)||'null')
 if(old&&old.match&&old.merge&&old.fish&&Array.isArray(old.owned)&&old.owned.includes(0)&&old.coins>=0&&Number.isSafeInteger(old.orders)&&old.orders>=0&&Number.isSafeInteger(old.coins))Object.assign(s,old)
}catch{storage=false}
s.slow=s.slow===true
silkPool.init(s)
festival.init(s)
pastry.init(s,art)
alley.init(s)
// 旧档按原有轮次还原各家交单数，之后逐笔记给实际客人。
const priorBook=s.dispatch
const counts=priorBook?.sent
s.dispatch={
 sent:Array.isArray(counts)&&counts.length===4&&counts.every(n=>Number.isSafeInteger(n)&&n>=0)&&counts.reduce((a,b)=>a+b,0)===s.orders?counts:
  alley.neighbors.map((_,id)=>alley.visits({orders:s.orders,cakes:0},id)),
 pick:s.orders&&[1,2].includes(priorBook?.pick)&&(priorBook.pick===1||s.mido?.level===2)?priorBook.pick:0
}
specials.init(s)
window.neighborBonds.init(s)
window.townClock.init(s)
farmstead.init(s)
freshKitchen.init(s)
nightMarket.init(s)
shopIdentity.init(s)
const nat=v=>Number.isSafeInteger(v)&&v>=0?v:0
const prior=s.challenge||{}
const challenge=s.challenge={used:nat(prior.used),stamps:nat(prior.stamps),
 powers:Array.from({length:25},(_,i)=>['row','col','cross'].includes(prior.powers?.[i])?prior.powers[i]:'')}
// 花格固定在棋盘上，交换、重排不会挪走花朵。旧订单只记录通关，不补发奖励。
const petals=[[16],[7,17],[6,18],[10,12,14],[11,13],[6,8],[7,12,17],[6,12,18],[8,16],[11,12,13],[6,12,18],[7,11,13,17]]
// 每章四单。配方依次为稻、桃、叶、薯、樱的份数，每份三枚。
// 负数花格需命中两次，末项是开局赠送的花炮。
const chapters=['米铺初开','荷塘集市','桥头夜宴']
const boosts=[],layers=[],barriers=[]
function chapter(title,...list){
 chapters.push(title)
 for(const [name,recipe,cells,power,ice=[],wood=[]] of list){
  const i=entries.length
  barriers[i]={ice,wood}
  boosts[i]=power
  layers[i]=cells.filter(x=>x<0).map(Math.abs)
  petals.push(cells.map(Math.abs))
  entries.push([name,Object.fromEntries([...recipe].flatMap((n,k)=>+n?[[['rice','peach','leaf','yam','berry'][k],n*3]]:[]))])
 }
}
chapter('桃溪早市',
 ['桃花饭','43000',[5,12,19]],['樱桃青饮','00403',[1,7,13]],['桃泥薯饼','13030',[6,7,8],'row'],['春溪三色糕','32300',[2,11,13,22]])
chapter('竹筏渡口',
 ['翠叶卷','30400',[5,10,15],'col'],['樱桃米酿','40004',[3,7,11,15]],['紫薯青团','20330',[1,8,16,23]],['渡口桃酥','34002',[6,8,12,17],'row'])
chapter('小满花田',
 ['花田甜粥','33002',[-12,17]],['青叶薯球','00440',[-7,11,13]],['双果冰盏','04004',[6,-12,18]],['花心糯团','30204',[7,-12,16,18],'cross'])
chapter('绣楼茶会',
 ['紫玉茶糕','30330',[2,7,12,17],'col'],['桃香凉粉','45000',[-11,-13]],['樱花茶冻','00405',[8,12,16,20]],['锦绣汤圆','33030',[6,-8,-16,18],'row'])
chapter('柳岸风筝',
 ['柳叶饭包','50400',[1,5,7,11]],['紫薯米糕','50040',[-6,12,-18]],['春风果茶','03303',[2,6,8,12,17]],['纸鸢拼盘','04303',[7,-11,-13,22],'cross'])
chapter('雨巷甜铺',
 ['青叶桃露','05300',[0,6,12,18,24]],['樱桃芋圆','30034',[-8,-16,12]],['荷香糯卷','50500',[1,6,11,16],'col'],['雨花酥','34003',[5,9,-12,15,19]])
chapter('灯船码头',
 ['桃香紫泥','05040',[2,-7,-17,22]],['樱桃船糕','50005',[10,16,17,18,14],'row'],['青叶甜粥','40420',[3,-8,13,-18]],['渔灯米酿','44003',[-6,8,12,16,-18],'cross'])
chapter('桂树小院',
 ['庭前桃饼','55000',[4,8,12,16,20]],['桂香薯糕','50050',[-7,-12,-17],'col'],['翠玉果冻','00505',[6,8,-11,-13,17]],['满院秋色','30440',[1,3,-12,21,23],'row'])
chapter('枫林野餐',
 ['枫糖紫糕','40060',[6,7,8,11,13]],['桃叶饭团','44300',[-5,-10,-15],'col'],['红果茶','06005',[3,-7,11,17,-23]],['秋游食盒','40044',[2,10,-12,14,22],'cross'])
chapter('雪桥暖锅',
 ['暖手甜汤','60005',[-6,8,-12,16,18]],['雪顶桃泥','06050',[-11,-12,-13],'row'],['冬青米糕','60500',[0,4,-12,20,24]],['围炉甜粥','44040',[-2,6,8,16,18,-22],'cross'])
chapter('岁末邮局',
 ['青叶信封','50600',[0,6,12,8,4]],['红印桃糕','35003',[-7,-11,-13,17],'row'],['紫薯方糖','60060',[6,-7,8,16,-17,18]],['归乡礼盒','40404',[-6,-8,-16,-18],'cross'])
chapter('团圆灯市',
 ['灯笼果','06006',[2,6,8,16,18,22],'col'],['如意米糕','50430',[-6,7,-8,12,-17]],['花火甜酿','50007',[5,-7,9,15,-17,19],'row'],['桃夭团圆宴','55004',[-7,-11,-12,-13,-17],'cross'])
// 花格与障碍分开布置。每行依次为品名、配方、桃花、赠炮、冰格和木箱。
chapter('初雪茶棚',
 ['雪花米酪','50004',[7,17],'row',[12]],
 ['冰桃露','05004',[6,18],null,[11,13]],
 ['翠玉雪团','40500',[2,22],'col',[7,17]],
 ['霜花甜盏','34003',[10,14,-12],null,[6,8,17]])
chapter('冰灯小径',
 ['冰心薯泥','05050',[8,16],null,[6,12,18]],
 ['荷叶凉糕','50500',[-7,17],'row',[10,12,14]],
 ['水晶果串','06005',[7,11,13,17],null,[2,12,22]],
 ['琉璃糕塔','40430',[-11,13],'cross',[6,8,16,18]])
chapter('木匠小铺',
 ['栗色米饼','50050',[7,17],null,[],[6,18]],
 ['青香桃卷','05500',[10,12,14],null,[],[2,16,18]],
 ['双层薯糕','60050',[-12,17],'col',[],[5,9,15,19]],
 ['方格饭盒','40403',[6,8,-12,16,18],null,[],[1,3,21,23]])
chapter('货栈开张',
 ['樱桃方糕','50006',[2,12,22],null,[],[0,4,20,24]],
 ['绿叶包酥','30540',[-7,-17],'row',[],[6,8,12,16,18]],
 ['桃香米砖','66000',[1,7,13,19],null,[],[0,10,20,4,14,24]],
 ['五福点心','44004',[-11,-13,17],'cross',[],[0,2,4,20,22,24]])
chapter('雪港早船',
 ['碧玉米羹','60500',[7,17],null,[12],[10,14]],
 ['冻樱桃','06005',[11,-13],null,[7,17],[6,18]],
 ['霜叶紫团','30440',[6,8,16,18],'row',[11,13],[2,22]],
 ['早船饭包','40503',[-12,17],null,[1,3,21],[5,9,19]])
chapter('河湾冰窖',
 ['窖藏桃酿','65000',[6,-12,18],null,[8,16],[0,24]],
 ['冰沙双拼','00066',[11,13],'col',[2,7,17,22],[10,14]],
 ['薄荷樱露','00606',[8,-12,16],null,[6,18,7],[1,23,15]],
 ['月白冷糕','50430',[-6,-18],'row',[5,10,14,19],[0,4,20,24]])
chapter('松林驿站',
 ['松针青饼','60600',[2,7,17,22],null,[11,13],[1,3,21,23]],
 ['紫霞糯卷','60060',[-7,-17],'cross',[6,8,16,18],[0,4,20,24]],
 ['暖炉茶果','03504',[6,12,18],null,[3,11,17],[5,9,20,24]],
 ['驿站行囊','54004',[8,-12,16],null,[1,7,13,19],[0,10,14,24]])
chapter('年货长街',
 ['红玉酥','70005',[7,11,13,17],'row',[10,12,14],[0,4,20,24]],
 ['桃花年糕','76000',[-6,12,-18],null,[8,16,22],[1,3,15,19]],
 ['三色巷茶','04405',[11,-12,13],'col',[2,6,8,22],[0,4,16,18]],
 ['八宝礼篮','50404',[-7,17],null,[5,9,15,19],[1,3,12,21,23]])
chapter('雪夜灯楼',
 ['暖玉甜羹','70006',[1,7,17,23],null,[6,12,18],[4,9,15,20]],
 ['紫云灯糕','70060',[-8,12,-16],'row',[10,11,13,14],[0,2,4,20,22,24]],
 ['星河茶冻','05503',[2,-12,22],null,[3,6,18,21],[0,4,20,24]],
 ['流光彩团','55004',[-6,-18,12],'cross',[2,7,11,13,17,22],[0,4,20,24]])
chapter('百味春宴',
 ['迎春叶饼','70600',[6,8,16,18],null,[1,3,17,12],[5,9,20,24]],
 ['报喜桃羹','77000',[-11,-13],'col',[2,7,12,17,22],[0,4,10,14,20,24]],
 ['满堂红','50045',[7,-12,17],null,[1,9,15,23],[0,4,11,13,20,24]],
 ['百味春宴','55500',[-7,-11,-13,-17],'cross',[2,6,8,16,18,22],[0,4,10,14,20,24]])
const trail=window.riverTrail
const emptyZone={ice:[],wood:[]}
function remaining(zone,cleared){
 return {ice:zone.ice.filter(i=>!cleared.includes(i)),wood:zone.wood.filter(i=>!cleared.includes(i))}
}
// 首轮每四项为一章。后续轮次按追加食材补步。
const budgets=[
 10,7,8,8,  8,8,8,9,  9,10,11,11,  10,10,10,10,  10,11,11,10,
 11,11,11,10,  11,11,11,9,  11,11,11,10,  10,12,12,11,  11,12,12,10,
 12,12,13,11,  13,13,13,11,  13,13,13,11,  13,13,14,11,  14,14,14,13,
 12,11,11,11,  13,12,14,11,  13,12,13,12,  14,13,14,11,  14,13,12,13,
 14,13,14,12,  15,13,14,14,  14,15,14,14,  16,14,15,13,  16,15,16,12
]
trail.install(chapter,budgets)
const total=entries.length
function stepBudget(i,need){
 const base=Object.values(entries[i][1]).reduce((a,b)=>a+b,0)
 return budgets[i]+Math.ceil((need-base)*.3)
}
// 旧版已开局的循环单沿用原配方直到交付。
const legacy=s.orders>=12 && (s.route?.legacy??(!s.route?.edition&&(challenge.used>0||Object.keys(s.progress).length>0)))
const continuing=challenge.used>0||Object.keys(s.progress).length>0
const oldRound=s.route?.span===60||(s.route?.edition===2&&s.orders>=60&&continuing)
// 累计交单号、已走完的主线关数与当前关卡分开记。保留旧循环的未完单，交付后接首个未玩新关。
const oldPath=s.route||{}
const former=legacy?12:oldRound?60:[100,120,140,160,180,200,220,240,260,280,300,320,340,360,380,400].includes(oldPath.span)?Math.min(oldPath.span,total):100
const frontier=Math.min(s.orders,former,oldPath.edition===4&&oldPath.frontier?nat(oldPath.frontier):s.orders)
const previous=oldPath.edition===4&&oldPath.cursor?Math.min(s.orders,nat(oldPath.cursor)):s.orders
const hold=former<total&&previous>=former&&(continuing||s.dispatch.pick!==0||!!s.mido?.used)
const span=hold?former:total,cursor=hold||former===total?previous:frontier
const stage=()=>route.cursor%route.span
const obstacles=()=>({...remaining(barriers[stage()]||emptyZone,route.cleared),mission:route.mission})
function obstacleText(){
 const {ice,wood}=obstacles()
 return [trail.label(route.mission),ice.length?'冰 '+ice.length:'',wood.length?'箱 '+wood.length:''].filter(Boolean).join(' · ')
}
function shortGoal(){
 const a=obstacleText().split(' · ').filter(Boolean).map(x=>x.replaceAll(' ',''))
 return a.length>2?a.slice(0,2).join(' ')+'\n'+a.slice(2).join(' '):a.join(' ')||'花炮规则'
}
function rules(i){
 const z=barriers[i],rule=trail.describe(i)
 if(rule)return '<p class="zoneRule">'+rule+'</p>'
 if(!z||!z.ice.length&&!z.wood.length)return ''
 return '<p class="zoneRule">交单前清完障碍。'+(z.ice.length?'消除冰格内的食材破冰。':'')+(z.wood.length?'消除木箱格内或上下左右的食材拆箱。':'')+'花炮也有效。</p>'
}
const flowers=()=>petals[stage()]
const double=i=>layers[stage()]?.includes(i)
function supplyPower(){
 const type=boosts[stage()]
 if(!type)return
 const pos=[12,11,13,7,17,...challenge.powers.keys()].find(i=>!challenge.powers[i])
 if(pos!==undefined)challenge.powers[pos]=type
}
const route=s.route={edition:4,legacy,span,cursor,frontier,mission:trail.restore(cursor%span,oldPath.mission),keepBudget:s.route?.keepBudget??(s.route?.edition===2&&continuing&&s.orders>=12),cleared:Array.isArray(s.route?.cleared)?s.route.cleared:[],help:Math.min(2,nat(s.route?.help)),touched:Array.isArray(s.route?.touched)?s.route.touched:[],start:Math.min(s.orders,nat(s.route?.start??s.orders)),stars:Array.isArray(s.route?.stars)?s.route.stars.filter(n=>[1,2,3].includes(n)).slice(0,s.orders):[],
 picked:petals[cursor%span].filter(i=>s.route?.picked?.includes?.(i))}
route.best=Array.from({length:frontier},(_,i)=>Math.min(3,nat(oldPath.best?.[i])||route.stars[i-route.start]||0))
if(!legacy&&!challenge.used&&!route.picked.length&&!challenge.powers.some(Boolean))supplyPower()
const flowerText=()=> '✿ '+route.picked.length+'/'+flowers().length
function decorateBoard(board,{ice,wood,mission},idx,run){
 trail.paint(board,mission)
 board.querySelectorAll('.mb-tile').forEach((el,i)=>{
  const kind=ice.includes(i)?'ice':wood.includes(i)?'wood':''
  if((el.dataset.barrier||'')!==kind){
   el.querySelector('.barrier')?.remove()
   el.dataset.barrier=kind
   if(kind)el.insertAdjacentHTML('beforeend','<span aria-hidden="true" class="barrier '+kind+'">'+(kind==='ice'?'❄':'')+'</span>')
   const label=kind==='ice'?'冰块，消除本格食材':kind?'木箱，消除本格或相邻食材':''
   if(label)el.setAttribute('aria-description',label)
   else el.removeAttribute('aria-description')
  }
  const need=petals[idx].includes(i)&&!run.picked.includes(i)
  if(need&&!el.querySelector('.bud'))el.insertAdjacentHTML('beforeend','<span class="bud">✿</span>')
  if(need)el.querySelector('.bud').textContent=layers[idx]?.includes(i)&&!run.touched.includes(i)?'✿²':'✿'
  if(!need)el.querySelector('.bud')?.remove()
 })
}
function markFlowers(){
 decorateBoard(tray,obstacles(),stage(),route)
 if($('#route'))$('#route').textContent='第'+(route.cursor+1)+'关 '+flowerText()+' ›'
}
function showRoute(page=Math.floor(route.cursor/4)){
 if($('.mb-grid[aria-busy=true]'))return
 const last=Math.floor(route.cursor/4),base=page*4,range=route.span
 // 目录始终跳到主线关卡。未满星顺着当前章向后找，末章后回到第一章。
 const offset=(page+1)*4%range
 const missing=route.best.findIndex((score,i)=>i>=offset&&score<3)
 const nextMissing=missing===-1?route.best.findIndex(score=>score<3):missing
 const picker='<div class="rNav">'+(page>1?tool('rFirst','第一章'):'')+
  '<select aria-label="按章节找关" id="rJump">'+chapters.slice(0,range/4).map((title,i)=>'<option value="'+i+'" '+(i===page%(range/4)?'selected':'')+'>'+(i*4+1)+'～'+(i*4+4)+' '+title+'</option>').join('')+'</select>'+
  (nextMissing>=0?'<button id="rMissing" class="rMissing">补星 '+(nextMissing+1)+' ›</button>':'')+'</div>'
 const stops=entries.slice(base%range,base%range+4).map(([dish],i)=>{
  const n=base+i,id=n%range,score=route.best[id]||0
  const action=n<route.cursor?'<button class="rReplay" data-replay="'+id+'">'+('★'.repeat(score)+'☆'.repeat(3-score))+' 回玩</button>':'<em>'+(n===route.cursor?'挑战中':'未开启')+'</em>'
  return '<div class="'+(n===route.cursor?'here':'')+'"><b>'+(n+1)+'</b>'+(n===route.cursor?current().name:dish)+action+'</div>'
 }).join('')
 popup(heading('第 '+(page+1)+' 章 · '+chapters[page%(range/4)])+shot('route','桃夭和街坊')+picker+
  '<section class="stops">'+stops+'</section><p class="routeGift">'+(page<last?'回玩只补星，原单保留':page>last?'完成前一章解锁':'过第 '+(base+4)+' 关额外得 20 文')+'</p>'+
  rules(base%range)+'<p>'+(range<total?'旧单完成后进入第 '+(route.frontier+1)+' 关':'共 '+total+' 关 · 第 '+(Math.floor(page/(range/4))+1)+' 轮')+'　✿² 要消两次</p><p>交单得一星，剩至少三分之一步数再得一星。采齐桃花加一星和 5 文。</p>'+
  '<div class="buttons">'+(page?tool('prevPage','上一章'):'')+main('resumeRoute','回第 '+(route.cursor+1)+' 关')+(page<(Math.floor(last/(range/4))+1)*(range/4)-1?tool('nextPage','下一章'):'')+'</div>')
 $('.stops').after($('#resumeRoute').parentElement)
 if(base%range>=200){
  const trial=base%range===396?400:201+20*Math.floor((base%range-200)/20)
  const b=document.createElement('button')
  b.className='soft';b.id='kwTrial';b.textContent='免费试学 · '+(trial===400?'归伞开巷':['两碗趁热','翻面竹筛','引水过花畦','穿梭送布','全巷开张','小黄伞','四叶水车','双生邮戳','两味分笼','水车送米'][(trial-201)/20])
  b.onclick=()=>window.previewRoute(()=>showRoute(page),trial)
  $('.routeGift').before(b)
 }
 $('#rJump').onchange=e=>showRoute(Number(e.target.value))
 if($('#rMissing'))$('#rMissing').onclick=()=>practice(nextMissing,false,()=>showRoute(Math.floor(nextMissing/4)))
 $('#page img[alt="桃夭和街坊"]').className='routeArt'
 $('#resumeRoute').onclick=()=>{hide();if(!left())out()}
 if(page)$('#prevPage').onclick=()=>showRoute(page-1)
 if($('#rFirst'))$('#rFirst').onclick=()=>showRoute(0)
 if($('#nextPage'))$('#nextPage').onclick=()=>showRoute(page+1)
 for(const b of $$('.rReplay'))b.onclick=()=>practice(+b.dataset.replay,false,()=>showRoute(page))
}
window.previewRoute=(onBack,level=101)=>practice(Number.isInteger(level)&&level>100&&level<=total?level-1:100,true,onBack)
function practice(idx,demo,onBack){
 if(!demo&&idx>=route.frontier)return
 trail.practice({idx,demo,onBack,popup,hide,sfx,route,entries,art,shot,save,budgets,barriers,petals,layers,boosts,decorateBoard})
}
function limit(){
 const need=Object.values(current().goal).reduce((a,b)=>a+b,0)
 if(route.legacy||route.keepBudget){
  const old=route.legacy?Math.max(6,Math.ceil(need*.29)):Math.ceil(need*.34)+2+(layers[stage()]?.length?1:0)
  return Math.max(old,stepBudget(stage(),need))+route.help
 }
 return stepBudget(stage(),need)+route.help
}
const left=()=>Math.max(0,limit()-challenge.used)
const par=()=>Math.ceil(limit()/3)
function out(){
 if(mode!==0||left())return
 lesson.clear()
 popup(heading('这单用完步数啦')+(obstacleText()?'<p>还剩 '+obstacleText()+'，先重试清障吧。</p>':'')+'<p>重试加步 · 本关累计 +'+Math.min(2,route.help+1)+' 步</p>'+'<p>免费重试会清空本单食材和花炮，已用的收成不返还。菜园能补食材，不能清障。</p><div class="buttons">'+tool('rescue','看订单')+main('retryOrder','重新挑战')+'</div>')
 $('#rescue').onclick=readOrder
 $('#retryOrder').onclick=()=>{
  hide();mido.reset();route.help=Math.min(2,route.help+1);route.cleared=[];route.picked=[];route.touched=[];route.mission=trail.restore(stage());challenge.used=0;challenge.powers.fill('');supplyPower();s.progress={}
  head();engine.retry()
 }
}
s.foundFish=()=>fishes.filter(k=>s.found[k]).length
function save(){try{localStorage.setItem(STORE,JSON.stringify(s));storage=true}catch{storage=false}}
let ac
function unlock(){
 if(!s.sound)return
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
}
document.addEventListener('pointerdown',unlock,{passive:true})
// 耳朵随情绪切换独立手绘姿态，衣装编号始终取当前试穿或已穿戴项。
let mood='suit',moodTimer,idleTimer
const expressions={suit:'日常',happy:'欢呼',shy:'害羞',sleep:'瞌睡'}
function portrait(trigger=false){
 const id=mode===3?selected:s.suit
 const el=mode===7?$('#yardBunny img'):pet
 if(!el)return
 const key=art[mood+id]?mood+id:'suit'+id
 if(el.dataset.pose!==key){el.dataset.pose=key;el.src=art[key]}
 window.lopPose(el,id,mood,trigger)
 el.alt=ROLE.name+' · '+looks[id]+' · '+expressions[mood]
}
function react(pose){
 clearTimeout(moodTimer)
 mood=pose;portrait(true)
 if(pose==='happy'||pose==='shy')moodTimer=setTimeout(()=>react('suit'),1900)
}
function wake(){
 if(mood==='sleep')react('suit')
 clearTimeout(idleTimer)
 idleTimer=setTimeout(()=>react('sleep'),30000)
}
for(const e of ['pointerdown','keydown'])document.addEventListener(e,wake,true)
wake()
function sfx(key){
 if(key==='win'||key==='merge')react('happy')
 if(key==='fail')react('shy')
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
 list.find(b=>b.dataset.game==='4')?.classList.toggle('badge',tasks.some(isReady))
 $('#fairTab')?.classList.toggle('new',!s.fair.seen)
 $('#homeTab')?.classList.toggle('new',!s.home.visited&&s.coins>=20)
 $('#openDraw')?.classList.toggle('badge',!s.silk.gift)
}
const $$=selector=>Array.from(document.querySelectorAll(selector))
function pay(n){s.coins+=n;showMoney();animate($('#cash'),'paid');animate(ham,'nod');save()}
function isReady(t,i){return t[2](s)>=t[3]&&!s.claimed.includes(i)}
function discover(k,n=1){s.found[k]=(s.found[k]||0)+n}
const ribbon=t=>'<span class="ribbon">'+t+'</span>'
const feature=t=>'<div class="feature">'+t+'</div>'
const prize=t=>'<div class="prize">'+t+'</div>'
// 关卡固定障碍与星级，另一张单更换客人、食材和工钱。
function current(choice=s.dispatch.pick){
 const [dish,recipe]=entries[stage()],batch=Math.floor(route.cursor/route.span),goal={}
 const staples=['rice','peach','leaf','yam','berry']
 const first=stage()<100?alley.order(s.orders):trail.request(stage(),alley,dish)
 const id=(first.id+choice)%4
 const guest=choice?{id,name:alley.neighbors[id][0],face:window.portraits[id],
  wish:['绣坊刚收工，给姑娘们包一盒带回家吧。','想在花架下招待客人，帮我备份茶点吧。','要赶一趟夜船，帮我把点心包严实些。','这一趟要翻山，带些点心分给乡亲们。'][id],
  reply:['姑娘们还没走到家就吃光啦。','花铺的客人都在打听你家铺子呢。','在船上拆开纸包，满船都是香气。','孩子们让我捎一句，谢谢桃夭掌柜！'][id]}:first
 for(const [k,n] of Object.entries(recipe)){
  const key=staples[(staples.indexOf(k)+choice)%5]
  goal[key]=n+Math.min(batch,3)*3
 }
 const mainKey=Object.keys(goal)[0]
 goal[mainKey]+=choice*3
 const name=choice?names[mainKey]+(choice===1?'酥饼':'礼盒'):dish
 return {guest,name,goal,fee:24+Math.min(24,Math.floor(s.orders/2)*3)+choice*9}
}
const targets=()=>Object.entries(current().goal).filter(([k,n])=>(s.progress[k]||0)<n).map(([k])=>k)
function head(){
 mido.paint()
 if(mode===7||mode===8){engine?.redraw();showMoney();return}
 portrait()
 ham.setAttribute('aria-label',mode===1?'小掌柜袖袋，点击存取食材':'和'+ROLE.name+'说话，看看害羞的耳朵')
 let html=''
 if(mode===6){engine?.redraw?.();showMoney();return}
 if(mode===0){
  const {name,goal,fee}=current()
  html=alley.badge(current().guest,'第 '+(route.cursor+1)+' 关')+'<h2>'+name+'</h2><div class="needs">'+Object.entries(goal).map(([k,n])=>{
   const have=s.progress[k]||0
   return '<div class="need">'+shot(k,names[k])+'<b class="'+(have>=n?'done':'')+'">'+(have>=n?icon('tick'):'')+have+'/'+n+'</b></div>'
  }).join('')+'</div>'+prize('<button id="moveMeter" class="'+(left()<=3?'lastMoves':'')+'"><i style="width:'+left()/limit()*100+'%"></i><b>剩 '+left()+'/'+limit()+' 步 ›</b></button>'+icon('coin')+fee)
 }else if(mode===1){
  html=sweets.order()+sweets.pantry.headBar(delivery.dockButton())
 }else if(mode===2){
  html=delivery.fishHead()
 }else if(mode===3){
  html=ribbon(!s.owned.includes(selected)?'试穿中':selected===s.suit?'穿戴中':'已拥有')+'<h2>'+looks[selected]+'</h2><p>'+about[selected]+'</p>'
 }else {
  const chapter=Math.min(Math.floor(s.orders/4),3)
  html=ribbon('掌柜手账')+'<h2>'+tales[chapter][0]+'</h2><p>交单 '+s.orders+' 份　桃糕 '+pastry.cakes(s)+' 笼</p>'+feature('图鉴 '+(keys.filter(k=>s.found[k]).length+delivery.seenCount())+'/17 · 衣装 '+s.owned.length+'/'+looks.length)
 }
 if(mode===0)markFlowers()
 row('#order',html);showMoney()
 if(mode===0&&$('#learn'))$('#learn').textContent=shortGoal()+' ›'
 if(mode===0)$('#moveMeter').onclick=()=>{
  if($('.mb-grid[aria-busy=true]'))return
  if(!left())return out()
  popup(heading('步数与花炮')+rules(stage())+'<p>成功交换或手动重排消耗 1 步。无效交换和连消不扣额外步数。</p><p class="quote">横四连 ↔ 清一行　竖四连 ↕ 清一列<br>五连、L 形或 T 形 ✚ 清十字</p><p>把带箭头的食材和邻格交换，或消掉它，就能引爆。扫到别的花炮会接着炸。</p><p class="muted">交单得 1 花印，剩至少 '+par()+' 步再得 1 枚。现有 '+challenge.stamps+' 枚。</p>'+main('resumeMoves','继续挑战'))
  $('#resumeMoves').onclick=hide
 }
 if(mode===1){$('#mgMenu').onclick=sweets.book;sweets.pantry.bindHead()}
 if(mode===1||mode===2)delivery.bindHead()
 if(mode===0||mode===1)$('#whoOrdered').onclick=readOrder
 if(mode===0&&Object.keys(farmstead.portion(s,current().goal)).length)$('#whoOrdered').classList.add('has-produce')
}
function readOrder(){
 if($('.mb-grid[aria-busy="true"]'))return note('等这一手消完再看留言吧')
 if(mode===1&&s.sweets.focus!=='cake')return sweets.letter()
 if(mode===1&&delivery.armed())return delivery.open()
 const kitchen=mode===1,guest=kitchen?alley.cake(s.cakes):current().guest
 const {name,goal,fee}=current()
 const needs=kitchen?shot('cake')+' 出笼自动送达':Object.entries(goal).map(([k,n])=>'<span>'+shot(k,names[k])+(s.progress[k]||0)+'/'+n+'</span>').join('')
 const take=Object.entries(farmstead.portion(s,goal)),orderNo=s.orders
 const text=take.map(([k,n])=>names[k]+' × '+n).join('、')
 const offer=kitchen?'':take.length?'<p class="g-offer">从菜篮取出 '+text+'</p>'+main('fillOrder','用收成补单'):'<button id="orderGarden" class="g-link">'+ruralArt('garden')+' 去小家种菜补订单 ›</button>'
 popup(alley.face(guest)+heading(guest.name+'的订单')+'<p class="quote">「'+guest.wish+'」</p><b>'+(kitchen?'桃花糕笼':name)+'</b><div class="letter-items">'+needs+'</div><p class="muted">送达后收 '+(kitchen?(window.cook.pair()?'整笼 20 文或分装 24 文':'20 文'):fee+' 文和两次米袋补给')+' · 好感 +1</p>'+(!kitchen&&mode===0?'<p>'+tool('pickOrder','查看可接订单 ›')+'</p>':'')+offer+(take.length&&!kitchen?tool:main)('backOrder',kitchen?'继续合米糕':'继续消消乐'))
 if($('#pickOrder'))$('#pickOrder').onclick=mido.choose
 $('#backOrder').onclick=hide
 if($('#orderGarden'))$('#orderGarden').onclick=()=>{hide();go(7);engine.garden()}
 if($('#fillOrder'))$('#fillOrder').onclick=e=>{
  if(!e.currentTarget.isConnected||mode!==0||s.orders!==orderNo||$('.mb-grid[aria-busy="true"]'))return
  for(const [k,n] of take)if(s.farm.produce[k]<n)return
  for(const [k,n] of take)s.farm.produce[k]-=n
  hide();collectOrder(Object.fromEntries(take),1);engine.refreshLesson()
 }
}
function popup(html,cleanup=null){
 engine?.pause?.()
 if(dialog.open)hide()
 dialogCleanup=cleanup
 $('#toast').classList.remove('show')
 row('#page',html);dialog.showModal();$('#page').scrollTop=0
}
function hide(){
 if(dialog.open)dialog.close()
 const fn=dialogCleanup;dialogCleanup=null;fn?.()
}
// 消消乐在 pointerup 结算。减少动态效果时，紧接着的 click 可能落到新弹窗。
let fromBoard=false
document.addEventListener('pointerdown',e=>{fromBoard=!!e.target.closest?.('.mb-grid,.mg-board')},true)
document.addEventListener('pointercancel',()=>{fromBoard=false},true)
document.addEventListener('click',e=>{
 const stray=fromBoard&&e.detail&&e.target.closest?.('dialog[open]')
 fromBoard=false
 if(stray){e.preventDefault();e.stopImmediatePropagation()}
},true)
dialog.addEventListener('cancel',e=>{e.preventDefault();hide()})
dialog.querySelector('form').onsubmit=e=>{e.preventDefault();hide()}
dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))hide()})
const heading=t=>'<h2 id="dtitle">'+t+'</h2>'
function collectOrder(counts,combo,hits=[],after){
 mido.turn(combo,hits)
 const zone=obstacles()
 const broken=after?[...zone.ice.filter(i=>!after.ice.includes(i)),...zone.wood.filter(i=>!after.wood.includes(i))]:window.breakTiles(zone,hits)
 const delivered=trail.notice(zone,after)
 if(after)route.mission=after.mission
 route.cleared.push(...broken)
 for(const i of hits){
  if(!flowers().includes(i)||route.picked.includes(i))continue
  if(double(i)&&!route.touched.includes(i))route.touched.push(i)
  else route.picked.push(i)
 }
 const {name,goal,fee}=current(),wants=targets(),guest=current().guest
 let goods=[]
 for(const [k,n] of Object.entries(counts)){
  discover(k,n)
  if(wants.includes(k)){
   const before=s.progress[k]||0
   s.progress[k]=Math.min(before+n,goal[k])
   goods.push(names[k]+' +'+(s.progress[k]-before))
  }
 }
 if(targets().length||obstacleText()){
  head();save()
  if(!targets().length)note('食材已齐，还需'+obstacleText())
  else if(delivered)note(delivered+'　'+goods.join(' '))
  else if(broken.length)note('清障 ×'+broken.length+'　'+goods.join(' '))
  else if(goods.length){if(combo>1)react('happy');note((combo>1?combo+' 连消！':'')+goods.join('　'));animate(ham,'nod')}
  else note('消掉订单里的食材就能交单啦')
  return
 }
 const stamps=left()>=par()?2:1
 const bloom=route.picked.length===flowers().length
 const milestone=route.frontier<=stage()&&stage()>=200&&(stage()+1)%20===0?['月牙的手写价牌 · 点心窗的街坊回忆里可挂','小熊猫竹筛架','滴水小风铃','绣金燕尾帘边','桃花巷百窗全景','','','','','雨过桃花巷'][Math.floor((stage()-200)/20)]:''
 if(milestone&&stage()===219)s.kiosk.sign=true
 const firstLights=stage()===199&&route.frontier<200
 const continued=route.span<total,cleared=route.cursor+1,stars=stamps+Number(bloom),chest=cleared%4===0
 const shift=mido.finish(bloom,stamps===2)
 const bonus=shift.coins+(bloom?5:0)+(chest?20:0)
 const result=shift.html+'<div class="stars">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div><small>'+(bloom?'采齐桃花 +5 文':'桃花 '+route.picked.length+'/'+flowers().length)+(chest?' · 章末礼 +20 文':'')+'</small>'
 route.best[stage()]=Math.max(stars,route.best[stage()]||0)
 route.frontier=Math.max(route.frontier,stage()+1)
 route.cursor=route.span<total?route.frontier:cleared
 route.mission=trail.restore(route.cursor%total)
 route.stars.push(stars);route.picked=[];route.touched=[];route.legacy=false;route.span=total;route.cleared=[];route.help=0;route.keepBudget=false
 challenge.stamps+=stamps;challenge.used=0
 s.dispatch.sent[guest.id]++;s.dispatch.pick=0
 s.orders++;supplyPower();s.progress={};s.bonus+=2
 const extra=Math.min(combo-1,5)*2
 const tip=lesson.orderTip(!leaving&&s.orders!==12)
 pay(fee+extra+bonus);head()
 if(leaving){return}
 sfx('win')
 if(s.orders===12){ending(fee+extra+bonus,guest,stamps,result);mido.after();return}
 const title=continued?'旧单送达 · 新章开启':route.cursor%total===0?chapters.at(-1)+' · 全程通关':s.orders%4===0&&s.orders<=12?tales[s.orders/4][0]:'第 '+cleared+' 关通过'
 const story=(milestone?'<p class="kwQuote">首通礼 · '+milestone+'</p>':'')+(milestone&&cleared===400?window.laneView(true,false,true)+'<p>在米铺点店匾或门边伞架，选「百窗全景」换上雨过桃花巷。</p>':milestone&&cleared===300?window.laneView(true)+'<p>在米铺点店匾，选「百窗全景」换外景。</p>':'')+(firstLights?'<p class="quote" id="ftPrize">百家灯火亮啦！在长桌饭分工时切换夜景，收一张灯下合照。</p>':'')+([60,68,76].includes(stage())||stage()>=100&&stage()%20===0?rules(stage()):'')+(s.orders%4===0&&s.orders<=12?'<p>'+tales[s.orders/4][1]+'</p>':'')
 const lead=(!s.home.level&&s.orders===1)?'<div class="houseLead">'+alley.houseIcon+' 攒够 20 文啦，点左上「小家」能盖房。</div>':''
 popup(alley.face(guest)+heading(title)+result+'<br><b>'+name+'送到了'+guest.name+'手上</b><p class="quote">「'+guest.reply+'」</p><div class="g-line">花印 +'+stamps+' · 好感 +1　'+farmstead.friendship(s,guest.id)+'</div><div class="reward">'+icon('coin')+' +'+(fee+extra+bonus)+(extra?'（含连消 '+extra+'）':'')+shot('bag')+' 米袋补给 +2 次</div>'+story+tip+lead+'<p>'+tool('nextPick','自选下一单 ›')+'</p>'+main('more',(route.cursor%total===0?'新一轮':'下一关')+' · '+current().name))
 $('#nextPick').onclick=mido.choose
 mido.after()
 $('#more').onclick=hide
}
function pouch(key,chosen){
 const a=$('#cheek');a.hidden=false
 a.innerHTML=key?shot(key,pastry.names[key]):chosen?'存这里':'袖袋'
 a.classList.toggle('ready',chosen)
 ham.setAttribute('aria-label',key?'点我取回'+pastry.names[key]:'点我暂存选中的食材')
}
function supply({full,kind,count,cost}){
 const button=$('#add')
 const label=full?'盘满了 · 找一对':kind==='bag'?'免费取米袋 · '+s.bonus+' 次':
  !count?'缺铜钱 · 怎么补货？':'取稻穗 '+count+' 束，花费 '+cost+' 文'
 if(button.getAttribute('aria-label')!==label){
  button.setAttribute('aria-label',label)
  if(cost)button.innerHTML='取稻穗 ×'+count+'<span class="rice-price">'+icon('coin')+cost+' 文</span>'
  else button.textContent=label
 }
 if($('#gold').textContent!==String(s.coins)){
  showMoney()
  animate($('#cash'),'paid')
 }
}
function restockHelp(cost=0){
 popup('<div class="gift">'+shot('bag')+'</div>'+heading(cost?'还差 '+(cost-s.coins)+' 文':'铜钱用完啦')+
  '<p>稻穗每束 1 文。去消消乐交一单，除了铜钱，还能免费取两次米袋。</p>'+
  '<p>也可以钓鱼赚铜钱。盘里的食材和袖袋都会留着。</p>'+
  '<div class="buttons">'+tool('earnFish','去钓鱼')+main('earnOrder','去消消乐')+'</div>'+tool('stayKitchen','留在后厨'))
 $('#earnFish').onclick=()=>{hide();go(2)}
 $('#earnOrder').onclick=()=>{hide();go(0)}
 $('#stayKitchen').onclick=hide
}
function sell(){
 if(delivery.hold())return
 const buyer=alley.cake(s.cakes).name
 s.cakes++;pay(20);head();spark();sfx('win')
 engine?.refreshSupply?.()
 if(lesson.sold(buyer))$('#toast').classList.remove('show')
 else note(buyer+'收到了桃花糕 · 铜钱 +20 · 好感 +1')
}
function caught(key,perfect){
 const fresh=delivery.fresh(key),coin=(perfect?12:6)+(fresh?4:0)
 if(!delivery.land(key)){freshKitchen.land(s,key);discover(key)}
 pay(coin);head()
 if(fresh||perfect)spark()
 if(!lesson.landed(key,coin,perfect))note((fresh?'新图鉴 · ':'')+names[key]+'　铜钱 +'+coin)
}
function action(text,busy){const b=$('#cast');if(b){b.disabled=busy;b.textContent=text}}
const lesson=window.openSchool({s,names,current,targets,shot,go,hide,summon,
 refresh(restart=false){
  if(mode===3){
   if(restart){category='全';selected=s.suit;closet(true)}
   else lesson.dress(selected,category)
  }else{
   // 教学进度单独保存。同页重学没有重新挂载棋盘，也要保存已切回的桃花糕食谱。
   if(mode===1&&restart){save();head()}
   engine?.refreshLesson?.(restart)
  }
 }
})
const base={state:s,art,lesson,hamster:ham,note,save,sfx,discover,pouch,supply,restockHelp,targets,action}
const tool=(id,label,pic='')=>'<button id="'+id+'" class="soft">'+(pic?icon(pic):'')+label+'</button>'
const main=(id,label)=>'<button id="'+id+'" class="primary">'+label+'</button>'
const tip=t=>'<div class="tip">'+t+'</div>'
const sweets=pastry.kitchen({s,shot,icon,heading,popup,hide,main,tool,head,save,pay,sfx,spark,note,lesson,go,engine:()=>engine,
 reward:()=>tasks.filter((t,i)=>t[2]===pastry.variety&&isReady(t,i)).reduce((v,t)=>v+t[4],0),
 ledger:()=>{hide();book=2;go(4)}})
function mergeTools(){
 tools.innerHTML=tool('recipe','食谱'+(pastry.variety(s)?'':'<span class="mgNew">新</span>'))+main('add','')+tool('stash',s.merge.pocket?'取回':'暂存')
 $('#recipe').onclick=sweets.book
 $('#add').onclick=()=>engine.add()
 $('#add').onkeydown=e=>{if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault()}
 $('#stash').onclick=()=>engine.pocket()
}
function go(index,route={}){
 if(index===2&&route.fishingForMeal)s.ferry.spot=0
 if(index===1&&pastry.products.includes(route.recipe)){
  if(route.keep!==undefined)s.sweets.keep=route.keep
  if(mode===1)return sweets.track(route.recipe)
  s.sweets.focus=route.recipe
 }
 if(index===mode)return
 react('suit')
 leaving=true;engine?.destroy?.();engine=null;leaving=false
 tray.replaceChildren();tools.replaceChildren()
 $('#cheek').hidden=true;$('#toast').classList.remove('show');$('#spark').innerHTML=''
 mode=index;$('#counter').dataset.mode=index
 returnSign.textContent=index===7?ROLE.name+'小家':route.fishingForMeal?'‹ 回铺加菜':'‹ 回米铺'
 returnSign.onclick=()=>go(8,{addSide:route.fishingForMeal})
 $('#homeTab b').textContent=index===7?'回铺':'小家'
 $('#homeTab').setAttribute('aria-label',index===7?'回到米铺':ROLE.name+'的小家')
 lesson.enter(index)
 $$('#tabs button').forEach((b,i)=>b.setAttribute('aria-current',String(index===Number(b.dataset.game))))
 if(mode===8){engine=window.mountDining({s,art,icon,shot,go,mido,pay,save,sfx,guide,popup,heading,hide,alley,nat})
  if(route.addSide)engine.addSide()
  if(route.fromCabinet){
   const i=s.dining.seats.findIndex(t=>t.step<2)
   if(s.dining.seats[s.dining.active]?.step>=2){
    if(i>=0)$('#dnSeats [data-seat="'+i+'"]')?.click()
    else note('先完成手上的单，下一位客人就能点柜中甜品')
   }
  }
  return
 }
 if(mode===3){category='全';selected=s.suit}
 head()
 if(mode===0){
  tools.innerHTML='<button class="tip" id="route"></button>'+'<button class="tip" id="learn">花炮规则 ›</button>'+tool('hint','提示','bulb')+tool('swap','重排 −1','shuffle')
  $('#learn').onclick=()=>$('#moveMeter').click()
  engine=window.mountMatch(tray,{...base,head,left,out,obstacles,collect:collectOrder})
  markFlowers();$('#learn').textContent=shortGoal()+' ›';$('#route').onclick=()=>showRoute()
  $('#hint').onclick=()=>engine.hint();$('#swap').onclick=()=>engine.shuffle()
 }else if(mode===1){
  mergeTools()
  engine=window.mountMerge(tray,{...base,cook:window.cook,sweets,collect:sell,pouch:(k,b)=>{pouch(k,b);$('#stash').textContent=k?'取回':'暂存'}})
  window.cook.mount()
  if(route.cabinet)sweets.pantry.cabinet()
 }else if(mode===2){
  tools.innerHTML=tip(shot('carp')+'上钩 6 文 · 完美 12 文')+main('cast','抛竿')
  engine=window.mountFish(tray,{...base,collect:caught,pick:delivery.pick,names});delivery.styleLake();$('#cast').onclick=()=>engine.cast()
 }else if(mode===3)closet(true)
 else if(mode===6){
  engine=festival.mount(tray,{...base,shot,icon,tools,tool,main,popup,heading,hide,spark,looks,
   refresh(){head();animate($('#cash'),'paid');animate(ham,'nod')},
   openCloset(id){hide();go(3);category='游园';selected=id;closet(true)}
  })
  showMoney()
 }else if(mode===7){
  engine=alley.mount({s,meal:route.meal,react,portrait,names,current,readOrder,tray,tools,shot,icon,tool,main,heading,popup,hide,save,lesson,pay,sfx,note,go,spark})
  if(route.meal||route.tend)engine.garden()
 }else ledger()
}
window.bindLopTouch(root=>root!==ham||mode!==1,(kind,root)=>{
 const line={pat:'再摸一下嘛～',poke:'咦！脸蛋不是糯米团呀～',pull:'啵！耳朵弹回来啦～'}[kind]
 sfx('pop')
 if(root.matches('.large'))$('.petHint').textContent=line
 else note(line)
})
ham.onclick=()=>{
 animate(ham,'nod')
 if(mode===1){engine.pocket();return}
 react('shy');sfx('pop');note(sayings[Math.floor(Math.random()*sayings.length)])
}

let category='全'
const tierFor=i=>silkPool.tier(i)
const shop=pavilion({s,art,shot,icon,looks,lesson,heading,dialog,popup,hide,save,sfx,
 visitOrders(){hide();go(0)},
 visitFair(){hide();if(mode===6)engine.map();else go(6)},
 refresh(){
  if(mode===3)closet()
  else {head();if(mode===4)ledger();if(mode===1)engine.refreshSupply()}
  animate($('#cash'),'paid')
 },
 visit(id){
  hide()
  category='全'
  if(mode!==3)go(3)
  selected=id;closet(true)
 },
 equip(id){
  s.suit=id;save()
  if(mode===3){category='全';selected=id;closet(true)}
  else head()
  animate(ham,'nod');sfx('win')
 }
})
function summon(){
 if($('.mb-grid[aria-busy="true"]'))return note('等这一手消完就能抽卡啦')
 shop.open()
}
function closet(focus=false){
 head()
 const filters=['全','已有','常服','游园',...silkPool.tierNames]
 const accepts=i=>category==='全'||(category==='已有'?s.owned.includes(i):category==='常服'?i<5:category==='游园'?i>=21&&i<24:silkPool.tierNames[tierFor(i)]===category)
 const previous=tray.querySelector('.cloth-list')?.scrollTop||0
 const shown=looks.map((name,i)=>i).filter(i=>accepts(i)&&(i<30||s.owned.includes(i)))
 const own=s.owned.includes(selected),r=tierFor(selected),redeemable=r>=0&&!own
 const prizeLook=selected>=21&&selected<24,locked=prizeLook&&!own
 const target=festival.goals[selected-21]
 const fairTag='<span class="tier fg-grade">游园</span>'
 const title=locked?'已集 '+festival.sets(s.fair)+' / '+target+' 套章':redeemable?spool+'锦缎 '+s.silk.thread:('已收集 '+s.owned.length+' / '+looks.length)
 $('#order').insertAdjacentHTML('beforeend','<div class="cloth-count">'+(prizeLook?fairTag:r<0?'':silktag(r))+title+'</div>')
 tray.innerHTML='<div class="rack"><div class="pick-tier">'+filters.map(f=>'<button data-select="'+f+'" aria-pressed="'+(f===category)+'">'+(f==='全'?'全部':f)+'</button>').join('')+'</div><div class="cloth-list">'+shown.map(i=>{
  const have=s.owned.includes(i),lv=tierFor(i)
  return '<button class="look silk'+lv+'" aria-pressed="'+(selected===i)+'" data-id="'+i+'">'+(i===31?'<span class="tier fg-grade">裁衣</span>':i===30?'<span class="tier fg-grade">奇遇</span>':i>=21&&i<24?fairTag:lv<0?'':silktag(lv))+shot('suit'+i)+'<b>'+looks[i]+'</b><span class="'+(s.suit===i?'worn':'')+'">'+(have?(s.suit===i?'穿戴中':'已拥有'):i>=21&&i<24?'集 '+festival.goals[i-21]+' 套章':lv<0?icon('coin')+' '+price[i]:spool+' '+silkPool.need[lv]+' 兑换')+'</span></button>'
 }).join('')+'</div></div>'
 const box=$('.cloth-list')
 box.scrollTop=previous
 if(focus){
  const cell=$('.look[aria-pressed=true]')
  if(cell)box.scrollTop=Math.max(0,cell.offsetTop-4)
 }
 $$('.pick-tier button').forEach(b=>b.onclick=()=>{
  category=b.dataset.select
  const index=looks.findIndex((n,i)=>accepts(i))
  selected=category==='已有'||category==='全'?s.suit:index
  sfx('tap');closet(true)
 })
 $$('.look[data-id]').forEach(b=>b.onclick=()=>{
  selected=Number(b.dataset.id);sfx('tap');animate(ham,'nod');closet()
  const cell=$('.look[aria-pressed=true]'),parent=$('.cloth-list')
  if(cell.offsetTop+cell.offsetHeight>parent.scrollTop+parent.clientHeight)parent.scrollTop=cell.offsetTop+cell.offsetHeight-parent.clientHeight+5
  if(cell.offsetTop<parent.scrollTop)parent.scrollTop=Math.max(0,cell.offsetTop-5)
 })
 tools.innerHTML='<button class="soft mirror">试衣镜</button>'+main('wear',own?(s.suit===selected?'穿戴中':'换上这套'):locked?'去游园集章':r<0?icon('coin')+' '+price[selected]+' 购入穿上':spool+' '+silkPool.need[r]+' 兑换穿上')+'<button id="drawHere" class="soft">'+shot('box')+'抽卡</button>'
 tools.insertAdjacentHTML('beforeend','<button id="seLaunch">裁衣</button>')
 $('#seLaunch').onclick=()=>window.sewing.open()
 $('#wear').disabled=selected===s.suit
 $('#drawHere').onclick=summon
 $('#wear').onclick=()=>{
  if(selected>=30&&!own)return
  if(locked){go(6);return}
  if(!own){
   if(r<0){
    if(price[selected]>s.coins){note('还差 '+(price[selected]-s.coins)+' 文，去交单或钓鱼吧');sfx('fail');return}
    s.owned.push(selected);s.suit=selected;pay(-price[selected])
   }else if(!silkPool.redeem(s,selected)){
    note('还差 '+(silkPool.need[r]-s.silk.thread)+' 锦缎，重复衣裳可得');sfx('fail');return
   }
   spark()
  }
  s.suit=selected
  const fresh=mido.remember()
  if(!fresh)save()
  sfx('win');closet()
  if(!lesson.worn(selected))note(fresh?'双人奇遇新收录 · '+shopFriends.duets[s.mido.wear][1]:'换好啦！'+looks[selected])
 }
 $('.mirror').onclick=()=>{
  popup(heading(looks[selected])+(prizeLook?fairTag:r<0?'':silktag(r))+'<div class="large">'+shot('suit'+selected)+'</div><p>'+about[selected]+'</p>'+(own?'<a id="saveLook" class="primary" download="'+ROLE.name+'·'+looks[selected]+'.png">保存透明立绘</a>':main('ok','继续试穿')),()=>{
   if(mode===3&&!own){lesson.mirror();lesson.dress(selected,category)}
  })
  const mirror=$('.large img'),link=$('#saveLook')
  $('.large').insertAdjacentHTML('afterend','<div class="earChoices">'+Object.entries(expressions).map(([key,name])=>'<button data-ear="'+key+'" aria-pressed="'+(key==='suit')+'">'+name+'</button>').join('')+'</div>')
  $('.earChoices').insertAdjacentHTML('afterend','<small class="petHint" aria-live="polite">摸摸头、戳戳脸，或轻轻拉一下长耳朵</small>')
  function preview(key){
   for(const b of $$('.earChoices button'))b.setAttribute('aria-pressed',b.dataset.ear===key)
   mirror.alt=looks[selected]+' · '+expressions[key]
   if(link){
    link.removeAttribute('href')
    link.download=ROLE.name+'·'+mirror.alt+'.png'
    mirror.onload=()=>{
     const c=document.createElement('canvas');c.width=c.height=640
     c.getContext('2d').drawImage(mirror,0,0,640,640);link.href=c.toDataURL()
    }
   }
   window.lopPose(mirror,selected,key,true)
   mirror.src=art[key+selected]||art['suit'+selected]
  }
  for(const b of $$('.earChoices button'))b.onclick=()=>preview(b.dataset.ear)
  preview('suit')
  if(!own)$('#ok').onclick=hide
 }
 lesson.dress(selected,category)
}
function inspect(k){
 let msg={rice:'点选或滑动相邻两格，连起三束稻穗。',bag:'在后厨合起两束稻穗。',flour:'在后厨把两袋米磨成一碗米粉。',mochi:'两份米粉合到一起，撒上桂花。',cake:'两个桂花糕就能蒸出一笼，卖 20 文。'}[k]
 if(fishes.includes(k))msg='鱼篓还有 '+freshKitchen.stock(s,k)+' 尾，可在米铺备料时加菜。<br>去石桥边钓鱼，等游标进入金色区再提竿。'
 popup(heading(names[k])+'<div class="gift">'+shot(k)+'</div><p>'+(s.found[k]?'累计收集 '+s.found[k]+' 次':'还没收集到')+'</p><p>'+(msg||'在消消乐里把三个'+names[k]+'连成一排。')+'</p>'+main('find','去收集'))
 $('#find').onclick=()=>{if(fishes.includes(k))return delivery.visit(0);hide();go(keys.indexOf(k)>4?1:0,{recipe:"cake"})}
}
function ledger(){
 head()
 if(book===2){
  const multiple=tasks.filter(isReady).length>1
  const active=tasks.map((t,i)=>({t,i})).sort((a,b)=>Number(s.claimed.includes(a.i))-Number(s.claimed.includes(b.i))||Number(isReady(b.t,b.i))-Number(isReady(a.t,a.i)))
  tray.innerHTML='<div class="records">'+(multiple?'<button class="soft" id="collectAll">一键领取 '+icon('coin')+' '+tasks.filter(isReady).reduce((v,t)=>v+t[4],0)+' 文</button>':'')+active.map(({t,i})=>{
   const claimed=s.claimed.includes(i),done=isReady(t,i)
   return '<div class="record"><div><b>'+t[0]+'</b><p>'+t[1]+'　'+Math.min(t[2](s),t[3])+'/'+t[3]+'</p></div><button data-task="'+i+'" '+(claimed?'disabled':'')+' class="'+(done?'primary':'soft')+'">'+(claimed?'已领':done?'领取':'前往')+(claimed?'':icon('coin')+t[4])+'</button></div>'
  }).join('')+'</div>'
  if(multiple)$('#collectAll').onclick=()=>{
   let coins=0
   tasks.forEach((t,i)=>{if(isReady(t,i)){coins+=t[4];s.claimed.push(i)}})
   if(!coins)return
   pay(coins);spark();sfx('win');note('成就奖励 +'+coins+' 文');ledger()
  }
  $$('[data-task]').forEach(b=>b.onclick=()=>{
   const i=Number(b.dataset.task),t=tasks[i]
   if(s.claimed.includes(i))return
   if(!isReady(t,i)){if(i===2)return delivery.visit(0);go(t[5],{recipe:t[2]===pastry.variety?null:'cake'});if(t[2]===pastry.variety)sweets.book();return}
   s.claimed.push(i);pay(t[4]);spark();sfx('win');note('领到 '+t[4]+' 文');ledger()
  })
 }else{
  tray.innerHTML='<div class="album '+(book?'fish-list':'')+'">'+(book?fishes:keys.slice(0,9)).map(k=>'<button class="'+(s.found[k]?'found':'empty')+'" data-thing="'+k+'">'+shot(k)+'<b>'+names[k]+'</b>'+(s.found[k]?'<span>'+s.found[k]+'</span>':'')+'</button>').join('')+'</div>'
  if(book===1)delivery.extendAlbum(tray.firstElementChild)
  $$('[data-thing]').forEach(b=>b.onclick=()=>inspect(b.dataset.thing))
 }
 tools.innerHTML=['食材','鱼获','成就'].map((t,i)=>'<button class="'+(book===i?'primary':'soft')+'" data-book="'+i+'">'+t+(i===2&&tasks.some(isReady)?'可领':'')+'</button>').join('')
 tools.insertAdjacentHTML('beforeend',tool('diary','故事'));$('#diary').onclick=()=>story()
 $$('[data-book]').forEach((b,i)=>b.onclick=()=>{book=i;sfx('tap');ledger()})
}
function ending(fee,guest,stamps,result=''){
 popup(heading('月下灯会')+result+'<div class="last">'+shot('ending','小掌柜把留给你的半块桃糕递到窗前')+'</div><p>'+tales[3][1]+'</p><p class="yours">「'+ROLE.promise+'」</p>'+(fee?'<div class="reward">第 12 单 '+icon('coin')+' +'+fee+'　米袋补给 × 2 · 花印 +'+stamps+'</div>':'')+'<div class="buttons"><a class="soft" id="memory" download="半两米铺·留给你的半块.webp">收下画片</a>'+main('more','继续开店')+'</div>')
 if(guest){$('#more').insertAdjacentHTML('beforebegin','<p>'+tool('nextPick','自选下一单 ›')+'</p>');$('#nextPick').onclick=mido.choose}
 $('#memory').href=art.ending;$('#more').onclick=hide
 if(guest)$('#page .last').insertAdjacentHTML('afterend','<p class="quote">'+guest.name+'收到了桥头小宴。<br>「'+guest.reply+'」</p>')
}
function story(back=false){
 popup(heading('开店故事')+'<div class="stories">'+tales.map(([name,text],i)=>'<section><h3>'+name+'</h3><p>'+(s.orders>=i*4?text:'完成 '+i*4+' 单后翻开')+'</p></section>').join('')+'</div>'+(s.orders>=12?main('viewEnding','回看灯会画片'):'')+main('ok',back?'回到小记':'合上手账'))
 if(s.orders>=12)$('#viewEnding').onclick=()=>ending(0)
 $('#ok').onclick=back?guide:hide
}
// 从主屏幕启动时已经是独立窗口。浏览器全屏只在用户点按时申请。
function screenOption(){
 const doc=document,el=doc.documentElement
 const active=()=>doc.fullscreenElement||doc.webkitFullscreenElement
 if(!active()&&(!matchMedia('(min-width:540px) and (min-height:500px)').matches||
    navigator.standalone||matchMedia('(display-mode:standalone)').matches))return
 const enter=el.requestFullscreen||el.webkitRequestFullscreen,exit=doc.exitFullscreen||doc.webkitExitFullscreen
 const tip='在 Safari 里点“共享” → “添加到主屏幕”，再从图标打开。'
 const canSwitch=enter&&exit&&(doc.fullscreenEnabled||doc.webkitFullscreenEnabled)
 const heading=$('#dtitle')
 if(!canSwitch){
  if('standalone' in navigator)heading.insertAdjacentHTML('afterend','<p class="muted">'+tip+'</p>')
  return
 }
 heading.insertAdjacentHTML('afterend',tool('screenMode',active()?'退出全屏':'全屏游玩'))
 $('#screenMode').onclick=async()=>{
  hide()
  try{
   if(active())await exit.call(doc)
   else await enter.call(el)
  }catch{
   note('standalone' in navigator?tip:'浏览器未允许全屏，仍可在窗口内游玩。')
  }
 }
}
function guide(){
 const school='<section class="school"><b>开店教学</b><small>选一项跟着玩，保留当前进度</small><div class="options">'+[
  ['Match','basket','消消乐'],['Merge','steam','合米糕'],['Fish','pole','钓鱼'],
  ['Fair','lantern','游园'],['Draw','box','抽卡'],['Dress','dress','换装']
 ].map(([id,pic,label])=>tool('learn'+id,shot(pic)+'学'+label)).join('')+tool('learnHome',alley.houseIcon+'学建房与布置')+'</div></section>'
 popup(heading('米铺小记')+school+'<div class="options">'+tool('audio',s.sound?'音效 · 开':'音效 · 关')+tool('log','开店故事')+'</div><button class="pace" id="pace" aria-pressed="'+s.slow+'"><b>慢速模式</b><small>接桃子、提竿、翻牌更从容</small><i>'+(s.slow?'开':'关')+'</i></button><div class="help">'+[
  ['steam','堂食','在米铺点气泡接单，照提示选两样食材。上菜后点收钱。扩建后点左桌或右桌切换，选好的食材会留下。每日完成三份三星单，点口碑领 12 文。点「选招牌」挂菜，合口味的客人在接单时锁定招牌，结账加好感、盖印章。'],
  ['basket','消消乐','点街坊头像看订单留言。交换相邻食材，横竖连成三个就能收下。凑齐并清完冰块和木箱后自动交单。点剩余步数看花炮规则。提示免费，重排扣一步。'],
  ['suit0','小家','点左上角小屋，花 20 文盖房，另加 88 文扩建。试摆免费，确认购买才会扣钱。打开街坊簿，可邀请收到过点心的客人。'],
  ['rice','菜园','点「小家」里的菜园，收菜后点空地播种，点幼苗浇水。点消消乐的街坊头像，确认用收成补单。'],
  ['yam','宠物','选橘饼或芝麻作伴。用收成喂它，菜会长得更快。喂到 3 心，作伴时每块地多收一份。'],
  ['leaf','街坊簿','交单或送糕加 1 点好感，送喜欢的菜加 2 点。好感到 5 和 10 时，街坊有新话想对你说。盖屋认识两位街坊后，备茶点请他们一起喝茶，交情到 3 和 6 时有新故事。'],
  ['steam','合米糕','交一单可免费取两次米袋，用完后稻穗每束 1 文。点「食谱」选直接卖或先存柜。存柜后，等客人点单时取出上菜，也能接外送。两份配料合成馅，再与米粉、桂花糕或另一种馅合成。桃花糕整笼卖 20 文，小窗分装 24 文。外送装船才取货，撤单退回，送到再收钱。点桃夭可以暂存食材。'],
  ['pole','钓鱼','点水面抛竿，咬钩后再点提竿。命中金色区奖 12 文，首次钓到每种鱼获另奖 4 文。点钓点牌能换水域，石桥鱼获可加菜，另两处只护送放流。'],
  ['lantern','游园','翻花牌、接桃子、引水开花各通关一次就能凑成一套章。集齐 1、3、6 套章解锁限定新衣。'],
  ['box','抽卡','开阁礼送 20 文和 2 花印。单抽 20 文加 2 印、十连 180 文加 16 印，重复衣裳会变成锦缎。'],
  ['dress','衣橱','点造型试穿。用铜钱购入常服，或用锦缎兑换花签服装。试衣镜能保存已拥有的立绘。'],
  ['book','手账','收集食材与鱼获，完成成就后到「手账」领取铜钱。']
 ].map(v=>'<section>'+shot(v[0])+'<p><b>'+v[1]+'</b>　'+v[2]+'</p></section>').join('')+'</div><p class="muted">'+(storage?'进度自动保存在当前浏览器。换设备或清除浏览数据会失去此处存档。':'当前浏览器限制本地存储，关闭页面后进度可能丢失。')+'</p>'+main('ok','继续开店'))
 screenOption()
 lesson.bind()
 $('#audio').onclick=()=>{s.sound=!s.sound;save();$('#audio').textContent='音效 · '+(s.sound?'开':'关');if(s.sound){unlock();sfx('tap')}}
 $('#ok').onclick=hide
 $('#pace').onclick=()=>{
  s.slow=!s.slow;save();engine?.pace?.();sfx('tap')
  $('#pace').setAttribute('aria-pressed',String(s.slow));$('#pace i').textContent=s.slow?'开':'关'
 }
 $('#log').onclick=()=>story(true)
}
const games=[['basket','消消乐',0],['steam','合米糕',1],['pole','钓鱼',2],['lantern','游园',6],['box','抽卡',5],['dress','衣橱',3],['book','手账',4]]
row('#tabs',games.map(([img,name,i])=>'<button data-game="'+i+'" '+(i===5?'id="openDraw" aria-haspopup="dialog"':i===6?'id="fairTab"':'')+'>'+shot(img)+'<b>'+name+'</b></button>').join(''))
$$('#tabs button').forEach(b=>b.onclick=()=>{
 const i=Number(b.dataset.game)
 if(i===5){summon();return}
 if(i===mode&&i===6){engine.map();return}
 if(i===mode&&i===4){book=tasks.some(isReady)?2:0;ledger();return}
 if(i===4)book=tasks.some(isReady)?2:0
 sfx('tap');go(i)
})
$('#settings').insertAdjacentHTML('afterend','<button id="homeTab" class="round">'+alley.houseIcon+'<b>小家</b></button>')
$('#homeTab').onclick=()=>{sfx('tap');go(mode===7?8:7)}
const returnSign=$('header h1 span')
returnSign.setAttribute('role','button');returnSign.tabIndex=0
returnSign.onkeydown=e=>{if(['Enter',' '].includes(e.key))returnSign.click()}
$('#settings').onclick=guide
window.needle=window.mountNeedle({s,art,popup,save,heading,shot,sfx,head,hide})
s.bazaar=window.readBazaar(s)
window.mountMorningGallery(s)
window.rainHome.init(s)
const delivery=window.delivery=window.mountDelivery({s,art,icon,names,shot,go,head,mode:()=>mode,popup,heading,hide,pay,sfx,save,main,tool,sell,lesson,note,refresh:()=>engine?.refreshSupply?.(),changeSpot:()=>engine?.changeSpot?.()})
const mido=window.midoShop({go,
 refreshLook(){if(mode===3){category='全';selected=s.suit;closet(true)}else head()},
 findLook(id){hide();if(mode!==3)go(3);category='全';selected=id;closet(true)},
 icon,s,nat,save,head,popup,heading,main,tool,hide,react,sfx,note,obstacles,current,targets,names,left,collectOrder,route,challenge,shot,out,mode:()=>mode,refresh:()=>engine.refreshLesson()})
window.alleyBook=window.mountLetters({s,save,sfx,shot,art,icon,go,hide,popup,heading,note,pay,alley,mido,mode:()=>mode})
Object.assign(window.alleyBook,window.mountStalls({mode:()=>mode,go,s,popup,heading,hide,shot,icon,art,sfx,save},window.alleyBook))
window.longTable=window.startTable({s,popup,hide,save,heading,shot,sfx,go,mode:()=>mode})
const windowApi={s,popup,hide,heading,save,sfx,shot,art,pay,head,go,note,mode:()=>mode,mido,refresh:()=>engine?.redraw?.()}
window.kiosk=window.startKiosk(windowApi)
window.cook=window.cookClub({...windowApi,lesson,refresh:()=>engine?.refreshLesson?.()})
window.loft=window.loftHouse(windowApi)
window.sewing=window.tailorShop({...windowApi,wardrobe(){category='全';selected=s.suit;closet(true)}})
window.bazaar=window.mountBazaar(windowApi)
window.seasons.init(s)
window.merchant.init(s)
window.cozyRoom.init(s)
window.stroll.init(s)
window.townClock.slots.push(['townStroll','桃花巷漫游','逛四家小铺',window.stroll])
window.townClock.slots.push(['townHome','我的暖阁','请街坊做客',window.cozyRoom])
window.townClock.slots.push(['townBusiness','米铺大掌柜','进货与练手',window.merchant])
window.townClock.slots.push(['townSeasons','四季桃花巷','过节与收藏',window.seasons])
window.umbrella.init(s)
window.pound.init(s)
window.relay.init(s)
window.rainStall.init(s)
window.townDay=window.townClock.mount({...windowApi,icon})
window.umbrella.slots.push(['rainPound','米兜捣糍粑',window.pound])
window.umbrella.slots.push(['rainRelay','街坊借伞记',window.relay])
window.umbrella.slots.push(['rainStall','雨棚小摊',window.rainStall])
window.umbrella.slots.push(['rainHome','听雨廊',window.rainHome])
window.rainDesk=window.umbrella.mount({...windowApi,icon})
// 带 #garden 的链接直接进入游园；普通入口沿用米铺首页。
go(s.fair.resume>=0||location.hash==='#garden'?6:8)
window.addEventListener('hashchange',()=>{
 if(location.hash==='#garden'){hide();if(mode!==6)go(6)}
})
if(!storage)note('浏览器限制存档，本次可继续游玩')
})()

