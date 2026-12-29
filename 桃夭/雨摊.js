// 确认时锁定这一场的来客、支出与试吃。每次点按同步保存，画面不承担扣款、出货或发钱。
;window.rainStall=(()=>{
 'use strict'
 const groups=['学堂放学','渡口收船','驿站换班'],flavors=['花生','芝麻']
 const clues=['“学堂里还在念叨糖衣上那一层脆的。”','“两艘船上，甜口和香口谁也说服不了谁。”','“两位驿差都说，今天走得远，想吃黑乎乎的那种。”']
 const hints=['“路口那俩孩子在比赛，谁嚼得更响。”','“那两位，一个爱脆，一个爱黑亮的。”','“瞧，刚来问路的两位，嘴角都沾着几粒黑点。”']
 const extra=['只做预订','加两份花生','加两份芝麻'],cost=[10,16,14]
 const fresh=()=>({practiced:false,day:0,served:0,open:null,book:null})
 const crowd=(d,k)=>(d+2+k)%3
 // 0、1、2 分别是两位散客中想吃芝麻的人数。
 function bill(a){
  const want=crowd(a.day,a.group),sold=[0,2-want,want][a.pick]
  const paid=cost[a.pick],got=26+sold*(a.pick===1?7:6)
  return {want,sold,paid,got,net:got-paid,left:a.pick?2-sold:0}
 }
 const sizes=a=>a.pick?6:4
 function read(v){
  if(v===undefined)return fresh()
  const ok=x=>{if(!x)throw Error('雨摊账单有误')}
  const nat=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
  const {practiced,day,served}=v
  ok(typeof practiced==='boolean'&&nat(day)&&nat(served)&&!!day===!!served)
  function load(a,closed){
   if(a===null)return null
   const {day:d,group,pick,sample,helper,step,trial,send}=a
   ok(nat(d)&&d>0&&nat(group,2)&&nat(pick,2)&&Number.isInteger(sample)&&nat(sample+1,2)&&nat(helper,2)&&typeof trial==='boolean')
   ok(trial?sample===-1:closed?d<=day:d===day)
   ok(nat(step,sizes(a)+1)&&nat(send,2))
   ok(closed?step===sizes(a)+1&&!!send===!!bill(a).left:!send)
   return {day:d,group,pick,sample,helper,step,trial,send}
  }
  const open=load(v.open,false),book=load(v.book,true)
  ok(!book||practiced)
  return {practiced,day,served,open,book}
 }
 function init(s){try{s.rainStall=read(s.rainStall)}catch{s.rainStall=fresh()}}
 function mount({s,heading,popup,hide,save,refresh,pay,sfx,art}){
  const v=s.rainStall,day=()=>window.townClock.now(s).day,$=k=>document.getElementById('rs'+k)
  const gate=pick=>v.day>=day()?'今天摆过了，明天再来。':s.dining.served<=v.served?'先结清一桌堂食。':s.coins<cost[pick]?'还差 '+(cost[pick]-s.coins)+' 文，回米铺接单吧。':''
  const summary=()=>v.open?(v.open.trial?'试摊':'已备料')+' · 接着摆':!v.practiced?'免费试着摆':gate(0)?'看账或再试试':'今天可以开摊'
  const btn=(k,title,cls='soft',off=false)=>'<button id="rs'+k+'" class="'+cls+'" '+(off?'disabled':'')+'>'+title+'</button>'
  const row=(...items)=>'<div class="rsRow">'+items.join('')+'</div>'
  const line=text=>'<p class="rsNote">'+text+'</p>'
  const guests=[()=>window.windowActor('kid',false),()=>window.alleyBook.avatar(0),()=>window.visitorSprites[3]]
  const sweets=window.pound.sweet
  function scene(a,text,boxes=''){
   return '<div class="rsScene" data-k="'+a.group+'"><div class="rsGuest">'+guests[a.group]()+'</div><b>'+text+'</b><div class="rsCounter">'+boxes+'</div></div>'
  }
  function open(back){
   let group=0,pick=0,helper=0,sample=-1
   const on=(k,cb)=>{const b=$(k);if(b)b.onclick=()=>{if(b.isConnected&&!b.disabled){sfx('tap');cb()}}}
   function screen(title,body){
    popup(heading(title)+'<section id="rs">'+body+'</section>')
    const el=document.querySelector('#rs .rsScene')
    if(el)el.style.backgroundImage='linear-gradient(#395f8075,#a8d2b06b),url("'+art['dining'+el.dataset.k]+'")'
    on('Exit',()=>{hide();refresh()});on('Back',back);on('Edit',()=>{sample=-1;plan()})
   }
   function plan(){
    const d=day(),type=crowd(d,group),msg=gate(pick)
    screen('雨棚小摊',row(...groups.map((t,i)=>btn('G'+i,t,i===group?'rsOn':'soft')))+
     scene({group},type===group?clues[type]:hints[type],sweets(0)+sweets(1))+
     line('已订花生、芝麻各 2 份。另有两人路过，要多蒸吗？')+
     row(...extra.map((t,i)=>btn('P'+i,t+'<small>备料 '+cost[i]+' 文</small>',i===pick?'rsOn':'soft')))+
     '<p>花生 3 文卖 7 文 · 芝麻 2 文卖 6 文</p>'+
     line('第 '+d+' 天 · 有 '+s.coins+' 文。'+(msg||'每天一次，摆完要再结一桌。'))+
     row(btn('Trial','免费试摊'),btn('Check',msg?'暂不能开摊':'正式开摊','primary',!!msg))+
     row(btn('Back','返回'),v.book?btn('Book','上回的账'):'',btn('Exit','回米铺')))
    groups.forEach((_,i)=>on('G'+i,()=>{group=i;plan()}))
    extra.forEach((_,i)=>on('P'+i,()=>{pick=i;plan()}))
    on('Trial',()=>{sample=-1;check(true)});on('Check',()=>check(false));on('Book',()=>receipt(true))
   }
   function check(trial){
    const d=day(),gift=window.pound.name
    const price=trial?'只试做，不扣钱、不带出食物，不占今天的名额。':'备料 '+cost[pick]+' 文，铜钱 '+s.coins+' → '+(s.coins-cost[pick])+'。这笔与堂食分开。'
    screen(trial?'试着摆一次':'开锅前核对',scene({group},groups[group]+'<br>预订 4 份 · '+extra[pick],sweets(0)+sweets(1))+
     line(price+' 开锅后可随时收起，点小摊继续。')+
     row(...['我来装','栗栗报数','米兜装盒'].map((t,i)=>btn('H'+i,i===2&&!s.mido.joined?'等米兜来':t,i===helper?'rsOn':'soft',i===2&&!s.mido.joined)))+
     (!trial&&s.pound.box.some(Boolean)?line('请路人试吃？另用食盒 1 份，不影响收入。')+row(btn('None','不带',sample<0?'rsOn':'soft'),...s.pound.box.map((n,i)=>n?btn('Taste'+i,gift(i)+' ×'+n,i===sample?'rsOn':'soft'):'')):'')+
     row(btn('Edit','整单撤回'),btn('Start',trial?'试着开锅':'付 '+cost[pick]+' 文开锅','primary')))
    for(let i=0;i<3;i++)on('H'+i,()=>{helper=i;check(trial)})
    for(let i=0;i<2;i++)on('Taste'+i,()=>{sample=i;check(trial)})
    on('None',()=>{sample=-1;check(trial)})
    on('Start',()=>{
     if(v.open)return pack()
     if(day()!==d||!trial&&gate(pick))return plan()
     if(sample>=0&&!window.pound.use(s,sample)){sample=-1;return check(trial)}
     v.open={day:d,group,pick,sample,helper,step:0,trial,send:0}
     if(!trial){v.day=d;v.served=s.dining.served;pay(-cost[pick])}else save()
     pack()
    })
   }
   function pack(feedback=''){
    const a=v.open,n=sizes(a),b=bill(a),i=a.step,done=i>=n,flavor=i<4?i%2:a.pick-1
    const message=i===0&&a.sample>=0?['“尝到了，花生好脆！”','“是黑芝麻，真香！”'][a.sample]:a.helper===1?'栗栗报数 · '+i+'/'+n+' 盒':a.helper===2?'米兜把成对的纸盒都撑开了。':groups[a.group]+' · '+i+'/'+n+' 盒'
    const boxes=Array.from({length:n},(_,j)=>'<span class="'+(j<i?'rsFull':'')+'">'+(j<i?sweets(j<4?j%2:a.pick-1):j+1)+'</span>').join('')
    const title=(a.trial?'试摊':'雨棚')+' · '+(done?'送到客人手上':'装第 '+(i+1)+' 盒')
    let actions
    if(!done){
     actions=line(feedback||((i<4?'预订':'多蒸')+' · 这盒装'+flavors[flavor]+'。'))+row(...flavors.map((f,k)=>btn('Fill'+k,sweets(k)+f,a.helper===1&&k===flavor?'rsOn':'soft')))
     if(a.helper===2)actions+=row(btn('Help','请米兜装两盒','primary'))
    }else if(i===n)actions=line('四份预订都装好啦，听听两位过路客怎么说。')+row(btn('Serve','递出食盒','primary'))
    else{
     const reply=['两位都想要花生。','一个要花生，一个要芝麻。','两位都想要芝麻。'][b.want]
     actions=line(reply+' 加售 '+b.sold+' 份，收 '+b.got+' 文。'+(b.left?'还剩 '+b.left+' 份'+flavors[a.pick-1]+'，不能转卖。':'一份也没剩。'))+
      (b.left?row(btn('Staff','送给伙伴'),btn('Home','带回小家','primary')):row(btn('Settle',a.trial?'看看试算':'收钱记账','primary')))
    }
    screen(title,scene(a,i>n?'“掌柜，明天见！”':i===n?'“这四份是我们订的！”':message,i>n?Array.from({length:b.left},()=>sweets(a.pick-1)).join(''):boxes)+actions+row(btn('Exit','先收起 · 下次继续')))
    function step(count){a.step=Math.min(n+1,i+count);save();pack()}
    flavors.forEach((f,k)=>on('Fill'+k,()=>k===flavor?step(1):pack('客人想要'+flavors[flavor]+'。换一盒，不另扣钱。')))
    on('Help',()=>step(Math.min(2,n-i)));on('Serve',()=>step(1))
    function settle(send){
     if(v.open!==a||a.step!==n+1||!!send!==!!b.left)return
     a.send=send;v.open=null;v.practiced=true;v.book=a
     if(a.trial)save();else pay(b.got)
     receipt(false)
    }
    on('Staff',()=>settle(1));on('Home',()=>settle(2));on('Settle',()=>settle(0))
   }
   function receipt(review){
    const a=v.book,b=bill(a)
    const note=['“连最后一份也赶上了。”','栗栗把点心掰开，“收了棚，一人半块！”','桃夭把纸包放在窗台。“雨停了，刚好还温着。”'][a.send]
    screen(a.trial?'试摊 · 只算不收':'小摊账本',scene(a,note,b.left?sweets(a.pick-1):'')+
     line('第 '+a.day+' 天 · '+groups[a.group]+' · '+extra[a.pick]+'。预订收 26 文，多卖 '+b.sold+' 份。'+(b.left?'余 '+b.left+' 份已'+(a.send===1?'送伙伴':'带回家')+'。':''))+
     '<strong id="rsNet">'+(a.trial?'试算':'实收')+' '+b.got+' − '+b.paid+' ＝ 净赚 '+b.net+' 文</strong>'+
     row(btn('Edit',review?'回小摊':'再看客单'),btn('Exit','回米铺','primary')))
   }
   if(v.open)pack();else plan()
  }
  return {open,summary}
 }
 return {mount,read,init}
})()
