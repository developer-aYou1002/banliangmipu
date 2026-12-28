// 点心窗独立于堂食。先看单，确认备料后才付款，收起窗板不丢单。
;(()=>{
 let seq=0
 window.kioskArt=who=>{
  const kid=who==='kid',id='kw'+(++seq)
  const fill=n=>'url(#'+id+n+')'
  const pal=[['#fffcef','#ffc99e'],['#ffa68a','#c34d4a'],['#d49354','#8f4728'],['#78b9a0','#265d55']]
  const def=pal.map(([a,b],i)=>'<radialGradient id="'+id+i+'" cx=".4" cy=".25" r=".8"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient>').join('')
  const sides=fn=>['','translate(160 0) scale(-1 1)'].map((m,i)=>'<g transform="'+m+'">'+fn(i)+'</g>').join('')
  const petal=(x,y)=>'<g transform="translate('+x+' '+y+')" fill="#fff9cc" stroke="#c47236" stroke-width="1.1">'+[0,72,144,216,288].map(r=>'<ellipse rx="3" ry="5" cy="-5" transform="rotate('+r+')"/>').join('')+'<circle r="3" fill="#ffae39"/></g>'
  return `<svg class="kwArt" viewBox="0 0 160 180" role="img" aria-label="${kid?'小兔月牙':'河狸木伯'}"><defs>${def}</defs>
  <ellipse cx="80" cy="168" rx="59" ry="7" fill="#843d2033"/>
  <g stroke="#713719" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round">
  ${kid?'<rect x="17" y="111" rx="11" width="41" height="42" fill="#efa53c"/><path d="M25 127h18m-9-6v11" stroke="#fff2be"/>':'<path fill="#7a4632" d="M118 160C166 153 165 98 144 103Q121 107 114 143Z"/><path d="m130 128 14 16m-10-27 16 15m-21 12 20-25" stroke="#ab6a4e"/>'}
  ${sides(()=>'<ellipse cx="59" cy="161" rx="16" ry="9" fill="'+fill(kid?0:2)+'"/>')}
  <path d="M47 106Q80 94 113 107L127 153Q84 169 32 153Z" fill="${fill(kid?1:3)}"/>
  <path d="M48 111L81 134 109 110M45 150Q80 158 117 150" fill="none" stroke="#fff1b8" stroke-width="5"/>
  ${kid?petal(79,134):'<path fill="#ad672e" d="M49 119h56v36H49z"/><path d="M59 122v25h28" fill="none" stroke="#fdbf61" stroke-width="6"/>'}
  <g class="kwNod">
  ${sides(i=>kid?`<g class="kwEar"><path d="M49 65Q8 -6 47 5Q68 14 66 61Z" fill="${fill(0)}"/><path d="M49 46Q29 7 47 15Q54 18 58 46" fill="#ffada0" stroke="none"/></g><circle cx="35" cy="51" r="19" fill="#ffe4be"/>`:`<circle cx="31" cy="53" r="17" fill="${fill(2)}"/><circle cx="31" cy="53" r="10" fill="#ed9676"/>`)}
  <path d="M15 82Q13 36 80 35Q143 33 145 82C166 129 17 140 13 96Q11 87 15 82" fill="${fill(kid?0:2)}"/>
  ${kid?petal(25,54)+petal(135,54):'<path fill="#ffe0b0" stroke="none" d="M34 98Q39 82 80 85T127 99Q110 134 56 118Q32 111 34 98"/><path d="M35 49Q49 15 105 30L136 54Q82 41 35 58Z" fill="#4d846c"/><path d="M105 30Q153 11 137 46L122 41 140 64 111 47Z" fill="#85b199"/>'}
  ${sides(()=>`<ellipse cx="37" cy="97" rx="13" ry="7" fill="#ff967e" stroke="none" opacity=".67"/><path d="M32 95l-2 5m8-5-2 5" stroke="#dd715e" stroke-width="1.5"/>
  <g class="kwBlink"><ellipse cx="54" cy="82" rx="7.7" ry="10" fill="#492117"/><circle cx="56" cy="78" r="3.4" fill="white" stroke="none"/></g>`)}
  <path d="M68 98Q80 102 92 98Q82 125 68 98" fill="#fb8a71"/>
  <path d="M75 99v6h6v-6${kid?'':'h6v6h-6'}" fill="#fff7e1" stroke-width="1.5"/>
  <path d="M67 96Q73 103 80 94Q86 103 94 96" fill="none"/><ellipse cx="80" cy="92" rx="${kid?4:8}" ry="${kid?2.6:5}" fill="${kid?'#ee9079':'#67321e'}" stroke="none"/>
  </g>
  ${sides(()=>'<ellipse cx="42" cy="133" rx="12" ry="14" fill="'+fill(kid?0:2)+'"/>')}
  ${kid?'<circle cx="116" cy="131" r="10" fill="#ffcf57"/><path d="M113 128h6v6h-6z" fill="#ed9146"/>':'<path fill="#f4c265" d="M107 147l18-45 10 5-18 45z"/><path stroke-width="1.7" d="M127 112l4 2m-7 6 4 2m-7 6 4 2"/>'}</g></svg>`
 }
 const guests=['月牙','桥头阿婆','木伯','阿笼','小满','阿翎']
 const tickets=[
  ['桃花软糕','蒸软一点，我还在换牙呢。','小火软蒸','cake',3,9,'窗边多了一张月牙画的糕。'],
  ['半月薯糕','做两枚，给月牙留一枚。','两枚同包','yam',5,13,'阿婆画了一弯掉了牙的月亮。'],
  ['青团','一只手要拿尺，用叶子包好。','荷叶裹紧','leaf',4,11,'木伯把窗台又往下量了一寸。'],
  ['两份船点','先装一份，另一份是给乘客的。','分两袋装','mochi',6,15,'船头摆好了两个小纸袋。'],
  ['红果团','花铺想请大家尝尝，分小些。','切成小份','berry',4,12,'小满记下了窗台朝向。'],
  ['桃花糕','要飞过河，替我把纸包封好呀。','折角封口','cake',3,10,'阿翎捎来了一张盖着邮戳的画。']]
 const nat=n=>Number.isSafeInteger(n)&&n>0?n:0
 const valid=n=>Number.isInteger(n)&&n>=0&&n<tickets.length?n:-1
 window.readKiosk=(v={})=>{
  v=v||{}
  const picked=[1,2].includes(v.picked)?v.picked:0,active=picked?valid(v.active):-1
  return {picked,active,phase:active<0?0:Math.min(2,nat(v.phase)),count:picked?nat(v.count):0,turn:nat(v.turn),id:nat(v.id),shelf:valid(v.shelf),
   closed:!!v.closed,last:valid(v.last),seen:!!v.seen,sign:!!v.sign,good:Math.min(63,nat(v.good)),measure:!!v.measure,view:!!v.view}
 }
 window.startKiosk=api=>{
  const {s,popup,heading,save,shot,art,hide,pay,sfx,head,go,mode}=api
  const k=s.kiosk=window.readKiosk(s.kiosk)
  const $=sel=>document.querySelector(sel)
  const ready=()=>s.dining?.served>=3
  const pic=window.kioskArt
  const name=i=>guests[i]
  const portrait=i=>[0,2].includes(i)?pic(i===0?'kid':'wood'):'<span class="kwGuest">'+window.portraits[[0,0,0,2,1,3][i]]+'</span>'
  const list=i=>'<span class="kwCard">'+shot(tickets[i][3])+name(i)+' · '+tickets[i][0]+'</span>'
  const story=[
   ['掌柜，我想自己挑。','上回的糕，我画下来啦。','阿婆，看！窗边这张是我画的。','今天能给我两人份吗？我交到新朋友啦！'],
   ['借你块旧船板。要不要量一扇矮窗？','新窗够低了，搭把手试试。','凳脚要磨圆，坐上去才安心。','你听，连巷子里的小脚步都往这里跑。']]
  const prize=['手写价牌','竹筛架','滴水风铃','绣金燕尾边','百窗全景']
  const frontier=()=>s.route?.frontier||0
  const signed=()=>frontier()>=220&&k.sign
  const memory=()=>k.picked===1?'上次这朵，我一口都舍不得咬。今天我画了一朵，贴在窗边好不好？':'上次我跟阿婆一人一半。看，我把两个月亮画在一起了！'
  const artNote=()=>'<span class="kwPaper">'+(k.picked===1?'❀':'☾☽')+'</span>'
  const button=(id,label,style='soft')=>'<button class="'+style+'" id="kw'+id+'">'+label+'</button>'
  const link=(id,fn)=>{const b=$('#kw'+id);if(b)b.onclick=()=>{if(b.isConnected)fn()}}
  const scene=(i,pass=false)=>'<div class="kwScene '+(pass?'kwPass':'')+'" style="--room:url(&quot;'+art['dining'+s.mido.level]+'&quot;)">'+(window.sewing?.curtain('shop')||'')+
    '<div class="kwBunny">'+shot('suit'+s.suit)+'</div><div class="kwCounter"></div><div class="kwKid">'+portrait(i)+'</div><div class="kwMouse">'+api.mido.mouse(s.mido.wear)+'</div>'+
    (k.seen?artNote():'')+'<div class="kwFood">'+shot(pass?'bag':tickets[i][3])+'</div></div>'
  let back=hide
  function hud(){
   const b=$('#kwBadge')
   if(!b)return
   b.hidden=!ready()||k.closed
   const label=k.active>=0?name(k.active)+'取糕':k.count?'点心窗':k.picked?'试营业':'小客人'
   const html=(signed()?'<span class="kwTag">今日热糕</span>':'')+(k.seen?artNote():'')+portrait(k.active>=0?k.active:0)+'<b>'+label+'</b>'
   const key=[label,k.count,k.seen,signed(),k.closed,ready()].join('/')
   if(b.dataset.k!==key){b.dataset.k=key;b.innerHTML=html}
  }
  function keep(){save();hud()}
  function mount(room){
   room.insertAdjacentHTML('beforeend','<button id="kwBadge" aria-label="点心窗" hidden></button>')
   $('#kwBadge').onclick=()=>open(hide);hud()
  }
  function menu(root,ret){
   if(!ready())return
   const b=document.createElement('button')
   b.id='kwLink';b.innerHTML=pic('kid')+'<span>点心窗 <small>'+(k.closed?'重新开窗':k.active>=0?'续做 · '+name(k.active):k.count?'已交 '+k.count+' 单':'月牙想自己挑糕')+'</small></span> ›'
   root.prepend(b);b.onclick=()=>open(ret)
  }
  function page(title,body){popup('<section class="kw">'+heading(title)+body+'</section>')}
  function open(ret=hide){
   back=ret
   if(!ready())return
   if(!k.picked)return first()
   if(!k.measure)return measure()
   if(k.count&&!k.seen)return again()
   return desk()
  }
  function first(){
   page('够不着的柜台',scene(0)+'<p>阿婆常订软糕。今天，换牙的小兔月牙自己来了。她踮起脚，却只看得到你的耳朵。</p><b>“掌柜，我想自己挑。”</b><p>端低糕盘，替她指一块。初尝免费。</p><div class="buttons">'+
    button('Peach',shot('cake')+'桃花软糕')+button('Yam',shot('yam')+'半月薯糕')+'</div>'+button('Later','等一会儿','kwTxt'))
   const pick=n=>{k.picked=n;keep();sfx('pop');measure()}
   link('Peach',()=>pick(1));link('Yam',()=>pick(2));link('Later',back)
  }
  function measure(){
   page('木伯带来了旧船板',scene(2)+'<p>“'+story[1][0]+'”</p><p>把木板放低到月牙能看见的位置。</p><div class="kwMeasure">'+pic('kid')+'<i></i></div><div class="buttons">'+button('High','齐柜台')+button('Low','齐兔爪','primary')+'</div><p id="kwAdvice" aria-live="polite">量窗和试营业都不会占堂食桌。</p>'+button('Later','先回去','kwTxt'))
   link('High',()=>{$('#kwAdvice').textContent='还差半个耳朵呢！再低一点。'})
   link('Low',()=>{k.measure=true;keep();desk()});link('Later',back)
  }
  function again(){
   page('月牙又来了',scene(0)+'<p class="kwQuote">“'+memory()+'”</p><p>把画贴在窗边，下回她会带阿婆来看。</p>'+button('Stick','好呀，贴在这里','primary'))
   link('Stick',()=>{k.seen=true;keep();desk()})
  }
  const duo=i=>[1,3,4].includes(i)
  function pair(){
   const i=k.active
   return k.phase===0&&duo(i)?{id:k.id,name:name(i),mold:[1,4,3].indexOf(i)}:null
  }
  function finish(i){
   k.count++;k.good|=1<<i;k.active=-1;k.phase=0;k.last=i;k.turn++;hud()
  }
  function press(id,mold){
   const t=pair()
   if(!t||t.id!==id||t.mold!==mold)return false
   finish(k.active);return true
  }
  function desk(){
   if(k.count&&!k.seen)return again()
   if(k.active>=0)return ticket()
   const pick=[0,3,1,4,2,5],a=k.turn%3*2
   const sheet=i=>{const [dish,wish,,img,cost,fee]=tickets[i]
    return '<button class="kwSheet" id="kwJob'+i+'">'+portrait(i)+'<strong>'+name(i)+'</strong><span>'+shot(img)+dish+'</span><small>'+wish+'</small><b>料 '+cost+' · 收 '+fee+' 文</b><em>净赚 '+(fee-cost)+' 文'+(duo(i)&&window.cook?' · 可套印':'')+'</em></button>'}
   page(k.closed?'收起的点心窗':k.count?'今天谁来取糕':'小窗试营业','<p class="kwLine">'+(k.count?'已交 '+k.count+' 单 · ':'')+'铜钱 '+s.coins+' 文</p>'+
    (k.closed?scene(2)+button('Toggle','展开窗板','primary'):
    '<p>挑一张预订单，确认后再付料钱。</p><div class="kwPair">'+sheet(pick[a])+sheet(pick[a+1])+'</div>'+button('Turn','换两张 ›','kwTxt'))+
    (k.shelf>=0?button('Stock','取餐架 · '+tickets[k.shelf][0]+' ›'):'')+
    '<div class="kwLinks">'+(k.count?button('Book','街坊回忆 '+Math.min(6,k.count+1)+'/6'):'')+button('Try','试学 · 两碗趁热')+
    (window.cook?button('Cook','笼仔 · 套印'):'')+(window.sewing?button('Sew','绵绵 · 裁衣'):'')+(window.bazaar&&k.count?button('Fair','开窗日 · 早市','primary'):'')+
    (k.count&&!k.closed?button('Toggle','收起窗板'):'')+'</div>'+(k.last>=0?'<p class="kwLine">'+tickets[k.last][6]+'</p>':'')+button('Back','回到米铺','kwTxt'))
   for(const i of pick.slice(a,a+2))link('Job'+i,()=>{k.id++;k.active=i;keep();ticket()})
   link('Try',()=>window.previewRoute(desk,201));link('Turn',()=>{k.turn++;keep();desk()})
   link('Stock',stock);link('Book',book);link('Back',back)
   link('Cook',()=>window.cook.open(desk));link('Sew',()=>window.sewing.open(desk));link('Fair',()=>window.bazaar.open(desk))
   link('Toggle',()=>{k.closed=!k.closed;keep();desk()})
  }
  function ticket(){
   const i=k.active,[dish,wish,style,img,cost,fee]=tickets[i],funds=s.coins>=cost
   const opts=[style,tickets[(i+2)%6][2]].sort()
   const action=!k.phase?button('Pay',funds?'接单备料 · −'+cost+' 文':'差 '+(cost-s.coins)+' 文，先去堂食','primary')+
    (window.cook&&pair()?button('Stamp',s.ferry?.armed?'先交完浮浮的留笼':'合米糕分装 · 交齐 24 文','kwTxt'):''):
    k.phase===1?'<div class="buttons">'+opts.map((n,j)=>button('Wrap'+j,n)).join('')+'</div>':button('Serve','递给'+name(i)+' · 收 '+fee+' 文','primary')
   page(name(i)+'的'+dish,scene(i)+'<p class="kwQuote">“'+wish+'”</p><p id="kwInfo" aria-live="polite">'+(!k.phase?'料钱 '+cost+' 文 · 交付收 '+fee+' 文 · 净赚 '+(fee-cost)+' 文':k.phase===1?'已备料，按客人的嘱咐做点心。':'纸包备好了，等掌柜亲手交给客人。')+'</p>'+action+
     '<div class="buttons">'+button('Cancel',!k.phase?'换单':k.phase===1?'退料 +'+cost+' 文':'移到取餐架','kwTxt')+button('Wait','留单回店','kwTxt')+'</div>')
   link('Cancel',()=>{
    if(k.phase===2){if(k.shelf!==-1){$('#kwInfo').textContent='架子上已有一份，请先交这份。';return}k.shelf=i}
    const refund=k.phase===1?cost:0;k.active=-1;k.phase=0;if(refund)pay(refund)
    keep();desk()
   })
   link('Wait',hide)
   link('Stamp',()=>{hide();go(1)})
   link('Pay',()=>{if(!funds){hide();return} k.phase=1;pay(-cost);sfx('pop');ticket()})
   opts.forEach((n,j)=>link('Wrap'+j,()=>{
    if(n!==style){$('#kwInfo').textContent='再听听客人的嘱咐吧，试错不扣料。';return}
    k.phase=2;keep();sfx('pop');ticket()
   }))
   link('Serve',()=>deliver(i))
  }
  function stock(){
   const i=k.shelf
   page('取餐架',scene(i)+list(i)+'<p>纸包完好，等原客来拿，或直接按普通价卖。</p><div class="buttons">'+button('Sell','普通价 '+(tickets[i][5]-2)+' 文')+button('Resume','等原客来取','primary')+'</div>'+button('Back','回小窗','kwTxt'))
   link('Sell',()=>{k.shelf=-1;pay(tickets[i][5]-2);desk()})
   link('Resume',()=>{k.active=i;k.id++;k.shelf=-1;k.phase=2;keep();ticket()});link('Back',desk)
  }
  function deliver(i){
   finish(i);pay(tickets[i][5]);sfx('win')
   const l=k.count===1?'木伯钉好了翻板，还送来一把量尺。':k.count===3?'木伯送来圆脚小矮凳。':tickets[i][6]
   page(k.count===1?'矮窗开张啦':'纸包暖烘烘',scene(i,true)+'<p>'+l+'</p><p class="kwQuote">'+name(i)+'取走了'+tickets[i][0]+'，收到 '+tickets[i][5]+' 文。</p><div class="buttons">'+button('Home','回店招待')+button('Next',k.count===1?'月牙又来了':'再看一单','primary')+'</div>')
   link('Home',hide);link('Next',desk)
  }
  function book(){
   page('窗下的街坊',scene(k.view?2:0)+'<div class="buttons">'+button('Kid','月牙',k.view?'soft':'primary')+button('Wood','木伯',k.view?'primary':'soft')+'</div>'+
    [1,2,3,6].map((n,j)=>'<p class="kwQuote">'+(n<=k.count+1?'第 '+n+' 回 · '+(!k.view&&j===1?memory():story[+k.view][j]):'再交 '+(n-k.count-1)+' 单，听下一段。')+'</p>').join('')+
    '<p>来取过糕的街坊 · '+(guests.filter((_,i)=>k.good&(1<<i)).join('、')||'还没来')+'</p>'+prize.map((n,i)=>frontier()>=220+i*20?(i===0?button('Gift0',n+(k.sign?' · 已挂':' ›')):'<p>'+n+' · '+['','笼仔的案台','窗台花箱','裁衣桌','米铺外景'][i]+'</p>'):'').join('')+button('Back','回小窗','kwTxt'))
   link('Gift0',()=>{k.sign=!k.sign;keep();book()})
   link('Wood',()=>{k.view=true;keep();book()});link('Kid',()=>{k.view=false;keep();book()});link('Back',desk)
  }
  function yard(stage){
   if(!s.home.level||!k.count)return
   stage.insertAdjacentHTML('beforeend','<button id="kwRuler" aria-label="木伯的量尺">寸</button>')
   link('Ruler',()=>{
    page('来比一比身高','<div class="kwHeight">'+pic('kid')+'<i></i></div><p>木伯在门框上刻了一根量尺。月牙把脚跟贴紧，抬头问你……</p><p class="kwQuote">“要把耳朵也算上吗？”</p>'+button('Hop','踮起脚试试','primary')+button('Home','回院子','kwTxt'))
    link('Hop',()=>{const stretch=$('.kwHeight').classList.toggle('high');$('.kwQuote').textContent=stretch?'“瞧！我高了一块桃花糕！”':'“要把耳朵也算上吗？”';$('#kwHop').textContent=stretch?'站平再量':'踮起脚试试'})
    link('Home',hide)
   })
  }
  return {open,menu,mount,hud,pair,press,desk,yard}
 }
})()
