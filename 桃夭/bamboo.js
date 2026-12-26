// 桃夭游园 · 引水开花。竹管接口按上、右、下、左四位掩码表示。
;(() => {
  'use strict'
  const masks = [3,6,12,9]
  const sides = ['上','右','下','左']
  const pipe = (bend,angle) => bend ? masks[angle%4] : (angle%2?5:10)
  const rot = (a,bend) => (a+4)%(bend ? 4 : 2)
  function garden(level) {
    // 从左到右先铺一条连续水道，再逆向打乱。每列可向上或向下绕行。
    let seed = (Math.imul(level,2654435761)^0x91d7a3b5)>>>0
    const random = n => {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return Math.floor(n * seed / 4294967296)
    }
    const n = level<3 ? 3 : level<7 ? 4 : 5
    const rows = level===1 ? [1,1,0,0] : level===2 ? [0,1,1,2] : [random(n)]
    const maxRise = Math.min(n-1,1+Math.floor((level+1)/5))
    while(rows.length<=n){
      const prev=rows.at(-1)
      const choices=[]
      for(let row=0;row<n;row++){
        if(Math.abs(row-prev)>maxRise) continue
        if(row===prev && (rows.at(-2)===prev || random(3)))continue
        choices.push(row)
      }
      rows.push(choices[random(choices.length)])
    }
    const path=[], grid=Array(n*n).fill(null)
    for(let c=0;c<n;c++){
      const from=rows[c],to=rows[c+1],step=Math.sign(to-from)
      for(let r=from;;r+=step){
        const entry=r===from ? 8 : step>0 ? 1 : 4
        const exit=r===to ? 2 : step>0 ? 4 : 1
        const mask=entry|exit, bend=masks.includes(mask)
        const target=bend?masks.indexOf(mask):Number(mask===5)
        const dist=level===1?[0,2,1,1][path.length]:
          path.length===0 ? 0 : random(100)<Math.min(92,50+level*4) ? 1+random(bend?3:1) : 0
        const id=r*n+c
        path.push(id)
        grid[id]={bend,target,start:rot(target-dist,bend)}
        if(r===to)break
      }
    }
    // 打乱至少两节，开局时泉眼一定已接水，最后一列不会提前通关。
    for(const i of [1,path.length-1]){
      const p=grid[path[i]]
      if(p.start===p.target)p.start=rot(p.target-1,p.bend)
    }
    // 即使旁边的干扰管形成捷径，最后一管也要动手转过才能接花。
    const last=grid[path.at(-1)]
    if(pipe(last.bend,last.start)&2)last.start=rot(last.target-2,last.bend)
    const spring=rows[0],flower=rows[n]
    const ideal=path.reduce((acc,i)=>acc+rot(grid[i].target-grid[i].start,grid[i].bend),0)
    const par=ideal+Math.max(2,Math.ceil(ideal/4))
    for(let i=0;i<grid.length;i++){
      if(grid[i] || random(100)<Math.max(15,62-level*4))continue
      const bend=!!random(2)
      grid[i]={bend,start:random(bend?4:2)}
    }
    const start=grid.map(p=>p?p.start:0)
    return {n,grid,path,start,par,spring,flower}
  }
  function trace({n,grid,spring,flower},angles) {
    let i=spring*n, incoming=8
    const wet=new Map()
    while(grid[i] && !wet.has(i)){
      const m=pipe(grid[i].bend,angles[i])
      if(!(m&incoming))break
      wet.set(i,incoming)
      const out=m^incoming
      if(out===2 && i%n===n-1)return {wet,win:Math.floor(i/n)===flower}
      if(out===8 && i%n===0)break
      i+=out===1?-n:out===2?1:out===4?n:-1
      incoming=out===1?4:out===2?8:out===4?1:2
    }
    return {wet,win:false}
  }

  const svg=(body,cls='')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="0 0 100 100">'+body+'</svg>'
  const drop=svg(`<path d="M54 49H103" stroke="#526331" stroke-width="36"/><path d="M54 49H103" stroke="#a8be55" stroke-width="29"/>
    <path d="M54 49H103" stroke="#217ea0" stroke-width="20"/><path d="M54 49H103" stroke="#6eecfa" stroke-width="13"/>
    <circle cx="43" cy="51" r="39" fill="#fff2bb" stroke="#67431a" stroke-width="4"/>
    <circle cx="43" cy="51" r="32" fill="#a7eada" stroke="#ac6b28" stroke-width="3"/>
    <path d="M43 13C37 29 16 39 16 57a27 27 0 0 0 54 0C69 39 49 29 43 13Z" fill="#36cbfa" stroke="#245f77" stroke-width="4"/>
    <path d="M20 60Q40 84 66 57C67 84 24 92 20 60" fill="#1398dc"/>
    <path d="M39 36Q27 49 29 55" stroke="#fff" fill="none" stroke-width="7" stroke-linecap="round"/>`,'bm-source')
  const petals = [0,72,144,216,288].map(angle=>`<g transform="rotate(${angle} 54 48)"><path d="M54 50C15 24 36-6 54 10C73-8 93 25 54 50Z" stroke="#8d3d38" stroke-width="4.3" fill="#f68798"/><path d="M54 44Q32 22 46 16Q38 23 54 44" fill="#ffecdb"/></g>`).join('')
  const flower=svg(`<g stroke="#415c31" stroke-width="4" fill="#96c155">
    <path d="M34 68Q41 39 91 42Q88 79 34 68M56 67Q59 40 17 29Q11 69 56 67"/>
    <path d="M-4 50Q16 50 33 70Q60 86 76 55" stroke-width="10" fill="none"/>
    <path d="M-4 50Q16 50 33 70Q60 86 76 55" stroke-width="4" stroke="#c2de75" fill="none"/>
    </g>
    <g class="bm-bud" transform="rotate(10 54 48)">
      <path d="M48 13Q-1 50 43 71C78 82 100 38 48 13Z" fill="#ff9bad" stroke="#91383b" stroke-width="4.4"/>
      <path d="M28 35Q49 42 56 71Q32 69 28 35" fill="#ffe3d8"/>
      <path d="M30 61Q35 41 77 31Q87 58 61 69" fill="#ee637d"/>
      <path d="M26 56Q49 52 56 66Q68 50 87 55Q77 83 55 75Q29 84 26 56" fill="#7bb444" stroke="#425632" stroke-width="4" stroke-linejoin="round"/>
    </g>
    <g class="bm-bloom">${petals}
      <circle cx="54" cy="48" r="16" stroke="#a24825" stroke-width="4" fill="#ffcc42"/>
      <path d="M47 46Q49 40 55 41" fill="none" stroke="#fff6b6" stroke-width="6" stroke-linecap="round"/>
    </g>`,'bm-flower')
  const stones = svg(`<ellipse cx="49" cy="72" rx="40" ry="10" fill="#684b2522"/>
    <g stroke="#775842" stroke-width="3.5" stroke-linejoin="round">
      <path d="M21 66Q15 58 25 50L37 38Q41 33 55 34Q66 33 72 52Q78 66 63 69L38 71Q24 72 21 66Z" fill="#b3b8a5"/>
      <path d="M47 66Q47 56 60 49Q78 44 83 66Q84 73 69 75Q46 78 47 66Z" fill="#d1c6ac"/>
    </g>
    <path d="M32 51Q38 39 51 41M56 61Q61 54 68 56" fill="none" stroke="#ffffe1" stroke-width="5" stroke-linecap="round"/>
    <path d="M24 62Q28 36 9 31Q8 48 24 62Q21 23 35 18Q37 41 24 62" fill="#7fa94e" stroke="#556c33" stroke-width="2.5"/>`)
  const cuff=`<path d="M9 30Q12 27 17 30L17 70Q13 73 9 70Z" stroke="#67561d" fill="#c9ce62" stroke-width="2.6"/><path d="M12 32V39" stroke="#f6f1a8" stroke-width="3"/>`
  function bamboo(bend){
    const d=bend?'M50 0V23Q50 50 77 50H100':'M0 50H100'
    return svg(`<g fill="none" stroke-linejoin="round">
      <path d="${d}" stroke="#795419" opacity=".23" stroke-width="44" transform="translate(0 3)"/>
      <path d="${d}" stroke="#67521a" stroke-width="41"/>
      <path d="${d}" stroke="#9eac41" stroke-width="35"/>
      <path d="${d}" stroke="#e0d96e" stroke-width="29"/>
      <g transform="rotate(${bend?90:0} 50 50)">${cuff}</g>
      <g transform="rotate(180 50 50)">${cuff}</g>
      <path d="${d}" stroke="#796330" stroke-width="21"/>
      <path class="bm-fill" d="${d}" stroke-width="16"/>
      <path class="bm-glints" d="${d}" stroke="#d2ffff" stroke-width="5" stroke-dasharray="8 21" stroke-linecap="round"/>
    </g>`,'bm-stalk')
  }
  const sprites=[bamboo(false),bamboo(true)]
  const pond = `<svg viewBox="0 0 400 400" class="bm-pond" aria-hidden="true">
    <g fill="none" stroke="#ebfedf" stroke-width="2.5" stroke-linecap="round" opacity=".46">
      <path d="M-8 80Q15 73 36 80T76 80M-5 85H16M333 130Q350 122 371 130T417 130M380 138H390M12 304Q31 300 43 304M2 310H18M178 384H221M199 390H211"/>
      <ellipse cx="308" cy="383" rx="38" ry="9"/><ellipse cx="308" cy="383" rx="27" ry="5"/>
      <path d="M17 213l1-9 3 9 9 2-9 1-3 9-1-9-8-1ZM387 275l1-9 2 9 8 1-8 2-2 8-1-8-9-2Z" fill="#fff3bb"/>
    </g>
    <g stroke="#244c3f" fill="#91bb63" stroke-width="2.3">
      <path d="M-2 21C16 40 45 37 57 14C64-14-9-21-9 11L16 13Z"/>
      <path d="M22 43C28 65 64 65 72 43C78 20 40 18 24 35L43 41Z" fill="#7bab5e"/>
      <path d="M405 349C369 327 340 352 362 378C390 401 429 385 410 357L386 363Z"/>
      <path d="M348 392C336 366 385 361 394 386L370 388L394 395C381 419 355 411 348 392Z" fill="#84ad56"/>
    </g>
    <g transform="translate(0 357) rotate(-7)" stroke="#8b4230" stroke-width="2.4" stroke-linejoin="round">
      <path d="M66 34Q42 34 28 5Q59 6 66 34" fill="#a74437"/>
      <path d="M70 34Q88 1 113 16Q91 35 70 34" fill="#ffaf9e"/>
      <path d="M33 22Q84 1 117 22Q133 37 83 42Q50 42 33 26Q15 35 3 29Q13 19 3 9Q24 7 33 22Z" fill="#fff3d7"/>
      <path d="M37 23Q51 10 64 24Q68 38 80 30Q90 18 99 21Q95 32 108 38Q78 48 57 35Q56 21 37 23" fill="#ef6b49" stroke="none"/>
      <circle cx="109" cy="26" r="2" fill="#4c2517"/>
    </g>
    <g fill="#ffd7cc" stroke="#df7985" stroke-width="1.5">
      <path d="M345 12Q358 19 351 31Q340 29 345 12M370 35Q384 27 386 40Q377 45 370 35M231 384Q229 373 252 372Q249 385 231 384M155 375Q161 381 148 390Q136 381 155 375"/>
    </g>
  </svg>`
  const star=svg('<path d="M50 5L64 33 96 38 73 60 79 92 50 77 21 92 27 60 4 38 36 33Z" fill="currentColor" stroke="#783a18" stroke-width="6" stroke-linejoin="round"/>','bm-star')
  window.mountBamboo = function mountBamboo(root,api){
    const {round,tools,tool}=api
    const level=Math.max(1,Math.floor(api.level)||1)
    const puzzle=garden(level)
    const {n,grid,path,start,par,spring,flower:goal}=puzzle
    const valid=!round.done && round.garden===level && Array.isArray(round.angles) && round.angles.length===n*n &&
      grid.every((p,i)=>Number.isInteger(round.angles[i]) && round.angles[i]>=0 && round.angles[i]<(p?.bend?4:2)) &&
      Number.isSafeInteger(round.steps) && round.steps>=0
    function reset(){
      Object.assign(round,{garden:level,angles:start.slice(),steps:0,done:false})
    }
    if(!valid)reset()
    let hint=-1,completed=false,destroyed=false,timer=0
    // 累计角度只用于转动过渡。存档用等价的最小方向，直管每两次恢复原方向。
    const turns=round.angles.slice()
    const board=document.createElement('div')
    board.className='bm-garden'
    board.style.setProperty('--bm-n',n)
    board.innerHTML=pond+'<div class="bm-tally"><b></b><span>'+star.repeat(3)+'</span><strong></strong></div>'+
      '<div class="bm-marker bm-in" style="top:'+(11+78*(spring+.5)/n)+'%" aria-label="泉眼">'+drop+'</div>'+
      '<div class="bm-marker bm-out" style="top:'+(11+78*(goal+.5)/n)+'%" aria-label="花苞">'+flower+'</div>'+
      '<div class="bm-grid" role="group" aria-label="点竹管顺时针转动，连接左边泉水与右边花苞">'+grid.map((p,i)=>p?
       '<button type="button" class="bm-cell" data-i="'+i+'">'+sprites[+p.bend]+'</button>':
       '<div class="bm-rock" aria-hidden="true">'+stones+'</div>').join('')+'</div>'
    root.replaceChildren(board)
    const cells=[...board.querySelector('.bm-grid').children]
    const steps=board.querySelector('.bm-tally b'), limit=board.querySelector('.bm-tally strong')
    const buttons=board.querySelectorAll('button')
    tools.insertAdjacentHTML('beforeend',tool('bambooHint','提示')+tool('bambooRedo','重来'))
    const suggest=tools.querySelector('#bambooHint'),redo=tools.querySelector('#bambooRedo')
    suggest.classList.remove('soft');suggest.classList.add('primary')
    const stars=()=>round.steps<=par?3:round.steps<=2*par?2:1
    const nextTurn=()=>path.find(i=>grid[i].target!==round.angles[i])??-1
    function refreshLesson(){
      if(destroyed)return
      const guide=api.lesson?.fair
      if(!guide)return
      const i=nextTurn()
      if(completed||i<0)return guide(2,'leaf','清泉到啦，桃花开了','连通水路就能盖一枚青竹章')
      const {bend,target}=grid[i],count=rot(target-round.angles[i],bend)
      const ends=sides.filter((_,d)=>pipe(bend,target)&(1<<d)).join('和')
      guide(2,'leaf','点亮起的竹管 '+count+' 次',round.steps===0?'顺时针转，把左边的水引到花苞':'让管口朝'+ends+'，接通水路',cells[i])
    }
    function complete(){
      completed=true
      board.classList.add('bm-done')
      suggest.disabled=redo.disabled=true
      buttons.forEach(b=>{b.disabled=true})
      api.status('桃花开啦','清泉到啦','旋转 '+round.steps+' 次')
      refreshLesson()
      if(round.done)return
      api.sfx('merge')
      timer=setTimeout(()=>{
        if(destroyed || round.done)return
        round.done=true
        api.finish({stars:stars(),score:Math.max(10,100+level*5-Math.max(0,round.steps-par)*4),summary:'旋转 '+round.steps+' 次'})
      },window.matchMedia('(prefers-reduced-motion: reduce)').matches?100:740)
    }
    function paint(){
      const {wet,win}=trace(puzzle,round.angles)
      grid.forEach((p,i)=>{
        if(!p)return
        const el=cells[i],m=pipe(p.bend,round.angles[i])
        const reverse=(wet.get(i)!==undefined && wet.get(i)!==(1<<(((p.bend?0:3)+turns[i])%4)))
        el.style.setProperty('--bm-angle',turns[i]*90+'deg')
        el.classList.toggle('bm-wet',wet.has(i))
        el.classList.toggle('bm-reverse',reverse)
        el.classList.toggle('bm-hint',hint===i)
        el.setAttribute('aria-label',(1+Math.floor(i/n))+'行'+(i%n+1)+'列，'+sides.filter((_,d)=>m&(1<<d)).join('和')+'通，'+
          (wet.has(i)?'已通水，':'')+(hint===i?'提示位置，':'')+'按下顺时针转动')
      })
      steps.textContent='已转 '+round.steps+' 次'
      board.querySelectorAll('.bm-star').forEach((e,i)=>e.classList.toggle('bm-pale',i>=stars()))
      limit.textContent=stars()===1?'不限次数':(stars()===3?par:2*par)+' 次以内'
      board.querySelector('.bm-tally span').setAttribute('aria-label',stars()+'星')
      if(win){complete();return}
      if(hint>=0)api.status('转动亮格','顺时针再转 '+rot(grid[hint].target-round.angles[hint],grid[hint].bend)+' 次','让清泉流过去')
      else api.status('竹涧春水','点竹管顺时针转','把水引到花苞')
      refreshLesson()
    }
    function turn(i){
      if(destroyed||completed)return
      const p=grid[i]
      round.angles[i]=rot(++turns[i],p.bend)
      round.steps++
      if(hint!==i||p.target===round.angles[i])hint=-1
      api.save();api.sfx('tap')
      paint()
    }
    function showHint(){
      if(destroyed||completed)return
      hint=nextTurn()
      paint();api.sfx('pop')
      if(hint>=0)cells[hint].focus({preventScroll:true})
    }
    function replay(){
      if(destroyed||completed)return
      reset();hint=-1
      turns.splice(0,turns.length,...start)
      board.classList.add('bm-reset');paint()
      void board.offsetWidth
      board.classList.remove('bm-reset')
      api.save();api.sfx('pop');api.note('竹管已摆回原位')
    }
    function select(e){
      const b=e.target.closest('button.bm-cell')
      if(b)turn(Number(b.dataset.i))
    }
    function arrow(e){
      const dirs={ArrowUp:-n,ArrowDown:n,ArrowLeft:-1,ArrowRight:1}
      const step=dirs[e.key]
      if(!step||!e.target.matches('.bm-cell'))return
      e.preventDefault()
      let i=Number(e.target.dataset.i)
      do{
        if((step===-1&&i%n===0)||(step===1&&i%n===n-1))return
        i+=step
      }while(cells[i]&&!grid[i])
      if(grid[i])cells[i].focus({preventScroll:true})
    }
    board.addEventListener('click',select);board.addEventListener('keydown',arrow)
    suggest.addEventListener('click',showHint);redo.addEventListener('click',replay)
    paint()
    if(!valid)api.save()
    return {refreshLesson,destroy(){
      destroyed=true
      clearTimeout(timer)
      board.removeEventListener('click',select);board.removeEventListener('keydown',arrow)
      suggest.removeEventListener('click',showHint);redo.removeEventListener('click',replay)
      suggest.remove();redo.remove();board.remove()
    }}
  }
})()
