// 新关难度巡检与触屏回归。node tests/routes.cjs [单文件或试玩链接]，SIM=1 仅测规则。
'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const project=path.resolve(__dirname,'../桃夭')
const window={}
const random=Object.create(Math)
function seed(n){random.random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
const load=n=>fs.readFileSync(path.join(project,n+'.js'),'utf8')
new Function('window',load('新关'))(window)
new Function('window','Math',load('match').replace('  window.mountMatch=', '  window.test={first,bestMove,rearrange,turn,playable,keys};window.mountMatch='))(window,random)
const {first,bestMove,rearrange,turn,playable,keys}=window.test
const trail=window.riverTrail,stages=[],limits=[]
trail.install((chapter,...rows)=>stages.push(...rows),limits)
const total=stages.length+100
// 同时读取 1～100 关原始关表，避免维护两份步数与障碍。
const main=load('米铺')
const source=main.slice(main.indexOf('const entries='),main.indexOf('const tasks='))+
 main.slice(main.indexOf('const petals='),main.indexOf('trail.install(chapter,budgets)'))
const original=new Function('window',source+';return {entries,budgets,barriers,boosts}')(window)
assert.equal(original.entries.length,100)
function solve(i,n){
 const id=i+100
 const [dish,recipe,flowers,boost,ice=[],wood=[]]=i<0?[...original.entries[id],null,original.boosts[id],original.barriers[id]?.ice,original.barriers[id]?.wood]:stages[i]
 const limit=i<0?original.budgets[id]:limits[i]
 let zone={ice,wood,mission:trail.restore(i+100)}
 let board=n?rearrange(first,[]):first
 assert.ok(playable(board))
 let powers=Array(25).fill('')
 if(boost)powers[12]=boost
 const need=i<0?keys.map(k=>recipe[k]||0):recipe.split('').map(n=>+n*3)
 for(let k=1;k<=limit;k++){
  const wants=keys.filter((_,j)=>need[j]>0)
  const step=bestMove(board,wants,-1,zone,powers)
  assert.ok(step,'棋盘停滞 '+dish)
  const result=turn(board,step.i,step.j,wants,powers,zone)
  assert.ok(result)
  for(const wave of result.waves)zone=wave.zone||trail.advance(zone,wave.hits,wave===result.waves.at(-1),wave.axes)
  board=result.board;powers=result.powers
  assert.ok(playable(board))
  keys.forEach((key,j)=>need[j]-=result.counts[key]||0)
  if(!need.some(n=>n>0)&&!zone.ice.length&&!zone.wood.length&&!trail.label(zone.mission))return k
 }
 return 0
}
function simulation(){
 const lamp={ice:[],wood:[11,13],mission:trail.restore(199)}
 assert.equal(trail.advance(lamp,[10]).mission.sewn,0)
 assert.equal(trail.advance(lamp,[7,10]).mission.sewn,2)
 assert.deepEqual(trail.advance(lamp,[21,23]).mission.bags,[6,8])
 const mixed={ice:[],wood:[],mission:trail.restore(180)}
 assert.equal(trail.label(trail.advance(mixed,[16,17,18,21,22,23]).mission),'')
 const pin={ice:[],wood:[],mission:trail.restore(160)}
 assert.equal(trail.advance(pin,[18]).mission.sewn,0)
 assert.equal(trail.advance(pin,[16,18]).mission.sewn,2)
 assert.equal(trail.restore(160,trail.advance(pin,[16]).mission).sewn,1)
 // 153 关，木箱截断冰道。左段滑行后右段仍在，先拆箱再滑会一次清完。
 const test={ice:[10,11,13,14],wood:[12],mission:trail.restore(152)}
 assert.deepEqual(trail.advance(test,[10]).ice,[13,14])
 assert.deepEqual(trail.advance(test,[11]).ice,[13,14])
 assert.deepEqual(trail.advance(trail.advance(test,[7]),[10]).ice,[])
 const bowl={ice:[],wood:[],mission:trail.restore(200)}
 const hot=trail.advance(bowl,[16])
 assert.equal(hot.mission.heat,3)
 assert.deepEqual(trail.restore(200,hot.mission),hot.mission)
 const last=trail.advance(trail.advance(hot,[16]),[2])
 assert.equal(last.mission.heat,1)
 assert.equal(trail.advance(last,[2]).mission.hot,-1)
 assert.equal(trail.advance(trail.advance(last,[8],false),[17]).mission.served,true)
 assert.equal(trail.advance(trail.advance(bowl,[16],false),[17]).mission.served,true)
 assert.equal(trail.advance(bowl,[16,17]).mission.served,true)
 const sieve={ice:[],wood:[],mission:trail.restore(220)}
 const shot=Array(25).fill('')
 shot[22]='cross'
 const {hits,axes}=turn(first,17,22,[],shot).waves[0]
 assert.equal(axes[17],3)
 assert.equal(axes[16],1)
 assert.equal(axes[12],2)
 assert.equal(trail.label(trail.advance(sieve,hits,true,axes).mission),'')
 const row=Array(25).fill(1),col=Array(25).fill(2)
 const once=trail.advance(sieve,[17],true,row)
 assert.deepEqual(trail.restore(220,once.mission).faces,[2])
 assert.deepEqual(trail.advance(once,[17],true,row).mission.faces,[2])
 assert.equal(trail.label(trail.advance(once,[17],true,col).mission),'')
 const garden={ice:[],wood:[],mission:trail.restore(240)}
 const dry=trail.advance(garden,[17,18])
 assert.equal(trail.label(dry.mission),'浇花1')
 assert.deepEqual(trail.restore(240,{...dry.mission,dug:[-1,16,30,16]}).dug,[16])
 assert.equal(trail.label(trail.advance(dry,[16]).mission),'')
 const final={ice:[],wood:[],mission:trail.restore(259)}
 assert.equal(trail.label(trail.advance(final,[7,12,17,16,18]).mission),'')
 assert.equal(trail.label(trail.advance(final,[1,6,11,16,21,3,8,13,18,23]).mission),'')
 const loom={ice:[],wood:[],mission:trail.restore(261)}
 const point=0 // 第 262 关从第一行起梭
 const interim=trail.advance(loom,[point],false)
 assert.equal(interim.mission.woven,0)
 assert.equal(interim.mission.stop,0)
 const woven=trail.advance(interim,[point],true)
 assert.equal(woven.mission.woven,1)
 assert.equal(woven.mission.stop,1)
 assert.deepEqual(trail.restore(261,woven.mission),woven.mission)
 const chain=trail.advance(interim,[(point+6)%25],true)
 assert.equal(chain.mission.woven,1)
 const missed=trail.advance(loom,[(point+6)%25])
 assert.equal(missed.mission.woven,0)
 assert.equal(missed.mission.stop,1)
 assert(total>=300)
 const pair={ice:[],wood:[],mission:trail.restore(280)}
 assert.equal(trail.label(trail.advance(pair,[16,17,18,21,22,23]).mission),'')
 const parade={ice:[],wood:[],mission:trail.restore(299)}
 const creek=trail.advance(parade,[7,12,17,16,18])
 assert.match(trail.label(creek.mission),/^织布/)
 let all=creek
 for(let n=0;n<12;n++)all=trail.advance(all,Array.from({length:25},(_,i)=>i))
 assert.equal(trail.label(all.mission),'')
 for(let stage=200;stage<total;stage++){
  const m=trail.restore(stage)
  assert.deepEqual(trail.restore(stage,JSON.parse(JSON.stringify(m))),m)
  assert.ok(trail.label(m),'缺少特殊任务 '+(stage+1))
  const [,recipe,flowers,boost,ice=[],wood=[]]=stages[stage-100]
  assert.match(recipe,/^[0-9]{5}$/)
  assert.ok(new Set(ice.concat(wood)).size===ice.length+wood.length,'冰箱重叠 '+(stage+1))
  assert.ok(ice.concat(wood,flowers.map(Math.abs)).every(p=>p>=0&&p<25))
 }
 const umbrella={ice:[],wood:[],mission:trail.restore(300)}
 const unlit=Array(25).fill('')
 for(const rim of [[11,12,13],[13,18,23],[21,22,23],[11,16,21]]){
  const hit=turn(first,17,22,[],unlit,umbrella).waves[0]
  assert(rim.every(n=>hit.hits.includes(n)))
  assert.equal(trail.label(hit.zone.mission),'')
  assert.notEqual(umbrella.mission.umb[0],-1)
  trail.control(umbrella.mission,'umbrella',0)
 }
 const wheel=trail.restore(320),rowers=Array(25).fill(''),holder={next:first.slice()},turned=new Set()
 rowers[12]='row'
 const rotated=trail.rotate(wheel,[17],turned,holder,rowers)
 assert.equal(holder.next[18],first[12])
 assert.equal(holder.next[12],first[16])
 assert.equal(rowers[18],'row')
 assert.equal(rowers[12],'')
 assert.equal(rotated.arcs.length,4)
 assert.equal(trail.rotate(wheel,[17],turned,holder,rowers),undefined)
 for(let i=320;i<total;i++){
  const ring=trail.restore(i)
  if(!ring.spun)continue
  const pins=trail.advance({mission:ring,ice:[],wood:[]},Array.from({length:25},(_,k)=>k)).mission.spun
  const sites=pins.flatMap(p=>[p,...trail.wheelLanes(p)])
  assert.equal(new Set(sites).size,sites.length,'水车风斗重叠 '+(i+1))
  assert(!sites.some(p=>(stages[i-100][5]||[]).includes(p)),'木箱不可落在风斗 '+(i+1))
 }
 const mail={ice:[2],wood:[1,3],mission:trail.restore(340)}
 const pairStep=turn(first,17,22,[],unlit,mail).waves[0]
 assert(pairStep.hits.includes(2))
 assert.deepEqual(pairStep.zone.wood,[])
 assert.deepEqual(pairStep.zone.ice,[])
 assert.equal(trail.label(pairStep.zone.mission),'')
 assert.deepEqual(trail.restore(340,pairStep.zone.mission),pairStep.zone.mission)
 const end=new Set([17]);trail.spill(pairStep.zone.mission,17,end)
 assert.equal(end.size,1)
 const both=trail.advance(mail,[17,2]);assert.deepEqual(both.mission.mailed,[true])
 assert.deepEqual(pairStep.zone.mission.postmark,[17])
 assert.deepEqual(trail.advance(mail,[2,17]).mission.postmark,[2])
 const basket={ice:[],wood:[],mission:trail.restore(360)}
 const load=turn(first,17,22,[],unlit,basket).waves.at(-1).zone.mission
 assert.deepEqual(load.packed,[3,0])
 assert.equal(load.basket,1)
 assert.deepEqual(trail.restore(360,load),load)
 const binChain={ice:[],wood:[],mission:trail.restore(368)}
 const before=trail.advance(binChain,[0,1,2],false,[],Array(25).fill('rice'))
 const after=trail.advance(before,[3,4,5],true,[],Array(25).fill('rice'))
 assert.equal(after.mission.packed[0],3)
 assert(!('loading' in after.mission))
 assert.deepEqual(trail.restore(360,{stage:360,basket:5,packed:[-1,9]}),basket.mission)
 const ferry=turn(first,17,22,[],unlit,{ice:[],wood:[],mission:trail.restore(380)}).waves[0]
 assert.deepEqual(ferry.zone.mission.spun,[18])
 assert.deepEqual(ferry.zone.mission.bags,[-1])
 for(const entry of [11,18]){
  const home=trail.restore(399),marked=new Set([entry])
  for(const p of marked)trail.spill(home,p,marked)
  const pass=trail.advance({mission:home,wood:[5,6,7],ice:[]},[...marked])
  assert.deepEqual(pass.wood,[])
  assert.equal(pass.mission.umb[0],-1)
  assert.equal(pass.mission.mailed[0],true)
 }
 assert.equal(trail.label(trail.restore(399)),'伞2 · 印4')
 const rates=[]
 const start=Math.max(1,Number(process.env.FROM||1))
 let worst=36
 for(let i=start-101;i<stages.length;i++){
  let successes=0
  for(let n=0;n<36;n++){seed(171*(i+1)+n);if(solve(i,n))successes++}
  assert(successes,'第 '+(101+i)+' 关未找到通路')
  if(i>=100){
   const flag=i%20?22:30
   if(successes<flag)console.warn('提示走法需要复查',101+i,successes+'/36')
   worst=Math.min(worst,successes)
  }
  rates.push(successes)
 }
 console.log('新关最低通过盘数',worst)
 console.log(start+'～'+total+' 关各测 36 盘，按提示且不用库存的过关数',rates.join(' '))
}
simulation()

async function ui(){
 const {chromium,webkit}=require('playwright-core'),{BROWSER='chrome',EVIDENCE}=process.env
 const browser=BROWSER==='webkit'?await webkit.launch():await chromium.launch({channel:'chrome'})
 const target=process.argv[2]||path.join(project,'半两米铺.html')
 const url=/^https?:|^file:/.test(target)?target:require('url').pathToFileURL(path.resolve(target)).href
 try{
 const page=await browser.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce',viewport:BROWSER==='webkit'?{width:320,height:568}:{width:390,height:844}})
 page.setDefaultTimeout(4500)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const read=()=>page.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const tap=q=>page.tap(q)
 const shot=async name=>{if(EVIDENCE){fs.mkdirSync(EVIDENCE,{recursive:true});await page.screenshot({path:path.join(EVIDENCE,BROWSER+'-'+name+'.png')})}}
 // 在新文档脚本启动前写入旧档，防止上页退出时的保存覆盖用例。
 await page.addInitScript(()=>{
  if(!sessionStorage.routeFixture)return
  localStorage['miban-shop.v1']=sessionStorage.routeFixture
  localStorage['miban-school.v1']=JSON.stringify({match:true,taken:true,explained:true})
  delete sessionStorage.routeFixture
 })
 const restore=async s=>{
  await page.evaluate(s=>{sessionStorage.routeFixture=JSON.stringify(s)},s)
  await page.reload();await tap('#dnPlay')
 }
 const old=(n,span=100)=>({...base,orders:n,route:{edition:3,span,start:0,stars:Array(n).fill(1)}})
 const complete=async (field='#square',max=25)=>{
  for(let n=0;n<max;n++){
   const result=await page.evaluate(async field=>{
    const q=s=>document.querySelector(s),main=field==='#square'
    const done=()=>!!q(main?'#dialog[open]':'.rResult')
    if(done())return true
    q(main?'#hint':'#rHint').click()
    const moves=[...document.querySelectorAll(field+' [data-move]')]
    if(moves.length!==2)throw Error('未找到提示对')
    moves.forEach(m=>m.click())
    while(q(field+' [aria-busy=true]'))await new Promise(r=>setTimeout(r,5))
    return done()
   },field)
   if(result)return
  }
  throw Error('订单未结')
 }
 await page.goto(url);await page.waitForSelector('#dnPlay')
 const base=await read()
 // 旧版循环单做到一半，保存跨版本下的原配方与剩步。
 let interrupted=old(100)
 interrupted.progress={rice:6,peach:3}
 interrupted.challenge={...base.challenge,used:2}
 await restore(interrupted)
 assert.equal((await read()).route.span,100)
 assert.match(await page.innerText('#order'),/春日桃糕/)
 assert.match(await page.innerText('#moveMeter'),/剩 10\/12 步/)
 await complete()
 assert.equal((await read()).orders,101)
 assert.equal((await read()).route.cursor,100)
 assert.equal((await read()).route.frontier,100)
 await tap('#more');await shot('新关接单')
 const live=await read()
 await tap('#route');await page.selectOption('#rJump','18')
 assert.match(await page.innerText('#dtitle'),/19 章/);await shot('快速找关')
 await tap('#rMissing');assert.match(await page.innerText('#dtitle'),/77 关/);await tap('#rBack')
 await tap('#rFirst');await tap('[data-replay="0"]')
 await complete('#rBoard')
 assert.match(await page.innerText('.rResult'),/最高/)
 await tap('#rBack');await tap('#resumeRoute')
 const after=await read()
 assert(after.route.best[0]>=live.route.best[0]);live.route.best[0]=after.route.best[0]
 assert.deepEqual(after,live)
 // 试学每种已上线的新机制，不改动主盘或任何真实库存。
 for(const level of [...Array.from({length:(total-100)/20},(_,k)=>101+20*k),400]){
  await page.evaluate(level=>window.previewRoute(null,level),level)
  if(level===400){
   assert.equal(await page.locator('#rBoard .rainSeal').count(),2)
   assert.equal(await page.locator('#rBoard .rainKnob').count(),1)
   await shot('归伞试学')
   await tap('#rBoard [data-i="17"]');await tap('#rBoard [data-i="22"]')
  }else if(level===361){
   const before=await page.innerText('#rScore')
   await tap('#rBoard .rainBins button:nth-child(2)')
   assert.equal(await page.innerText('#rScore'),before)
   await shot('装笼')
   await tap('#rBoard [data-i="17"]');await tap('#rBoard [data-i="22"]')
   await page.waitForSelector('.rResult')
   assert.match(await page.innerText('#rBoard .rainBins button:nth-child(2)'),/3\/3/)
   assert.match(await page.innerText('#rBoard .rainBins button:nth-child(1)'),/0\/3/)
  }else if(level===341){
   assert.equal(await page.locator('#rBoard .rainSeal').count(),2)
   await shot('对印')
   await tap('#rBoard [data-i="17"]');await tap('#rBoard [data-i="22"]')
  }else if(level===321){
   const before=await page.innerText('#rScore')
   await tap('#rBoard .rainWheel')
   assert.equal(await page.locator('.rainPreview').count(),4)
   assert.equal(await page.innerText('#rScore'),before)
   await shot('转向预告')
   await tap('#rBoard [data-i="17"]');await tap('#rBoard [data-i="22"]')
  }else if(level===301){
   const knob=page.locator('#rBoard .rainKnob').first()
   const before=await page.innerText('#rScore')
   await knob.tap()
   assert.match(await knob.getAttribute('aria-label'),/朝右/)
   assert.equal(await page.innerText('#rScore'),before)
   assert.equal(await page.locator('#rBoard .rainZone').count(),3)
   await shot('伞沿转向')
   await tap('#rBoard [data-i="17"]');await tap('#rBoard [data-i="22"]')
  }else if(level===101){await tap('#rBoard [data-i="17"]');await tap('#rBoard [data-i="22"]')}
  else await complete('#rBoard')
  assert.match(await page.innerText('.rResult'),/送到啦|成功啦/)
  await tap('#rBack')
  assert.deepEqual(await read(),live)
 }
 // 1.35 及此后各版的循环单均可按旧配方收尾，切换到第一个未玩关卡。
 for(let span=200;span<total;span+=20){
  const save=old(span,span)
  Object.assign(save.route,{edition:4,cursor:span,frontier:span})
  save.challenge={...base.challenge,used:2};save.progress={rice:6,peach:3}
  await restore(save)
  const prior=await read()
  assert.equal(prior.route.span,span)
  assert.equal(prior.route.cursor,span)
  assert.equal(prior.challenge.used,2)
  assert.deepEqual(prior.progress,save.progress)
  await complete()
  const next=await read()
  assert.equal(next.route.span,total)
  assert.equal(next.route.frontier,span)
  assert.equal(next.route.cursor,span)
 }
 const overshoot=old(260,200)
 await restore(overshoot)
 assert.equal((await read()).route.cursor,200)
 const start=Number(process.env.START||Math.max(100,total-20))
 for(let i=start;i<total;i++){
  if(![0,3].includes(i%4)&&!(process.env.FULL==='1'||[105,106,109,117,118].includes(i)))continue
  // 全程模式从首关开始连续按「下一单」，把上一盘剩下的花炮和步数结算也覆盖到。
  if(i>start&&process.env.FULL==='1')await tap('#more')
  else await restore(old(i,total))
  const prior=await read()
  assert.equal(prior.route.cursor,i)
  if(i===360){
   const choice='#square .rainBins button:nth-child(2)'
   await tap(choice)
   const chosen=await read()
   assert.equal(chosen.challenge.used,prior.challenge.used)
   assert.equal(chosen.route.mission.basket,1)
   await page.reload();await tap('#dnPlay')
   assert.equal(await page.locator(choice).getAttribute('aria-pressed'),'true')
   await tap('#square .rainBins button:nth-child(1)')
  }
  assert(await page.locator('#learn').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1),'关卡目标溢出 '+(i+1))
  if(i===total-1||i===start)await shot('第'+(i+1)+'关')
  for(let tryNo=0;tryNo<14;tryNo++){
   await complete()
   if(await page.isVisible('#more'))break
   assert(await page.isVisible('#retryOrder'))
   await tap('#retryOrder')
  }
  const s=await read()
  assert.equal(s.orders,i+1,'未能完成 '+(i+1))
  assert.equal(s.route.frontier,i+1)
  assert.equal(s.route.cursor,i+1)
  assert(s.route.best[i]>0)
  if(i===399){
   assert.match(await page.innerText('#page'),/首通礼 · 雨过桃花巷/)
   assert.equal(await page.locator('#page .laneView.laneSunny .lanePane').count(),100)
  }
  if(i===199)assert(await page.isVisible('#ftPrize'))
  if(i===total-1)await shot('第'+total+'关通过')
  process.stdout.write(' '+(i+1))
 }
 if(process.env.FULL==='1'&&total===400){
  assert.equal(await page.locator('#page .laneView .lanePane').count(),100)
  const before=await read()
  await tap('#more')
  await tap('#route')
  await page.selectOption('#rJump','99')
  await tap('[data-replay="399"]')
  await complete('#rBoard')
  await page.waitForSelector('.rResult')
  await tap('#rBack');await tap('#resumeRoute')
  const check=await read()
  assert.equal(check.coins,before.coins)
  assert.equal(check.route.frontier,400)
  assert.equal(check.orders,400)
  assert(check.route.best[399]>=before.route.best[399])
  assert.equal(await page.locator('#page .laneView').count(),0)
  await complete()
  assert.equal((await read()).route.cursor,401)
  assert.equal((await read()).route.frontier,400)
  assert.equal(await page.locator('#page .laneView').count(),0)
 }
 assert.deepEqual(errors,[])
 console.log('\nPASS '+BROWSER+' 旧循环续单、独立补星、试学、章首与末关')
 }finally{await browser.close()}
}
if(!process.env.SIM)ui().catch(e=>{console.error(e);process.exitCode=1})
