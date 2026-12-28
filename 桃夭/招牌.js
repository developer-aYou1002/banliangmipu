// 食谱编号和街坊顺序写入存档，新增内容请向后追加。
;window.specials=(()=>{
 const menu=[
  ['桃花糕','peach','flour'],['青团','rice','leaf'],['紫薯糕','yam','flour'],
  ['鲜虾粥','rice','shrimp'],['红果团','berry','flour'],['茶香鱼','carp','leaf'],
  ['桃花酿丸','peach','rice'],['双鲜煲','shrimp','carp'],['红果薯泥','berry','yam']]
 const profiles=[
  {likes:[0,2,5],taste:'软糯细嫩',hello:'小孙女换牙啦，蒸软一点呀。',again:'上回那块糕，她分了我一半。',familiar:'照旧留两份，我带了绣好的帕子。',thanks:'这个味道，她准喜欢！',letter:'小孙女画了只兔子。我照着绣在围裙上，歪一点的耳朵，最像你。'},
  {likes:[0,1,6],taste:'花香与新绿',hello:'我从花铺过来，想尝一口春天。',again:'还记得我吗？今天送你一枝桃花。',familiar:'老位子还在呀！花瓶里的水我换。',thanks:'咬一口，像春天开了花！',letter:'铺里那枝桃花谢了，我偷偷把花瓣压成书签。翻开点菜单，就能再见到春天。'},
  {likes:[1,3,7],taste:'米香与河鲜',hello:'刚靠岸！趁船还没开，吃点热的。',again:'上回吃饱了，一口气摇过三座桥！',familiar:'给我留的靠窗位，正好能看船。',thanks:'这一口，够我划过十里水路！',letter:'我把小船涂成了你家招牌的颜色。起雾的时候，岸边和船上都像点着灯。'},
  {likes:[2,4,8],taste:'酸甜果薯',hello:'送完这封信，想吃点甜的。',again:'这次有你的信！等我擦擦翅膀。',familiar:'老规矩，最后一站留给你的铺子。',thanks:'甜得我想多飞一圈！',letter:'这封信没贴邮票，因为我想自己送。谢谢你在雨天给一只湿漉漉的燕子留座。'}
 ]
 const bits=id=>profiles[id].likes.reduce((mask,k)=>mask|(1<<k),0)
 const count=(r,id)=>profiles[id].likes.filter(k=>r.stamps[id]&(1<<k)).length
 const total=r=>profiles.reduce((n,_,id)=>n+count(r,id),0)
 const init=s=>{
  const old=s.regulars||{},level=[1,2].includes(s.mido?.level)?s.mido.level:0
  const valid=n=>Number.isSafeInteger(n)&&n>=0?n:0
  s.regulars={
   special:Number.isInteger(old.special)&&old.special>=0&&old.special<3+3*level?old.special:-1,
   visits:profiles.map((_,id)=>valid(old.visits?.[id])),
   stamps:profiles.map((_,id)=>valid(old.stamps?.[id])&bits(id))
  }
 }
 const name=id=>alley.neighbors[id][0]
 const likes=(id,k)=>profiles[id].likes.includes(k)
 function greet(r,id){
  const p=profiles[id],n=r.visits[id]
  return n===0?p.hello:n===1?p.again:n%2?p.familiar:p.again
 }
 function summary(s,id){
  const r=s.regulars
  if(!r.visits[id])return ''
  return '<div class="spNote">到店 '+r.visits[id]+' 次 · 偏爱'+profiles[id].taste+' · 印章 '+count(r,id)+'/3<small>'+profiles[id].likes.map(k=>((r.stamps[id]>>k)&1?'✓ ':'')+menu[k][0]).join('　')+'</small></div>'
 }
 function settle(s,t){
  const r=s.regulars,id=t.guest
  r.visits[id]++
  if(!t.signature||!likes(id,t.recipe))return ''
  const bit=1<<t.recipe,fresh=!(r.stamps[id]&bit)
  s.farm.favor[id]++
  r.stamps[id]|=bit
  return name(id)+'好感 +1'+(fresh?(count(r,id)===3?' · 收到手信！':' · 新印章！'):'')
 }
 function mount({s,popup,heading,hide,save,sfx,draw}){
  const r=s.regulars,face=id=>window.portraits[id],plate=window.diningPlate
  const dishName=k=>menu[k][0]
  // 本次在铺里刚收到的印章，合收时两位街坊都保留红点。
  const unread=new Set()
  function record(t){
   const before=r.stamps[t.guest],message=settle(s,t)
   if(r.stamps[t.guest]!==before)unread.add(t.guest)
   return message
  }
  function open(ticket,book=false,id=ticket.guest){
   if(book&&unread.delete(id))draw()
   const p=profiles[id],num=count(r,id),limit=3+3*s.mido.level
   const banner='<div class="spGuest">'+face(id)+'<div><b>'+name(id)+'　'+farmstead.friendship(s,id)+'</b><small>偏爱'+p.taste+' · 到店 '+r.visits[id]+' 次</small></div></div>'
   const grid=menu.map(([label],k)=>{
    const lock=k>=limit,hit=likes(id,k),stamped=!!(r.stamps[id]&(1<<k))
    const tag=lock?(k<6?'食堂解锁':'庭院解锁'):hit?stamped?'已盖章':'合口味':''
    return '<button data-special="'+k+'" aria-pressed="'+(r.special===k)+'" '+(lock?'disabled':'')+'>'+plate(k)+'<b>'+label+'</b><small>'+tag+'</small></button>'
   }).join('')
   const guests='<div class="spFaces">'+profiles.map((_,i)=>'<button class="'+(unread.has(i)?'spNews':'')+'" data-regular="'+i+'" aria-pressed="'+(i===id)+'">'+face(i)+'<small>'+name(i)+'</small><b>'+count(r,i)+' / 3</b></button>').join('')+'</div>'
   const stamps='<div class="spPrints">'+p.likes.map(k=>'<div class="'+(r.stamps[id]&(1<<k)?'spGot':'')+'">'+plate(k)+'<b>'+dishName(k)+'</b><small>'+(r.stamps[id]&(1<<k)?'已盖章':k>=limit?(k<6?'食堂解锁':'庭院解锁'):'待品尝')+'</small></div>').join('')+'</div>'
   const note='<div class="spLetter"><b>'+name(id)+'的手信</b><p>'+(num===3?p.letter:'集齐这三道招牌菜的印章，拆开这封信。')+'</p></div>'
   const pick='<p class="spExplain">选一道挂在店里。合口味的客人会点它，结账好感 +1，第一次品尝还会盖章。</p><div class="spGrid">'+grid+'</div>'+
    '<div class="spFoot"><button id="spClear" '+(r.special<0?'disabled':'')+'>'+(r.special<0?'尚未挂牌':'摘下招牌')+'</button><span>'+(ticket.step>=2?'已接'+dishName(ticket.recipe)+'，换牌不改菜':'只影响还未接单的客人')+'</span></div>'
   popup(heading(book?'街坊印章册':'米铺招牌')+'<section class="spPage"><div class="spTabs"><button id="spMenu" aria-pressed="'+!book+'">选招牌</button><button id="spBook" class="'+(unread.size?'spNews':'')+'" aria-pressed="'+book+'">印章册　'+total(r)+'/12</button></div>'+
    (book?guests+banner+stamps+note:banner+pick)+'<button class="soft" id="spBack">回米铺</button></section>')
   const page=document.querySelector('.spPage')
   page.onclick=e=>{
    const b=e.target.closest('button')
    if(!b||b.disabled||!page.isConnected)return
    if(b.id==='spBack')return hide()
    if(b.id==='spMenu'||b.id==='spBook')return open(ticket,b.id==='spBook',b.id==='spMenu'?ticket.guest:unread.values().next().value??id)
    if(b.hasAttribute('data-regular'))return open(ticket,true,+b.dataset.regular)
    if(b.id!=='spClear'&&!b.hasAttribute('data-special'))return
    r.special=b.id==='spClear'?-1:+b.dataset.special
    save();hide();sfx('pop');draw()
   }
  }
  return {open,record,unread}
 }
 return {menu,profiles,init,bits,likes,summary,mount,greet,total,count}
})()
