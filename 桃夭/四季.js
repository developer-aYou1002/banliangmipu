// 按店里的日历过节。休息不会自动领奖，四种纪念和八个结局每年都能补齐。
;window.seasons=(()=>{
 'use strict'
 const names=['春','夏','秋','冬']
 const feasts=['花朝会','荷灯夜','分月宴','围炉节']
 const gifts=['桃花环','莲花灯','桂兔月饼','红梅雪灯','四季风铃']
 const colors=['#be503c','#236c65','#99491f','#4b6088']
 const quests=[
  ['小满的花铺','给桃花扎一只环，按花笺选三枝。','三朵小花，你想把哪一朵送给我呀？','留在花铺','小满把小花插进水壶。从此浇花时，壶里也开着春天。','别在耳边','桃夭一低头，花瓣落到米兜的鼻尖。他打了个粉红色的喷嚏。'],
  ['阿笼的船头','沿水道把河灯送到下游，绕过浅滩。','灯里还有个位置，装什么好呢？','装一片荷叶','船摇了一夜，天亮时，荷叶上躺着一颗圆圆的露珠。','写个小愿望','阿笼没有偷看。他把小船拴在灯边，说要一路护送这个愿望。'],
  ['阿婆的月饼盒','给两个食盒各放六两，两边一样重。','多出来的一小块，给谁留着？','留给晚归的人','阿婆把月饼捂在袖子里。小孙女到家时，那一角还是热的。','两人分着吃','一人半块小月饼，茶碗里却各有一轮满月。'],
  ['阿翎的雪夜','顺着屋檐点亮灯笼，两边的邻灯会一起变。','雪停了，最后一盏灯要挂在哪里？','挂在桥头','从桥边到米铺，多了一行小小的爪印。是送信的阿翎回来啦。','挂在窗前','阿翎把第一封贺年信塞在窗缝里。雪花化成邮票旁的一颗心。']
 ]
 const hosts=[1,2,0,3]
 const empty=()=>({stories:[0,0,0,0],achieved:0,wear:-1,played:-1})
 function read(raw){
  if(raw===undefined)return empty()
  const {stories,achieved,wear,played}=raw
  const num=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b
  if(!Array.isArray(stories)||stories.length!==4||!stories.every(x=>num(x,0,3))||
   !num(achieved,0,15)||!num(wear,-1,4)||!num(played,-1,1e9)||
   (wear>=0&&wear<4&&!stories[wear])||(wear===4&&(!stories.every(Boolean)||achieved!==15)))throw Error('四季手账损坏')
  return {stories:stories.slice(),achieved,wear,played}
 }
 function init(s){try{s.seasons=read(s.seasons)}catch{s.seasons=empty()}}
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 const path=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>'
 const spin=(n,fn)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+(i*360/n)+' 50 50)">'+fn(i)+'</g>').join('')
 const flower=(x,y,r,c)=>'<g transform="translate('+x+' '+y+') scale('+r+') translate(-50 -50)">'+spin(5,()=>path('M50 52Q27 40 38 28Q44 23 50 30Q56 23 62 28Q73 40 50 52',c))+circle(50,50,6,'#ffdd62')+'</g>'
 const tie=path('M48 75C20 57 20 92 50 81C80 92 80 57 52 75L66 94L54 92L50 82L44 93L33 94Z','#f37b50')+circle(50,78,6,'#ffd271')
 const petal=path('M50 72Q16 68 11 39Q42 42 50 72M50 72Q84 68 89 39Q58 42 50 72','#ffacbc')
 const designs=[
  circle(50,46,33,'#79ab73')+circle(50,46,23,'#fff2c2')+spin(8,i=>flower(50,18,.59,i%2?'#fff3df':'#ff9fad'))+tie,
  path('M50 76Q4 89 5 63L50 67L95 63Q93 87 50 76','#76ad76')+petal+
   path('M50 72Q28 51 50 13Q72 51 50 72','#ffe59a')+path('M50 66Q37 50 52 35Q62 56 50 66','#fe9b31')+
   path('M50 76Q18 82 14 57Q36 50 50 76Q63 50 86 57Q82 82 50 76','#ffe3d7')+flower(50,74,.42,'#f99789'),
  spin(12,()=>circle(50,17,10,'#d98035'))+circle(50,50,37,'#ffc363')+circle(50,50,31,'#e59740')+
   path('M38 45C21 21 38 17 46 39C49 16 65 20 56 41C75 53 65 76 42 71C24 68 21 51 38 45','#fff0c4')+circle(41,54,2,'#62351b')+circle(56,54,2,'#62351b')+flower(71,60,.43,'#ffda59'),
  path('M50 20Q34 2 50 3Q66 2 50 20M50 70V92M42 85H58','none')+path('M31 14H69V76H31Z','#ffc565')+
   path('M38 21C2 23 4 66 35 71H65C96 66 98 23 62 21Z','#e95c43')+path('M40 21Q22 48 40 71H60Q78 48 60 21Z','#ff9774')+flower(50,45,.68,'#ffeedc')+circle(50,85,6,'#f9be53'),
  path('M50 4V89M38 66L38 86L44 80M62 66L62 86L56 80','none')+circle(50,13,7,'#ffe888')+path('M32 22H68Q93 50 86 59Q50 77 14 59Q7 50 32 22','#64a898')+
   path('M22 57Q50 69 78 57M36 44L47 34L51 52L62 31','none')+flower(48,38,.59,'#ffdec4')+circle(50,82,9,'#ffc449')
 ]
 const gift=i=>'<svg class="fcPiece" aria-hidden="true" viewBox="0 0 100 100" stroke="#874521" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+designs[i]+'</svg>'
 const full=r=>r.achieved===15&&r.stories.every(Boolean)
 const owned=(r,i)=>i===4?full(r):!!r.stories[i]
 const nStories=r=>r.stories.reduce((n,m)=>n+(m===3?2:+!!m),0)
 function paint(root,s){
  const r=s.seasons,c=window.townClock.now(s),room=root.querySelector('.dnRoom')
  const code=c.season+'-'+r.wear
  if(room.dataset.calendar===code)return
  room.dataset.calendar=code
  room.dataset.season=c.season
  room.querySelector('.fcCharm')?.remove()
  if(r.wear!==-1)room.insertAdjacentHTML('beforeend','<span class="fcCharm" role="img" aria-label="'+gifts[r.wear]+'">'+gift(r.wear)+'</span>')
 }
 function mount({s,popup,heading,save,sfx,refresh,hide,art}){
  const get=id=>document.getElementById(id)
  const r=s.seasons
  const count=()=>r.stories.filter(Boolean).length
  const summary=()=>feasts[window.townClock.now(s).season]+' · '+count()+'/4 件'
  const tasks=()=>[
   ['在米铺结账',s.dining.served,18,'单'],
   ['在街上帮忙',window.stroll.count(s),8,'次'],
   ['在家招待街坊',window.cozyRoom.count(s),4,'次'],
   ['进货添香',window.merchant.count(s),12,'单']
  ]
  function check(){
   const old=r.achieved
   tasks().forEach(([,done,n],i)=>{if(done>=n)r.achieved|=1<<i})
   if(old!==r.achieved)save()
  }
  function open(back){
   check()
   let c=window.townClock.now(s),i=c.season
   const button=(id,label,cls='primary')=>'<button class="'+cls+'" id="fc'+id+'">'+label+'</button>'
   function panel(title,body,fn,index=-1){
    const tabs=['过节','珍藏','手账'].map((t,k)=>'<button data-fc-tab="'+k+'" aria-pressed="'+(k===index)+'">'+t+'</button>').join('')
    popup(heading(title)+'<section id="fcPage" style="--fest:'+colors[i]+'">'+
     (index<0?'':'<div id="fcTabs">'+tabs+'</div>')+body+
     '<div class="buttons">'+button('Back',index<0?'回到节会':'桃花巷','soft')+button('Exit','回米铺','soft')+'</div></section>')
    for(const tab of get('fcPage').querySelectorAll('[data-fc-tab]'))tab.onclick=[home,shelf,logbook][tab.dataset.fcTab]
    get('fcBack').onclick=index<0?home:back
    get('fcExit').onclick=()=>{hide();refresh()}
    fn?.()
   }
   function stage(j,line){
    return '<div class="fcStage fcS'+j+'" style="background-image:linear-gradient(0deg,#40200b5c,transparent 63%),url(&quot;'+art['dining'+(j===1?1:j?2:0)]+'&quot;)"><div class="fcFigure">'+window.visitorSprites[hosts[j]]+'</div>'+gift(j)+
     '<span>'+line+'</span></div>'
   }
   function home(){
    c=window.townClock.now(s);i=c.season
    const over=r.played===c.tick
    panel('四季桃花巷',stage(i,names[i]+' · '+feasts[i]+'　'+c.period+' · '+c.weather)+
     '<p>'+quests[i][0]+' · '+(over?'本时段已留下一段回忆。':quests[i][1])+'</p>'+
     '<div class="fcTag">第 '+c.day+' 天 · 本季第 '+((c.day-1)%3+1)+' 天　每三天换季</div>'+
     '<div class="buttons">'+button('Start',over?'看看珍藏':'参加'+feasts[i])+button('Skip','去'+names[(i+1)%4]+'天','soft')+'</div>'+
     '<div class="fcHelp">每个时段可选一个结局。错过的故事明年还会再来。</div>',()=>{
      get('fcStart').onclick=over?shelf:play
      get('fcSkip').onclick=confirmSkip
     },0)
   }
   function confirmSkip(){
    const j=(i+1)%4
    panel('等到'+names[j]+'天',stage(j,feasts[j])+'<p>歇到下一季的清晨，没做完的堂食和已收的纪念会保留。这一季的委托与偶遇将换新。</p><div class="buttons">'+button('Cancel','留下','soft')+button('Go','下一季')+'</div>',()=>{
     get('fcCancel').onclick=home
     get('fcGo').onclick=()=>{
      window.townDay.advance((Math.floor(c.tick/12)+1)*12)
      home()
     }
    })
   }
   function logbook(){
    const list=tasks().map(([verb,done,n,unit],k)=>{
     const ok=r.achieved>>k&1
     return '<div><b>'+verb+'</b><span>'+(ok?'已盖章':done+' / '+n+' '+unit)+'</span><progress value="'+Math.min(done,n)+'" max="'+n+'"></progress></div>'
    }).join('')
    panel('四季手账','<div class="fcReward">'+gift(4)+'<span><b>四季风铃</b><br>'+(full(r)?'四季都在铃声里了。':'集齐四件节物和下面四枚章，可挂在米铺。')+'</span></div>'+
     '<div id="fcTasks">'+list+'</div><p>已集齐 '+count()+' / 4 件节物，留下 '+nStories(r)+' / 8 段故事。跨季保留。</p>'+
     (full(r)?button('Wear',r.wear===4?'收起风铃':'挂上风铃'):''),()=>{
      if(get('fcWear'))get('fcWear').onclick=()=>wear(4,logbook)
     },2)
   }
   function wear(j,again){
    if(!owned(r,j))return
    r.wear=r.wear===j?-1:j
    save();refresh();sfx('tap');again()
   }
   function shelf(){
    const cards=names.map((n,j)=>{
     const mask=r.stories[j]
     return '<button data-keepsake="'+j+'" '+(mask?'':'disabled')+'>'+gift(j)+'<b>'+n+' · '+gifts[j]+'</b><span>'+(mask?(r.wear===j?'挂在米铺':(mask===3?'两篇齐了':'还有一篇')):feasts[j]+'获得')+'</span></button>'
    }).join('')
    panel('节物匣','<div id="fcCards">'+cards+'</div><p>收下的节物可以挂在米铺，点开重温故事。</p>',()=>{
     for(const card of get('fcCards').children)card.onclick=()=>recall(+card.dataset.keepsake)
    },1)
   }
   function recall(j){
    const rows=[0,1].map(k=>'<p><b>'+quests[j][3+k*2]+'</b><br>'+((r.stories[j]>>k&1)?quests[j][4+k*2]:'再来一次'+feasts[j]+'，选另一条路。')+'</p>').join('')
    panel(gifts[j],stage(j,feasts[j])+rows+'<div class="buttons">'+button('Shelf','节物匣','soft')+button('Wear',r.wear===j?'收起来':'挂到米铺')+'</div>',()=>{
     get('fcShelf').onclick=shelf
     get('fcWear').onclick=()=>wear(j,()=>recall(j))
    })
   }
   function finish(k){
    if(c.tick!==s.daybook.tick||r.played===c.tick){home();return}
    const old=r.stories[i]
    r.played=c.tick;r.stories[i]|=1<<k
    if(!old&&r.wear<0)r.wear=i
    save();refresh();sfx('win')
    panel(gifts[i],stage(i,old?'又逢'+feasts[i]:r.wear===i?'已挂在米铺':'已放入节物匣')+'<p id="fcEnding">'+quests[i][4+k*2]+'</p>'+
     '<div class="fcTag">已收集 '+nStories(r)+' / 8 段故事</div><div class="buttons">'+button('Shelf','打开节物匣')+'</div>',()=>{get('fcShelf').onclick=shelf})
   }
   function choice(){
    const choices=[0,1].map(k=>'<button class="soft" data-ending="'+k+'">'+quests[i][3+k*2]+((r.stories[i]>>k&1)?' ✓':'')+'</button>').join('')
    panel('留个念想',stage(i,quests[i][0])+'<p>'+quests[i][2]+'</p><div class="buttons">'+choices+'</div><p class="fcHelp">带 ✓ 的故事已收藏。换个时辰可再选一次。</p>',()=>{
     for(const btn of get('fcPage').querySelectorAll('[data-ending]'))btn.onclick=()=>finish(+btn.dataset.ending)
    })
   }
   function play(){
    const flowers=['桃花','迎春','梨花'],tones=['#f991ac','#ffcc42','#fffce5']
    const order=[1,0,2].map(n=>(n+c.tick)%3)
    const weights=[4,1,2,2,3]
    const stones=c.tick%2?[1,5,7]:[3,4,7]
    let log=[],lit=0
    const light=n=>(1<<n)|(n>0?1<<n-1:0)|(n<4?1<<n+1:0)
    const start=31^light(c.tick%2)^light(3+c.tick%2)
    lit=start
    const tile=(n,html,active=false,block=false)=>'<button data-piece="'+n+'" aria-pressed="'+!!active+'" '+(block?'disabled':'')+'>'+html+'</button>'
    function draw(hint=''){
     let cells='',info=''
     if(i===0){
      cells=flowers.map((n,j)=>tile(j,'<svg viewBox="0 0 100 100" stroke="#98402a" stroke-width="2">'+flower(50,50,1.6,tones[j])+'</svg>'+n,log.includes(j))).join('')
      info=order.map((n,j)=>(j<log.length?'✓ ':'')+flowers[n]).join(' → ')
     }else if(i===1){
      const at=log.at(-1)??0
      for(let n=0;n<12;n++)cells+=tile(n,n===at?gift(1):n===11?'岸':stones.includes(n)?'滩':log.includes(n)?'·':'≈',n===at,stones.includes(n))
      info='点相邻水格，送到右下角的岸边。'
     }else if(i===2){
      cells=weights.map((n,j)=>tile(j,n+'两',log.includes(j))).join('')
      const total=log.reduce((a,k)=>a+weights[k],0)
      info='左盒 '+total+' 两　右盒 '+(12-total)+' 两'
     }else{
      for(let n=0;n<5;n++)cells+=tile(n,gift(3)+((lit>>n&1)?'亮':'暗'),lit>>n&1)
      info='点一下，自己和左右邻灯一起明暗互换。'
     }
     get('fcPuzzle').innerHTML=cells
     get('fcPrompt').textContent=info
     get('fcTip').textContent=hint
    }
    panel(feasts[i],'<div class="fcReward">'+gift(i)+'<span>'+quests[i][1]+'</span></div><p id="fcPrompt"></p><div id="fcPuzzle" class="fcGame'+i+'"></div><div id="fcTip" role="status"></div><div class="buttons">'+button('Hint','小提示','soft')+button('Again','重新来','soft')+'</div>',()=>{
     get('fcAgain').onclick=()=>{lit=start;log=[];draw()}
     get('fcHint').onclick=()=>draw([
      '先看花笺上还没打勾的第一个名字。',
      c.tick%2?'从最左边向下，再沿第三排到最右。':'沿最上排走两格，再向下走两格。',
      '试试把四两和一块二两放进左盒。再点可移回。',
      '重新来，从左数点第 '+(c.tick%2+1)+' 盏和第 '+(4+c.tick%2)+' 盏。'
     ][i])
     get('fcPuzzle').onclick=e=>{
      const btn=e.target.closest('[data-piece]')
      if(!btn||btn.disabled)return
      const n=+btn.dataset.piece
      sfx('tap')
      if(i===0){
       if(n!==order[log.length]){draw('这枝先留在树上，看看花笺。');return}
       log.push(n)
       if(log.length===3){choice();return}
      }else if(i===1){
       const at=log.at(-1)??0
       if(Math.abs(n%4-at%4)+Math.abs(Math.floor(n/4)-Math.floor(at/4))!==1){draw('离得太远了，先走旁边一格。');return}
       if(n===11){choice();return}
       log=log.includes(n)?log.slice(0,log.indexOf(n)+1):log.concat(n)
      }else if(i===2){
       log=log.includes(n)?log.filter(v=>v!==n):log.concat(n)
       if(log.reduce((a,k)=>a+weights[k],0)===6){choice();return}
      }else{
       lit^=light(n)
       if(lit===31){choice();return}
      }
      draw()
     }
     draw()
    })
   }
   home()
  }
  return {summary,open}
 }
 return {init,read,mount,paint}
})()
