// BROWSER=chrome 或 webkit。只走游戏界面，不注入存档。默认保留完整动画。
// 本地指令 node tests/actors.cjs [半两米铺.html 或网址] [输出目录]
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')
const id=process.env.BROWSER||'chrome'
const isWK=id==='webkit', reduced=process.env.REDUCED==='1'
const [, , file=path.join(__dirname,'../桃夭/半两米铺.html'),dest=process.env.EVIDENCE||require('os').tmpdir()]=process.argv
const dir=path.resolve(dest,id)
fs.mkdirSync(dir,{recursive:true})
const source=/^https?:|^file:/.test(file)?file:pathToFileURL(path.resolve(file)).href
const ledger={engine:id,reduced,passed:false,states:[],errors:[],overflows:[]}
const report=()=>fs.writeFileSync(path.join(dir,'动作.json'),JSON.stringify(ledger,null,2))
;(async()=>{
 const browser=await(isWK?webkit.launch():chromium.launch({channel:'chrome'}))
 try{
  const p=await browser.newPage({viewport:isWK?{width:320,height:615}:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:reduced?'reduce':'no-preference'})
  ledger.viewport=p.viewportSize()
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>ledger.errors.push(e.message))
  const tap=q=>p.locator(q).tap(), wait=q=>p.locator(q).waitFor({state:"attached"}), phase=n=>wait('#dining[data-phase="'+n+'"]'), seat=(i,n)=>wait('.side'+i+'[data-phase="'+n+'"]')
  const select=async i=>{await tap('[data-seat="'+i+'"]');await wait('[data-seat="'+i+'"][aria-pressed="true"]')}
  const food=n=>p.locator('#dnPrep button').filter({hasText:n}).tap()
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
  const log=async (title,root='.dnSeat.current .dnGuest',snap=false)=>{
    const meta=await p.evaluate(q=>{
      const r=document.querySelector(q)
      if(!r)throw Error('没找到 '+q)
      const bounds=el=>{let {x,y,width,height}=el.getBoundingClientRect();return [x,y,width,height].map(n=>Math.round(n))}
      const anim=r.getAnimations({subtree:true}).map(a=>[a.animationName,a.effect?.target?.getAttribute('class')||a.effect?.target?.tagName])
      const a=document.querySelector('#app'),b=document.querySelector('#page')
      const overflow=Math.max(a.scrollWidth-a.clientWidth,b.scrollWidth-b.clientWidth)
      const svg=r.querySelector('svg')
      const seat=r.closest('.dnSeat,.bzStage')
      const actor=r.querySelector('.peActor')||svg
      const companions=[...(seat?.querySelectorAll('.dnDish,.bzDish,.bzHost')||[]),...(!r.closest('.dnSeat')?[]:document.querySelectorAll('#dnHost'))].map(el=>[el.className||el.id,bounds(el)])
      const insideMotion=actor?Array.from(actor.getAnimations({subtree:true}),x=>x.effect?.target).filter(el=>el&&el!==actor).length:0
      return {bounds:bounds(r),companions,insideMotion,actor:actor&&bounds(actor),svg:svg?.getAttribute('class')||'',paths:r.querySelectorAll('path').length,anim,overflow,
       state:r.closest('.dnSeat')?.dataset.phase||'',hands:[...r.querySelectorAll('[class]')].filter(el=>/hand|arm|paw|wing|head|look|eyes?|ear|mouth|tail/i.test(el.getAttribute('class'))).map(el=>[el.getAttribute('class'),bounds(el)]),
       happy:!!(r.closest('.rxHappy')||r.querySelector('.rxHappy'))}
    },root)
    ledger.states.push({title,...meta})
    if(meta.overflow>2)ledger.overflows.push([title,meta.overflow])
    if(snap)await p.screenshot({path:path.join(dir,title+'.png')})
  }
  const accept=async()=>{
   await phase('order');await tap('#dnAct');await phase('prep')
   const hint=await p.locator('#dnHint').innerText()
   const xs=(await p.locator('#dnPrep button').allTextContents()).map(s=>s.trim()).filter(s=>hint.includes(s))
   assert.equal(xs.length,2,hint)
   return xs
  }
  const reload=()=>p.reload({timeout:80000})
  await p.goto(source,{timeout:90000})
  if(!reduced){if(await p.locator('#dining[data-phase=enter]').count()){await p.waitForTimeout(700);await log('入铺')}}
  if(!reduced)await wait('#dnHost[data-welcome="hello"]')
  await phase('order')
  const v0=await state()
  assert.equal(v0.dining.served,0)
  const seen=new Set()
  for(let i=0;i<5;i++){
   await phase('order')
   const n=(await state()).dining.seats[0].guest
   const name=['阿婆','小满','阿笼','阿翎'][n]
   seen.add(n)
   await p.waitForTimeout(reduced?5:260)
   await log(i+'-'+name+'点单',undefined,i===0||process.env.ALL_SHOTS==='1')
   const prior=await state()
   const guest=p.locator('.dnSeat.current .dnGuest')
   await guest.tap()
   await wait('.dnGuest.rxHappy')
   await wait('#dnHost[data-welcome=cheer]')
   await p.waitForTimeout(reduced?15:205)
   await log(i+'-'+name+'招呼',undefined,process.env.ALL_SHOTS==='1')
   assert.equal(await guest.locator('.peSquint').first().evaluate(el=>getComputedStyle(el).opacity),'1')
   assert.deepEqual((await state()).dining,prior.dining)
   assert.equal((await state()).coins,prior.coins)
   if(!reduced)await p.locator('.rxHappy').waitFor({state:'detached'})
   const wanted=await accept()
   for(const foodName of wanted)await food(foodName)
   await phase('ready');await log(i+'-'+name+'催菜');await tap('#dnAct')
   if(!reduced){
    await phase('serve')
    await wait('#dnHost[data-welcome=pass]')
    await p.waitForFunction(()=>performance.now()-Number(document.querySelector('#dnHost').dataset.since)>=1240)
    await log(i+'-'+name+'接菜',undefined,process.env.ALL_SHOTS==='1')
    await phase('eat');await p.waitForTimeout(270)
    assert(await p.locator('.dnSeat.current').evaluate(r=>r.querySelector('.peSnack').innerHTML===r.querySelector('.dnDish .dnPlate').innerHTML),'实际餐点与手持菜品不一致')
    // 分食时双爪会伸向邻座。用两个掌心关节的屏幕坐标检查餐点，仍能查出 CSS 覆盖原画坐标导致的偏移。
    assert(await guest.evaluate(el=>{
     const {y,width:w,height:h}=el.getBoundingClientRect()
     const plate=el.querySelector('.peSnack').getBoundingClientRect()
     const left=el.querySelector('.peCatchL').getScreenCTM(),right=el.querySelector('.peCatchR').getScreenCTM()
     return Math.abs(plate.x+plate.width/2-(left.e+right.e)/2)<.16*w&&
      Math.abs(plate.y+plate.height/2-(left.f+right.f)/2)<.16*h&&plate.y>y+.35*h&&plate.bottom<y+h
    }),'餐点离开了双爪 '+name)
    await log(i+'-'+name+'尝一口',undefined,i===0&&process.env.SERVE_SHOT==='1'||process.env.ALL_SHOTS==='1')
   }
   // 减少动态时这一步只有 240ms，按帧观察回礼与结账同时出现。
   await p.waitForFunction(()=>!!document.querySelector('.dnSeat.current[data-phase=bill][data-welcome=thanks]'))
   assert.match(await p.innerText('#dnTalk strong'),/谢|辛苦/)
   assert.equal((await state()).coins,prior.coins)
   await log(i+'-'+name+'结账');await tap('#dnAct')
   assert.equal((await state()).dining.served,i+1)
   if(!reduced){await phase('leave');await log(i+'-'+name+'送别')}
   console.log('堂食',i+1,name)
  }
  assert.equal(seen.size,4)
  const left=await accept()
  await food(left[0])
  const mid=await state()
  await tap('#dnShop');await tap('#mdExpand');await tap('#mdBack')
  await seat(0,'prep');await seat(1,'order')
  const upgraded=await state()
  assert.deepEqual(upgraded.dining.seats[0],mid.dining.seats[0])
  assert.equal(upgraded.coins,v0.coins)
  await select(1)
  await log('双桌换座',undefined,true)
  const right=await accept()
  await food(right[0])
  const partial=await state()
  await reload();await phase('prep')
  assert.deepEqual((await state()).dining.seats,partial.dining.seats)
  await select(0);await food(left[1]);await select(1);await food(right[1])
  await seat(0,'ready');await seat(1,'ready')
  await tap('#dnAct');await select(0)
  await seat(1,reduced?'bill':'eat')
  await tap('#dnAct')
  await seat(0,'bill');await seat(1,'bill')
  await tap('#dnAct');await select(1);await tap('#dnAct')
  await seat(0,'order');await seat(1,'order')
  const settled=await state()
  assert.equal(settled.dining.served,7)
  assert.equal(settled.coins,v0.coins+40)
  ledger.service={guests:[...seen],served:settled.dining.served,coins:settled.coins,stars:settled.dining.stars}
  console.log('双桌交错上菜与重进',settled.coins)
  const many=async(...list)=>{for(const x of list)await tap(x[0]==='#'?x:'[data-bz="'+x+'"]')}
  await many('#kwBadge','#kwYam','#kwLow','#kwJob3','#kwPay')
  await p.getByText('分两袋装',{exact:true}).tap()
  await many('#kwServe','#kwNext','#kwStick','#kwFair','day1','help1','start','serve0')
  const unopened=await state()
  for(const who of ['栗栗','阿笼']){
   const marker='[data-greet="'+who+'"]'
   await tap(marker)
   await wait(marker+'.rxHappy')
   await wait('.bzHost[data-welcome=cheer]')
  }
  assert.deepEqual((await state()).bazaar,unopened.bazaar)
  assert.equal((await state()).coins,unopened.coins)
  await many('right','buy')
  await wait('.bzHost[data-welcome=offer]')
  await p.waitForTimeout(reduced?20:665)
  await log('渡口递糕','.bzGuest',true)
  await log('栗栗值窗','.bzAides')
  await many('next','pause')
  const paused=await state()
  assert.deepEqual(paused.dining,settled.dining)
  assert.equal(paused.bazaar.run.sales.length,1)
  assert.deepEqual(paused.bazaar.run.team,[1])
  await reload();await phase('order')
  await many('#dnEvents','#bzMenu');assert(await p.isDisabled('[data-bz="serve0"]'))
  await many('serve1','right','buy')
  await p.waitForTimeout(reduced?15:685);await log('浮浮领餐','.bzGuest',process.env.ALL_SHOTS==='1')
  await many('next','serve2','right','buy')
  await p.waitForTimeout(reduced?15:685);await log('冰啵领餐','.bzGuest',process.env.ALL_SHOTS==='1')
  await many('next')
  const finish=await state()
  assert.equal(finish.bazaar.won,2)
  assert.equal(finish.bazaar.last.sales.length,3)
  assert.deepEqual(finish.dining,settled.dining)
  if(process.env.ONE_DAY!=='1'){
    for(const [t,names] of [[0,['月牙','阿婆','木伯']],[2,['小满','阿翎','铃枝']]]){
     await many('back','day'+t,'help1','start')
     for(let i=0;i<names.length;i++){
      await many('serve'+i)
      if(i===1&&t===0){
       const stash=await state();await many('other')
       assert.deepEqual((await state()).bazaar,stash.bazaar)
       assert.equal((await state()).coins,stash.coins)
      }
      await many('right','buy')
      await p.waitForTimeout(reduced?15:695)
      await log(names[i]+'取餐','.bzGuest',process.env.ALL_SHOTS==='1')
      if(i===1&&t===0)assert.match(await p.locator('#bz').textContent(),/栗栗/)
      await many('next')
     }
    }
    const done=await state()
    assert.equal(done.bazaar.won,7)
    assert.equal(done.bazaar.rounds,3)
    assert.deepEqual(done.dining,settled.dining)
    await many('all','back','back')
    console.log('三日九客齐全、点错后改做、助力加成、街景册均验证通过')
  }
  {
    for(const x of ledger.states.filter(x=>x.state==='order'||x.state==='eat'||x.state==='serve')){
      assert.match(x.svg,/peActor/,x.title)
      if(!reduced)assert.ok(x.insideMotion>0,x.title+' 未检测到身体分层动画')
    }
  }
  const finalState=await state()
  ledger.bazaar={days:finalState.bazaar.rounds,won:finalState.bazaar.won,coins:finalState.coins}
  assert.deepEqual(ledger.errors,[])
  assert.deepEqual(ledger.overflows,[])
  ledger.passed=true
  console.log('PASS',id,reduced?'静态':'全动画','五桌四位客人、用半单扩建、换桌、两边重进、依次上菜结账、小窗、栗栗帮手、三位来客、早市重开和账本')
 }catch(e){ledger.failure=e.message;const p=browser.contexts()[0]?.pages()[0];if(p)await p.screenshot({path:path.join(dir,'失败现场.png')});throw e}
 finally{report();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
