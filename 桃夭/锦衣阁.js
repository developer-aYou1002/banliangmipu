// 锦衣阁界面。游戏统一持有铜钱和造型，所有抽取在播放揭晓动画前入账。
const silktag=(idx,cls='')=>'<span class="tier silk'+idx+' '+cls+'">'+(silkPool.tierNames[idx]||'常服')+'</span>'
const spool='<svg viewBox="0 0 32 32" aria-label="锦缎" role="img"><g stroke="#803644" stroke-width="1.4" stroke-linejoin="round"><path d="M21 19Q27 30 30 25L27 20l4-4q-4 2-8-4" fill="#f08387"/><g transform="rotate(28 16 16)"><rect width="17" height="24" x="7" y="4" rx="4" fill="#ed647c"/><path d="M9 12h13m-13 6h13M9 22h13" stroke="#ffb198"/><rect x="5" y="3" rx="2" width="21" height="5" fill="#ffcb61"/><rect x="5" y="24" rx="2" width="21" height="5" fill="#ffcb61"/><path d="m16 11 4 5-4 5-4-5Z" fill="#ffe189"/></g></g></svg>'
function pavilion(api){
 const {s,shot,icon,art,looks,heading,dialog,popup,hide,save,refresh,visit,sfx}=api
 const {tier,tierNames,rates,price,need,refund}=silkPool
 const $=key=>dialog.querySelector(key)
 const many=key=>[...dialog.querySelectorAll(key)]
 const h=s.silk
 let ticket=0
 const coin=icon('coin')
 const short=id=>shot('suit'+id,looks[id])
 const sum=()=>s.owned.filter(id=>tier(id)>=0).length
 const back=()=>'<button class="soft return">回签池</button>'
 const wallet=()=>'<div class="purse"><span>'+coin+'<b>'+s.coins+'</b> 文</span><span>'+spool+'锦缎 '+h.thread+'</span></div>'
 const stage='style="--theater:url('+art.theater+')"'
 function display(kind,html){
  const seq=++ticket
  popup('<div class="silkpanel '+kind+'">'+html+'</div>',()=>dialog.classList.remove('silkdialog'))
  dialog.classList.add('silkdialog')
  if($('.return'))$('.return').onclick=()=>open()
  return seq
 }
 function commit(){save();refresh()}
 function feature(){
  return '<div class="playhouse" '+stage+'><div class="lightdust" aria-hidden="true"></div><div class="stagefig">'+
    [27,29,28].map((id,i)=>'<button class="hero'+[17,20,19][i]+'" data-preview="'+id+'" aria-label="试穿'+looks[id]+'">'+short(id)+'</button>').join('')+
    '</div><div class="featureline">'+silktag(4)+'<strong>'+looks[29]+'</strong></div></div>'
 }
 const chances=()=>'<div class="chance">'+tierNames.map((n,i)=>'<div>'+silktag(i)+'<b>'+rates[i]+'%</b></div>').join('')+'</div>'
 function progress(){
  return '<div class="promise"><div><span>至多 <b>'+(10-h.sr)+'</b> 抽得 SR 及以上</span><span>至多 <b>'+(30-h.ssr)+'</b> 抽得 SSR 及以上</span></div><div class="tracks"><i><b style="width:'+h.sr*10+'%"></b></i><i><b style="width:'+h.ssr/30*100+'%"></b></i></div></div>'
 }
 function take(n){
  const pack=silkPool.draw(s,n)
  if(!pack)return
  commit()
  reveal(pack)
 }
 function open(justClaimed=false){
  const stamps=s.challenge.stamps
  const bonus=h.gift?'<div class="pooltag">花印 × '+stamps+' · '+(stamps<2?'单抽还差 '+(2-stamps)+' 印':stamps<16?'十连差 '+(16-stamps)+' 印':'十连省 4 印')+'<button id="earnFair">交单集印 ›</button></div>':
   '<button id="welcome">'+shot('box')+'<b>开阁礼</b><span>领 20 文和 2 花印</span></button>'
  display('pool',heading(ROLE.name+'的锦衣阁')+wallet()+feature()+bonus+chances()+progress()+
   '<div class="draw-buttons">'+[1,10].map(n=>'<button class="primary draw" data-n="'+n+'" '+(s.coins<price[n]||stamps<silkPool.marks[n]?'disabled':'')+'><b>'+(n===1?'单抽':'十连抽')+'</b><span>'+coin+price[n]+' 文 + '+silkPool.marks[n]+' 印</span></button>').join('')+'</div>'+
   '<div class="footlinks"><button id="rules">抽卡规则</button><button id="history">记录 · '+h.total+'</button><button id="toWardrobe">衣橱 '+sum()+'/'+silkPool.sets.length+'</button></div>')
  api.lesson.draw()
  if($('#earnFair'))$('#earnFair').onclick=api.visitOrders
  if($('#welcome'))$('#welcome').onclick=()=>{
    if(!silkPool.claim(s))return
    commit();sfx('win');open(true)
  }
  for(const b of many('[data-preview]'))b.onclick=()=>visit(Number(b.dataset.preview))
  $('#rules').onclick=rules;$('#history').onclick=history
  $('#toWardrobe').onclick=()=>visit(h.history[0]?.id||5)
  for(const b of many('.draw'))b.onclick=()=>{if(b.isConnected)take(Number(b.dataset.n))}
 }
 function rules(){
  display('instructions',heading('花签规则')+
   '<div class="textblock"><h3>一签一套，抽后入柜</h3>单抽 20 文和 2 花印，十连抽 180 文和 16 花印。消消乐每交一单得 1 印，剩余至少三分之一步数时再得 1 印。另有 5 套常服，初装免费，其余可直接购买。另有 3 款游园限定，可通过集章获得。花签池有 '+silkPool.sets.length+' 套新衣，同档每件机会相同。<h3>基础概率</h3>'+chances()+
   '<h3>单抽、十连共享保底</h3>连续 9 抽没有 SR 或更高品级，第 10 抽若为 R 则升至 SR。连续 29 抽没有 SSR 或更高品级，第 30 抽低于 SSR 就升至 SSR。若同时触发，按高档计算。抽到对应品级或更高时，相关计数归零。<h3>重复的衣裳换成锦缎</h3>可在衣橱里选中未获得的款式，用锦缎直接兑换。兑换不影响保底。'+
   '<div class="silktable"><span>品级</span><span>款数</span><span>重复获得</span><span>指定兑换</span>'+tierNames.map((_,i)=>silktag(i)+'<b>'+silkPool.groups[i].length+'</b><b>'+refund[i]+'</b><b>'+need[i]+'</b>').join('')+'</div>铜钱、锦缎只在游戏里使用。每份存档可领一次开阁礼。</div>'+back())
 }
 function history(){
  display('log',heading('花签记录')+wallet()+'<div class="pastSummary">累计 '+h.total+' 抽 · 显示最近 '+h.history.length+' 抽</div>'+
   '<div class="pull-list">'+(h.history.length?h.history.map(r=>'<button class="logline" data-preview="'+r.id+'"><small>#'+r.no+'</small>'+short(r.id)+silktag(tier(r.id))+'<b>'+looks[r.id]+'</b><span>'+(r.fresh?'新衣':spool+'+'+r.silk)+(r.guarantee?' <em>保底</em>':'')+'</span></button>').join(''):'<div class="unopened">'+shot('box')+'花签匣还没打开过</div>')+'</div>'+back())
  many('[data-preview]').forEach(b=>b.onclick=()=>visit(Number(b.dataset.preview)))
 }
 function reveal(cards){
  const ten=cards.length===10
  const fresh=cards.filter(r=>r.fresh).length
  const thread=cards.reduce((n,r)=>n+r.silk,0)
  let active=cards.reduce((best,r,i)=>tier(r.id)*2+Number(r.fresh)>tier(cards[best].id)*2+Number(cards[best].fresh)?i:best,0)
  const card=r=>'<span class="label">'+silktag(tier(r.id))+'<b>'+looks[r.id]+'</b></span><span class="cardnote">'+(r.fresh?'新衣入柜':'重复 · 锦缎 +'+r.silk)+(r.guarantee?' · 保底':'')+'</span>'
  const grid=ten?'<div class="ten-grid">'+cards.map((r,i)=>'<button class="pull silk'+tier(r.id)+'" style="--n:'+i+'" aria-label="第'+(i+1)+'签 '+looks[r.id]+(r.fresh?' 新衣':' 锦缎加'+r.silk)+'">'+short(r.id)+silktag(tier(r.id))+'<span class="mark">'+(r.fresh?'新':'+'+r.silk)+'</span></button>').join('')+'</div>':''
  const seq=display('result '+(ten?'multi':'single'),heading(ten?'十连揭晓':'花签揭晓')+
   '<div class="showcase" '+stage+'><div class="halo"></div><div class="lightdust"></div><div id="featured"></div></div>'+
   '<div id="chosen" aria-live="polite"></div>'+grid+
   '<div class="recap">'+(ten?'新衣 '+fresh+' 套　'+spool+' +'+thread+'　':'')+coin+' 余 '+s.coins+' 文</div>'+
   '<div class="decision">'+back()+'<button class="primary" id="wearDrawn">换上这套</button></div>'+
   '<button class="toLook">去衣橱查看</button>')
  const cells=many('.pull')
  function select(i){
   active=i
   const r=cards[i],id=r.id
   $('#featured').innerHTML=short(id)
   $('#chosen').innerHTML=card(r)
   $('.showcase').dataset.tier=tier(id)
   cells.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===active)))
   const b=$('#wearDrawn')
   b.textContent=s.suit===id?'穿戴中':'换上这套';b.disabled=s.suit===id
  }
  select(active)
  api.lesson.revealed(ten,fresh)
  cells.forEach((b,i)=>b.onclick=()=>{select(i);api.lesson.chosen(cards[i]);sfx('tap')})
  $('#wearDrawn').onclick=()=>{
   const id=cards[active].id
   if(ticket!==seq||!s.owned.includes(id))return
   api.equip(id);select(active)
   api.lesson.chosen(cards[active],true)
  }
  $('.toLook').onclick=()=>visit(cards[active].id)
  sfx('win')
 }
 return {open,history,rules}
}
