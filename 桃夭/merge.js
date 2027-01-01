// 小掌柜 · 玉瓷蒸点盘。棋盘加一个袖袋储物位。落子时直接结算，动画不改变存档。
;(() => {
  'use strict'
  const {names,next,valid,result:mix,menu,raw}=window.pastry
  const first=[
    'rice',null,'bag',null,
    null,'mochi','rice',null,
    'bag',null,null,'flour',
    null,'rice',null,'rice'
  ]

  window.poundTemplate=()=>first.slice()
  window.mountMerge=(root,api)=>{
    const state=api.state.merge
    const hamster=api.hamster
    const grid=document.createElement('div')
    grid.className='mg-board'
    grid.setAttribute('role','group')
    grid.setAttribute('aria-label','蒸点盘。点选或拖动两份食材合成，拖到桃夭处暂存')
    const cells=first.map((_,i)=>{
      const cell=document.createElement('button')
      cell.type='button'
      cell.className='mg-cell'
      cell.dataset.i=i
      cell.tabIndex=i===0?0:-1
      const img=new Image()
      img.alt='';img.draggable=false
      cell.append(img)
      grid.append(cell)
      return cell
    })
    const live=document.createElement('span')
    live.className='mg-live'
    live.setAttribute('aria-live','polite')
    grid.append(live)
    root.replaceChildren(grid)
    const shelf=api.sweets.shelf(take)
    let selected=-1,pointer=null,disposed=false
    const decorative=new Set()
    const reduce=()=>!grid.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const note=msg=>{live.textContent=msg;api.note(msg)}

    // 标价和成交共用同一份规则。先用交单赠送的次数，散买按实际落盘的束数计价。
    function offer(){
      const space=Math.min(2,state.board.filter(k=>!k).length)
      const free=api.state.bonus>0
      const count=free?space:Math.min(space,api.state.coins)
      return {full:!space,kind:free?'bag':'rice',count,cost:free?0:count}
    }
    function refreshSupply(supplied){
      const stock=offer()
      api.supply(stock)
      for(const cell of cells)delete cell.dataset.step
      api.lesson?.merge(selected,next,supplied,stock)
      api.sweets.guide(shelf,selected,cells)
    }

    function paint(supplied){
      const same=state.board[selected]
      cells.forEach((cell,i)=>{
        const key=state.board[i]
        if(cell.dataset.key!==(key||'')){
          cell.dataset.key=key||''
          const img=cell.firstElementChild
          if(key) img.src=api.art[key]
          else img.removeAttribute('src')
          cell.setAttribute('aria-label','第'+(1+Math.floor(i/4))+'行第'+(1+i%4)+'列，'+(key?names[key]:'空格'))
        }
        cell.setAttribute('aria-pressed',String(i===selected))
        cell.classList.toggle('mg-pair',i!==selected && !!mix(same,key))
      })
      api.pouch(state.pocket,selected>=0)
      refreshSupply(supplied)
    }

    function commit(supplied){
      selected=-1
      paint(supplied)
      api.save()
    }

    function bump(i,delay=0){
      if(reduce() || disposed) return
      const pic=cells[i].firstElementChild
      pic.getAnimations().forEach(a=>a.cancel())
      pic.animate([
        {transform:'scale(.25) translateY(-22%)',opacity:0},
        {transform:'scale(1.12) translateY(-6%)',opacity:1,offset:.53},
        {transform:'scale(.96,1.04)',offset:.82},
        {transform:'none'}
      ],{duration:260,delay,fill:'backwards',easing:'ease-out'})
    }

    // 飞向另一格或袖袋的食材只作视觉反馈，实际物品在本次动作内就已移交。
    function floatImage(key,size){
      const img=new Image()
      img.alt=''
      img.src=api.art[key]
      img.className='mg-float'
      img.style.width=size+'px';img.style.height=size+'px'
      img.setAttribute('aria-hidden','true')
      document.body.append(img)
      decorative.add(img)
      return img
    }
    function remove(img){decorative.delete(img);img.remove()}
    function flight(key,from,to,sold=false){
      if(reduce()||disposed) return
      const a=from.getBoundingClientRect(), b=to.getBoundingClientRect()
      const size=cells[0].offsetWidth*.85
      const img=floatImage(key,size)
      const pos=(r,scale,dy=0)=>'translate('+(r.x+(r.width-size)/2)+'px,'+(r.y+(r.height-size)/2+dy)+'px) scale('+scale+')'
      const frames=sold?[
        {transform:pos(a,.58),opacity:0},
        {transform:pos(a,1.24,-10),opacity:1,offset:.24},
        {transform:pos(a,1.15,-18),opacity:1,offset:.66},
        {transform:pos(b,.55,-28),opacity:0}
      ]:[
        {transform:pos(a,1),opacity:1},
        {transform:pos(b,.56),opacity:.8}
      ]
      const animation=img.animate(frames,{duration:sold?880:150,easing:'ease-in-out'})
      animation.onfinish=animation.oncancel=()=>remove(img)
    }

    // src=-1 时从袖袋取出，可以直接与选中格合成。
    function merge(src,dst,dragged=false,choice=null){
      const incoming=src<0?state.pocket:state.board[src],result=mix(incoming,state.board[dst])
      if(!result||disposed)return
      const split=choice&&choice!=='whole'
      if(choice&&(disposed||state.board[dst]!=='mochi'||(src<0?state.pocket:state.board[src])!=='mochi'))return
      const keep=result==='cake'&&api.state.sweets.keep&&!api.state.ferry.armed
      if(!keep&&!choice&&result==='cake'&&api.cook?.ask(ticket=>merge(src,dst,dragged,ticket))){selected=-1;paint();return}
      if(split&&!api.cook.approve(choice))return
      if(!dragged) flight(incoming,src<0?hamster:cells[src],cells[dst])
      if(src<0) state.pocket=null
      else state.board[src]=null
      state.board[dst]=result==='cake'||menu[result]?null:result
      // 成品留笼和售出由 collect 与本次棋盘变更一并落盘。
      selected=-1
      paint()
      live.textContent='合成了'+names[result]
      if(menu[result]){
        flight(result,cells[dst],cells[dst],true)
        api.sweets.sell(result)
        return
      }
      if(['bag','flour','mochi','cake'].includes(result))api.discover(result)
      if(result!=='cake')api.save()
      if(result==='cake'){
        flight('cake',cells[dst],cells[dst],true)
        api.sfx('pop')
        if(keep)api.sweets.pantry.store('cake')
        else if(split)api.cook.settle(choice)
        else api.collect()
      }else{
        bump(dst,dragged?0:95)
        api.sfx('merge')
      }
    }

    function choose(i){
      selected=i
      api.sfx('tap')
      paint()
    }
    function place(src,dst,dragged=false){
      const item=state.board[src],other=state.board[dst]
      if(!other){
        if(!dragged) flight(item,cells[src],cells[dst])
        state.board[dst]=item
        state.board[src]=null
        commit()
        bump(dst,dragged?0:85)
        api.sfx('tap')
      }else if(mix(item,other)) merge(src,dst,dragged)
      else{
        if(!dragged) choose(dst)
        else{api.sfx('fail');bump(src)}
        note('这两样不能合，点食谱看看搭配')
      }
    }
    function tap(i){
      if(disposed||pointer) return
      if(selected===i) return choose(-1)
      if(selected>=0) return place(selected,i)
      if(state.board[i]) return choose(i)
      note(state.pocket?'点小掌柜取回食材':'选一份食材，再点空格移动')
    }

    function pocket(dragged=false){
      if(disposed || pointer) return
      const stored=state.pocket, i=selected<0?state.board.indexOf(null):selected
      if(!stored && selected<0) return note('选一份食材，我帮你藏进袖袋')
      if(i<0) return note('选一格和我交换，或先合成腾空位')
      const item=state.board[i]
      if(mix(item,stored)) return merge(-1,i,dragged)
      if(!dragged && item) flight(item,cells[i],hamster)
      if(stored) flight(stored,hamster,cells[i])
      state.pocket=item
      state.board[i]=stored
      commit()
      if(stored) bump(i,85)
      api.sfx('tap')
      note(item?(stored?'换好啦，帮你保管'+names[item]:'藏好一份'+names[item]):'取回'+names[stored])
    }

    // 一次进两件，先验空位、盘中余量和实付成本。换配方不扣料、不洗盘。
    function take(key,crop=false){
      if(disposed||pointer||!raw[key])return
      const {cost,paste}=raw[key],held=[...state.board,state.pocket]
      const prior=held.findIndex(v=>v===key||v===paste)
      if(prior>=0){
        if(prior===16)return note(names[held[prior]]+'在桃夭的袖袋里')
        choose(prior)
        return note('先用盘里的'+names[held[prior]]+'，没有扣钱')
      }
      const a=state.board.indexOf(null),b=state.board.indexOf(null,a+1)
      if(a<0||b<0)return note('需要两个空格，先合一对或存进袖袋')
      if(crop){
        if(key!=='yam'||!api.state.farm.produce.yam)return note('菜篮里没有紫薯了')
        api.state.farm.produce.yam--
      }else{
        if(api.state.coins<cost)return api.restockHelp(cost)
        api.state.coins-=cost
      }
      state.board[a]=state.board[b]=key
      commit([a,b]);bump(a);bump(b,70);api.sfx('pop')
      note(names[key]+' ×2 · '+(crop?'菜篮 −1':'−'+cost+' 文'))
    }

    let paidAfter=0
    function add(){
      if(disposed || pointer) return
      const {full,kind,count,cost}=offer()
      if(full){
        const pair=['mochi','flour','bag','rice',...Object.keys(raw)].find(k=>state.board.indexOf(k)!==state.board.lastIndexOf(k))
        if(!pair){
          const at=state.board.findIndex((k,i)=>state.board.some((other,j)=>i!==j&&mix(k,other)))
          if(at>=0)choose(at)
          return note(at>=0?'合起亮着的两样食材':'用袖袋腾出一个空位')
        }
        choose(state.board.indexOf(pair))
        return note('盘子满啦，合起亮着的'+names[pair])
      }
      if(!count)return api.restockHelp()
      // 连点最后一次免费米袋时，给玩家留出看到新标价的时间。
      if(cost&&performance.now()<paidAfter)return
      const holes=[]
      state.board.forEach((v,i)=>{if(!v) holes.push(i)})
      const picked=[]
      while(picked.length<count){
        const idx=holes.splice(Math.floor(Math.random()*holes.length),1)[0]
        state.board[idx]=kind
        picked.push(idx)
      }
      if(kind==='bag'){
        api.state.bonus--
        if(!api.state.bonus)paidAfter=performance.now()+550
      }else api.state.coins-=cost
      // 落盘与扣款一次存档，满盘或余额不足均不会走到这里。
      commit(picked)
      picked.forEach((i,n)=>bump(i,70*n))
      api.sfx('pop')
      if(kind==='bag') note('米袋 × '+count+' · 免费'+(api.state.bonus?'':'，下次取稻穗要花铜钱'))
      else note('稻穗 × '+count+'　−'+cost+' 文 · 余 '+api.state.coins+' 文')
    }

    // 牌面负责捕获指针，用坐标命中外部小掌柜按钮；浮动图像不会拦截触摸。
    function hit(e){
      const x=e.clientX,y=e.clientY
      const inside=(node,pad=0)=>{
        const r=node.getBoundingClientRect()
        return r.width>0&&x>=r.left-pad&&x<=r.right+pad&&y>=r.top-pad&&y<=r.bottom+pad
      }
      if(inside(hamster,4)) return -1
      const box=grid.getBoundingClientRect()
      if(x<box.left || x>=box.right || y<box.top || y>=box.bottom) return -2
      return Math.floor((y-box.top)*4/box.height)*4+Math.floor((x-box.left)*4/box.width)
    }
    function clearDrop(){
      hamster.classList.remove('mg-ready')
      cells.forEach(cell=>cell.classList.remove('mg-drag','mg-drop','mg-wrong'))
    }
    function stop(){
      if(pointer?.ghost) remove(pointer.ghost)
      pointer=null
      clearDrop()
    }
    function focusAt(i){
      cells.forEach((el,n)=>{el.tabIndex=n===i?0:-1})
    }
    function moved(e){
      return Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>=10
    }
    grid.addEventListener('pointerdown',e=>{
      const el=e.target.closest('.mg-cell')
      if(!el||disposed||pointer||e.button!==0||!e.isPrimary) return
      const i=+el.dataset.i
      pointer={id:e.pointerId,i,x:e.clientX,y:e.clientY}
      el.setPointerCapture(e.pointerId)
      focusAt(i)
    })
    grid.addEventListener('pointermove',e=>{
      if(pointer?.id!==e.pointerId) return
      const key=state.board[pointer.i]
      if(!key || (!pointer.ghost&&!moved(e))) return
      const size=cells[0].offsetWidth*.86
      if(!pointer.ghost){
        pointer.ghost=floatImage(key,size)
        selected=pointer.i
        paint()
      }
      pointer.ghost.style.transform='translate('+(e.clientX-size*.5)+'px,'+(e.clientY-size*.62)+'px) scale(1.12)'
      const dst=hit(e)
      if(pointer.hover===dst) return
      pointer.hover=dst
      clearDrop()
      cells[pointer.i].classList.add('mg-drag')
      if(dst===-1) hamster.classList.add('mg-ready')
      if(dst>=0 && dst!==pointer.i){
        const target=state.board[dst]
        cells[dst].classList.add(!target||mix(key,target)?'mg-drop':'mg-wrong')
      }
    })
    grid.addEventListener('pointerup',e=>{
      if(pointer?.id!==e.pointerId) return
      const src=pointer.i,dst=hit(e),drag=!!pointer.ghost||moved(e)
      stop()
      if(!drag) return tap(src)
      if(!state.board[src]) return
      if(dst===-1){selected=src;pocket(true)}
      else if(dst>=0&&src!==dst) place(src,dst,true)
    })
    for(const event of ['pointercancel','lostpointercapture']) grid.addEventListener(event,e=>{
      if(pointer?.id===e.pointerId) stop()
    })
    grid.addEventListener('click',e=>{
      const el=e.target.closest('.mg-cell')
      if(el&&e.detail===0) tap(+el.dataset.i)
    })
    grid.addEventListener('keydown',e=>{
      const el=e.target.closest('.mg-cell')
      if(!el||disposed) return
      if(e.key==='Escape'){stop();choose(-1);return}
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:4,ArrowUp:-4}[e.key]
      if(!delta) return
      e.preventDefault()
      const i=+el.dataset.i,j=i+delta
      if(j<0||j>=16||Math.abs(i%4-j%4)>1) return
      focusAt(j)
      cells[j].focus({preventScroll:true})
    })

    if(!Array.isArray(state.board)||state.board.length!==16||!Array.from(state.board).every(valid)) state.board=first.slice()
    if(!valid(state.pocket)) state.pocket=null
    commit()
    return {
      selectedRice:()=>state.board[selected]==='rice'?selected:-1,
      add,pocket:()=>pocket(false),refreshSupply,
      refreshLesson(){selected=-1;paint()},
      destroy(){
        if(disposed) return
        disposed=true
        stop()
        grid.getAnimations?.({subtree:true}).forEach(a=>a.cancel())
        for(const img of decorative){
          img.getAnimations?.().forEach(a=>a.cancel())
          remove(img)
        }
        shelf.remove()
        grid.remove()
      }
    }
  }
})()
