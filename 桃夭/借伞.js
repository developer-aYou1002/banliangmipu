// 门边的伞架属于掌柜。用已结清的堂食序号约回访，不抢候位，也不按现实时间催单。
;window.umbrella=(()=>{
 'use strict'
 const names={1:'小满',3:'阿翎'}
 const mark=i=>i===1?'桃花扣':'蓝邮绳'
 const other=i=>4-i
 const empty=()=>({first:-1,start:0,seen:0})
 function read(v){
  if(v===undefined)return empty()
  const {first,start,seen}=v
  if(![-1,1,3].includes(first)||!Number.isSafeInteger(start)||start<0||
   !Number.isInteger(seen)||seen<0||seen>3||
   (first===-1?(seen!==0||start!==0):(!start||(seen&&!(seen&firstBit(first))))))throw Error('借伞记录不完整')
  return {first,start,seen}
 }
 const firstBit=i=>i===1?1:2
 function init(s){
  try{s.umbrella=read(s.umbrella)}catch{s.umbrella=empty()}
 }
 const parasol=(i=-1,stops=0)=>`<svg viewBox="0 0 260 172" class="ysSun" aria-hidden="true" stroke="#80411e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M131 38V152Q126 176 110 158V151" fill="none" stroke-width="11"/><path d="M131 86V152Q126 176 110 158V151" stroke="#ffbf71" fill="none" stroke-width="5"/>
  <path d="M122 24V13Q130 0 138 13V24Z" fill="#d9662b"/>
  <path d="M7 104Q20 26 130 20Q237 25 253 104Q224 86 195 104Q162 83 130 104Q98 83 65 104Q35 86 7 104Z" fill="#ffb33f"/>
  <path d="M65 103Q72 43 130 20Q187 40 195 103Q160 84 130 104Q99 84 65 103Z" fill="#ffdc64" stroke="#c77824" stroke-width="3"/>
  <path d="M130 21V101" stroke-width="3" stroke="#d88e2d"/><path d="M16 92Q39 79 65 92Q99 75 130 92Q164 75 195 92Q221 79 245 92" stroke="#ffefb2" fill="none" stroke-dasharray="6 6" stroke-width="4"/>
  <path d="M42 62Q62 42 99 35" stroke="#ffe498" stroke-width="8" fill="none"/>
  ${i===1?'<path fill="#ffa195" stroke-width="3" d="M200 63C187 35 174 55 183 64C158 59 167 84 181 78C170 97 195 98 193 82C207 99 223 80 206 75Q222 55 200 63Z"/><circle fill="#fff59a" stroke-width="3" cx="193" cy="71" r="8"/>':i===3?'<path stroke="#2a6885" fill="#68caca" stroke-width="3" d="M191 85Q151 55 160 84L189 91L174 115L193 99L199 119L205 91Q250 73 215 69Z"/><circle cx="195" cy="86" r="8" stroke-width="3" fill="#fef4b3"/>':''}${[0,1,2].slice(0,stops).map((n)=>'<path d="M125 '+(115+n*11)+'l10 -3" stroke="#8f491c" stroke-width="4"/>').join('')}</svg>`
 const slots=[]
 function canEnd(s){return !!(s.relay?.finished===3&&s.pound?.done&&s.rainStall?.practiced)}
 function mount(api){
  const {s,heading,popup,hide,save,sfx,refresh,art}=api,u=s.umbrella
  const id=x=>document.getElementById(x),face=i=>window.visitorSprites[i]
  const parts=slots.map(([key,title,mod])=>({key,title,view:mod.mount(api)}))
  const lent=()=>u.first!==-1,ready=()=>lent()&&s.dining.served>u.start
  const notice=()=>ready()&&!u.seen
  const gift=()=>window.rainHome?.seen(s)
  const actor=(i,cls='')=>'<div class="ysActor '+cls+'">'+face(i)+'</div>'
  function scene(i=-1,who=i){
   return '<div class="ysStage" data-owner="'+i+'"><div class="ysDrizzle"></div>'+parasol(i,s.relay.finished)+(i<0?actor(1,'ysLeft')+actor(3,'ysRight'):actor(who,'ysSolo'))+'</div>'
  }
  function paint(root){
   const room=root.querySelector('.dnRoom')
   if(!room)return
   let entry=room.querySelector('#dnUmbrella')
   if(!entry){
    entry=document.createElement('button')
    entry.id='dnUmbrella';entry.setAttribute('aria-haspopup','dialog')
    entry.onclick=()=>open()
    room.appendChild(entry)
    const mortar=document.createElement('button')
    mortar.id='dnMortar';mortar.setAttribute('aria-label','柜台的石臼，和米兜捣糍粑')
    mortar.innerHTML='<svg viewBox="0 0 90 84" aria-hidden="true" stroke="#743e22" stroke-linejoin="round" stroke-width="3.8"><ellipse cx="44" cy="75" rx="38" ry="6" stroke="none" fill="#713a2255"/><path d="M18 67L23 49H63L70 67Q49 78 18 67Z" fill="#91816b"/><path fill="#bbab93" d="M8 39Q9 67 43 67Q79 66 81 39Z"/><ellipse cx="44" cy="39" rx="37" ry="15" fill="#fce6bb"/><ellipse cx="44" cy="39" rx="26" ry="9" fill="#a37d59"/><path d="M41 40L66 6Q78 3 80 17L52 43Z" fill="#dc9347"/><path d="M20 44Q20 32 31 33Q42 23 48 36Q61 34 60 47Q33 51 20 44Z" fill="#fffdf2" stroke="#a77744" stroke-width="2"/><path fill="none" d="M16 16L32 24M32 7L40 20" stroke="#fff2af"/></svg><span>捣糕</span>'
    mortar.onclick=()=>parts.find(x=>x.key==='rainPound').view.open(finish)
    room.appendChild(mortar)
   }
   const message=notice()?'回信':!lent()&&s.dining.served?'借伞':'伞架'
   const tag=message+u.first+!!gift()+s.relay.finished
   if(entry.dataset.tag===tag)return
   entry.dataset.tag=tag
   entry.classList.toggle('ysNews',message!=='伞架')
   entry.innerHTML=parasol(u.first,s.relay.finished)+'<span>'+message+'</span>'
   entry.setAttribute('aria-label','门边的伞架 · '+message)
   if(notice()&&!room.querySelector('.ysPop')){
    const w=document.createElement('div')
    const sender=other(u.first),present=s.dining.seats.some(t=>t.guest===sender)||Number(room.querySelector('.dnQueue')?.dataset.guest)===sender
    w.className='ysPop'
    w.innerHTML=(present?'<span class="ysNote">✉</span>':face(sender))+'<b>'+names[sender]+'捎信</b>'
    room.appendChild(w);setTimeout(()=>w.remove(),4100)
   }
  }
  const btn=(key,text,cls='soft')=>'<button class="'+cls+'" id="ys'+key+'">'+text+'</button>'
  function page(title,html){
   popup(heading(title)+'<section id="ys">'+html+'</section>')
   const stage=id('ys').querySelector('.ysStage')
   if(stage)stage.style.backgroundImage='linear-gradient(#214e58ab,#38657248 68%,#a98052a3),url("'+art.dining1+'")'
  }
  function finish(){hide();refresh()}
  function trials(){
   const list=[[301,'小黄伞','转向扫三格'],[321,'四叶水车','带动四格'],[341,'双生邮戳','隔箱传话'],[361,'两味分笼','选食材入笼'],[381,'水车送米','转一下送到岸'],[400,'归伞开巷','一把伞开三箱']]
   page('雨天试学册','<p>从哪一关学起都可以。试学不耗道具，也不影响闯关星数。</p><div class="ysLinks">'+list.map(([n,label,tip])=>'<button id="ysLevel'+n+'"><b>'+n+' · '+label+'</b><small>'+tip+' ›</small></button>').join('')+'</div><div class="buttons">'+btn('Shelf','回伞架')+btn('Exit','回米铺','primary')+'</div>')
   for(const [n] of list)id('ysLevel'+n).onclick=()=>window.previewRoute(trials,n)
   id('ysShelf').onclick=rack;id('ysExit').onclick=finish
  }
  function next(){
   if(gift())return s.rainHome.photos.includes(-1)?'听雨廊还有一条回家路，去拍第二张合照吧。':'两张合照都在听雨廊，随时可以重温。'
   if(!s.pound.done)return '点米兜捣糍粑，给帮忙的伙伴留一块。'
   if(!s.rainStall.practiced)return '点雨棚小摊，免费试摆一次。'
   if(!s.rainHome.done)return '去听雨廊接第一场雨，有人在檐下等你。'
   return s.rainHome.story?'有人还在等你。点听雨廊，继续回家。':'点听雨廊，再点打烊回家。有人来接你啦！'
  }
  function rack(){
   const title=!lent()?'最后一把小黄伞':gift()?'雨过桃花巷':'门边的伞架'
   const msg=s.relay.finished===3?'伞柄上有三道刻痕。'+next():
    !lent()?s.dining.served?'小满拿爪子给花苗挡雨，阿翎把信藏进了翅膀底下。伞先借给谁？':'米兜在门边留了把伞。先结清一桌堂食，再来帮街坊挡雨吧。':
    !ready()?'伞在'+names[u.first]+'手里。再结清一桌，'+names[other(u.first)]+'会捎个口信来。':
    notice()?names[other(u.first)]+'捎来了'+names[u.first]+'的口信。':
    s.relay.path.length>s.relay.finished?(s.dining.served>s.relay.sent?'街坊捎回了新消息。点街坊借伞记，听听下篇。':'口信送出去了，再结清一桌，等街坊回话。'):
    s.relay.finished?'伞到了'+['花铺','木作铺','渡口'][s.relay.finished]+'。点街坊借伞记，去看看吧。':
    '伞上多了一枚'+mark(u.first)+'。点街坊借伞记，去花铺看看吧。'
   const links=parts.map(({key,title,view})=>'<button id="'+key+'"><b>'+title+'</b><small>'+view.summary()+' ›</small></button>').join('')
   page(title,scene(u.first,notice()?other(u.first):u.first)+'<p id="ysMsg">'+msg+'</p>'+
    (!lent()&&s.dining.served?'<div class="buttons">'+btn('Cat','先借小满','primary')+btn('Bird','先借阿翎','primary')+'</div>':'')+
    (ready()?'<div class="buttons">'+btn('Read',notice()?'听听口信':'回看借伞','primary')+(u.seen?btn('Alt','另一种借法'):'')+'</div>':'')+
    '<div class="ysLinks">'+links+
     (s.route.frontier>=300?'<button id="ysLane"><b>百窗全景</b><small>'+(s.route.frontier>=400?'雨过桃花巷':'桃花巷夜景')+' ›</small></button>':'')+
     '<button id="ysLast"><b>归伞开巷</b><small>试学第 400 关 ›</small></button></div><div class="buttons">'+btn('Try','学开伞')+btn('Lessons','试学册')+btn('Exit',!lent()&&s.dining.served?'想想再说':'回米铺',!lent()&&s.dining.served?'soft':'primary')+'</div>')
   if(id('ysCat')){id('ysCat').onclick=()=>confirm(1);id('ysBird').onclick=()=>confirm(3)}
   if(id('ysRead'))id('ysRead').onclick=()=>letter(u.first)
   if(id('ysAlt'))id('ysAlt').onclick=()=>letter(other(u.first))
   for(const {key,view} of parts)id(key).onclick=()=>view.open(rack)
   id('ysLessons').onclick=trials
   if(id('ysLane'))id('ysLane').onclick=()=>window.bazaar.lane(rack,true)
   id('ysLast').onclick=()=>window.previewRoute(rack,400)
   id('ysTry').onclick=()=>window.previewRoute(rack,301)
   id('ysExit').onclick=finish
  }
  function confirm(i){
   page('伞先借给'+names[i]+'？',scene(i)+'<p>'+(i===1?'“往花苗这边偏一点就好啦！”':'“有了伞，信上的字就不会化开啦。”')+'</p><p class="ysAside">第一位借伞人会记在伞架上。另一条故事可以补看。</p><div class="buttons">'+btn('Back','再想想')+btn('Give','把伞递过去','primary')+'</div>')
   id('ysBack').onclick=rack
   id('ysGive').onclick=()=>{
    if(lent()||!s.dining.served)return
    u.first=i;u.start=s.dining.served;save();sfx('pop');refresh();rack()
   }
  }
  function letter(i){
   if(!ready()||(!u.seen&&i!==u.first))return
   const alt=i!==u.first
   if(!(u.seen&firstBit(i))){u.seen|=firstBit(i);save();sfx('win');refresh()}
   page(alt?'如果先借'+names[i]+'…':mark(i)+'的口信',scene(i,other(i))+
    '<p><b>'+names[other(i)]+'</b>　'+(i===1?'“小满的左耳朵淋湿了，怀里的小苗却是干的。她让我带给你一张干花签。”':'“信纸一点也没湿！多亏阿翎，我赶上了这批花苗。你看，他给伞系了根蓝绳。”')+'</p>'+
    '<p class="ysAside">'+(alt?'这是另一条故事。最先借伞的还是'+names[u.first]+'。':'收好'+mark(i)+' · 两条故事已看 '+(u.seen===3?2:1)+' / 2')+'</p><div class="buttons">'+btn('Back','回伞架')+btn('Exit','回米铺','primary')+'</div>')
   id('ysBack').onclick=rack;id('ysExit').onclick=finish
  }
  function open(){sfx('tap');rack()}
  return {paint,open,rack,enter:(key,back=rack)=>parts.find(x=>x.key===key)?.view.open(back)}
 }
 return {init,read,mount,parasol,slots,canEnd}
})()
