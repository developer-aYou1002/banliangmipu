// node tests/pound.cjs [入口 HTML 或网址] [截图目录]。独立空档，正常界面玩，读存档核对。
// LONG=1 做完 12 道、两次重开、入盒和请客。BROWSER=webkit 可切换窄屏，REDUCED=1 减少动态。
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')
const wk=process.env.BROWSER==='webkit',reduced=process.env.REDUCED==='1',long=process.env.LONG==='1'
const file=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html'),dir=process.argv[3]||process.env.EVIDENCE
const url=/^(file:|https?:)/.test(file)?file:pathToFileURL(path.resolve(file)).href
async function run(){
 const browser=await(wk?webkit.launch({headless:true}):chromium.launch({channel:'chrome',headless:true}))
 const p=await browser.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:reduced?'reduce':'no-preference'})
 p.setDefaultTimeout(13000)
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const one=q=>p.locator(q),tap=q=>one(q).tap(),wait=q=>one(q).waitFor(),pause=n=>p.waitForTimeout(n)
 const phase=n=>wait('#dining[data-phase="'+n+'"]'),state=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const shot=async(label)=>{
  await pause(305)
  if(dir)await p.screenshot({path:path.join(dir,label+'.png')})
  if(await one('#pdPage').count()){
   const layout=await one('#page').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
   console.log(label,layout)
   assert(layout[0]<=1,'横向溢出 '+label)
  }
 }
 const open=async()=>{await tap('#dnUmbrella');await tap('#rainPound');await wait('#pdPlay')}
 const ball=i=>'[data-pd-ball="'+i+'"]'
 const swing=async(j,slow=false)=>{
  await tap(ball(j))
  if(!reduced&&!slow)await pause(465)
  await tap('#pdHit')
 }
 try{
  if(dir)fs.mkdirSync(dir,{recursive:true})
  await p.goto(url,{timeout:90000});await phase('order')
  await tap('#dnAct');await phase('prep')
  const food=one('#dnPrep button')
  await food.filter({hasText:'蜜桃'}).tap()
  const half=await state()
  await open();await shot('01试学')
  await tap('#pdPlay');await tap('#pdHit');await shot('02先翻面')
  assert.equal((await state()).pound.run.hits[0],0)
  const area=await one(ball(0)).boundingBox()
  const x=area.x+area.width/2,y=area.y+area.height/2
  await p.mouse.move(x+30,y);await p.mouse.down();await p.mouse.move(x-33,y,{steps:5});await p.mouse.up()
  assert.equal((await state()).pound.run.pick,-1,'逆着箭头不会翻面')
  await p.mouse.move(x-33,y);await p.mouse.down();await p.mouse.move(x+30,y,{steps:5});await p.mouse.up()
  await shot('03翻米团')
  assert.equal((await state()).pound.run.pick,0)
  await tap('#pdExit')
  await p.reload({waitUntil:'domcontentloaded'});await phase('prep')
  await open();await tap('#pdPlay')
  await tap('#pdHit');await swing(0)
  await tap('#pdMode');await swing(0,true)
  await wait('#pdPrize');await shot('04试吃')
  const first=await state()
  assert.deepEqual(first.pound.box,[1,0]);assert.equal(first.pound.done,1)
  assert.equal(first.mido.joined,false);assert.deepEqual(first.dining,half.dining)
  if(long){
   for(const [n,round] of ['0000','00000','000花','00111','010101','11000花','10101芝芝','10001花芝','11花000芝','1010101花芝','10100101芝花'].entries()){
    await tap('#pdNext')
    if([3,7,9].includes(n))await shot('双团'+(n+2))
    if(n===3){await tap(ball(1));assert.equal((await state()).pound.run.pick,-1)}
    for(const c of round){
     if(c==='花'||c==='芝'){
      if(n===2){await tap('#pdSesame');await shot('试错粉碟')}
      await tap(c==='花'?'#pdPeanut':'#pdSesame')
     }else await swing(+c,true)
    }
    await wait('#pdPrize')
    assert.equal((await state()).pound.done,n+2,'题号 '+(n+2))
   }
   await shot('05小围裙');await tap('#pdList')
   await tap('#pdApron');assert.equal((await state()).pound.apron,false)
   await tap('#pdApron');assert.equal((await state()).pound.apron,true)
   await tap('[data-pd-round="0"]')
   for(let j=0;j<3;j++)await swing(0,true)
   await tap('#pdBox');await shot('06食盒')
   assert.deepEqual((await state()).pound.box,[1,0])
   await tap('#pdSesame');await tap('[data-pd-cell="6"]');await shot('07入盒确认')
   await tap('#pdCancel')
   assert.deepEqual((await state()).merge,first.merge)
   await tap('[data-pd-cell="6"]');await tap('#pdPack')
   await shot('08今日已做')
   const packed=await state()
   assert.equal(packed.merge.board[6],null);assert.deepEqual(packed.pound.box,[1,1])
   assert.equal(packed.coins,first.coins)
   assert.equal(await one('#pdGrid').count(),0)
  }
  await tap('#pdExit');await phase('prep')
  await food.filter({hasText:'米粉'}).tap()
  await phase('ready');await tap('#dnAct');await phase('bill');await tap('#dnAct');await phase('order')
  assert.equal((await state()).coins-half.coins,18)
  if(long){
   await tap('#dnHome')
   if(await one('#skipLesson').isVisible())await tap('#skipLesson')
   await wait('#cozyDoor')
   await tap('[data-room="0"]');await tap('[data-pick="1"]');await pause(500);await tap('#build')
   await tap('#cozyDoor');await tap('#czInvite');await tap('[data-czinvite="1"]')
   await tap('#czBring');await shot('09茶点')
   await tap('#czSnack');await tap('#czUndoSnack');assert.deepEqual((await state()).pound.box,[1,1])
   await tap('#czSnack');await tap('#czCake1');await shot('10小满吃芝麻')
   const result=await state()
   assert.equal(result.cozyRoom.visits[1],1)
   assert.deepEqual(result.pound.box,[1,0])
   await p.reload({waitUntil:'domcontentloaded'});await phase('order')
   await open();await tap('#pdBasket')
   assert.deepEqual((await state()).pound,result.pound)
  }
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome',reduced?'减少动态':'完整动作','捣糍粑、提前落槌、滑动翻面、半单重开、单手点按、食盒',long?'12 题、围裙、入盒和暖阁请客':'首题')
 }catch(err){
  if(dir)await p.screenshot({path:path.join(dir,'失败位置.png')}).catch(()=>{})
  throw err
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
