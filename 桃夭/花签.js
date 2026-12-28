// 抽卡规则与页面分离。旧版套装占 0…4，后续仅追加，不能更改已有下标。
const silkPool=(()=>{
 'use strict'
 const tierNames=['R','SR','SSR','HR','隐藏']
 const rates=[60,27,10,2.5,.5],refund=[1,2,5,12,30],need=[3,6,12,24,60]
 const price={1:20,10:180}
 const gift=20,marks={1:2,10:16}
 const groups=[[5,6,7,8,24],[9,10,11,12,25,26],[13,14,15,16,27],[17,18,19,28],[20,29]]
 const sets=groups.flat().map(id=>ROLE.outfits[id])
 function tier(id){return groups.findIndex(ids=>ids.includes(id))}
 function init(s){
  const old=s.silk||{}
  if(!Array.isArray(s.owned)||!s.owned.includes(0))s.owned=[0]
  if(!Number.isSafeInteger(s.coins)||s.coins<0)s.coins=0
  const safe=(n,limit=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,limit):0
  s.silk={total:safe(old.total),sr:safe(old.sr,9),ssr:safe(old.ssr,29),thread:safe(old.thread),
   gift:old.gift===true,history:Array.isArray(old.history)?old.history.filter(v=>v&&tier(v.id)>=0&&safe(v.no)>0&&typeof v.fresh==="boolean").slice(0,50).map(v=>({id:v.id,no:v.no,fresh:v.fresh,silk:v.fresh?0:refund[tier(v.id)],guarantee:!!v.guarantee})):[]}
  s.owned=[...new Set(s.owned.filter(i=>Number.isInteger(i)&&i>=0&&i<ROLE.outfits.length))]
  if(!s.owned.includes(s.suit))s.suit=0
 }
 function claim(s){
  if(s.silk.gift)return false
  s.silk.gift=true;s.challenge.stamps+=2;s.coins+=gift
  return true
 }
 function redeem(s,id){
  const n=need[tier(id)]
  if(!n||s.owned.includes(id)||s.silk.thread<n)return false
  s.silk.thread-=n;s.owned.push(id);return true
 }
 // 先独立抽档位和衣装，保底仅在自然结果不足时补到下限。十连和单抽逐签共用两个计数器。
 function draw(s,count,random=Math.random){
  if(![1,10].includes(count)||s.challenge.stamps<marks[count]||s.coins<price[count])return null
  const h=s.silk,records=[]
  s.challenge.stamps-=marks[count];s.coins-=price[count]
  for(let i=0;i<count;i++){
   let roll=random()*100,base=0
   while(base<rates.length-1&&roll>=rates[base]){roll-=rates[base];base++}
   const floor=h.ssr>=29?2:h.sr>=9?1:0
   const level=Math.max(floor,base),ids=groups[level]
   const id=ids[Math.floor(random()*ids.length)]
   h.sr=level>=1?0:h.sr+1
   h.ssr=level>=2?0:h.ssr+1
   const fresh=!s.owned.includes(id),silk=fresh?0:refund[level]
   if(fresh)s.owned.push(id)
   h.thread+=silk
   records.push({id,no:++h.total,fresh,silk,guarantee:level>base})
  }
  h.history=[...records].reverse().concat(h.history).slice(0,50)
  return records
 }
 return {tierNames,tier,groups,rates,refund,need,price,marks,gift,sets,init,draw,claim,redeem}
})()

