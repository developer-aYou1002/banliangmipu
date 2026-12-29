// node tests/neighbors.cjs [入口 HTML 或网址] [截图目录]
// BROWSER=chrome|webkit，REDUCED=1 测减少动态。只读存档核对订单，全部进度由界面点按取得。
'use strict'
const assert=require('node:assert/strict')
const fs=require('node:fs'), path=require('node:path'), {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')
const {BROWSER='chrome',REDUCED,EVIDENCE}=process.env
const wk=BROWSER==='webkit', reduced=REDUCED==='1'
const [, , file=path.join(__dirname,'../桃夭/半两米铺.html'),out=EVIDENCE]=process.argv
const url=/^https?:|^file:/.test(file)?file:pathToFileURL(path.resolve(file)).href
const dir=out&&path.resolve(out,BROWSER,reduced?'静态':'动画')
const names=['桥头阿婆','小满','阿笼','阿翎']

async function run(){
 const b=await(wk?webkit.launch():chromium.launch({channel:'chrome'}))
 try{
  const p=await b.newPage({viewport:wk?{width:320,height:615}:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:reduced?'reduce':'no-preference'})
  p.setDefaultTimeout(12000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const state=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
  const one=q=>p.locator(q),tap=q=>one(q).tap(),wait=q=>one(q).first().waitFor({state:'attached'})
  const seat=(i,n)=>wait('.dnSeat.side'+i+'[data-phase="'+n+'"]')
  const shot=label=>dir&&p.screenshot({path:path.join(dir,label+'.png')})
  if(dir)fs.mkdirSync(dir,{recursive:true})

  // 从开店直接过五关，一单堂食都不提前结。这样可同时解锁双桌与米兜，且固定首对为小满和阿笼。
  async function unlock(){
   await seat(0,'order')
   await wait('#dining[data-friends=meet] .dnQueue')
   const queue=await one('.dnQueue .peActor').boundingBox()
   const guest=await one('.dnGuest .peActor').boundingBox()
   assert.ok(queue.width>guest.width*.6,'候位街坊被缩成小图标')
   await tap('.dnQueue')
   await wait('#dining[data-friends=chat] .dnChat[data-side="1"]')
   assert.equal((await state()).dining.seats.length,1)
   if(dir){await p.waitForTimeout(340);await shot('候位')}
   await tap('#dnPlay')
   await tap('#skipLesson')
   for(let turn=0;turn<125;turn++){
    await p.waitForFunction(()=>!document.querySelector('#square [aria-busy=true]'))
    if(await one('#dialog[open]').count()){
     if(await one('#retryOrder').count()){await tap('#retryOrder');continue}
     if(await one('#mdMeet').count()){
      for(const q of ['#mdMeet','#mdHire','#mdExpand','#mdBack','header h1 span'])await tap(q)
      await seat(1,'order')
      for(const q of ['#dnShop','#mdCrew','[data-post=runner]','#crApply'])await tap(q)
      assert.equal((await state()).mido.job,'runner')
      return
     }
     await tap('#more')
    }
    await tap('#hint')
    await wait('#square [data-move]')
    // 第一次触碰会移除提示，预先保留两个按钮。
    const pair=await one('#square [data-move]').elementHandles()
    assert.equal(pair.length,2)
    for(const cell of pair)await cell.tap()
   }
   assert.fail('未在限定步数内过五关')
  }
  async function cook(i){
   await tap('[data-seat="'+i+'"]')
   await tap('#dnAct')
   await seat(i,'prep')
   const hint=await one('#dnHint').innerText()
   const items=(await one('#dnPrep button').allTextContents()).map(x=>x.trim()).filter(x=>hint.includes(x))
   assert.equal(items.length,2,hint)
   for(const item of items)await one('#dnPrep button').filter({hasText:item}).tap()
   await seat(i,'ready')
  }
  async function exchange(kind,pair){
   const selector='#dining[data-friends="'+kind+'"] .dnChat'
   const read=async side=>{
    // 点餐到分享相隔两秒，默认 locator 轮询可能跳过只显示一秒的递菜台词。逐帧等候并一次性读取。
    const snapshot=await p.waitForFunction(q=>{
     const el=document.querySelector(q)
     if(!el)return false
     const rc=el.getBoundingClientRect()
     const sample=document.querySelector('.peSample>g')
     return {i:+el.dataset.side,who:el.firstChild.textContent,line:el.lastChild.textContent,
      inside:rc.width>0&&rc.left>=-1&&rc.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+1,
      sample:!!sample&&sample.innerHTML===document.querySelector('[data-social=offer] .peSnack')?.innerHTML,
      roles:[...document.querySelectorAll('.dnSeat')].map(x=>x.dataset.social)}
    },selector+(side==null?'[data-side]':'[data-side="'+side+'"]'))
    const data=await snapshot.jsonValue()
    await snapshot.dispose()
    assert.equal(data.who,pair[data.i])
    assert.ok(data.line&&data.inside,JSON.stringify(data))
    return data
   }
   const first=await read()
   const roles={meet:['tell','listen'],share:['offer','taste'],toast:['offer','clink']}[kind]
   assert.deepEqual([first.roles[first.i],first.roles[1-first.i]],roles)
   if(kind==='share')assert.ok(first.sample,'分给街坊的应是本人点的菜')
   if(dir){await p.waitForTimeout(kind==='meet'?350:530);await shot(pair.join('和')+'-'+kind)}
   const answer=await read(1-first.i)
   assert.notEqual(answer.line,first.line)
   if(kind==='meet')assert.deepEqual([answer.roles[answer.i],answer.roles[first.i]],roles)
   return first.line
  }

  await p.goto(url,{timeout:90000})
  await unlock()
  const seen=new Set(),quotes=new Set()
  // 每次只结指定桌，另一位留下来迎新客。右、左、右、右、左可遍历六种搭配，最后一对双桌联送。
  for(const seats of [[1],[0],[1],[1],[0],[0,1]]){
   await seat(0,'order');await seat(1,'order')
   const before=await state(),pair=before.dining.seats.map(o=>names[o.guest])
   assert.notEqual(pair[0],pair[1])
   seen.add(pair.slice().sort().join('/'))
   quotes.add(await exchange('meet',pair))
   assert.deepEqual((await state()).dining,before.dining)
   for(const i of seats)await cook(i)
   await tap(seats[0]===1?'#dnAct':'#dnRun')
   const kind=seats.length===1?'share':'toast'
   await exchange(kind,pair)
   for(const i of seats)await seat(i,'bill')
   await p.waitForFunction(()=>!document.querySelector('#dining[data-friends=share],#dining[data-friends=toast],.peSample'))
   assert.equal((await state()).coins,before.coins)
   assert.equal((await state()).dining.served,before.dining.served)
   for(const i of seats){await tap('[data-seat="'+i+'"]');await tap('#dnAct')}
   const paid=await state()
   assert.equal(paid.coins,before.coins+20*seats.length)
   assert.equal(paid.dining.served,before.dining.served+seats.length)
   console.log(pair.join('、'),kind,paid.dining.served)
  }
  await seat(0,'order');await seat(1,'order')
  assert.equal(seen.size,6);assert.equal(quotes.size,6)
  assert.deepEqual(errors,[])
  console.log('PASS',BROWSER,reduced?'减少动态':'全动画','候位、五关招募、六组对话、分食、碰爪、七单收款 140 文')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
