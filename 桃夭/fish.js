// 半两米铺 · 湖心钓台。根节点与外侧操作键共享 cast()。
;(() => {
  'use strict'
  const fishNames = {carp:'金锦鲤', blue:'青鱼', shrimp:'大虾', pink:'粉兰寿'}
  const keys = Object.keys(fishNames)
  const CATCH_TIME = 5200
  const GOLD_START = .34, GOLD_END = .66
  const splash = [
    [-22,-7,-50],[-35,7,-76],[24,-3,55],[35,9,68],[13,-16,24],[-10,-17,-14]
  ].map(([x,y,angle]) =>
    '<ellipse cx="0" cy="0" rx="2.6" ry="5.8" transform="translate('+x+' '+y+') rotate('+angle+')"/>').join('')
  const spark = '<path d="M0-9 Q1-1 7 0 Q1 1 0 9 Q-1 1-7 0 Q-1-1 0-9Z"/>'
  const silhouette = '<path d="M2 0Q-4-12-23-10Q-39-15-34-8Q-45-5-48-2Q-52-11-64-12Q-62-4-58 0Q-63 5-64 11Q-53 10-48 2Q-43 7-34 8Q-37 16-25 10Q-3 12 2 0Z"/>'
  const scene = `
    <img class="ml-bg" alt="" draggable="false">
    <svg viewBox="0 0 360 360" class="ml-water" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">
      <g fill="#114c53" opacity=".53">
        <g transform="translate(111 186) rotate(-9) scale(.84)"><g class="ml-swim">${silhouette}</g></g>
        <g transform="translate(230 239) rotate(-12) scale(-.64 .64)"><g class="ml-swim ml-swim2">${silhouette}</g></g>
        <g transform="translate(73 215) rotate(-8) scale(.42)"><g class="ml-swim ml-swim3">${silhouette}</g></g>
      </g>
      <g fill="#fff8d6">
        <g transform="translate(112 242)"><g class="ml-shine">${spark}</g></g>
        <g transform="translate(217 173) scale(.67)"><g class="ml-shine ml-d1">${spark}</g></g>
        <g transform="translate(72 153) scale(.76)"><g class="ml-shine ml-d2">${spark}</g></g>
        <g transform="translate(284 194) scale(.73)"><g class="ml-shine ml-d3">${spark}</g></g>
      </g>
      <g fill="#e6ffff" fill-opacity=".22" stroke="#e3fffb" stroke-opacity=".9" stroke-width="1.5">
        <g class="ml-air"><circle cx="116" cy="174" r="3"/><circle cx="111" cy="164" r="1.6"/></g>
        <g class="ml-air ml-d2"><circle cx="221" cy="236" r="3"/><circle cx="227" cy="224" r="2"/></g>
      </g>
      <g transform="translate(161 215)">
        <g class="ml-shadow" fill="#105460" opacity=".75">${silhouette}</g>
        <g class="ml-waves" stroke="#e4ffff">
          <ellipse class="ml-ring" rx="37" ry="10" stroke-width="1.7"/>
          <ellipse class="ml-ring ml-d1" rx="37" ry="10" stroke-width="1.7"/>
          <ellipse rx="17" ry="5" fill="#37808a" fill-opacity=".4" stroke-width="1.2"/>
        </g>
      </g>
      <g class="ml-tackle">
        <g class="ml-rod">
          <!-- Curved bamboo rod with a bound grip, two nodes and a red good-luck cord. -->
          <path d="M376 321Q330 98 195 122Q319 101 361 329Z" fill="#daa04e" stroke="#64351c" stroke-width="3.7"/>
          <path d="M369 314Q329 106 197 122" stroke="#ffdc84" stroke-width="3"/>
          <path d="M326 190l9-6m-51-41l7-8m-56-12l1-6" stroke="#62331e" stroke-width="9"/>
          <path d="M326 190l9-6m-51-41l7-8m-56-12l1-6" stroke="#f8ad4f" stroke-width="4"/>
          <path d="M348 239Q359 266 369 317" stroke="#61331e" stroke-width="22"/>
          <path d="M348 239Q359 266 369 317" stroke="#9f5529" stroke-width="16"/>
          <path d="M341 250l18-6m-15 16l18-6m-14 16l17-5m-14 16l17-5m-14 16l15-4" stroke="#d28949" stroke-width="3"/>
          <path d="M338 241l20-7" stroke="#693820" stroke-width="9"/>
          <path d="M338 241l20-7" stroke="#ffb545" stroke-width="4"/>
          <path d="M254 120Q259 130 253 136" stroke="#a23b27" stroke-width="2.6"/>
          <path d="M253 141l-7 15 10 2-1-16Z" stroke="#a23b27" stroke-width="2" fill="#fa6140"/>
          <circle cx="254" cy="138" r="5" fill="#ffcf54" stroke="#924e27" stroke-width="2"/>
          <circle cx="195" cy="122" r="4" fill="#ffcf54" stroke="#693820" stroke-width="2.5"/>
        </g>
        <path id="ml-line-under" stroke="#2b4b40" stroke-opacity=".8" stroke-width="3.2"/>
        <path id="ml-line-glow" stroke="#ffffe7" stroke-width="1.65"/>
        <g class="ml-float">
          <path d="M0-31v34" stroke="#6e361f" stroke-width="4"/>
          <path d="M0-30v6" stroke="#ffc854" stroke-width="2.5"/>
          <ellipse cy="-10" rx="9.6" ry="12.6" fill="#fffae0" stroke="#6c351e" stroke-width="2.8"/>
          <path d="M-9.6-10C-10-27 10-27 9.6-10Q0-5-9.6-10Z" fill="#fb5837" stroke="#6c351e" stroke-width="2.4"/>
          <ellipse cx="-3.5" cy="-17" rx="2" ry="3" fill="#fff6d0" transform="rotate(21 -3.5 -17)"/>
        </g>
      </g>
      <g transform="translate(161 211)">
        <g class="ml-splash" stroke="#478e8e" stroke-width=".8" fill="#f0ffff">${splash}</g>
      </g>
      <g transform="translate(127 158) rotate(-14)">
        <g class="ml-bite">
          <path d="M-4-2Q-9-13-9-18a9 9 0 0 1 18 0Q9-13 4-2Z" fill="#ffdd56" stroke="#883914" stroke-width="3"/>
          <circle r="5.3" cy="7" fill="#ffdd56" stroke="#883914" stroke-width="3"/>
        </g>
      </g>
    </svg>
    <div class="ml-prize" aria-hidden="true">
      <span></span><img alt="" draggable="false">
    </div>
    <div class="ml-message" aria-hidden="true"></div>
    <div class="ml-track" aria-hidden="true">
      <div class="ml-gold"></div>
      <div class="ml-pin"></div>
    </div>`

  window.mountFish = function mountFish(root,api) {
    const stats = api.state.fish || (api.state.fish={})
    if (!Number.isSafeInteger(stats.total) || stats.total<0) stats.total=0
    if (!Number.isSafeInteger(stats.perfectCount) || stats.perfectCount<0) stats.perfectCount=0
    const lake = document.createElement('div')
    lake.className='mb-lake'
    lake.innerHTML=scene
    lake.setAttribute('role','button')
    lake.tabIndex=0
    const readout=document.createElement('span')
    readout.className='ml-readout'
    readout.setAttribute('role','status')
    readout.setAttribute('aria-live','polite')
    readout.setAttribute('aria-atomic','true')
    lake.appendChild(readout)
    root.replaceChildren(lake)
    const $=s=>lake.querySelector(s)
    if(api.art.lake) $('.ml-bg').src=api.art.lake
    else $('.ml-bg').hidden=true
    const lineA=$('#ml-line-under'),lineB=$('#ml-line-glow')
    const pole=$('.ml-rod'),bobber=$('.ml-float'),pin=$('.ml-pin'),msg=$('.ml-message')
    const mql=window.matchMedia('(prefers-reduced-motion: reduce)')
    let phase='idle',elapsed=0,wait=0,frame=0,last=0,fish='',destroyed=false,perfect=false

    // 同一帧内用相同的分界判断出金色提示和实际奖励。
    const zone=()=>elapsed<GOLD_START*CATCH_TIME?'early':elapsed>GOLD_END*CATCH_TIME?'late':'gold'
    let lastZone=''
    function refreshLesson(){
      lastZone=zone()
      const learning=api.lesson.fish(phase,lastZone)
      if(phase==='bite'){
        msg.textContent=!learning?'快提竿！金色区有加成':
          lastZone==='early'?'看红色游标，等它滑进金色区':lastZone==='gold'?'好时机，提竿！':'趁鱼儿没跑，快提竿！'
      }
      return learning
    }
    function render(next, label, copy, busy=false) {
      phase=lake.dataset.phase=next
      lake.dataset.perfect=String(next==='caught'&&perfect)
      lake.setAttribute('aria-label',copy+'，'+label)
      lake.setAttribute('aria-disabled',String(busy))
      msg.textContent=readout.textContent=copy
      api.action(label,busy)
      return refreshLesson()
    }

    function rig(x,y,tilt,dy) {
      pole.setAttribute('transform','translate(0 '+dy+')')
      const d='M195 '+(122+dy)+' Q'+(x-2)+' '+(128+dy)+' '+x+' '+(y-30)
      lineA.setAttribute('d',d)
      lineB.setAttribute('d',d)
      bobber.setAttribute('transform','translate('+x+' '+y+') rotate('+tilt+')')
    }

    function launch() {
      elapsed=0
      wait=stats.total===0 ? 1800 : 1600+Math.random()*1000
      fish=keys[stats.total] || keys[Math.floor(Math.random()*keys.length)]
      if(api.art[fish]) $('.ml-prize img').src=api.art[fish]
      perfect=false
      lake.style.setProperty('--approach',wait+'ms')
      if(!render('wait','等鱼来','嘘，鱼漂动了再提竿',true))api.note('等它咬钩再提竿。')
      api.sfx('cast')
      if(mql.matches) rig(161,215,0,0)
      last=performance.now()
      frame=requestAnimationFrame(tick)
    }

    function bite() {
      elapsed=0
      pin.style.left='0%'
      rig(161,220,15,2)
      if(!render('bite','提竿','快提竿！金色区有加成'))api.note('上钩啦，快提竿！')
      api.sfx('pop')
    }

    function catchFish() {
      perfect=zone()==='gold'
      stats.total++
      if(perfect) stats.perfectCount++
      elapsed=0
      render('reel','收线中','收线啦！',true)
      // 钓鱼记录、鱼篓和赏钱在 collect 里一起存档。
      api.sfx('win')
      api.collect(fish,perfect)
    }

    function tick(now) {
      if(destroyed) return
      frame=0
      if(document.hidden) return
      if(document.querySelector("dialog[open]")){last=now;frame=requestAnimationFrame(tick);return}
      elapsed+=Math.max(0,Math.min(180,now-last))*(phase==='bite'&&api.state.slow?2/3:1)
      last=now
      if(phase==='wait') {
        if(elapsed>=wait) bite()
        else if(!mql.matches) {
          const k=Math.min(1,elapsed/460), arc=Math.sin(k*Math.PI)
          const bob=Math.sin(elapsed/160)
          rig(190-29*k-14*arc,195+20*k-37*arc+bob*1.5,12*arc, -20*arc)
        }
      } else if(phase==='bite') {
        const p=Math.min(1,elapsed/CATCH_TIME)
        pin.style.left=(p*100)+'%'
        if(zone()!==lastZone)refreshLesson()
        if(!mql.matches) rig(161,218+3*Math.sin(elapsed/72),12*Math.cos(elapsed/84),2*Math.sin(elapsed/72))
        if(p>=1) {
          rig(190,195,0,0)
          if(!render('miss','再一竿','鱼儿溜走了，再试试吧'))api.note('没关系，再来一竿！')
          api.sfx('fail')
          return
        }
      } else if(phase==='reel') {
        if(elapsed>=450) {
          rig(190,195,0,0)
          render('caught','再一竿',(perfect?'完美提竿 · ':'钓到了 · ')+fishNames[fish])
          return
        }
        if(!mql.matches) {
          const t=elapsed/450
          rig(161+42*t,219-72*t,-30*t,-44*t)
        }
      }
      if(!destroyed) frame=requestAnimationFrame(tick)
    }
    function cast() {
      if(destroyed || document.hidden) return
      if(phase==='bite') catchFish()
      else if(phase==='idle'||phase==='miss'||phase==='caught') launch()
    }
    function onKey(e) {
      if(e.key==='Enter'||e.key===' ') {
        e.preventDefault()
        if(!e.repeat) cast()
      }
    }
    function visibility() {
      if(frame) cancelAnimationFrame(frame)
      frame=0
      if(!destroyed&&!document.hidden && ['wait','bite','reel'].includes(phase)) {
        last=performance.now()
        frame=requestAnimationFrame(tick)
      }
    }
    function destroy() {
      destroyed=true
      cancelAnimationFrame(frame)
      lake.removeEventListener('click',cast)
      lake.removeEventListener('keydown',onKey)
      document.removeEventListener('visibilitychange',visibility)
      lake.remove()
    }

    lake.addEventListener('click',cast)
    lake.addEventListener('keydown',onKey)
    document.addEventListener('visibilitychange',visibility)
    rig(190,195,0,0)
    render('idle','抛竿','轻点湖面抛竿')
    return {cast,destroy,refreshLesson}
  }
})()
