// 传伞不发好感点，不改来客表。只有读完回访后才能把同一把伞交到下一站。
;window.relay=(()=>{
 'use strict'
 const duos=[
  ['小满','阿翎','花铺','小满托你把伞送到木伯门口，伞架有颗钉子松了。','花苗在渴，信也在等。先往哪边走？',
    ['先救小花苗','小满扶住花盆，阿翎从伞沿接了几滴水，悄悄浇进土里。','小满用花手帕轻轻擦干阿翎的翅尖。“下回我替你拿信。”'],
    ['先送最后一封信','阿翎护好信，往花圃跑。小满伸出一只爪子，把信封的角抹平。','阿翎把荷叶撑在花苗上。“这里也有一把小伞了。”']],
  ['木伯','月牙','木作铺','月牙把伞挂上新钩。阿笼收船时会来取，送到渡口。','“木伯，平时要用两只爪子，今天还得踮脚！”',
    ['把矮凳借给月牙','月牙扶着木伯的尺子爬上矮凳，把晃动的伞钩扶正。','月牙挂好伞，看见旁边的伞歪了，又偷偷踮了一次脚。'],
    ['把伞钩再放低些','木伯蹲下来，请月牙用小爪子在墙上画个圈。','伞钩牢牢钉在圈里。月牙取下伞又挂回去，连试了三次。']],
  ['阿笼','浮浮','渡口','小黄伞晾干了，已经送回米铺。伞柄上多了三道小刻痕。','船要开了。岸边的客人一手拎着食盒，一手抱着娃娃。',
    ['请浮浮去叫船','浮浮跑到桥边招手。阿笼把桨往回一拨，又把船靠了岸。','阿笼接伞，浮浮接食盒，两人把干燥的一头留给抱娃的客人。'],
    ['让船靠到屋檐下','阿笼把船挪到屋檐下。浮浮把湿漉漉的船板擦了一遍。','一人扶稳船，一人举高伞。小娃娃在伞下睡了一路。']]
 ]
 const empty=()=>({finished:0,path:[],sent:0})
 function read(v){
  if(v===undefined)return empty()
  const {finished,path,sent}=v
  if(!Number.isInteger(finished)||finished<0||finished>3||!Array.isArray(path)||path.length<finished||path.length>Math.min(3,finished+1)||
    !path.every(n=>n===0||n===1)||!Number.isSafeInteger(sent)||sent<0||(path.length===finished)!==(sent===0))throw Error('借伞记有误')
  return {finished,path:path.slice(),sent}
 }
 function init(s){try{s.relay=read(s.relay)}catch{s.relay=empty()}}
 const face=(j,k)=>[
  [()=>window.visitorSprites[1],()=>window.visitorSprites[3]],
  [()=>window.windowActor('wood'),()=>window.windowActor('kid',false)],
  [()=>window.visitorSprites[2],()=>window.alleyBook.avatar(0)]
 ][j][k]()
 const clue=(j,k)=>['<path d="M19 33H55L50 63H25Z" fill="#d4885c"/><path d="M37 33Q12 41 6 12Q34 9 37 33Q37 3 67 7Q65 35 37 33Z" fill="#a2bf58"/>',
  '<rect x="6" y="14" width="62" height="42" rx="6" fill="#fff3cc"/><path d="M8 18L37 41L66 18" fill="#ffdc91"/><circle cx="37" cy="36" r="7" fill="#ec8662"/>',
  '<path d="M18 29L13 61H23L30 29M43 29L50 61H60L56 29" fill="#a46139"/><rect x="7" y="18" width="60" height="14" rx="4" fill="#f7ba62"/>',
  '<path d="M30 17V48C30 73 65 63 59 40" stroke-width="10" fill="none"/><circle cx="30" cy="17" r="12" fill="#ffc24a"/>',
  '<path d="M5 39H69L56 57H20Z" fill="#ca7936"/><path d="M37 6L39 37H60Z" fill="#fff8df"/><path d="M9 65Q22 58 33 65T66 65" stroke="#418986" fill="none"/>',
  '<rect x="10" y="24" width="54" height="34" rx="6" fill="#f7bf69"/><path d="M23 24V13H52V24M10 39H64M29 23V59M45 23V59" fill="none"/>'][2*j+k]
 function mount({s,popup,heading,hide,save,sfx,refresh,art}){
  const r=s.relay,$=id=>document.getElementById('ry'+id),pending=()=>r.path.length>r.finished
  const ready=()=>pending()&&s.dining.served>r.sent
  const summary=()=>!s.umbrella.seen?'先收借伞口信':ready()?'他们回来了':pending()?'再结一桌听下篇':r.finished===3?'三站齐了 · 6/6':duos[r.finished][2]+' · '+2*r.finished+'/6'
  const btn=(id,title,style='soft')=>'<button id="ry'+id+'" class="'+style+'">'+title+'</button>'
  function open(back){
   function shell(title,body){
    popup(heading(title)+'<section id="ryPage">'+body+'</section>')
    if($('Place'))$('Place').style.backgroundImage='linear-gradient(#12636453,#ffdc9366),url("'+art['dining'+$('Place').dataset.n]+'")'
    if($('Back'))$('Back').onclick=back
    if($('List'))$('List').onclick=list
    if($('Close'))$('Close').onclick=()=>{hide();refresh()}
   }
   function stage(j,k,act){
    const item=k<0?'':'<svg viewBox="0 0 74 74" class="ryItem" stroke="#854925" stroke-linejoin="round" stroke-linecap="round" stroke-width="3.4">'+clue(j,k)+'</svg>'
    return '<div id="ryPlace" data-n="'+j+'" data-k="'+k+'" class="'+(act?'ryAct':'')+'">'+window.umbrella.parasol(s.umbrella.first,r.finished)+[0,1].map(n=>'<span role="button" tabindex="0" class="ryWho">'+face(j,n)+'<b>'+duos[j][n]+'</b></span>').join('')+item+'</div>'
   }
   function list(){
    const seen=!!s.umbrella.seen
    const j=Math.min(2,r.finished),num=r.finished+r.path.length
    const place=!seen?'点伞架，先读完第一封口信。':r.finished===3?duos[2][3]:ready()?'等到他们了，点亮着的那一站听下篇。':pending()?'伞在'+duos[j][2]+'。结清一桌堂食，两位街坊就会捎回消息。':'伞到'+duos[j][2]+'了。点开这一站，看看谁需要搭把手。'
    const rows=duos.map(([a,b,shop],i)=>'<button data-relay="'+i+'" class="'+(i===r.finished?'ryNext':'')+'" '+(!seen||i>r.finished?'disabled':'')+'><small>'+shop+'</small><b>'+a+'和'+b+'</b><i>'+(!seen||i>r.finished?'未到':i<r.finished?'回看':ready()?'听下篇':pending()?'已捎话':'看上篇')+'</i></button>').join('')
    shell('借伞记 · '+num+'/6','<div class="ryHint">'+place+'</div><div id="ryStops">'+rows+'</div><div class="buttons">'+btn('Back','返回')+btn('Close','回米铺','primary')+'</div>')
    $('Stops').onclick=e=>{
     const b=e.target.closest('[data-relay]')
     if(!b||b.disabled)return
     const n=+b.dataset.relay
     if(n<r.finished)return page(n,r.path[n],true)
     if(!pending())return page(n,-1,false)
     page(n,r.path[n],ready())
    }
   }
   function page(j,k,last){
    const d=duos[j],review=j<r.finished,alt=review&&k!==r.path[j]
    const pair=s.friendships.pairs['13']
    const aside=last?(j===2&&!review?'把伞带回米铺，看看伞柄上多了什么。':d[3]):k===-1?'选好就捎话，结清一桌后可看下篇。':'口信已捎到，先回店结一桌。'
    let body=stage(j,k,last||k>=0)+'<p id="ryText">'+(k<0?d[4]:d[5+k][last?2:1])+'</p><div class="ryHint">'+aside+'</div>'
    if(j===0&&last&&pair.talk+pair.share*2>=3)body+='<p class="ryFriend">“老位置还空着呢，回去分半块糕？”</p>'
    if(k<0)body+='<div class="rySend">'+btn('A',d[5][0],'primary')+btn('B',d[6][0],'primary')+'</div>'
    if(review)body+='<div class="ryReview">'+btn('Swap',alt?'回到我的选择':'如果选另一条？')+btn('Flip',last?'重温上篇':'重温下篇')+'</div>'
    if(last&&!review)body+='<div class="buttons">'+btn('Done',j===2?'接伞回家':'交给下一站','primary')+'</div>'
    body+='<div class="buttons">'+btn('List','看三站')+btn('Close','回米铺')+'</div>'
    shell(d[2]+' · '+(alt?'另一种可能':last?'下篇':'上篇'),body)
    for(const who of $('Place').querySelectorAll('.ryWho'))window.bindGreeting(who,()=>{
     const side=who.previousElementSibling?.classList.contains('ryWho')?1:0
     $('Text').textContent=d[side]+'　“'+[['这只耳朵还湿着呢。','信上一个字也没糊。'],['你比木尺高了一小指。','我够得着啦！'],['船都靠好啦。','食盒就交给我！']][j][side]+'”'
    })
    function send(choice){
     if(pending()||r.finished!==j)return
     r.path.push(choice);r.sent=s.dining.served;save();sfx('tap');refresh();page(j,choice,false)
    }
    if(k===-1){$('A').onclick=()=>send(0);$('B').onclick=()=>send(1)}
    if(review){
     $('Swap').onclick=()=>page(j,1-k,last)
     $('Flip').onclick=()=>page(j,k,!last)
    }
    $('Place').onclick=e=>{if(!e.target.closest('.ryWho'))$('Text').textContent=k<0?d[4]:d[5+k][last?2:1]}
    if($('Done'))$('Done').onclick=()=>{
     if(!ready()||j!==r.finished)return
     r.sent=0;r.finished++;save();sfx('win');refresh();list()
    }
   }
   list()
  }
  return {open,summary}
 }
 return {init,read,mount}
})()
