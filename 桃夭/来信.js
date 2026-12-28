// 这一捆信独立记录，接桌和闯关的账目不会因回看故事而改变。
;(()=>{
const places=['窗边','船头'],stories=['窗边那一笼','船头的两只碗']
const $=sel=>document.querySelector(sel)
const bind=(id,fn)=>{const el=document.getElementById(id);if(el)el.onclick=fn}
const btn=(id,title,cls='soft')=>'<button id="'+id+'" class="'+cls+'">'+title+'</button>'
const paper='<svg viewBox="0 0 58 43" aria-hidden="true"><g stroke="#8d461f" stroke-width="2.7" stroke-linejoin="round"><rect x="2" y="2" width="54" height="39" rx="6" fill="#fff4c8"/><path d="M4 38L26 20Q29 18 32 20L54 38M3 6L26 24Q29 26 32 24L55 6" fill="#ffe7ab"/><circle cx="29" cy="23" r="8" fill="#d85535"/></g><path d="M29 27q-11-7-4-8q3-1 4 2q1-3 4-2q7 1-4 8" fill="#fff2cc"/></svg>'
window.readLetters=v=>{
 const bit=x=>Number.isInteger(x)&&x>=0&&x<=3?x:0
 return {seen:!!v?.seen,choice:bit(v?.choice)%3,done:bit(v?.done),meal:bit(v?.meal),reply:bit(v?.reply)%3,sign:v?.sign!==false}
}
window.mountLetters=ctx=>{
 const {s,popup,hide,heading,save,art,shot,sfx}=ctx
 const data=s.letters=window.readLetters(s.letters)
 const ready=()=>s.dining?.served>0
 const avatar=i=>window.longTable?.uniform(i)||(i>=2?'<span class="alActor alWho'+i+'"><img draggable="false" src="'+art.midou+'" alt="'+(i===2?'冰啵':'铃枝')+'"></span>':'<img draggable="false" class="alActor alWho'+i+'" src="'+(i<2?art.riverFriends:art.midou)+'" alt="'+['浮浮','芋圆','冰啵','铃枝'][i]+'">')
 const face=i=>'<span class="alFace">'+window.portraits[i]+'</span>'
 const poster=(inside,stage=1)=>'<div class="alScene" style="--street:url(&quot;'+art['dining'+stage]+'&quot;)">'+inside+'</div>'
 const plate=()=>'<span class="alPlate">'+window.diningPlate(1)+'</span>'
 const shell=(title,body)=>'<section class="alSheet">'+heading(title)+body+'</section>'
 const tryLink=()=>btn('alTry','试学 · 送米上船 ›','alText')
 let mail=null,sign=null
 function hud(){
  if(!mail?.isConnected)return
  mail.hidden=!ready()
  const label=data.reply?'回信':data.choice?'续信':data.done?'信匣':'来信'
  mail.lastElementChild.textContent=label
  mail.classList.toggle('news',!data.seen||!!data.reply)
  sign.hidden=!(data.done&&data.sign)
  sign.textContent=s.dining?.seats.some(t=>t.guest===2)?'阿笼 · 老位子':'窗边留座'
 }
 function mount(room){
  room.insertAdjacentHTML('beforeend','<button id="alMail" aria-label="桃花巷来信" hidden>'+paper+'<b></b></button><span id="alSign" hidden></span>')
  mail=room.querySelector('#alMail');sign=room.querySelector('#alSign')
  mail.onclick=()=>open()
  hud()
 }
 function inBook(back){
  if(!ready())return
  $('#addressBook').insertAdjacentHTML('afterend',btn('alRead','桃花巷 · 读来信 ›','alText'))
  bind('alRead',()=>open(back))
 }
 const persist=()=>{save();hud()}
 function open(back=hide){
  data.seen=true;persist()
  if(data.reply)return reply(data.reply,back)
  if(data.choice)return prepare(back)
  if(!data.done)return first(back)
  hub(back)
 }
 // 窄屏读信时，小摊和席位不必翻到信底。返回仍是这封信和原来的半笼。
 function shortcuts(home){
  const menu=document.createElement('div')
  menu.className='alPaths'
  menu.innerHTML=btn('alSideStalls','沿河小摊 ›','alText')+btn('alSideTable','长桌饭 ›','alText')
  $('#page .alScene').before(menu)
  bind('alSideStalls',()=>window.alleyBook.street(home))
  bind('alSideTable',()=>window.longTable.open(home))
 }
 function first(back){
  popup(shell('末班船的青团',poster(avatar(0)+face(2))+
    '<p class="alBy">阿翎捎来的信　·　小鸭浮浮</p>'+
    '<p class="alPaper">掌柜，阿笼每晚都捎大伙儿过河。等最后一个人下船，卖吃的早收摊了。能给他留一笼热青团吗？</p>'+
    '<p>故事另开一笼，不占桌、不扣库存。</p><div class="buttons">'+btn('alWindow','留在窗边','primary')+btn('alBoat','送到船头')+'</div>'+tryLink()+btn('alLater','晚点再来','alText')+'<div id="alFirstStalls"></div>'))
  shortcuts(()=>first(back))
  window.alleyBook.links($('#alFirstStalls'),()=>first(back))
  const start=i=>{data.choice=i;data.meal=0;persist();prepare(back)}
  bind('alWindow',()=>start(1));bind('alBoat',()=>start(2));bind('alLater',back)
  bind('alTry',()=>window.previewRoute(()=>first(back)))
 }
 function prepare(back,msg=''){
  const ready=data.meal===3
  const list=['rice','leaf','flour'].map((k,i)=>{
   const used=i<2&&(data.meal&(1<<i))
   return '<button data-alfood="'+i+'" '+(used||ready?'disabled':'')+'>'+shot(k)+'<span>'+['香米','茶叶','米粉'][i]+(used?' ✓':'')+'</span></button>'
  }).join('')
  popup(shell(stories[data.choice-1],poster(avatar(0)+(ready?plate():shot('steam','蒸笼')))+
   '<p class="alBy">给阿笼的青团　·　'+places[data.choice-1]+'</p><p role="status">'+(msg||(ready?'热青团出笼啦！':data.meal?'还差一份'+(data.meal===1?'茶叶':'香米'):'请放入香米和茶叶，各一份。'))+'</p><div class="alTray">'+list+'</div>'+
   '<div class="buttons">'+btn('alChoose',data.choice===1?'改送船头':'改留窗边')+(ready?btn('alSend',data.choice===1?'请他入座':'交给浮浮','primary'):btn('alPause','待会儿做','primary'))+'</div>'))
  shortcuts(()=>prepare(back))
  for(const item of document.querySelectorAll('[data-alfood]'))item.onclick=()=>{
   const i=+item.dataset.alfood
   if(i===2)return prepare(back,'米粉留给桃花糕，这笼用香米和茶叶。')
   data.meal|=1<<i;persist();sfx('pop');prepare(back)
  }
  bind('alChoose',()=>{data.choice=3-data.choice;persist();prepare(back)})
  bind('alPause',back)
  bind('alSend',()=>{
   if(!data.choice||data.meal!==3)return
   const n=data.choice
   data.done|=1<<(n-1);data.choice=data.meal=0;data.reply=n;persist();sfx('win')
   popup(shell(n===1?'窗边还亮着灯':'赶上末班船啦',poster('<div class="alArrive">'+(n===1?face(2):avatar(0))+plate()+'</div>',n===1?0:1)+
    '<p class="alPaper">'+(n===1?'阿笼把湿漉漉的耳朵甩了甩。「我还以为，灯是忘了关呢。」':'浮浮把食盒护在胸前，小跑着去追那条刚要离岸的船。')+'</p><p>窗边挂上了留座牌，阿翎捎来了回信。</p><div class="buttons">'+btn('alLeave','先忙店里')+btn('alAnswer','拆开回信','primary')+'</div>'))
   bind('alAnswer',()=>reply(n,back));bind('alLeave',back)
  })
 }
 function reply(n,back){
  data.reply=0;persist()
  const detail=n===1?'坐在这儿看自己的船，才知道我每天摇过的水巷这么好看。下回换我给你带份热的。':'我把青团分给浮浮一半。信上这两只空碗，是他非要画给你看的。'
  popup(shell('阿笼的回信',poster(face(2)+(n===1?plate():avatar(0)))+'<p class="alPaper">'+detail+((s.regulars.stamps?.[2]&138)===138?' 船还是你家招牌的颜色。':'')+'</p>'+
   '<p class="alBy">留座牌已收下 · 回看不影响订单</p><div class="buttons">'+btn('alShelf','看信匣')+btn('alReturn','回去招待','primary')+'</div>'+tryLink()))
  shortcuts(()=>reply(n,back))
  bind('alShelf',()=>hub(back));bind('alReturn',back);bind('alTry',()=>window.previewRoute(()=>reply(n,back)))
 }
 function hub(back=hide){
  popup(shell('桃花巷信匣','<div class="alChits">'+stories.map((name,i)=>btn('alReplay'+i,paper+'<span>'+name+'</span><small>'+(data.done&(1<<i)?'读回信':'去留饭')+' ›</small>','alLetter')).join('')+'</div>'+
   '<div id="alExtras"></div><div class="buttons">'+btn('alSignToggle',data.sign?'收起留座牌':'挂留座牌')+btn('alBack','返回','primary')+'</div>'+tryLink()))
  window.alleyBook.links($('#alExtras'),()=>hub(back))
  stories.forEach((_,i)=>bind('alReplay'+i,()=>{
   if(data.done&(1<<i))return reply(i+1,back)
   data.choice=i+1;data.meal=0;persist();prepare(back)
  }))
  bind('alTry',()=>window.previewRoute(()=>hub(back)))
  bind('alBack',back)
  bind('alSignToggle',()=>{data.sign=!data.sign;persist();hub(back)})
 }
 return {open,hub,hud,mount,inBook,avatar,poster,btn,bind,face,shell}
}
})()
