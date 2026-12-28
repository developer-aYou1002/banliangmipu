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
  const result=turn(board,step.i,step.j,wants,powers)
  assert.ok(result)
  for(const wave of result.waves)zone=trail.advance(zone,wave.hits,wave===result.waves.at(-1),wave.axes)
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
 const restore=async s=>{await page.evaluate(s=>{localStorage['miban-shop.v1']=JSON.stringify(s);localStorage['miban-school.v1']=JSON.stringify({match:true,taken:true,explained:true})},s);await page.reload();await tap('#dnPlay')}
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
 for(let level=101;level<=total;level+=20){
  await page.evaluate(level=>window.previewRoute(null,level),level)
  if(level===101){await tap('#rBoard [data-i="17"]');await tap('#rBoard [data-i="22"]')}
  else await complete('#rBoard')
  assert.match(await page.innerText('.rResult'),/送到啦|成功啦/)
  await tap('#rBack')
  assert.deepEqual(await read(),live)
 }
 const start=Number(process.env.START||Math.max(100,total-20))
 for(let i=start;i<total;i++){
  if(![0,3].includes(i%4)&&!(process.env.FULL==='1'||[105,106,109,117,118].includes(i)))continue
  await restore(old(i,total))
  const prior=await read()
  assert.equal(prior.route.cursor,i)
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
  if(i===199)assert(await page.isVisible('#ftPrize'))
  if(i===total-1)await shot('第'+total+'关通过')
  process.stdout.write(' '+(i+1))
 }
 assert.deepEqual(errors,[])
 console.log('\nPASS '+BROWSER+' 旧循环续单、独立补星、试学、章首与末关')
 }finally{await browser.close()}
}
if(!process.env.SIM)ui().catch(e=>{console.error(e);process.exitCode=1})
