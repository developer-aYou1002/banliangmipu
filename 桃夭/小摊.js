// 沿河新摊各记一份未完成的题，花朝游园原来的印章和奖励独立保留。
;(()=>{
const games=[
 {title:'一笼春天',who:1,name:'芋圆',job:'菜园',run:'steamGame',demo:121,
  mail:'我头顶这片叶子也能给点心添香！来帮栗栗摆一笼点心吧。谁要桂花、谁爱原味，看准客签再开蒸。',gifts:['桂花笼盖','荷叶食签','双香食盒'],line:'一笼三味，大家都吃到喜欢的了！'},
 {title:'刨一碗雪',who:2,name:'冰啵',job:'冰案',run:'iceGame',demo:141,
  mail:'想学刨冰吗？长按刨冰，提前松手，还有一勺余雪。也能逐勺点按，多了就刮平。前三杯学会的配方都能回店加菜。',gifts:['初雪银匙','双色琉璃杯','三层雪山旗'],line:'栗栗在冰顶放了一颗小红果！'},
 {title:'铃枝的一笔绣',who:3,name:'铃枝',run:'stitchGame',demo:161,
  mail:'我把耳铃包好啦，免得吵醒阿婆。小满送来了夹在书里的桃花，阿婆说，绣完它就教我们绣长耳兔。',gifts:['叶脉','桃花','长耳兔'],line:'叮！收好最后一针，耳铃也醒了。'},
 {title:'水巷送食盒',who:0,name:'浮浮',run:'riverGame',
  mail:'船票拿反了，路可不会认反！点码头画出航线。题册用样品，想赚铜钱就去码头接委托。',gifts:['柳堤早船','荷塘放鱼','月下归帆'],line:'松开缆绳，最后一趟也赶上啦。'}
]
const num=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max?x:0
const $=q=>document.querySelector(q)
const crops=['水稻','青菜','紫薯']
const keys=['rice','leaf','yam']
function read(v={}){
 const rows=games.map((_,i)=>{
  const r=v?.rows?.[i],n=num(r?.n,12),lv=num(r?.lv,12)
  const seed=r?.seed
  const safe=lv<=n+1&&seed&&typeof seed==='object'&&JSON.stringify(seed).length<2000
  return {n,lv:safe?lv:0,seed:safe?seed:null,joined:n>0&&r?.joined===true,rest:!!r?.rest}
 })
 const farm=rows[0]
 return {rows,plot:farm.joined?num(v?.plot,3):0,crop:num(v?.crop,2)}
}
window.readStalls=read
window.mountStalls=(ctx,book)=>{
 const {s,popup,heading,hide,shot,icon,art,sfx,save}=ctx
 const {btn,bind,avatar,shell}=book
 const data=s.stalls=read(s.stalls),rows=data.rows
 const banner=(i,sub)=>'<div class="acBanner">'+avatar(games[i].who)+'<span>'+games[i].name+' · '+games[i].title+'<small>'+sub+'</small></span></div>'
 const sub=i=>rows[i].lv?'续玩第 '+rows[i].lv+' 题':rows[i].n?'已过 '+rows[i].n+' / 12 题':'有封新信'
 let back=hide

 function links(root,home){
  if(root.id!=='acRows')window.longTable.link(root,home)
  for(let i=0;i<games.length;i++){
   const line=document.createElement('button')
   line.className='acLink';line.id='acLetter'+i
   line.innerHTML=root.id==='acRows'?banner(i,sub(i)):'<div class="acBanner">'+avatar(games[i].who)+'<span>'+games[i].name+'<small>'+sub(i)+'</small></span></div>'+'<strong>›</strong>'
   line.onclick=()=>{back=home;intro(i)}
   root.append(line)
  }
 }
 function street(home=hide){
  popup(shell('沿河小摊','<p>每摊十二题，第四、八、十二题有回礼。</p><div id="acRows"></div>'+btn('acLeave','回去','alText')))
  links($('#acRows'),()=>street(home));bind('acLeave',home)
 }
 function intro(i){
  const g=games[i],r=rows[i],lv=r.lv||Math.min(12,r.n+1)
  const select=Array.from({length:12},(_,j)=>'<button data-ac="'+(j+1)+'" '+(j>r.n?'disabled':'')+' class="'+(j<r.n?'done':'')+'">'+(j+1)+(j<r.n?' ✓':j+1===lv?' ◂':'')+'</button>').join('')
  popup(shell(g.title,banner(i,sub(i))+'<p class="alPaper">'+g.mail+(i===2&&(s.regulars.stamps[1]&67)===67?' 小满说，这就是那封手信里提到的桃花。':'')+(i===2&&(s.regulars.stamps[0]&37)===37?' 阿婆特意留了一针，把兔耳朵绣歪。':'')+'</p><div class="acLevels">'+select+'</div><div class="acGifts">'+g.gifts.map((x,j)=>'<span class="'+(r.n>=4*j+4?'earned':'')+'">'+(r.n>=4*j+4?'✓ ':4*j+4+' · ')+x+'</span>').join('')+'</div>'+
   '<div class="buttons">'+btn('acBack','返回')+btn('acStart',(r.lv?'继续':r.n===12?'重玩':'开始')+'第 '+lv+' 题','primary')+'</div><div id="acMore"></div>'))
  document.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>play(i,+b.dataset.ac))
  bind('acStart',()=>play(i,lv));bind('acBack',back)
  if(g.job&&r.joined)quick('acDress','节服',()=>window.longTable.closet(()=>intro(i)))
  if(g.job&&r.n)quick('acWork',(r.joined?'安排':'邀请')+g.name,()=>work(i,()=>intro(i)))
  if(i===2)quick('acSew','试穿绣样 ›',()=>window.needle.show(()=>intro(i)))
  if(i===3)port(r)
  if(g.demo)quick('acPreview','学新关 ›',()=>window.previewRoute(()=>intro(i),g.demo))
 }
 function quick(id,name,fn){
  $('#acMore').insertAdjacentHTML('beforeend',btn(id,name,'alText'));bind(id,fn)
 }
 // 试航和正式委托的货物、进度、回礼相互隔离。
 function port(r){
  quick('acDock',s.ferry.order?'继续外送 ›':'接外送委托 ›',()=>window.delivery.open(()=>intro(3)))
  if(r.n>=4)quick('acCards','明信片 ›',()=>post(Math.floor(r.n/4)-1))
 }
 function post(k){
  const n=Math.floor(rows[3].n/4)
  if(k<0||k>=n)return
  const captions=['浮浮把船票翻了个面。柳梢刚碰到水，阿笼已经把第一笼点心放到了船头。','荷叶下的小鱼绕了一圈，又游回来，轻轻碰碰浮浮的桨尖。','收了最后一根缆绳，浮浮推开米铺的窗。阿笼在桌上摊开手，两张船票，字都朝上。']
  popup(shell(games[3].gifts[k],'<div class="acWater">'+window.waterPost(k)+'</div><p class="alPaper">'+captions[k]+'</p><div class="acPier">'+games[3].gifts.map((name,j)=>'<button data-card="'+j+'" aria-pressed="'+(j===k)+'" '+(j<n?'':'disabled')+'>'+(j<n?name:((j+1)*4)+' 题')+'</button>').join('')+'</div>'+btn('acCardBack','回到题册','primary')))
  bind('acCardBack',()=>intro(3))
  for(const c of document.querySelectorAll('[data-card]'))c.onclick=()=>post(+c.dataset.card)
 }
 function play(i,level,token){
  if(i===3&&token)return window.delivery.play(level,token)
  const g=games[i],r=rows[i]
  if(!Number.isInteger(level)||level<1||level>Math.min(12,r.n+1))return
  const replay=level<=r.n
  let active=true,root
  popup(shell(g.title+' · '+level,'<div id="acGame"></div>'+btn('acPause',replay?'回到题册':'存好，回题册','alText')),()=>{
   active=false;root?.replaceChildren()
  })
  root=$('#acGame')
  bind('acPause',()=>intro(i))
  const store=seed=>{if(active&&!replay){r.lv=level;r.seed=seed;save()}}
  function onWin(){
   if(!active)return
   active=false
   if(!replay){r.n=level;r.lv=0;r.seed=null;save()}
   sfx('win')
   popup(shell('第 '+level+' 题完成',banner(i,i===1&&level<=3?'学会了'+window.shaveIce.names[level-1]+'！':g.line)+
    '<p class="alPaper">'+(replay?'这一题的回礼已经记好啦。':level%4===0?'收下'+g.name+'送的「'+g.gifts[level/4-1]+'」。已放进小摊题册。':g.job&&level===1?g.name+'想去'+g.job+'帮忙。可以现在邀请，也可以从伙计分工再请。':'还差 '+(4-level%4)+' 题就有一份回礼。')+'</p>'+
    '<div class="buttons">'+btn('acList','题册')+btn('acContinue',level===12?'回去':'下一题','primary')+'</div><div id="acMore"></div>'))
   bind('acList',()=>intro(i));bind('acContinue',level===12?back:()=>play(i,level+1))
   if(i===3)port(r)
   if(i===2&&r.n>=4)quick('acSew','去绣坊 ›',()=>window.needle.show(()=>intro(i)))
   if(g.job)quick('acWork',(r.joined?'安排':'邀请')+g.name+' ›',()=>work(i,()=>intro(i)))
  }
  window[g.run]({root,level,slow:!!s.slow,onWin,save:store,state:r.lv===level?r.seed:null,art,icon})
 }
 function work(i,home){
  const g=games[i],r=rows[i]
  if(!r.n){back=home;return intro(i)}
  if(!r.joined){
   popup(shell('邀请'+g.name,banner(i,'去'+g.job+'帮忙')+'<p>'+(i===1?'掌柜挑好菜篮里的食材，我帮你刨冰。客人点的主菜还得你来拿主意。':'我会在你收菜后，把选好的种子补种一次。你还要亲自来收哦！')+'</p><div class="buttons">'+btn('acWait','下次再说')+btn('acJoin','欢迎加入','primary')+'</div>'))
   bind('acWait',home);bind('acJoin',()=>{r.joined=true;r.rest=false;save();sfx('win');work(i,home)})
   return
  }
  if(i===1){
   popup(shell('冰啵的冰案',banner(1,r.rest?'歇一会儿':'点加菜时可以找我')+
    '<p>选菜篮食材后，点「请冰啵刨」就能代做。每杯用一份，替代原来小碟，同样加 4 文。</p><div class="acPicks">'+window.shaveIce.names.map((n,k)=>'<div>'+window.shaveIce.cup(keys[k])+'<b>'+n+'</b><small>'+(r.n>k?'已学会':'第 '+(k+1)+' 题')+'</small></div>').join('')+'</div>'+
    '<div class="buttons">'+btn('acOff',r.rest?'继续当班':'让他休息')+btn('acExit','返回','primary')+'</div>'))
   bind('acOff',()=>{r.rest=!r.rest;save();work(1,home)})
   bind('acExit',home)
   return
  }
  let plot=data.plot||1,crop=data.crop
  function form(msg=''){
   popup(shell('芋圆的菜园',banner(0,r.rest?'休息中':data.plot?'待收第 '+data.plot+' 畦，补种'+crops[data.crop]:'还没安排补种')+
    (msg?'<div id="acWorkNotice" role="status">'+msg+'</div>':'<p>你亲手收菜后，芋圆只补种一次。空地要先种上菜，种子免费。</p>')+
    '<div class="acPicks">'+s.farm.plots.slice(0,s.home.level?3:2).map((p,j)=>'<button data-land="'+(j+1)+'" aria-pressed="'+(plot===j+1)+'">第 '+(j+1)+' 畦<small>'+(p?crops[keys.indexOf(p.crop)]:'空地')+'</small></button>').join('')+'</div>'+
    '<p>收完这一畦，种什么？</p><div class="acPicks">'+crops.map((k,j)=>'<button data-crop="'+j+'" aria-pressed="'+(crop===j)+'">'+shot(keys[j])+k+'</button>').join('')+'</div>'+
    '<div class="buttons">'+btn('acStop','取消安排')+btn('acConfirm','确认补种','primary')+'</div>'+btn('acOff',r.rest?'继续当班':'让她休息','alText')+btn('acExit','返回','alText')+(data.plot&&ctx.mode()!==7?btn('acGoFarm','去菜园看看','') :'')))
   bind('acGoFarm',()=>{hide();ctx.go(7,{tend:true})})
   for(const b of document.querySelectorAll('[data-land]'))b.onclick=()=>{plot=+b.dataset.land;form()}
   for(const b of document.querySelectorAll('[data-crop]'))b.onclick=()=>{crop=+b.dataset.crop;form()}
   bind('acConfirm',()=>{data.plot=plot;data.crop=crop;r.rest=false;save();sfx('tap');form('记好啦！收菜后种'+crops[crop]+'。')})
   bind('acStop',()=>{data.plot=0;save();form('好，先不补种。')})
   bind('acOff',()=>{r.rest=!r.rest;save();form(r.rest?'我先去歇一会儿。':'我回来帮忙啦！')})
   bind('acExit',home)
  }
  form()
 }
 function sow(idx){
  if(!rows[0].joined||rows[0].rest||idx+1!==data.plot)return ''
  const k=data.crop
  s.farm.plots[idx]={crop:keys[k],ready:Date.now()+[40,50,60][k]*1000,watered:false}
  data.plot=0
  return '芋圆补种了'+crops[k]+'。'
 }
 function workEntry(root,home,garden=false){
  games.forEach((g,i)=>{
   if(!g.job||garden&&i!==0||garden&&!rows[0].joined)return
   const status=!rows[i].n?'先玩第一题':!rows[i].joined?'去邀请':rows[i].rest?'休息中':!i&&data.plot?'补种第 '+data.plot+' 畦':'安排 ›'
   const b=document.createElement('button');b.className='acWorker';b.id='acJob'+i
   b.innerHTML=avatar(g.who)+'<span>'+g.name+' · '+g.job+'</span><strong>'+status+'</strong>'
   b.onclick=()=>work(i,home)
   root.querySelector('.buttons').before(b)
  })
 }
 function voyage(home){
  const prev=back
  back=()=>{back=prev;home()}
  intro(3)
 }
 return {play,links,street,workEntry,sow,voyage,visit(i,home){back=home;intro(i)}}
}
})()
