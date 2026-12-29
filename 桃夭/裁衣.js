// 绵绵掌裁剪，铃枝掌绣样。试挂只改变草稿，确认打样才耗一朵花。
;(()=>{
 const names=['素绢','金盏','凤仙','燕子来信'],colors=['#dba968','#e9a02d','#d56468','#557dbc']
 const types=['短燕尾','对开花帘','卷竹帘'],pins=['素面','叶脉','桃花','长耳兔']
 const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0
 const read=(o={},dye=0,count=0)=>({shape:int(o?.shape,2),tint:(dye&(1<<int(o?.tint,3)))?o.tint:0,
  pin:int(o?.pin,count),trim:!!o?.trim,up:!!o?.up})
 window.readSewing=v=>{
  const d=v.sewing||{},joined=d.joined===true,dye=int(d.dye,14)&14,seen=int(d.seen,7)
  const count=Math.min(3,Math.floor((v.stalls?.rows?.[2]?.n||0)/4))
  const sheet=x=>read(x,dye,count)
  const outfit=x=>({suit:v.owned.includes(x?.suit)?x.suit:0,apron:int(x?.apron,count),
   sheep:!!(x?.sheep&&seen===7),cook:!!(x?.cook&&d.tailored),shop:sheet(x?.shop),home:sheet(x?.home)})
  return {joined,dye,seen,tailored:!!d.tailored,rest:!!d.rest,pre:int(d.pre,1),...outfit({...d,suit:v.suit,apron:v.thread?.apron}),
   sets:[0,1].map(i=>d.sets?.[i]?outfit(d.sets[i]):null)}
 }
 window.tailorShop=api=>{
  const {s,shot,art,heading,popup,hide,save,sfx,head,mode}=api
  const d=s.sewing=window.readSewing(s)
  if(d.joined&&!s.owned.includes(31))s.owned.push(31)
  window.cookSkin=()=>d.cook
  const $=q=>document.querySelector(q)
  const color=k=>d.joined?colors[d[k].tint]:null
  const icon=(n)=>n?window.needle.emblem(n):'<i>✿</i>'
  function fabric(x,long=false){
   const edge=x.trim
   const flag=(i)=>'<span class="sePanel">'+(i%2===0?'':icon(x.pin))+'</span>'
   return '<div aria-hidden="true" class="seCurtain seType'+x.shape+(x.up?' raised':'')+(edge?(s.route.frontier>=280?' seEdge gold':' seEdge'):'')+(long?' tooLong':'')+'" style="--dye:'+colors[x.tint]+'">'+
    Array.from({length:[5,2,1][x.shape]},(_,i)=>flag(i+(x.shape?1:0))).join('')+'</div>'
  }
  const curtain=k=>d.joined?fabric(d[k]):''
  const owner=()=>'<div class="seRabbit">'+shot('suit31','桃夭 · 花窗春衫')+'<i>'+shot('cake')+'</i></div>'
  const stock=i=>s.loft.stock[i-1]||0
  const thread=()=>Math.min(3,Math.floor(s.stalls.rows[2].n/4))
  const button=(id,label,selected=false,off=false)=>'<button data-se="'+id+'" '+(off?'disabled':'')+' aria-pressed="'+selected+'">'+label+'</button>'
  const row=(...arr)=>'<div class="seRow">'+arr.join('')+'</div>'
  let ret=hide,spot='shop',draft,low=false
  function show(title,html,actions){
   popup('<section id="seRoom">'+heading(title)+html+'</section>')
   $('#seRoom').querySelectorAll('[data-se]').forEach(el=>{
    el.onclick=()=>{if(el.isConnected&&!el.disabled)actions[el.dataset.se]?.()}
   })
  }
  function paint(){
   const shop=$('.dnRoom')
   if(shop){
    shop.querySelector('.seHanging')?.remove()
    if(d.joined)shop.insertAdjacentHTML('beforeend','<div class="seHanging">'+curtain('shop')+'</div>')
   }
  }
  function persist(){
   save();sfx('pop')
   if(mode()===8){api.refresh();paint();window.needle.paint()}
   if(mode()===3)api.wardrobe()
  }
  function open(back=hide){
   ret=back
   if(!d.joined)return intro()
   book()
  }
  const vista=(x,long=false)=>'<div class="seScene'+(low?' seLow':'')+'" style="--room:url(&quot;'+art['dining'+s.mido.level]+'&quot;)">'+
   '<div class="seClerk">'+shot('suit'+s.suit)+'</div><div class="seCounter">'+shot('cake')+'</div>'+fabric(x,long)+'<div class="seKid">'+window.windowActor('kid')+'</div></div>'
  function intro(step=0){
   low=step>0
   show('绵绵的第一条帘',vista(read(),step<2)+'<div class="seHello">'+window.sheepArt()+'<p>'+[
    '“这回是我看不见你啦。”<br>月牙在长帘后面站了好久。穿上新鞋也够不着。','小客人只能看到一片布！沿着虚线剪短，给小窗让个位置。','新帘刚刚好！我还留了块布，正好给掌柜缝件花窗春衫。'][step]+'</p></div>'+
    row(button('later','等会儿'),button('next',['蹲下看看','沿虚线裁短','请绵绵来帮忙'][step],true))+'<p>初次用素布，不花铜钱或花材。</p>',{
     later:ret,next(){
      if(step<2)return intro(step+1)
      d.joined=true;d.seen=1;low=false
      if(!s.owned.includes(31))s.owned.push(31)
      persist();book('绵绵来啦！花窗春衫已放进衣橱。')
     }})
  }
  function book(tip){
   const left=3-[1,2,4].filter(bit=>d.seen&bit).length
   show('绵绵的裁衣桌','<div class="seLineup">'+owner()+window.cook.portrait(d.cook)+window.sheepArt(d.sheep,colors[d.shop.tint])+'</div>'+
    '<p class="seMsg">'+(tip||'挑布、滚边、选绣样。试挂免费，小家和米铺可以各挂一款。')+'</p>'+
    row(button('shop','铺里试帘',true),button('home','家里试帘'))+
    row(button('dress','三套新衣'),button('keep','搭配簿'))+
    row(button('off',d.rest?'回来当班':'请她休息'),button('try','试学 · 布梭'))+
    '<p>'+(left?'再试挂 '+left+' 款不同帘形，解锁织霞。':'三款都试过啦，织霞已解锁。')+'</p>'+
    row(button('back','回去')),{
     back:ret,shop:()=>start('shop'),home:()=>start('home'),dress:()=>dress(),keep:()=>sets(),off(){d.rest=!d.rest;persist();book(d.rest?'绵绵在休息，仍可亲手试衣缝帘。':'绵绵可以帮你在早市换装了。')},
     try:()=>window.previewRoute(()=>book(),261)})
  }
  function start(k){spot=k;draft={...d[k]};low=false;fit()}
  function fit(msg){
   const x=draft,newTint=x.tint&&!(d.dye&(1<<x.tint)),unavailable=newTint&&!stock(x.tint)
   const choices=['shape','tint','pin']
   const actions={
    eyes(){low=!low;fit(low?'月牙的视角 · 帘下要能看清糕。':'桃夭的视角')},
    trim(){x.trim=!x.trim;fit(x.trim?'帘边已滚好，挂起后生效。':'收起金边。')},back:()=>book(),
    up(){x.up=!x.up;fit()},
    save(){
     if(unavailable)return
     if(newTint){
      show('留住这朵花的颜色',vista(x)+'<p>用 1 朵「'+names[x.tint]+'」永久解锁这个布色。花匣还有 '+stock(x.tint)+' 朵。以后再染不耗花。</p>'+
       row(button('no','再看看'),button('yes','用一朵打样',true)),{no:()=>fit(),yes(){
        if(!stock(x.tint))return fit('花材不够，先种一朵吧。')
        s.loft.stock[x.tint-1]--;d.dye|=1<<x.tint;hang()
       }})
     }else hang()
    }
   }
   function hang(){
    d[spot]={...x};d.seen|=1<<x.shape
    persist();book(types[x.shape]+'已挂进'+(spot==='home'?'小家':'米铺')+'。'+(d.seen===7?'可以给绵绵换上织霞啦！':''))
   }
   const opts=[types,names,pins].map((arr,k)=>row(...arr.map((n,i)=>{
    const id=choices[k]+i,locked=k===2&&i>thread()
    actions[id]=()=>{if(locked)return fit('到铃枝的一笔绣完成第 '+i*4+' 题解锁这个绣样。');x[choices[k]]=i;fit()}
    return button(id,(k===1?'<i class="seSw" style="background:'+colors[i]+'"></i>':'')+(locked?'绣·':'')+n,x[choices[k]]===i)
   })))
   show(spot==='home'?'小家的窗边':'米铺的矮窗',vista(x)+row(button('eyes',low?'站起来':'蹲下看',low),button('trim',s.route.frontier>=280?'绣金燕尾':'滚米边',x.trim),...(x.shape===2?[button('up',x.up?'放下来':'卷起来')]:[]))+
    opts.join('')+'<p class="seMsg">'+(msg||(unavailable?'小家种一朵'+names[x.tint]+'，收进花匣就能打样。':newTint?'花匣里有 '+stock(x.tint)+' 朵，打样用一朵。':'试挂免费，确认后才换帘。'))+'</p>'+
    row(button('back','不更换'),button('save',newTint?'确认打样':'挂起来',true,!!unavailable)),actions)
  }
  function dress(msg){
   const can=d.seen===7
   show('衣箱里的新朋友','<div class="seLineup">'+owner()+window.cook.portrait(true)+window.sheepArt(true,colors[d.shop.tint])+'</div>'+
    '<p class="seMsg">'+(msg||'花窗春衫 · 桂花蒸云 · 织霞')+'</p>'+
    row(button('tao',s.suit===31?'换常服':'桃夭换上',s.suit===31),button('cook',d.tailored?(d.cook?'换常服':'笼仔换上'):'缝围裙',d.cook),button('sheep',can?(d.sheep?'换常服':'绵绵换上'):'试挂三款',d.sheep,!can))+
    '<p>穿好花窗春衫，邀请街坊来小家拍茶会合影。'+(!s.cook.joined?'笼仔还没来，围裙会替他收好。':'')+'</p>'+row(button('back','回裁衣桌'),button('keep','去存搭配',true)),{
     back:()=>book(),keep:()=>sets(),tao(){s.suit=s.suit===31?0:31;persist();dress(s.suit===31?'桃夭穿上了花窗春衫。':'桃夭换回了常服。')},
     cook(){if(!d.tailored){d.tailored=true;d.cook=true}else d.cook=!d.cook;persist();dress(d.cook?'笼仔的桂花蒸云已配好。':'笼仔换回了常服。')},
     sheep(){d.sheep=!d.sheep;persist();dress(d.sheep?'绵绵抖开织霞的披帛。':'绵绵换回了常服。')}
    })
  }
  const take=()=>({suit:s.suit,apron:s.thread.apron,sheep:d.sheep,cook:d.cook,shop:{...d.shop},home:{...d.home}})
  function apply(x){
   if(!x||!s.owned.includes(x.suit))return
   s.suit=x.suit;s.thread.apron=x.apron
   d.sheep=x.sheep;d.cook=x.cook;d.shop={...x.shop};d.home={...x.home}
   persist()
  }
  function sets(msg){
   const actions={back:()=>book(),try:()=>dress()}
   const pages=d.sets.map((look,i)=>{
    actions['set'+i]=()=>{
     const confirm=()=>{d.sets[i]=take();d.pre=i;persist();sets('记好啦！衣服、绣围裙和两处窗帘都在这一套里。')}
     if(!look)return confirm()
     show('覆盖第 '+(i+1)+' 套？','<p>将用当前的'+ROLE.outfits[s.suit][0]+'和两处布置替换原搭配。旧衣服仍在衣橱。</p>'+row(button('no','保留原搭配'),button('yes','确认覆盖',true)),{no:()=>sets(),yes:confirm})
    }
    actions['use'+i]=()=>{if(!look)return;apply(look);d.pre=i;save();sets('已经换好第 '+(i+1)+' 套。')}
    return '<div class="seSet"><b>第 '+(i+1)+' 套　'+(look?ROLE.outfits[look.suit][0]+' · '+types[look.shop.shape]:'空位')+'</b>'+
     row(button('set'+i,look?'覆盖为当前':'存入当前'),button('use'+i,'换上整套',true,!look))+'</div>'
   })
   show('早晚两套搭配','<p class="seMsg">'+(msg||'先在衣橱换衣或给围裙加绣样，再把搭配记在这里。')+'</p>'+pages.join('')+row(button('back','回裁衣桌'),button('try','去试衣')),actions)
  }
  return {open,curtain,color,paint,take,apply,fabric}
 }
})()
