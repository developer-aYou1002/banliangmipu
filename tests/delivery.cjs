// 从空档经过真实堂食、换钓点、留笼和装船，保留原桌。EVIDENCE 可选，生成试玩截图。
const assert=require('node:assert/strict')
const path=require('node:path')
const fs=require('node:fs')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')
const web=process.env.BROWSER==='webkit'
const root=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html')
const url=/^(file|https?):/.test(root)?root:pathToFileURL(path.resolve(root)).href
const dir=process.env.EVIDENCE
if(dir)fs.mkdirSync(dir,{recursive:true})
async function run(){
 const browser=await (web?webkit.launch():chromium.launch({channel:'chrome'}))
 try{
 const p=await browser.newPage({viewport:{width:web?320:390,height:web?568:844},isMobile:true,hasTouch:true,reducedMotion:web?'reduce':'no-preference'})
 p.setDefaultTimeout(8500)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
 const at=q=>p.locator(q).waitFor(),tap=q=>p.locator(q).tap()
 const shot=async n=>{if(dir){await p.waitForTimeout(200);await p.screenshot({path:path.join(dir,n+'.png')})}}
 const read=()=>p.evaluate(()=>JSON.parse(window.MipuNative?.readProgress()||localStorage['miban-shop.v1']))
 const action=()=>tap('#dnAct'),phase=n=>at('#dining[data-phase="'+n+'"]')
 const cook=t=>p.locator('#dnPrep button').filter({hasText:t}).tap()
 const load=async()=>{await p.goto(url,{timeout:90000});await phase('order')}
 const reopen=async()=>{await p.reload({timeout:90000});await phase('prep')}
 const spot=async n=>{await tap('#dyPoint');await tap('[data-point="'+n+'"]');await at('.mb-lake[data-pier="'+n+'"]')}
 const catchOne=async()=>{await tap('#cast');await at('.mb-lake[data-phase="bite"]');await tap('#cast');await at('.mb-lake[data-phase="caught"]')}
 const job=async kind=>{await tap('#dyDockButton');await tap('[data-job="'+kind+'"]')}
 const merge=async cells=>{for(let i of cells)await tap('.mg-cell[data-i="'+i+'"]')}
 const checkRound=async()=>{const s=await read();return [s.coins,s.cakes,s.ferry.box,s.ferry.sent,s.ferry.released]}
 try{
 await load()
 await action();await phase('prep');await cook('蜜桃');await cook('米粉')
 await phase('ready');await action();await phase('bill');await action();await phase('order')
 await action();await phase('prep');await cook('香米')
 const initial=await read()
 assert.equal(initial.dining.seats[0].picked,1)
 await tap('#dnPlay');await tap('[data-game="2"]');await spot(1)
 await shot('荷风浅滩')
 await catchOne();await shot('桃瓣鱼')
 await catchOne();await spot(2)
 await at('.mb-lake[data-phase="idle"]')
 assert.equal(await p.locator('.mb-lake').getAttribute('aria-label'),'轻点湖面抛竿，抛竿')
 await shot('月牙灯湾')
 await catchOne();await catchOne()
 const before=await read()
 assert.deepEqual(before.ferry.found,[1,1,1,1])
 assert.deepEqual(before.ferry.tank,[1,1,1,1])
 assert.equal(before.fish.total,4)
 assert.equal(before.coins,initial.coins+40+6*before.fish.perfectCount)
 assert.deepEqual(before.creel,initial.creel)
 assert.equal(before.found.carp,undefined)
 await tap('[data-game="4"]');await tap('[data-book="1"]');await shot('新鱼影')
 await tap('#dyGuide');await shot('浮浮指路')
 await tap('[data-point="0"]');await catchOne()
 const core=await read()
 assert.equal(core.creel.carp,1)
 assert.equal(core.found.carp,1)
 await tap('#dyDockButton');await shot('水巷委托')
 await tap('[data-job=pair]');await tap('#dyArm')
 await merge([2,8,8,11,11,5])
 assert.deepEqual(await checkRound(),[core.coins,0,true,0,0])
 await tap('#dyDockButton');await tap('[data-fin="moon"]')
 await shot('一船两单')
 await tap('#dySail')
 await tap('.rvMap [data-pier="3"]')
 const first=await read()
 assert.deepEqual(first.ferry.path,[6,3])
 assert.deepEqual(first.ferry.tank,[1,1,1,0])
 assert.equal(first.ferry.sailing,true)
 await reopen();await tap('#dnPlay');await tap('[data-game="1"]');await tap('#dyDockButton')
 await shot('续送')
 await tap('#dySail')
 await at('.rvHere[data-pier="3"]')
 assert.deepEqual((await read()).ferry,first.ferry)
 await shot('续航')
 await tap('#dyPause')
 await tap('#dyRecall');await tap('#dyStay')
 await tap('#dyRecall');await tap('#dyCancel')
 const returned=await read()
 assert.deepEqual(returned.ferry.tank,[1,1,1,1])
 assert.equal(returned.ferry.box,true)
 assert.deepEqual(returned.ferry.path,[])
 assert.equal(returned.coins,core.coins)
 const stale=await p.evaluate(token=>delivery.finish(token,4),first.ferry.nonce)
 assert.equal(stale,'')
 await tap('[data-job=pair]');await tap('[data-fin="reed"]')
 await tap('#dySail')
 const second=await read(),token=second.ferry.nonce
 assert.equal(second.ferry.sailing,true)
 assert.notEqual(token,first.ferry.nonce)
 assert.deepEqual(second.ferry.tank,[1,0,1,1])
 assert.equal(await p.evaluate(token=>delivery.finish(token,1),token),'')
 await complete(p,tap,4,shot)
 assert.deepEqual(await checkRound(),[core.coins+30,1,false,1,1])
 assert.equal(await p.evaluate(token=>delivery.finish(token,4),token),'')
 assert.deepEqual(await checkRound(),[core.coins+30,1,false,1,1])
 await reopen();await tap('#dnPlay');await tap('[data-game="2"]')
 await job('fish');await tap('[data-fin="carp"]');await tap('#dySail')
 const last=await read()
 assert.equal(last.creel.carp,0)
 await complete(p,tap,1,shot)
 assert.deepEqual(await checkRound(),[core.coins+36,1,false,2,2])
 await reopen()
 assert.deepEqual((await read()).dining.seats,initial.dining.seats)
 await action();await tap('#frCatch');await at('.mb-lake[data-pier="0"]')
 await tap('header h1 span');await tap('#frBack');await cook('茶叶')
 await phase('ready');await action();await phase('bill');await action();await phase('order')
 assert.equal((await read()).dining.served,2)
 await p.close()
 for(const trial of ['auto','cancel','cake'])await sellCase(browser,trial,errors)
 assert.deepEqual(errors,[])
 console.log((web?'WebKit':'Chrome')+' PASS 四种地方鱼与石桥图鉴、合成留笼、委托撤回、重开、一船两单、放流、奖励防重、返回原桌、自动售卖、撤销退糕再售、单送热糕')
 }catch(e){if(!p.isClosed())await shot('failure');throw e}
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

async function complete(p,tap,lv,shot){
 const route=lv===4?[3,4,7,8,5]:[3,4,7,8]
 for(let i of route)await tap('.rvMap [data-pier="'+i+'"]')
 assert.ok((await p.locator('.rvUnits').boundingBox()).height<36,'余程应在一行内显示')
 await shot(lv===4?'双单航线':'放流航线')
 await tap('.rvGo')
 await p.waitForFunction(()=>!delivery.active())
 await p.locator('.dyReceipt').waitFor()
 if(dir&&lv===4)await p.waitForTimeout(850)
 await shot(lv===4?'两单送达':'送鱼放流')
}

// 各用一个新档。未预约、退笼再售、送到花铺分别结算 20、20、24 文。
async function sellCase(browser,trial,errors){
 const p=await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(8500)
 p.on('pageerror',e=>errors.push(e.message))
 const tap=q=>p.locator(q).tap()
 const read=()=>p.evaluate(()=>JSON.parse(window.MipuNative?.readProgress()||localStorage['miban-shop.v1']))
 await p.goto(url,{timeout:90000})
 await tap('#dnPlay')
 await tap('[data-game="1"]')
 const start=(await read()).coins
 if(trial!=='auto'){
  await tap('#dyDockButton')
  await tap('[data-job="cake"]')
  assert.match(await p.locator('.dyCargo').textContent(),/20 文/)
  await tap('#dyArm')
 }
 for(const i of [2,8,8,11,11,5])await tap('.mg-cell[data-i="'+i+'"]')
 if(trial!=='auto'){
  assert.equal((await read()).coins,start)
  await tap('#dyDockButton')
  if(trial==='cancel'){
   await tap('#dyRecall')
   await tap('#dyCancel')
   await tap('#dySell')
   assert.equal(await p.locator('#dySell').count(),0)
  }else{
   await tap('#dySail')
   await complete(p,tap,1,async()=>{})
  }
 }
 const end=await read()
 assert.equal(end.cakes,1)
 assert.equal(end.ferry.box,false)
 assert.equal(end.ferry.order,'')
 assert.equal(end.ferry.sent,Number(trial==='cake'))
 assert.equal(end.coins,start+(trial==='cake'?24:20))
 await p.close()
}
