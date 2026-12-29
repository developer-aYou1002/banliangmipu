// 小掌柜 · 五行五列的食材盘。每手先算出稳定局面，再按各轮的来源格播放掉落。
;(() => {
  'use strict'
  const labels={rice:'稻穗',peach:'桃子',leaf:'翠叶',yam:'紫薯',berry:'樱桃'}
  const keys=Object.keys(labels)
  const first=[
    0,1,2,4,3,
    2,3,0,1,4,
    1,0,3,0,2,
    4,1,0,1,3,
    2,0,1,0,4
  ].map(i=>keys[i])
  const near=(a,b)=>b>=0 && b<25 && Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1
  const swap=(board,i,j)=>{const next=board.slice();next[i]=board[j];next[j]=board[i];return next}

  // 用集合合并十字交叠的两行、四连及五连，交会处只计一次。
  function runs(board){
    const hits=new Set()
    for(let i=0;i<25;i++){
      for(const d of [1,5]){
        if(d===1?i%5>2:i>=15) continue
        if(board[i]===board[i+d] && board[i]===board[i+d+d]) hits.add(i).add(i+d).add(i+d+d)
      }
    }
    return [...hits]
  }

  // 按固定格判定。只认四邻，不允许跨行或斜角拆箱。
  window.breakTiles=({ice,wood},hits)=>[
    ...ice.filter(i=>hits.includes(i)),
    ...wood.filter(i=>hits.some(j=>i===j||near(i,j)))
  ]
  function bestMove(board,wanted,selected=-1,zone=null,powers=null){
    let best=null
    for(let i=0;i<25;i++) for(const j of [i+1,i+5]){
      if(selected>=0 && selected!==i && selected!==j) continue
      if(!near(i,j))continue
      const next=swap(board,i,j), hits=runs(next)
      if(powers){
        if(powers[i]&&!hits.includes(j))hits.push(j)
        if(powers[j]&&!hits.includes(i))hits.push(i)
      }
      if(!hits.length)continue
      const {blast,axes}=powers?resolve(next,hits,swap(powers,i,j),[j,i],zone?.mission):{blast:hits}
      const cleared=zone?window.riverTrail.value(zone,blast,axes,next):0
      const score=blast.length+10*blast.filter(x=>wanted.includes(next[x])).length+cleared
      if(!best || best.score<score) best={i,j,score}
    }
    return best
  }

  function playable(board){
    return Array.isArray(board) && board.length===25 && Array.from(board).every(k=>keys.includes(k))
      && !runs(board).length && bestMove(board,[])
  }

  function rearrange(board,wanted){
    // 尽量保留原盘食材。无解，或没有足够的目标棋子时，以保证可走的种子盘补位。
    for(let trial=0;trial<64;trial++){
      const next=board.slice()
      for(let i=24;i>0;i--){
        const j=Math.floor(Math.random()*(i+1))
        ;[next[i],next[j]]=[next[j],next[i]]
      }
      if(runs(next).length || next.every((k,i)=>board[i]===k)) continue
      const step=bestMove(next,wanted)
      if(step && (!wanted.length||step.score>10)) return next
    }
    const main=keys.find(k=>wanted.includes(k)) || 'rice'
    const list=keys.filter(k=>k!==main)
    const offset=Math.floor(Math.random()*4)
    return first.map((k,i)=>k==='rice'?main:list[(keys.indexOf(k)-1+offset)%4])
  }

  // origin[k] 是落入 k 的旧格编号。负值从盘顶继续向上按五格一行编号。
  function collapse(board,hits,bag){
    const next=Array(25),origin=Array(25)
    for(let col=0;col<5;col++){
      let dst=col+20
      for(let src=dst;src>=0;src-=5){
        if(hits.includes(src)) continue
        next[dst]=board[src];origin[dst]=src;dst-=5
      }
      for(let src=col-5;dst>=0;src-=5,dst-=5){
        next[dst]=bag[Math.floor(Math.random()*bag.length)]
        origin[dst]=src
      }
    }
    return {next,origin}
  }

  // 同一条长线只留一个道具，优先留在交换落点。已有道具被波及会继续引爆。
  function resolve(grid,hits,powers,preferred,mission){
    const lines=[],born={},marked=new Set(hits)
    for(const pos of hits)for(const d of [1,5]){
      const edge=d===1?pos%5:Math.floor(pos/5)
      if(edge&&grid[pos-d]===grid[pos])continue
      const line=[]
      for(let k=0;k<5-edge&&grid[pos+k*d]===grid[pos];k++)line.push(pos+k*d)
      if(line.length>=3)lines.push({line,d})
    }
    // 沿真正的连线、花炮射线标记横竖，两个相邻但不相交的三连不会误计十字。
    const axes=Array(25).fill(0)
    for(const {line,d} of lines)for(const p of line)axes[p]|=d===1?1:2
    const linked=new Set()
    for(const a of lines)for(const b of lines){
      if(a.d!==1||b.d!==5)continue
      const x=a.line.find(i=>b.line.includes(i))
      if(x!==undefined){born[x]='cross';linked.add(a);linked.add(b)}
    }
    for(const l of lines){
      const {line,d}=l
      if(linked.has(l)||line.length<4)continue
      const x=preferred.find(i=>line.includes(i))??line[2]
      born[x]=line.length===5?'cross':d===1?'row':'col'
    }
    for(const pos of marked){
      if(mission)window.riverTrail.spill(mission,pos,marked)
      const type=powers[pos]
      if(!type)continue
      for(let k=0;k<5;k++){
        if(type!=='col'){const p=pos-pos%5+k;marked.add(p);axes[p]|=1}
        if(type!=='row'){const p=pos%5+5*k;marked.add(p);axes[p]|=2}
      }
    }
    return {born,blast:[...marked],axes}
  }
  function turn(board,i,j,wanted,old,zone){
    let grid=swap(board,i,j),hits=runs(grid),powers=swap(old,i,j)
    for(const x of [i,j])if(powers[x]&&!hits.includes(x))hits.push(x)
    if(!hits.length)return null
    const counts={},waves=[],bag=keys.concat(wanted),seen=new Set()
    while(hits.length&&waves.length<12){
      const {born,blast,axes}=resolve(grid,hits,powers,waves.length?[]:[j,i],zone?.mission)
      const fired=blast.some(pos=>powers[pos])
      for(const pos of blast)counts[grid[pos]]=(counts[grid[pos]]||0)+1
      const ingredients=grid,fall=collapse(grid,blast,bag)
      powers=fall.origin.map(src=>src<0?'':powers[src])
      // 在消除中心的补位食材上附加花炮，原食材仍然计入订单。
      for(const x in born){
        const dst=powers[x]?fall.origin.findIndex((src,k)=>src<0&&!powers[k]):Number(x)
        if(dst>=0)powers[dst]=born[x]
      }
      const spin=window.riverTrail.rotate(zone?.mission,blast,seen,fall,powers)
      waves.push({hits:blast,axes,...fall,powers,fired,spin,created:Object.values(born)[0]})
      grid=fall.next;hits=runs(grid)
      if(zone?.mission){
        const wave=waves.at(-1)
        wave.from=zone.mission
        zone=wave.zone=window.riverTrail.advance(zone,blast,!hits.length||waves.length===12,axes,ingredients)
      }
    }
    const reset=hits.length>0||!bestMove(grid,wanted)
    return {counts,waves,powers,reset,board:reset?rearrange(grid,wanted):grid}
  }
  const powerNames={row:'横排花炮',col:'竖列花炮',cross:'十字花炮'}
  const glyph={row:'↔',col:'↕',cross:'✚'}
  window.mountMatch=(root,api)=>{
    const grid=document.createElement('div')
    grid.className='mb-grid'
    grid.setAttribute('role','group')
    grid.setAttribute('aria-label','五行五列食材盘，点选相邻两格或滑动交换')
    const cells=first.map((_,i)=>{
      const b=document.createElement('button')
      b.type='button'
      b.className='mb-tile'
      b.dataset.i=i
      b.tabIndex=i===0?0:-1
      b.setAttribute('aria-pressed','false')
      const pic=document.createElement('img')
      pic.alt='';pic.draggable=false
      b.appendChild(pic);grid.appendChild(b)
      return b
    })
    const announce=document.createElement('span')
    announce.className='mb-read'
    announce.setAttribute('aria-live','polite')
    grid.appendChild(announce)
    root.replaceChildren(grid)
    const state=api.state.match
    const reduce=()=>!grid.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let busy=false,disposed=false,selected=-1,pointer=null,idle=0,pending=null

    const challenge=api.state.challenge
    const rack=document.createElement('div')
    rack.className='rainBins'
    function drawBins(){
      const m=api.obstacles().mission,bins=window.riverTrail.bins(m)
      if(!bins){rack.remove();return}
      if(!rack.isConnected)grid.after(rack)
      bins.forEach(([food,limit],k)=>{
        let b=rack.children[k]
        if(!b){
          b=document.createElement('button')
          b.type='button'
          rack.append(b)
          b.onclick=()=>{
            const cur=api.obstacles().mission
            if(disposed||busy||!cur?.packed||cur.basket===k||b.disabled||grid.inert)return
            cur.basket=k
            if(root.id!=='rBoard')clearHint()
            drawBins()
            const msg='这步装'+labels[window.riverTrail.bins(cur)[k][0]]+(root.id==='rBoard'&&grid.querySelector('[data-move]')?'，交换亮格试试':'，最多三份')
            announce.textContent=msg;api.sfx('tap');api.save();api.note(msg)
          }
        }
        const key=[food,k,limit,m.packed[k],m.basket].join('-')
        if(b.dataset.portion===key)return
        b.dataset.portion=key
        b.disabled=m.packed[k]>=limit
        const active=m.basket===k&&!b.disabled
        b.setAttribute('aria-pressed',active)
        const item=document.createElement('img')
        item.alt=labels[food];item.src=api.art[food]
        b.replaceChildren(b.disabled?'✓':active?'本步':'选笼',item,m.packed[k]+'/'+limit)
      })
    }
    function draw(board,powers=challenge.powers){
      drawBins()
      cells.forEach((el,i)=>{
        const type=powers[i]
        if(el.dataset.key===board[i]&&el.dataset.power===type)return
        el.dataset.power=type
        el.querySelector('.firework')?.remove()
        if(type){
          const badge=document.createElement('b')
          badge.className='firework';badge.textContent=glyph[type];el.append(badge)
        }
        el.dataset.key=board[i]
        el.firstChild.src=api.art[board[i]]
        el.setAttribute('aria-label','第'+(1+Math.floor(i/5))+'行第'+(1+i%5)+'列，'+labels[board[i]]+(type?'，'+powerNames[type]+'，交换引爆':''))
      })
    }
    function clearHint(){
      clearTimeout(idle)
      for(const b of cells) b.removeAttribute('data-move')
    }
    function select(i){
      if(selected!==-1) cells[selected].setAttribute('aria-pressed','false')
      selected=i
      if(selected!==-1) cells[selected].setAttribute('aria-pressed','true')
    }
    function hint(auto=false){
      if(busy || disposed || pointer) return
      clearHint()
      const best=bestMove(state.board,api.targets(),-1,api.obstacles(),challenge.powers)
      if(!best) return shuffle()
      select(-1)
      if(teach()) return
      const {i,j}=best,across=j===i+1
      cells[i].dataset.move=across?'right':'down'
      cells[j].dataset.move=across?'left':'up'
      const msg='试试交换亮起的两格'
      announce.textContent=msg+'，'+cells[i].getAttribute('aria-label')+'和'+cells[j].getAttribute('aria-label')
      if(!auto) api.note(msg)
    }
    function teach(){
      return api.lesson?.match(selected,()=>bestMove(state.board,api.targets(),selected))
    }
    function schedule(){
      clearTimeout(idle)
      if(busy || disposed || pointer || teach()) return
      if(selected<0&&!api.state.orders) idle=setTimeout(()=>hint(true),5400)
    }

    const timers=new Set()
    function wait(ms){
      if(reduce()||disposed) return Promise.resolve()
      return new Promise(resolve=>{
        const entry={resolve,id:setTimeout(()=>{timers.delete(entry);resolve()},ms)}
        timers.add(entry)
      })
    }
    function play(pic,frames,duration,easing='ease-in-out'){
      if(!reduce()&&!disposed) pic.animate(frames,{duration,easing})
    }
    async function exchange(i,j,valid){
      for(const [a,b] of [[i,j],[j,i]]){
        const el=cells[a],goal=cells[b]
        const x=goal.offsetLeft-el.offsetLeft,y=goal.offsetTop-el.offsetTop
        const to='translate('+x+'px,'+y+'px)'
        const halfway='translate('+(x*.5+y*.22)+'px,'+(y*.5-x*.22)+'px) scale(.91)'
        const frames=valid?['none',halfway,to]:['none',halfway,to,halfway,'none']
        play(el.firstChild,frames.map(transform=>({transform})),valid?150:285)
      }
      await wait(valid?150:285)
    }
    async function burst(wave,n){
      api.sfx(n>1?'merge':'pop')
      for(const pos of wave.hits) cells[pos].classList.add('mb-burst')
      if(n>1||wave.created||wave.fired){
        const token=document.createElement('span')
        token.className='mb-chain'
        token.textContent=wave.created?powerNames[wave.created]+' · 交换引爆':wave.fired?'花炮齐鸣':n+' 连消'
        grid.appendChild(token)
      }
      await wait(180)
      if(disposed) return
      for(const pos of wave.hits) cells[pos].classList.remove('mb-burst')
      draw(wave.spin?.before||wave.next,wave.spin?.badges||wave.powers)
      if(wave.zone)window.riverTrail.paint(grid,wave.zone.mission,wave.from)
      let duration=0
      wave.origin.forEach((src,dst)=>{
        if(src===dst) return
        const step=(dst-src)/5
        const height=(cells[5].offsetTop-cells[0].offsetTop)*step
        const ms=180+step*35
        duration=Math.max(ms,duration)
        play(cells[dst].firstChild,[
          {transform:'translateY(-'+height+'px)'},
          {transform:'translateY(5%) scale(1.05,.93)',offset:.78},
          {transform:'none'}
        ],ms,'cubic-bezier(.36,.08,.65,1)')
      })
      await wait(duration)
      if(disposed)return
      if(wave.spin){
        draw(wave.next,wave.powers)
        for(const [a,b,p] of wave.spin.arcs){
          const offset=i=>[cells[i].offsetLeft-cells[p].offsetLeft,cells[i].offsetTop-cells[p].offsetTop]
          const [x,y]=offset(a),[u,v]=offset(b)
          const frame=(dx,dy)=>({transform:'translate('+(dx-u)+'px,'+(dy-v)+'px)'})
          const route=[frame(x,y),frame((x+u)*.707,(y+v)*.707),frame(u,v)]
          for(const el of cells[b].querySelectorAll('img,.firework'))play(el,route,300)
        }
        await wait(300)
      }
      if(!disposed) grid.querySelector('.mb-chain')?.remove()
    }
    function mix(){
      for(const cell of cells) play(cell.firstChild,[
        {transform:'scale(.45) rotate(-20deg)',opacity:.2},
        {transform:'scale(1.1) rotate(5deg)',offset:.7},
        {transform:'none',opacity:1}
      ],270)
    }
    function shuffle(){
      if(busy||disposed||pointer) return
      clearHint();select(-1)
      if(!api.left())return api.out()
      if(api.left()===1)return api.note('最后一步，留给消除吧')
      challenge.used++;api.head()
      state.board=rearrange(state.board,api.targets())
      draw(state.board)
      mix()
      api.save()
      api.sfx('tap')
      api.note('食材重新摆好啦')
      schedule()
    }

    function settle(){
      if(!pending) return
      const result=pending
      pending=null
      state.board=result.board
      challenge.used++;challenge.powers=result.powers
      api.collect(result.counts,result.waves.length,result.waves.flatMap(w=>w.hits),result.waves.at(-1).zone)
      api.save()
    }
    async function attempt(i,j){
      if(busy||disposed||!near(i,j)) return
      dismissWheel();clearHint();select(-1)
      if(!api.left())return api.out()
      busy=true
      api.lesson?.clear()
      grid.setAttribute('aria-busy','true')
      const board=state.board
      pending=turn(board,i,j,api.targets(),challenge.powers,api.obstacles())
      try{
        if(!pending) api.sfx('fail')
        await exchange(i,j,!!pending)
        if(disposed) return
        if(!pending){
          api.note('横竖连起三个相同食材')
          return
        }
        draw(swap(board,i,j),swap(challenge.powers,i,j))
        for(const [index,wave] of pending.waves.entries()){
          await burst(wave,index+1)
          if(disposed) return
        }
        if(pending.reset){
          draw(pending.board,pending.powers)
          mix()
          api.note('这一盘走完啦，自动换盘')
        }
        announce.textContent='收获'+Object.entries(pending.counts).map(([k,n])=>labels[k]+'×'+n).join('、')
      } finally {
        if(!disposed){
          settle()
          draw(state.board)
          busy=false
          grid.removeAttribute('aria-busy')
          if(!api.left())api.out()
          else schedule()
        }
      }
    }

    let previewTimer
    function dismissWheel(){
      clearTimeout(previewTimer)
      grid.querySelectorAll('.rainPreview').forEach(e=>e.remove())
    }
    function peekWheel(p){
      dismissWheel()
      const lane=window.riverTrail.wheelLanes(p)
      lane.forEach((a,k)=>{
        const e=document.createElement('span')
        e.className='rainPreview'
        e.appendChild(cells[a].firstChild.cloneNode(true))
        const badge=cells[a].querySelector('.firework')
        if(badge)e.appendChild(badge.cloneNode(true))
        cells[lane[(k+1)%4]].appendChild(e)
      })
      previewTimer=setTimeout(dismissWheel,1450)
      const msg='预看四格转向，实际会先补食材再转'
      api.note(msg);announce.textContent=msg
      if(grid.closest('#rBoard'))hint(true)
    }
    function control(btn){
      if(busy||disposed)return
      const zone=api.obstacles()
      if(btn.dataset.rain==='wheel')return peekWheel(+btn.dataset.k)
      const msg=window.riverTrail.control(zone.mission,btn.dataset.rain,+btn.dataset.k)
      if(!msg)return
      select(-1)
      window.riverTrail.paint(grid,zone.mission)
      api.save();api.head();api.sfx('tap');api.note(msg)
      if(grid.closest('#rBoard')&&zone.mission?.stage===300)hint(true)
      announce.textContent=msg
    }
    function tap(i){
      if(disposed||busy) return
      clearHint()
      if(selected>=0&&near(selected,i)) return attempt(selected,i)
      select(selected===i?-1:i)
      api.sfx('tap')
      schedule()
    }
    function stopDrag(){
      if(!pointer) return
      cells[pointer.i].firstChild.style.transform=''
      pointer=null
    }
    function direction(e){
      const {i,x,y}=pointer
      const dx=e.clientX-x,dy=e.clientY-y,reach=Math.max(Math.abs(dx),Math.abs(dy))
      if(reach<Math.max(10,cells[i].offsetWidth*.23)) return i
      return i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):5*Math.sign(dy))
    }
    function focusAt(i){
      for(const b of cells) b.tabIndex=b===cells[i]?0:-1
    }
    grid.addEventListener('pointerdown',e=>{
      const el=e.target.closest('.mb-tile')
      if(!el||busy||disposed||pointer||e.button!==0||!e.isPrimary) return
      dismissWheel()
      clearHint()
      const i=+el.dataset.i
      // Chrome 触屏会把中心轻点吸附到伞边。按实际落点判断，格子中心始终能交换。
      const badge=el.querySelector('[data-rain]'),r=badge?.getBoundingClientRect()
      const btn=r&&e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom?badge:null
      pointer={id:e.pointerId,i,x:e.clientX,y:e.clientY,btn}
      el.setPointerCapture(e.pointerId)
      focusAt(i)
    })
    grid.addEventListener('pointermove',e=>{
      if(pointer?.id!==e.pointerId) return
      const i=pointer.i,j=direction(e)
      let offset=''
      if(near(i,j)){
        const dx=(j%5-i%5)*34,dy=(Math.floor(j/5)-Math.floor(i/5))*34
        offset='translate('+dx+'%,'+dy+'%) scale(1.06)'
      }
      cells[i].firstChild.style.transform=offset
    })
    grid.addEventListener('pointerup',e=>{
      if(pointer?.id!==e.pointerId) return
      const i=pointer.i,j=direction(e)
      const btn=pointer.btn
      stopDrag()
      if(i===j&&btn)control(btn)
      else if(i===j) tap(i)
      else if(near(i,j)) attempt(i,j)
      else schedule()
    })
    for(const event of ['pointercancel','lostpointercapture']) grid.addEventListener(event,e=>{
      if(pointer?.id===e.pointerId){stopDrag();schedule()}
    })
    // 键盘及辅助技术会发出 detail=0 的 click。触屏/鼠标在 pointerup 已结算。
    grid.addEventListener('click',e=>{
      const el=e.target.closest('.mb-tile')
      if(el&&e.detail===0&&!pointer){
        const btn=e.target.closest('[data-rain]')
        if(btn)control(btn)
        else tap(+el.dataset.i)
      }
    })
    grid.addEventListener('keydown',e=>{
      const el=e.target.closest('.mb-tile')
      if(!el) return
      if(e.key==='Escape'){select(-1);schedule();return}
      if(e.key==='Enter'&&e.shiftKey&&el.querySelector('[data-rain]')){
        e.preventDefault();control(el.querySelector('[data-rain]'));return
      }
      const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:5,ArrowUp:-5}[e.key]
      if(!delta) return
      e.preventDefault()
      const i=+el.dataset.i
      if(near(i,i+delta)){
        clearHint()
        focusAt(i+delta)
        cells[i+delta].focus({preventScroll:true})
        schedule()
      }
    })
    if(!playable(state.board)){state.board=first.slice();api.save()}
    draw(state.board)
    schedule()
    return {
      retry(){
        state.board=rearrange(state.board,api.targets())
        clearHint();select(-1);draw(state.board);api.save();schedule()
      },
      hint:()=>api.left()?hint(false):api.out(),
      refreshLesson(){clearHint();select(-1);draw(state.board);schedule()},
      shuffle,
      destroy(){
        if(disposed) return
        disposed=true;dismissWheel()
        clearHint()
        stopDrag()
        for(const entry of timers){clearTimeout(entry.id);entry.resolve()}
        timers.clear()
        grid.getAnimations?.({subtree:true}).forEach(a=>a.cancel())
        grid.remove();rack.remove()
        settle()
      }
    }
  }
})()
