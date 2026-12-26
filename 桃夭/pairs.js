// 翻花牌：保留每个位置及翻开状态。短暂展示的错牌和偷看效果不写入存档。
window.mountPairs=function(root,api){
 'use strict'
 const {art,round:r,level,save,finish,status,tools,tool,shot,sfx}=api
 const $=sel=>root.querySelector(sel)
 const stages=[
  ['peach','berry','mochi','leaf','rice','yam','flour','cake'],
  ['carp','blue','shrimp','pink','pole','basket','lantern','leaf'],
  ['suit0','suit1','suit2','suit6','suit12','suit10','suit17','suit19']
 ]
 const pool=stages[(level-1)%stages.length]
 const pairs=Math.min(8,level<=2?4:level<=5?6:8),n=pairs*2
 const three=Math.ceil(pairs*1.5),two=pairs*2+1
 const title=['点心铺','水乡集','试衣间'][(level-1)%3]
 function shuffled(list){
  const a=list.slice()
  for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1)),temp=a[i];a[i]=a[j];a[j]=temp
  }
  return a
 }
 const valid=i=>Number.isInteger(i)&&i>=0&&i<n
 const ok=Array.isArray(r.cards)&&r.cards.length===n&&r.cards.every(k=>pool.includes(k)&&art[k]&&r.cards.filter(x=>x===k).length===2)&&Array.isArray(r.hit)&&new Set(r.hit).size===r.hit.length&&r.hit.every(i=>valid(i)&&r.hit.filter(j=>r.cards[j]===r.cards[i]).length===2)&&r.hit.length<n&&Number.isSafeInteger(r.moves)&&r.moves>=0
 if(!ok){
  const pick=shuffled(pool).slice(0,pairs)
  Object.assign(r,{cards:shuffled(pick.concat(pick)),moves:0,hit:[],first:-1,study:true})
 }
 if(!valid(r.first)||r.hit.includes(r.first))r.first=-1
 const names={peach:'桃子',berry:'樱桃',mochi:'桂花糕',leaf:'茶叶',rice:'稻穗',yam:'紫薯',flour:'米粉',cake:'桃花糕',carp:'锦鲤',blue:'青鱼',shrimp:'大虾',pink:'兰寿',pole:'鱼竿',basket:'竹篮',lantern:'花灯'}
 root.innerHTML='<section class="pf-table" data-size="'+n+'"><div class="pf-title"><span>'+title+'</span><b id="pfStatus"></b></div><div class="pf-grid">'+r.cards.map((k,i)=>
  '<button class="pf-tile" data-pair="'+i+'"><span class="pf-flip"><span class="pf-back"><svg aria-hidden="true"><use href="#flower"/></svg></span><span class="pf-front">'+shot(k)+'<i>✓</i></span></span></button>'
 ).join('')+'</div><div class="pf-caption" aria-live="polite"></div></section>'
 const buttons=[...root.querySelectorAll('.pf-tile')]
 tools.insertAdjacentHTML('beforeend',tool('pfPeek','看一眼')+'<span class="pf-limit">三星 ≤ '+three+' 步</span>')
 const peek=tools.querySelector('#pfPeek')
 let dead=false,miss=-1,peeking=false,hideTimer=0
 function refreshLesson(){
  if(dead||r.hit.length===n)return
  const guide=api.lesson?.fair
  if(!guide)return
  if(peeking)return guide(0,'mochi','记住相同图案的位置','看一眼算一步，牌盖好再继续')
  if(miss>=0)return guide(0,'mochi','这两张不一样','记下位置，等牌盖好再试')
  if(r.first>=0){
   const mate=r.cards.findIndex((key,i)=>i!==r.first&&key===r.cards[r.first])
   return guide(0,r.cards[r.first],'再点亮起的另一张牌','两张图案相同就能配成一对',buttons[mate])
  }
  const first=buttons.findIndex((_,i)=>!r.hit.includes(i))
  if(r.study)return guide(0,r.cards[first],'记好位置，点亮起的牌','找出两张一样的图案，配成一对',buttons[first])
  const left=pairs-r.hit.length/2
  guide(0,'mochi',left===1?'最后一对，点亮起的牌':'点亮起的牌，继续配对','还差 '+left+' 对就能盖章，忘了可看一眼',buttons[first])
 }
 function draw(){
  const count=r.hit.length/2
  status(r.study?'记住位置':peeking?'再看一眼':r.first>=0?'找找另一张':'花牌成双','已配 '+count+' / '+pairs+' 对','已用 '+r.moves+' 步')
  $('#pfStatus').textContent=count+' / '+pairs+' 对'
  $('.pf-caption').textContent=r.study?'记住位置，点一张牌开始':peeking?'再看一眼 · 计 1 步':miss>=0?'差一点，记住它们的位置':r.first>=0?'找出另一张相同的牌':'翻开两张相同的牌'
  peek.textContent=r.study?'盖好开局':'看一眼 +1 步'
  peek.disabled=peeking
  buttons.forEach((b,i)=>{
   const hit=r.hit.includes(i),visible=hit||i===r.first||miss===i||peeking||r.study
   b.classList.toggle('cleared',hit)
   b.classList.toggle('open',visible)
   b.classList.toggle('chosen',r.first===i&&miss<0&&!hit)
   b.disabled=hit
   const key=r.cards[i],label=names[key]||ROLE.outfits[Number(key.slice(4))]?.[0]
   b.setAttribute('aria-label','第'+(i+1)+'张'+(visible?' '+label:' 花牌')+(hit?' 已配对':''))
  })
  refreshLesson()
 }
 function cover(){clearTimeout(hideTimer);if(miss>=0){r.first=-1;miss=-1}}
 function choose(i){
  if(dead||peeking||r.hit.includes(i))return
  cover()
  if(r.first===i)return
  r.study=false
  if(r.first<0){
   r.first=i;sfx('tap')
  }else{
   r.moves++
   if(r.cards[i]===r.cards[r.first]){
    r.hit.push(r.first,i);r.first=-1;sfx('merge')
   }else{
    miss=i;sfx('pop')
    hideTimer=setTimeout(()=>{if(!dead){cover();draw();save()}},860)
   }
  }
  draw()
  if(r.hit.length===n){
   dead=true
   finish({stars:r.moves<=three?3:r.moves<=two?2:1,score:r.moves,summary:pairs+' 对花牌 · '+r.moves+' 步'})
  }else if(miss>=0){
   r.first=-1;save()
  }else save()
 }
 peek.onclick=()=>{
  if(dead||peeking)return
  cover();sfx('tap')
  if(r.study)r.study=false
  else {r.moves++;peeking=true;hideTimer=setTimeout(()=>{if(!dead){peeking=false;draw()}},api.state.slow?3000:1600)}
  draw();save()
 }
 buttons.forEach((b,i)=>b.onclick=()=>choose(i))
 draw();save()
 return {refreshLesson,destroy(){dead=true;clearTimeout(hideTimer);if(miss>=0){r.first=-1;save()}}}
}
