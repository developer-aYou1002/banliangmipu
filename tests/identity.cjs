// node tests/identity.cjs [网页版、App 的 game.html 或试玩网址]。只使用隔离存档。
'use strict'
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')

async function main(){
  const {BROWSER='chrome',MOTION,EVIDENCE}=process.env
  const input=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html')
  const url=/^(file:|https?:)/.test(input)?input:pathToFileURL(path.resolve(input)).href
  const browser=BROWSER==='webkit'?await webkit.launch():await chromium.launch(BROWSER==='chrome'?{channel:'chrome'}:{})
  try{
    const p=await browser.newPage({
      viewport:BROWSER==='webkit'?{width:320,height:568}:{width:390,height:844},
      isMobile:true,hasTouch:true,reducedMotion:MOTION==='full'?'no-preference':'reduce'
    })
    p.setDefaultTimeout(9000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    const tap=q=>p.locator(q).tap()
    const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
    const phase=k=>p.locator('#dining[data-phase="'+k+'"]').waitFor()
    const table=(i,k)=>p.locator('[data-seat="'+i+'"][data-phase="'+k+'"]').waitFor()
    async function capture(name){
      if(!EVIDENCE)return
      await p.waitForTimeout(300)
      await p.screenshot({path:path.join(EVIDENCE,name+'.png')})
    }
    async function reopen(step='order',save){
      if(save)await p.evaluate(s=>localStorage.setItem('miban-shop.v1',JSON.stringify(s)),save)
      await p.reload({timeout:60000})
      await phase(step)
    }
    async function look(part,n){
      await tap('[data-part="'+part+'"]')
      await tap('[data-look="'+n+'"]')
      await checkPart(part,n)
    }
    async function checkPart(part,n){
      const art=p.locator('.dnRoom [data-piece="'+part+'"]')
      assert.equal(await art.count(),n?1:0)
      if(!n)return
      const stage=await p.locator('#dining').getAttribute('data-stage')
      assert.equal(await art.getAttribute('data-style-id'),stage+'/'+n)
      assert.ok(await art.isVisible(),part+' '+n+' 未显示')
    }
    async function dress(){
      await tap('#dnEvents')
      await tap('#dnDress')
      await p.locator('#sdSave').waitFor()
    }
    async function checkStyle(sign,cloth,light){
      const d=(await state()).decor
      assert.deepEqual([d.sign,d.cloth,d.light],[sign,cloth,light])
      for(const [part,n] of Object.entries({sign,cloth,light}))await checkPart(part,n)
    }
    async function menu(){
      await tap('#dnEvents')
      await tap('#dnFeast')
    }
    async function start(id){
      await menu()
      await tap('[data-feast="'+id+'"]')
      assert.equal((await state()).decor.active,id)
    }
    async function check(active,counts,stars){
      const {decor,dining}=await state()
      assert.equal(decor.active,active)
      assert.deepEqual(decor.counts,counts)
      assert.equal(dining.stars,stars)
    }
    async function claim(id,amount){
      const before=await state(),q='[data-prize="'+id+'"]'
      assert.equal(await p.locator('#dnEvents.sdNew').count(),1)
      await menu()
      await p.locator(q).waitFor()
      assert.match(await p.innerText(q),/宴赏/)
      await capture('宴席领奖'+id)
      const btn=await p.locator(q).elementHandle()
      await btn.tap()
      await btn.evaluate(b=>b.click())
      await reopen()
      const paid=await state()
      assert.equal(paid.coins,before.coins+amount)
      assert.equal(paid.decor.claimed,before.decor.claimed|(1<<(id-1)))
      assert.deepEqual(paid.dining,before.dining)
      assert.equal(await p.locator('#dnEvents.sdNew').count(),0)
      await menu()
      assert.equal(await p.locator(q+':enabled').count(),0)
      await tap('#sdReturn')
      assert.equal((await state()).coins,paid.coins)
    }
    const act=()=>tap('#dnAct')
    async function meal({fresh=false,signature,miss=0}={}){
      await phase('order')
      if(signature!==undefined){
        const {active,seats}=(await state()).dining
        const guest=seats[active].guest
        const k=signature?[0,0,1,2][guest]:[1,2,0,0][guest]
        await tap('#dnSignature')
        await tap('[data-special="'+k+'"]')
      }
      await act()
      await phase('prep')
      if(fresh){
        await act()
        await tap('[data-fresh="blue"]')
        await tap('#frOK')
      }
      const {active,seats}=(await state()).dining
      if(signature!==undefined)assert.equal(seats[active].signature,signature)
      const hint=await p.innerText('#dnHint')
      const ingredients=await p.locator('#dnPrep button').allTextContents()
      const right=ingredients.filter(n=>hint.includes(n))
      const wrong=ingredients.filter(n=>!hint.includes(n)).slice(0,miss)
      assert.equal(right.length,2,hint)
      for(const name of [...wrong,...right])await p.locator('#dnPrep button').filter({hasText:name}).tap()
      await phase('ready')
      assert.equal((await state()).dining.seats[active].miss,miss)
      await act()
      await phase('bill')
    }
    async function cash(){
      await act()
      await phase('order')
    }
    async function pair(left,right){
      await tap('[data-seat="0"]')
      await meal(left)
      await tap('[data-seat="1"]')
      await meal(right)
      await table(0,'bill')
      await table(1,'bill')
    }
    async function collect(){
      const before=await state()
      await tap('#dnCollect')
      await p.locator('#dnCollect').evaluate(b=>b.click())
      await table(0,'order')
      await table(1,'order')
      assert.equal((await state()).dining.served,before.dining.served+2)
    }

    await p.goto(url,{timeout:60000})
    await phase('order')
    const legacy=await state()
    delete legacy.decor
    await reopen('order',legacy)
    assert.deepEqual((await state()).decor,{sign:0,cloth:0,light:0,active:0,counts:[0,0,0],claimed:0})
    await menu()
    assert.equal(await p.locator('[data-feast]:enabled').count(),0)
    await reopen()
    await dress()
    await look('sign',1)
    assert.ok(await p.isDisabled('#sdSave'))
    await capture('试摆未解锁')
    await tap('#sdCancel')
    await checkStyle(0,0,0)

    // 从空铺积攒口碑，不直接改口碑、宴席进度、领奖标记。
    await meal()
    await cash()
    await check(0,[0,0,0],3)
    await act()
    await phase('prep')
    await tap('#dnPrep button[data-first]')
    const pending=await state()
    await dress()
    await look('sign',1)
    await look('cloth',1)
    await look('light',2)
    assert.ok(await p.isDisabled('#sdSave'))
    await tap('#sdUndo')
    await tap('#sdSave')
    await reopen('prep')
    await checkStyle(1,1,0)
    assert.deepEqual((await state()).dining,pending.dining)
    assert.equal((await state()).coins,pending.coins)
    await tap('#dnPrep button:not(:disabled):has-text("茶叶")')
    await phase('ready')
    await act()
    await phase('bill')
    await cash()
    await check(0,[0,0,0],6)
    await start(1)
    await meal({miss:1})
    await cash()
    await check(1,[0,0,0],8)
    await meal({miss:2})
    await cash()
    await meal()
    await cash()
    await check(1,[1,0,0],12)
    await dress()
    await look('light',2)
    await tap('#sdSave')
    await checkStyle(1,1,2)
    await meal()
    await start(0)
    await reopen('bill')
    await check(0,[1,0,0],12)
    await start(1)
    await cash()
    await check(1,[2,0,0],15)
    await start(2)

    // 仅补给青鱼和开放双桌代收，保留刚接的单、试摆结果和活动进度。
    const shop=await state()
    shop.creel.blue=4
    shop.orders=5
    Object.assign(shop.mido,{joined:true,level:1,job:'counter'})
    await reopen('order',shop)
    await table(1,'order')
    await checkStyle(1,1,2)
    await meal({fresh:true})
    await start(0)
    await cash()
    await check(0,[2,0,0],18)
    await start(2)
    await pair({fresh:true},{fresh:false})
    await collect()
    await check(2,[2,1,0],24)
    await dress()
    await look('cloth',3)
    await look('sign',2)
    await look('light',3)
    await capture('双桌试摆')
    await tap('#sdSave')
    await reopen()
    await checkStyle(2,3,3)
    await dress()
    await look('light',0)
    await reopen()
    await checkStyle(2,3,3)
    // 两桌都已上菜，再换宴、重开和合收。只计结账时的宴席，达标封顶。
    await pair()
    await start(1)
    await reopen('bill')
    await check(1,[2,1,0],24)
    await capture('合收前换宴')
    await collect()
    await check(0,[3,1,0],30)
    await claim(1,12)
    const beforeDaily=await state()
    await tap('#dnStars')
    await tap('#dnBonus')
    assert.equal((await state()).coins,beforeDaily.coins+12)
    assert.ok(await p.isDisabled('#dnBonus'))
    await tap('#dnReturn')
    await reopen()
    assert.equal((await state()).coins,beforeDaily.coins+12)
    await start(2)
    await pair({fresh:true},{fresh:true})
    await collect()
    await check(0,[3,2,0],36)
    assert.equal((await state()).creel.blue,0)
    await claim(2,18)
    await start(3)
    await pair({signature:false},{signature:true})
    await collect()
    await check(3,[3,2,1],42)
    await pair({signature:true},{signature:true})
    await collect()
    await check(0,[3,2,2],48)
    await claim(3,24)
    await checkStyle(2,3,3)
    assert.equal((await state()).decor.claimed,7)
    assert.deepEqual(errors,[])
    console.log(BROWSER,'我的招牌铺通过，旧档、口碑解锁、试摆撤销与取消、续单、换宴暂停、三宴条件、双桌代收、重开与防重领')
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
