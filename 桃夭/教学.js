// 只读取正在玩的棋盘。选择、结算和发奖都由原玩法处理。
;(() => {
  'use strict'
  window.openSchool=({s,names,current,targets,shot,go,hide,refresh})=>{
    const key='miban-school.v1', $=q=>document.querySelector(q)
    let progress={}
    try{progress=JSON.parse(localStorage.getItem(key))||{}}catch{}
    if(typeof progress!=='object'||Array.isArray(progress)) progress={}
    for(const flag of ['match','merge','taken','explained']){
      if(typeof progress[flag]!=='boolean')delete progress[flag]
    }
    const save=()=>{try{localStorage.setItem(key,JSON.stringify(progress))}catch{}}
    // 已交单或出过糕的老玩家，可以从小记主动重学。
    const done=[progress.match??(s.orders>0),progress.merge??(s.cakes>0)]
    const panel=$('#lesson'),skip=$('#skipLesson'),counter=$('#counter')
    let mode=-1
    function clear(){
      for(const cell of document.querySelectorAll('#counter [data-step]')){
        delete cell.dataset.step
        cell.removeAttribute('aria-describedby')
      }
    }
    function mark(el,step){
      el.dataset.step=step
      el.setAttribute('aria-describedby','lessonText')
    }
    function pair(a,b){
      mark($('#square [data-i="'+a+'"]'),1)
      mark($('#square [data-i="'+b+'"]'),2)
    }
    function say(pic,title,detail){
      if(panel.dataset.pic!==pic){
        $('.lesson-pic').innerHTML=shot(pic)
        panel.dataset.pic=pic
      }
      $('#lessonText b').textContent=title
      $('#lessonText small').textContent=detail
    }
    function display(on){
      clear()
      panel.hidden=!on
      counter.classList.toggle('learning',on)
      skip.textContent='跳过'
      skip.setAttribute('aria-label','跳过本项教学')
      $('#tabs [data-game="1"]').classList.toggle('badge',mode!==1&&s.bonus>0&&!done[1])
    }
    function enter(index){
      mode=index
      display(done[index]===false)
    }
    function finish(index){
      done[index]=true
      progress[index===0?'match':'merge']=true
      save()
      if(mode===index)display(false)
    }
    skip.onclick=()=>{
      finish(mode)
      refresh()
    }
    function replay(index){
      hide()
      if(index===1)progress.taken=false
      done[index]=false
      progress[index===0?'match':'merge']=false
      save()
      if(mode!==index)go(index)
      else {enter(index);refresh()}
    }
    function match(selected,suggest){
      if(mode!==0||done[0])return false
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
          say(wants[0],'还差'+(wants.length===3?'三样食材':' '+remaining),'照着 ① ② 再消一组，凑齐就交单')
        }else{
          say('basket','先点 ①，再点 ② 交换位置','横竖连成三个，凑齐右上角的订单')
        }
      }
      return true
    }
    function merge(selected,next,supplied){
      if(mode!==1||done[1])return
      clear()
      const board=s.merge.board, hasRoom=board.includes(null)
      if(supplied&&board[supplied[0]]==='bag'){
        progress.taken=true
        save()
      }
      // 优先做离出笼最近的一步。满盘至多四种食材，必有能合的一对。
      const order=['mochi','flour','bag','rice']
      const kind=selected>=0?board[selected]:order.find(k=>board.indexOf(k)!==board.lastIndexOf(k))
      if(selected<0&&hasRoom&&(!kind||(!progress.taken&&s.bonus>0))){
        mark($('#add'),1)
        if(s.bonus>0)say('bag','点下方「取米袋」补货','消消乐每交一单，后厨就能取两次米袋')
        else say('rice','点下方「取稻穗」免费补货','两份稻穗合成米袋，再磨成米粉')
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
      say(result,title,result==='cake'?'出笼自动卖出，能赚 20 文':'按 ① ② 点相同食材，不挨着也能合')
    }
    function sold(){
      if(mode!==1||done[1])return false
      finish(1)
      display(true)
      say('cake','桃花糕出笼，赚了 20 文！','可以继续合，也能点「消消乐」回去接单')
      skip.textContent='完成'
      skip.setAttribute('aria-label','完成合米糕教学')
      return true
    }
    function orderTip(show){
      const explain=!done[0]||(!done[1]&&!progress.explained)
      finish(0)
      if(!show||!explain)return ''
      progress.explained=true
      save()
      return '<div class="lesson-reward"><b>米袋能做糕，每笼卖 20 文</b>'+
        '<div aria-label="两个米袋能磨成一份米粉">'+shot('bag')+' ＋ '+shot('bag')+' → '+shot('flour')+'</div>'+
        '想做米糕时，点底部「合米糕」，<br>再点「取米袋」。补给能攒着用。</div>'
    }
    function bind(){
      $('#learnMatch').onclick=()=>replay(0)
      $('#learnMerge').onclick=()=>replay(1)
    }
    return {enter,clear,match,merge,sold,orderTip,bind}
  }
})()
