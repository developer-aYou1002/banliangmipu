// 桃园接果。仅记录进度和种子，从种子重建每颗果子的落点，切页后以暂停状态回来。
;(() => {
  'use strict'
  const duration = 20000, goals = [6,13,20]
  const stars = n => goals.filter(g => n>=g).length
  const clamp = x => Math.max(.13,Math.min(.87,x))
  const kinds = {peach:1,berry:3,rock:-2}
  const symbol = (paths,box='0 0 64 64') => '<svg aria-hidden="true" viewBox="'+box+'" fill="none" stroke-linejoin="round" stroke-linecap="round">'+paths+'</svg>'
  const stone = symbol(`
    <path fill="#646174" stroke="#462e35" stroke-width="3" d="M5 39Q5 35 12 21L24 10 42 9 56 23 60 42 50 54 19 55 6 49Z"/>
    <path fill="#928b9c" d="M7 42 15 22 26 12 41 11 54 24 43 24 24 38 17 51 8 48Z"/>
    <path fill="#bfb8bb" d="M15 24 26 12 41 11 32 21Z"/>
    <path stroke="#ffebe1" stroke-width="3" d="M15 27 22 19 28 16"/>
    <path fill="#4d475e" d="M34 53 54 35 57 42 49 52Z"/>
    <path stroke="#34222b" stroke-width="4.5" d="M24 31 29 34M47 29 41 32M32 43Q36 38 40 42"/>
  `)
  const star = symbol('<path stroke="#994c19" stroke-width="4" fill="currentColor" d="M28 8Q32-1 36 8L43 20 56 22Q65 23 58 31L48 40 50 53Q51 62 43 58L32 52 20 58Q12 62 14 53L16 40 6 31Q-1 23 8 22L22 20Z"/><path d="M10 26 24 24 32 9" stroke="#fff9cf" stroke-width="4"/>')
  const timer = symbol('<g stroke="#873f1c" stroke-width="4"><path d="M32 5V16M26 5H38M49 19 54 13M50 10 57 16" stroke-width="6"/><circle cx="32" cy="36" r="23" fill="#ffcb63"/><circle cx="32" cy="36" r="17" fill="#ffffec" stroke="none"/><path d="M32 22V36L41 41"/></g>')
  // 分两层绘制提梁和竹编篮口，按得分逐个露出篮内的果实。
  const handle = symbol('<ellipse cx="60" cy="49" rx="50" ry="13" fill="#8e401d" stroke="#763716" stroke-width="3"/><path d="M18 49C20-12 100-12 102 49" stroke="#743617" stroke-width="11"/><path d="M18 49C20-12 100-12 102 49" stroke="#f0a04c" stroke-width="5"/><path d="M23 29Q41-3 74 9" stroke="#ffda79" stroke-width="2.6"/>','0 0 120 92')
  const wicker = symbol(`
    <defs><linearGradient id="ct-bamboo"><stop stop-color="#c5661e"/><stop offset=".25" stop-color="#fca743"/><stop offset=".6" stop-color="#ffcc69"/><stop offset="1" stop-color="#db8225"/></linearGradient></defs>
    <path fill="url(#ct-bamboo)" stroke="#763716" stroke-width="3.6" d="M10 49Q60 59 110 49L102 78Q96 90 60 90T18 78Z"/>
    <path d="M17 65Q60 76 103 65M21 77Q65 86 99 77M29 58 32 67M46 69 47 79M74 68 73 79M89 58 87 67M87 80 86 86M33 80 34 86" stroke="#b36221" stroke-width="2.6"/>
    <path d="M12 50Q60 62 108 50" stroke="#7e3918" stroke-width="14"/>
    <path d="M12 50Q60 62 108 50" stroke="url(#ct-bamboo)" stroke-width="8"/>
    <path d="M20 49Q57 59 104 49" stroke="#ffe392" stroke-width="2.5"/>
    <path d="M25 49 24 56 M94 50 95 56" stroke="#bb641a" stroke-width="2.7"/>
    <path d="M60 60Q43 40 42 55Q38 72 55 65L48 78 58 76 60 67 65 77 73 78 65 65Q82 73 78 55Q75 41 60 60Z" fill="#f05a44" stroke="#942f20" stroke-width="2.3"/><circle cx="60" cy="61" r="6" fill="#ffe581" stroke="#8e3418" stroke-width="2.2"/>
  `,'0 0 120 92')

  function pattern(seed,level) {
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    const result=[]
    let lane=2, middlePeaches=0
    for(let i=0;i<27;i++) {
      const kind=[4,12,20].includes(i)?'berry':[6,10,17,23].includes(i)?'rock':'peach'
      if(i){
        // 把稀有樱桃分配在两侧，始终不动的竹篮最多接五颗桃子。
        const middle=kind==='rock'||(kind==='peach'&&middlePeaches<5)
        const near=[0,1,2,3,4].filter(l=>l!==lane && Math.abs(l-lane)<=2 && (middle||l!==2))
        // 每三次换一次方向选择的偏好，避免重复原地来回。
        const alt=near.filter(l=>l!==result[i-2]?.lane)
        const options=i%3 && alt.length ? alt : near
        lane=options[Math.floor(random()*options.length)]
      }
      if(lane===2&&kind==='peach')middlePeaches++
      const land=1770+i*684 + Math.sin(i*.12)*310
      const flight=1570-220*i/26-Math.min(150,Math.max(0,level-1)*18)
      result.push({kind,lane,x:.132+lane*.184,land,flight,drift:(random()-.5)*.096})
    }
    return result
  }

  window.mountCatch = (root,api) => {
    const {art,tools,tool,round,level}=api
    const speed=()=>api.state?.slow?2/3:1
    const board=document.createElement('div')
    board.className='ct-grove'
    board.tabIndex=0
    board.setAttribute('role','group')
    board.setAttribute('aria-label','接桃子。点按或滑动移动竹篮。键盘用左右方向键移动，空格开始或暂停。')
    const item=kind=>kind==='rock'?stone:'<img alt="'+(kind==='peach'?'桃子':'樱桃')+'" draggable="false" src="'+art[kind]+'">'
    board.innerHTML=`
      <img class="ct-scenery" alt="" draggable="false">
      <div class="ct-light"></div>
      <div class="ct-wind" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <div class="ct-hud">
        <span class="ct-time">${timer}<b>20</b>秒</span>
        <div class="ct-meter" aria-hidden="true"><div></div>${goals.map(n=>'<span style="left:'+5*n+'%">'+star+'</span>').join('')}</div>
        <span class="ct-points"><b>0</b>分</span>
      </div>
      <div class="ct-fall" aria-hidden="true"></div>
      <div class="ct-pan" aria-hidden="true">
        <div class="ct-basket">${handle}${item('peach')}${item('peach')}${item('peach')}${wicker}</div>
      </div>
      <button type="button" class="ct-aim" hidden aria-label="把篮子移到水果落点">点这里</button>
      <div class="ct-intro">
        <div class="ct-label"></div>
        <div class="ct-values"><span>${item('peach')}+1</span><span>${item('berry')}+3</span><span>${stone}−2</span></div>
        <div class="ct-guide">接水果，躲石头。<br>点按落点或左右拖动竹篮。<br>拿到 6 / 13 / 20 分，得 1 / 2 / 3 星。</div>
        <div class="ct-sub"></div>
      </div>
      <div class="ct-fx" aria-hidden="true"></div>`
    const $=q=>board.querySelector(q)
    $('.ct-scenery').src=art.orchard||art.shop
    root.replaceChildren(board)
    tools.insertAdjacentHTML('beforeend',tool('ct-play','开始接桃')+tool('ct-info','玩法'))
    const play=tools.querySelector('#ct-play'), info=tools.querySelector('#ct-info')
    play.classList.replace('soft','primary')
    const pan=$('.ct-pan'), basket=$('.ct-basket'), fog=$('.ct-intro'), field=$('.ct-fall'), spot=$('.ct-aim')
    const jewels=Array.from(board.querySelectorAll('.ct-meter span'))
    const base=round.catch
    const resume=base && base.level===level && Number.isInteger(base.seed) && Number.isFinite(base.t) && base.t>=0 && base.t<duration &&
      Number.isFinite(base.x) && base.x>=.13 && base.x<=.87 &&
      Number.isInteger(base.score) && base.score>=0 && base.score<=29 &&
      Number.isInteger(base.fruit) && base.fruit>=0 && base.fruit<=23
    const state=resume?base:{level,seed:Math.floor(Math.random()*4294967296),t:0,x:.5,score:0,fruit:0}
    const drops=pattern(state.seed,level)
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame=0, last=0, target=state.x, pointer=null, held=0, previous=-1, seconds=-1, gainUntil=0
    let mode=resume?'paused':'ready', help=false, disposed=false
    let next=drops.findIndex(d=>d.land>state.t)
    if(next===-1) next=drops.length
    let practiced=false

    function teach() {
      const guide=api.lesson?.fair
      if(!guide||disposed||mode==='settled')return
      if(help)return guide(1,'peach','接水果，躲石头','计时已停，点「收起」回到果园',info)
      if(mode==='ready')return guide(1,'peach','准备好就点「开始接桃」','左右滑动或点落点，得 6 分盖章',play)
      if(mode==='paused')return guide(1,'peach','已暂停，点「继续接桃」','桃子加 1 分，樱桃加 3 分',play)
      if(mode==='aiming')return guide(1,drops[next].kind,'点亮圈，把篮子移过去','计时已停，移到果子下方再继续',spot)
      if(state.score>=6)return guide(1,'berry','守住 6 分就能盖章','接樱桃加 3 分，碰石头扣 2 分')
      if(!state.fruit)return guide(1,'peach','看好果子落在哪里','点果子下方或左右滑动篮子')
      guide(1,'berry','再拿 '+(6-state.score)+' 分就能盖章','接樱桃加 3 分，碰石头扣 2 分')
    }
    function refreshLesson(){
      practiced=false
      if(mode==='aiming'&&!api.lesson.fairActive(1))return continueAim()
      teach()
    }
    // 仅在真实果子需要横移时示范一次。不推进倒计时或预先加分。
    function stopForAim(){
      const d=drops[next]
      if(practiced||!d||d.kind==='rock'||next===0||d.land-state.t>540||d.land-state.t<270||
        Math.abs(state.x-d.x)<=.157||!api.lesson?.fairActive?.(1))return false
      spot.style.left=d.x*100+'%'
      $('.ct-fx').replaceChildren()
      gainUntil=0
      frame=0
      held=0
      phase('aiming')
      api.save()
      return true
    }
    function continueAim(){
      practiced=true
      phase('playing')
      last=performance.now()
      frame=requestAnimationFrame(tick)
    }

    function phase(value) {
      mode=value
      board.dataset.state=mode
      const running=mode==='playing', ready=mode==='ready', aiming=mode==='aiming', end=mode==='settled'
      play.textContent=running?'暂停':end?'已收篮':ready?'开始接桃':'继续接桃'
      info.textContent=help?'收起':'玩法'
      info.setAttribute('aria-expanded',String(help))
      info.disabled=play.disabled=end
      fog.hidden=running||aiming||end
      spot.hidden=!aiming
      fog.classList.toggle('ct-rules',help)
      $('.ct-label').textContent=help?'接桃小窍门':ready?'左右滑动，接住桃子':'歇一会儿'
      $('.ct-sub').textContent=help?'轻点收起':'轻点继续接桃'
      update(true)
    }
    function update(force=false) {
      const sec=Math.ceil((duration-state.t)/1000/speed()), pts=state.score
      if(!force&&seconds===sec&&pts===previous) return
      seconds=sec
      $('.ct-time b').textContent=sec
      $('.ct-time').classList.toggle('ct-hurry',sec<=5)
      if(!force && pts===previous)return
      previous=pts
      $('.ct-points b').textContent=pts
      $('.ct-meter div').style.width=Math.min(100,pts*5)+'%'
      jewels.forEach((el,i)=>el.classList.toggle('ct-lit',goals[i]<=pts))
      const ready=mode==='ready'
      Array.from(basket.querySelectorAll('img')).forEach((img,i)=>img.hidden=!ready&&state.fruit<[1,5,10][i])
      const goal=goals[stars(pts)]
      api.status(ready?'桃园丰收':mode==='aiming'?'试着移篮':mode==='paused'?'小憩片刻':mode==='settled'?'收篮啦':'鲜果入篮',
        ready?'桃子和樱桃都接':'已接 '+state.fruit+' 颗', ready?'小心石头呀':goal?'再拿 '+(goal-pts)+' 分得星':'已经满星啦')
      teach()
    }
    function fall(now) {
      for(let i=next;i<drops.length;i++) {
        const d=drops[i]
        const p=1-(d.land-now)/d.flight
        if(p<0)break
        if(!d.el) {
          const el=document.createElement('div')
          el.className='ct-drop ct-'+d.kind
          el.innerHTML=item(d.kind)
          field.appendChild(el)
          d.el=el
        }
        const wave=motion.matches?0:Math.sin(Math.PI*p)
        d.el.style.left=100*(d.x+d.drift*wave)+'%'
        d.el.style.top=100*(.119+.702*p*(.56+.44*p))+'%'
        d.el.style.opacity=Math.min(1,p*8)
        d.el.style.transform='translate(-50%,-50%) rotate('+d.drift*435*wave+'deg)'
      }
      pan.style.left=state.x*100+'%'
    }
    function move(x) {
      target=clamp(x)
      held=0
      if(mode==='aiming'){
        state.x=target
        pan.style.left=target*100+'%'
        if(Math.abs(target-drops[next].x)<=.157)continueAim()
      }
    }
    function flash(d) {
      const delta=kinds[d.kind], miss=delta<0
      const sign=document.createElement('span')
      sign.className='ct-gain '+(miss?'ct-bad':d.kind==='berry'?'ct-special':'')
      sign.style.left=state.x*100+'%'
      sign.textContent=miss?'−2':'+'+delta
      $('.ct-fx').replaceChildren(sign)
      gainUntil=state.t+680
      if(!motion.matches){
        for(const a of [-1,1]){
          const flick=document.createElement('i')
          flick.style.setProperty('--sgn',a)
          sign.append(flick)
        }
        basket.classList.remove('ct-boing','ct-ouch')
        void basket.offsetWidth
        basket.classList.add(miss?'ct-ouch':'ct-boing')
      }
      api.sfx(miss?'fail':d.kind==='berry'?'merge':'pop')
    }
    function tick(now) {
      if(disposed||mode!=='playing')return
      if(document.hidden||document.querySelector('dialog[open]')){pause();return}
      const elapsed=Math.min(120,Math.max(0,now-last))
      last=now
      state.t=Math.min(duration,state.t+elapsed*speed())
      if(held)target=clamp(target+held*elapsed*.00117)
      const step=elapsed*.0039
      state.x+=Math.max(-step,Math.min(step,target-state.x))
      if(gainUntil && state.t>=gainUntil) {
        $('.ct-fx').replaceChildren()
        gainUntil=0
      }
      while(next<drops.length&&state.t>=drops[next].land) {
        const d=drops[next++]
        const caught=Math.abs(state.x-d.x)<=(d.kind==='rock' ? .112 : .157)
        if(caught) {
          state.score=Math.max(0,state.score+kinds[d.kind])
          if(d.kind!=='rock')state.fruit++
          flash(d)
        } else if(d.el && !motion.matches) {
          const lost=d.el
          lost.classList.add('ct-lost')
          lost.addEventListener('animationend',()=>lost.remove(),{once:true})
        }
        if(caught||motion.matches)d.el?.remove()
        d.el=null
        api.save()
      }
      fall(state.t)
      update()
      if(stopForAim())return
      if(state.t>=duration) {
        phase('settled')
        delete round.catch
        api.finish({stars:stars(state.score),summary:'接住 '+state.fruit+' 颗',score:state.score})
        return
      }
      frame=requestAnimationFrame(tick)
    }
    function pause() {
      if((mode!=='playing'&&mode!=='aiming')||disposed)return
      cancelAnimationFrame(frame)
      frame=0
      held=0
      pointer=null
      target=state.x
      $('.ct-fx').replaceChildren()
      phase('paused')
      api.save()
    }
    function toggle() {
      if(disposed || document.hidden || mode==='settled' || document.querySelector('dialog[open]'))return
      if(mode==='playing')return pause()
      if(mode==='aiming')return continueAim()
      help=false
      round.catch=state
      phase('playing')
      api.save()
      last=performance.now()
      frame=requestAnimationFrame(tick)
    }
    function rules() {
      if(mode==='settled'||disposed)return
      pause()
      help=!help
      phase(mode)
      api.sfx('tap')
    }
    function pointerMove(e) {
      if((mode!=='playing'&&mode!=='aiming')||e.pointerId!==pointer)return
      const box=board.getBoundingClientRect()
      move((e.clientX-box.left)/box.width)
    }
    function pointerStart(e) {
      if(e.button!==0||!e.isPrimary||mode==='settled'||disposed||pointer!==null)return
      if(help)return rules()
      const active=mode==='playing'||mode==='aiming'
      if(!active)toggle()
      if(mode!=='playing'&&mode!=='aiming')return
      pointer=e.pointerId
      board.setPointerCapture(e.pointerId)
      if(active)pointerMove(e)
    }
    function release(e) {if(e.pointerId===pointer)pointer=null}
    function onKey(e) {
      if(disposed||mode==='settled'||document.hidden||document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return
      if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        if(mode==='aiming'){
          e.preventDefault()
          return move(state.x+(e.key==='ArrowLeft'?-.184:.184))
        }
        if(mode!=='playing')return
        e.preventDefault()
        if(!e.repeat) {
          held=e.key==='ArrowLeft'?-1:1
          target=clamp(state.x+held*.184)
        }
      }else if(e.key==='Escape' && mode==='playing')pause()
      else if((e.key===' '||e.key==='Enter')&&!e.target.closest?.('button,a')) {
        e.preventDefault()
        if(!e.repeat)help?rules():toggle()
      }
    }
    function keyUp(e) {
      if((held===1&&e.key==='ArrowRight')||(held===-1&&e.key==='ArrowLeft'))held=0
    }
    function visibility(){if(document.hidden)pause()}
    function destroy() {
      if(disposed)return
      pause()
      disposed=true
      document.removeEventListener('visibilitychange',visibility)
      window.removeEventListener('pagehide',pause)
      window.removeEventListener('blur',pause)
      window.removeEventListener('keydown',onKey)
      window.removeEventListener('keyup',keyUp)
      play.remove()
      info.remove()
      board.remove()
    }
    board.addEventListener('pointerdown',pointerStart)
    board.addEventListener('pointermove',pointerMove)
    for(const event of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(event,release)
    play.onclick=toggle
    info.onclick=rules
    spot.onclick=()=>{if(mode==='aiming')move(drops[next].x)}
    document.addEventListener('visibilitychange',visibility)
    window.addEventListener('pagehide',pause)
    window.addEventListener('blur',pause)
    window.addEventListener('keydown',onKey)
    window.addEventListener('keyup',keyUp)
    phase(mode)
    fall(state.t)
    return {destroy,pause,refreshLesson,pace:()=>update(true)}
  }
})()
