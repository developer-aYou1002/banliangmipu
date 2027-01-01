// 教学只读取真实游戏状态，所有操作与结算仍由各玩法负责。
;(() => {
  'use strict'
  window.openSchool=({s,names,current,targets,shot,go,hide,refresh,summon})=>{
    const key='miban-school.v1', $=q=>document.querySelector(q)
    const modes=['match','merge','fish','dress',null,'draw','fair','home']
    const stalls=['pairs','catch','bamboo']
    let progress={}
    try{progress=JSON.parse(localStorage.getItem(key))||{}}catch{}
    if(!progress||typeof progress!=='object'||Array.isArray(progress)) progress={}
    const save=()=>{try{localStorage.setItem(key,JSON.stringify(progress))}catch{}}
    // 升级时只推断一次。之后每个摊位单独记住是否完成或跳过。
    const defaults={
      match:s.orders>0,merge:s.cakes>0,fish:s.fish.total>0,dress:s.suit!==0,home:s.home.owned.length>0,
      draw:s.silk.total>0,fair:s.fair.wins.some(Boolean),taken:false,explained:false,previewOnly:false
    }
    stalls.forEach((name,i)=>defaults[name]=s.fair.wins[i]>0)
    for(const name in defaults)if(typeof progress[name]!=='boolean')progress[name]=defaults[name]
    save()
    const panel=$('#lesson'),skip=$('#skipLesson'),counter=$('#counter')
    let mode=-1,active=null,mirrored=false
    function clear(){
      for(const cell of counter.querySelectorAll('[data-step],.lesson-target')){
        delete cell.dataset.step
        cell.classList.remove('lesson-target')
        cell.removeAttribute('aria-describedby')
      }
    }
    function mark(el,step){
      if(!el)return
      if(step)el.dataset.step=step
      else el.classList.add('lesson-target')
      el.setAttribute('aria-describedby','lessonText')
    }
    function pair(a,b){
      mark($('#square [data-i="'+a+'"]'),1)
      mark($('#square [data-i="'+b+'"]'),2)
    }
    function say(pic,title,detail,target){
      if(panel.dataset.pic!==pic){
        $('#lesson .lesson-pic').innerHTML=shot(pic)
        panel.dataset.pic=pic
      }
      const main=$('#lessonText b'),sub=$('#lessonText small')
      if(main.textContent!==title)main.textContent=title
      if(sub.textContent!==detail)sub.textContent=detail
      if(target)mark(target)
    }
    function display(on){
      clear()
      panel.hidden=!on
      panel.dataset.topic=active||''
      counter.classList.toggle('learning',on)
      skip.textContent='跳过'
      skip.setAttribute('aria-label','跳过本项教学')
      $('#tabs [data-game="1"]').classList.toggle('badge',mode!==1&&s.bonus>0&&!progress.merge)
    }
    function enter(index){
      mode=index
      active=modes[index]
      mirrored=false
      display(!!active&&!progress[active]&&!(index===1&&s.sweets.focus!=='cake'))
    }
    function finish(topic){
      progress[topic]=true
      save()
      if(active===topic)display(false)
    }
    function celebrate(topic,pic,title,detail){
      finish(topic)
      display(true)
      say(pic,title,detail)
      skip.textContent='完成'
      skip.setAttribute('aria-label','完成教学')
    }
    skip.onclick=()=>{
      finish(active)
      refresh()
    }
    function replay(index){
      hide()
      if(index===1){progress.taken=false;s.sweets.focus='cake'}
      if(index===3)progress.previewOnly=false
      if(index===6)for(const name of stalls)progress[name]=false
      progress[modes[index]]=false
      save()
      // 抽卡是独立弹窗，原棋盘与它的教学状态保持不变。
      if(index===5){summon();return}
      if(mode!==index)go(index)
      else {enter(index);refresh(true)}
    }
    function match(selected,suggest){
      if(mode!==0||progress.match)return false
      clear()
      const best=suggest(),goal=current().goal,wants=targets()
      const remaining=wants.map(k=>names[k]+' × '+(goal[k]-(s.progress[k]||0))).join('　')
      if(!best){
        mark($('.mb-tile[aria-pressed=true]'),1)
        say(s.match.board[selected],'这格暂时连不成三个','再点一次取消，换一对试试')
      }else{
        const {i,j}=best,a=selected===j?j:i,b=a===i?j:i
        pair(a,b)
        if(selected>=0){
          say(s.match.board[b],'再点 ② '+names[s.match.board[b]]+'，交换位置','横着或竖着连成三个相同的就能消除')
        }else if(Object.keys(s.progress).length){
          say(wants[0],'还差'+(wants.length===3?'三样食材':' '+remaining),'凑齐就过关，清完粉花格多得一星')
        }else{
          say('basket','先点 ①，再点 ② 交换位置','横竖连成三个，凑齐订单里的食材')
        }
      }
      return true
    }
    function merge(selected,next,supplied,stock){
      if(mode!==1||progress.merge||s.sweets.focus!=='cake')return
      clear()
      const board=s.merge.board
      if(supplied&&board[supplied[0]]==='bag'){
        progress.taken=true
        save()
      }
      // 原味教学只标记米糕路线，不占用其他食谱的原料。
      const order=['mochi','flour','bag','rice']
      const kind=selected>=0?board[selected]:order.find(k=>board.indexOf(k)!==board.lastIndexOf(k))
      if(kind&&!order.includes(kind)){
        say(kind,'选中了'+pastry.names[kind],'点「食谱」换口味，盘里的食材都会留下')
        return
      }
      if(!kind&&stock.full){
        say('book','先合一对配料腾出位置','点下方「找一对」，盘里能合的会亮起来')
        return
      }
      if(selected<0&&!stock.full&&(!kind||(!progress.taken&&s.bonus>0))){
        if(!kind&&s.merge.pocket){
          say(s.merge.pocket,'点「取回」拿出袖袋里的食材','先用手头的食材，再决定要不要补货',$('#stash'))
          return
        }
        mark($('#add'),1)
        if(s.bonus>0)say('bag','点下方「免费取米袋」','消消乐每交一单，后厨就能取两次米袋')
        else if(!stock.count)say('bag','铜钱用完了，点下方看补货办法','交单可领米袋，钓鱼也能赚铜钱')
        else say('rice','花 '+stock.cost+' 文取 '+stock.count+' 束稻穗','两束合成米袋，也能去消消乐交单领米袋')
        return
      }
      const a=selected>=0?selected:board.indexOf(kind)
      const b=board.findIndex((k,i)=>i!==a&&k===kind)
      if(b<0){
        mark($('.mg-cell[aria-pressed=true]'),1)
        say(kind,'这份'+names[kind]+'还没凑成一对','再点一次取消，试试别的食材')
        return
      }
      pair(a,b)
      const result=next[kind], action={rice:'装成米袋',bag:'磨成米粉',flour:'做成桂花糕',mochi:'蒸一笼桃花糕'}
      const title=selected>=0?'再点 ②，'+action[kind]:'点两份'+names[kind]+'，'+action[kind]
      say(result,title,result==='cake'?(s.ferry?.armed?'这一笼留给外送，送达才收款':s.sweets.keep?'合好存进点心柜，结账时再收钱':window.cook?.pair()?'整笼 20 文，或分装给小窗 24 文':'出笼自动卖出，收入 20 文'):'按 ① ② 点相同食材，不挨着也能合')
    }
    function stored(){
      if(mode!==1||progress.merge||s.sweets.focus!=='cake')return
      celebrate('merge','cake','桃花糕存进点心柜啦','回米铺接待客人，或去码头接外送')
    }
    function boxed(){
      if(mode!==1||progress.merge||s.sweets.focus!=='cake')return false
      celebrate('merge','cake','留好啦，点「回到委托」去装船','这一笼送到才收款，其余照常卖出')
      return true
    }
    function sold(buyer,split=false){
      if(mode!==1||progress.merge||s.sweets.focus!=='cake')return false
      celebrate('merge','cake',buyer+(split?'收到两枚小糕，+24 文':'收到了桃花糕，+20 文'),'交单送米袋，直接买稻穗每束 1 文')
      return true
    }
    function orderTip(show){
      const explain=!progress.match||(!progress.merge&&!progress.explained)
      finish('match')
      if(!show||!explain)return ''
      progress.explained=true
      save()
      return '<div class="lesson-reward"><b>米袋能做糕，每笼卖 20 文</b>'+
        '<div aria-label="两个米袋能磨成一份米粉">'+shot('bag')+' ＋ '+shot('bag')+' → '+shot('flour')+'</div>'+
        '想做米糕时，点底部「合米糕」，<br>再点「免费取米袋」。补给能攒着用。</div>'
    }
    function fish(phase,zone){
      if(mode!==2)return false
      if(progress.fish){
        if(!panel.hidden&&phase==='wait')display(false)
        return false
      }
      clear()
      const button=$('#cast')
      if(phase==='wait')say('pole','② 先别提，等鱼漂下沉','看到感叹号，水面下方会出现进度条')
      else if(phase==='bite'){
        if(zone==='gold')say('carp','③ 正在金色区，快点「提竿」','完美提竿能多赚 6 文',button)
        else if(zone==='late')say('pole','③ 现在点「提竿」还来得及','游标到最右边之前都能钓到鱼',button)
        else say('pole','③ 等游标滑进金色区再提竿','点「提竿」就能收鱼，金色区有加赏',button)
      }else if(phase==='miss')say('pole','鱼溜啦，点「再一竿」','下次看到进度条就可以提竿',button)
      else if(phase==='reel')say('carp','收线啦！','第一次钓到这种鱼，还能多得 4 文')
      else say('pole','① 点水面或「'+button.textContent+'」下钩','盯住红白鱼漂，等鱼儿咬钩',button)
      return true
    }
    function landed(id,coins,perfect){
      if(mode!==2||progress.fish)return false
      celebrate('fish',id,names[id]+'上钩，赚了 '+coins+' 文！',
        perfect?'完美提竿！鱼获已记入「手账」':'鱼获已记入「手账」，下次试试金色区')
      return true
    }
    const fairTopic=i=>i<0?'fair':stalls[i]
    const fairActive=i=>mode===6&&!progress[fairTopic(i)]
    function fair(i,pic,title,detail,target){
      if(mode!==6)return false
      active=fairTopic(i)
      const on=fairActive(i)
      display(on)
      if(on)say(pic,title,detail,target)
      return on
    }
    function fairDone(i){finish(fairTopic(i))}

    function dress(selected,category){
      if(mode!==3)return
      // 只有初装时先练免费试穿。第一套新衣入柜后再教穿戴，不要求购买。
      if(progress.previewOnly&&s.owned.length>1){
        progress.previewOnly=false
        progress.dress=false
        mirrored=false
        save()
        display(true)
      }
      if(progress.dress){
        if(!panel.hidden)display(false)
        return
      }
      clear()
      const owned=s.owned.includes(selected),more=s.owned.length>1
      const filter=$('[data-select="已有"]')
      if(!owned){
        if(mirrored)say('dress','③ 点「已有」，回到自己的衣橱','只有点购买或兑换才会花费',filter)
        else say('dress','② 点「试衣镜」看看全身','试穿免费，购买或兑换后才能穿出门',$('.mirror'))
      }else if(selected!==s.suit){
        say('suit'+selected,'点「换上这套」穿出门','这套已入柜，换上不花铜钱',$('#wear'))
      }else if(more&&category!=='已有'){
        say('dress','① 点「已有」找出自己的衣裳','选中衣裳可以试穿，确认后再换上',filter)
      }else if(!more&&mirrored){
        progress.previewOnly=true
        celebrate('dress','dress','试穿好啦，原来的衣裳还在','抽到新衣后，选中它再点「换上这套」')
      }else if(!more&&category==='已有'){
        say('dress','点「全部」看看其他衣裳','还没收集新衣，也可以免费试穿',$('[data-select="全"]'))
      }else{
        const choices=Array.from(document.querySelectorAll('.look[data-id]')).filter(b=>+b.dataset.id!==s.suit)
        const first=choices[0]
        if(!first){say('dress','点「全部」看更多衣裳','可以先免费试穿',$('[data-select="全"]'));return}
        const box=$('.cloth-list')
        const pick=choices.find(b=>b.offsetTop>=box.scrollTop&&b.offsetTop+b.offsetHeight<=box.scrollTop+box.clientHeight)||first
        if(pick.offsetTop<box.scrollTop||pick.offsetTop+pick.offsetHeight>box.scrollTop+box.clientHeight)box.scrollTop=Math.max(0,pick.offsetTop-4)
        say('dress',more?'② 点另一套衣裳试穿':'① 点一套新衣，免费试穿','看左上角，选好再决定穿哪一套',pick)
      }
    }
    function mirror(){
      if(mode===3&&!progress.dress)mirrored=true
    }
    function worn(id){
      if(mode!==3||progress.dress)return false
      progress.previewOnly=false
      celebrate('dress','suit'+id,'新衣换好啦！','回到其他摊位也会穿着这套衣裳')
      return true
    }

    // 弹窗有自己的提示和跳过键，不能挪走底下玩法正在使用的提示条。
    function drawGuide(title,detail,target,complete=false){
      const container=$('#dialog .silkpanel')
      if(!container)return
      const anchor=container.querySelector('#welcome,.draw-buttons,.decision')
      anchor.insertAdjacentHTML('beforebegin','<aside id="drawLesson" aria-label="抽卡教学">'+
        '<div class="lesson-pic">'+shot('box')+'</div><div id="drawText" role="status"><b></b><small></small></div>'+
        '<button id="skipDrawLesson">'+(complete?'完成':'跳过')+'</button></aside>')
      const skipDraw=$('#skipDrawLesson')
      skipDraw.setAttribute('aria-label',complete?'完成抽卡教学':'跳过抽卡教学')
      skipDraw.onclick=()=>{
        finish('draw')
        drawFocus(null)
        $('#drawLesson').remove()
      }
      drawFocus(target,title,detail)
    }
    function drawFocus(target,title,detail){
      const previous=$('.silkpanel .lesson-target')
      if(previous){
        previous.classList.remove('lesson-target')
        previous.removeAttribute('aria-describedby')
      }
      if(!title)return
      $('#drawText b').textContent=title
      $('#drawText small').textContent=detail
      if(target){
        target.classList.add('lesson-target')
        target.setAttribute('aria-describedby','drawText')
      }
    }
    function chosen(card,equipped=false){
      if(!$('#drawLesson'))return
      if(s.suit===card.id){
        drawFocus(null,equipped?'换好啦！':'这套已经穿在身上了','衣橱里点「已有」，随时可以换回来')
      }else{
        drawFocus($('#wearDrawn'),card.fresh?'这套新衣已入柜':'这套重复，已换成 '+card.silk+' 锦缎','点「换上这套」穿出门，换装不花钱')
      }
    }
    function draw(){
      if(progress.draw)return
      const {gift,price}=silkPool
      if(!s.silk.gift){
        drawGuide('① 点「开阁礼」领 '+gift+' 文和 2 印','每份存档可领一次，领完再选怎么抽',$('#welcome'))
      }else if(s.challenge.stamps<2){
        drawGuide('再得 '+(2-s.challenge.stamps)+' 枚花印就够单抽','消消乐交单得 1 印，剩三分之一步数多得 1 印',$('#earnFair'))
      }else if(s.coins<price[1]){
        drawGuide('还差 '+(price[1]-s.coins)+' 文就能单抽','交单、钓鱼或游园赚铜钱，再回来抽',$('#earnFair'))
      }else{
        drawGuide('② 试试单抽，每次 20 文和 2 印','十连要 180 文和 16 印，保底进度共享',$('.draw[data-n="1"]'))
      }
    }
    function revealed(ten,fresh){
      if(progress.draw)return
      finish('draw')
      drawGuide(fresh?'③ 新衣已入柜':'③ 重复衣裳换成了锦缎',
        ten?'点小图选衣裳，再点「换上这套」':fresh?'点「换上这套」，也能留到以后穿':'去衣橱选未获得的花签衣裳兑换',
        ten?$('.ten-grid'):fresh?$('#wearDrawn'):$('.toLook'),true)
    }
    function home(title,detail,target){
      if(mode!==7||progress.home)return false
      clear();say('suit'+s.suit,title,detail,target)
      return true
    }
    function bind(){
      for(const [name,index] of Object.entries({Match:0,Merge:1,Fish:2,Dress:3,Draw:5,Fair:6,Home:7})){
        $('#learn'+name).onclick=()=>replay(index)
      }
    }
    return {enter,clear,match,merge,boxed,stored,sold,orderTip,fish,landed,dress,mirror,worn,home,finishHome:()=>finish('home'),
      fair,fairDone,fairActive,draw,revealed,chosen,bind}
  }
})()
