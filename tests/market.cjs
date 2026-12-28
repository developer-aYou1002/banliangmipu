// 同 tests/dining.cjs，在隔离浏览器中执行。支持本地离线网页、App 的 game.html 和线上试玩入口。
'use strict'
const assert = require('node:assert/strict')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {chromium,webkit} = require('playwright-core')

async function main(){
  const input=process.argv[2] || path.join(__dirname,'../桃夭/半两米铺.html')
  const url=/^(file:|https?:)/.test(input)?input:pathToFileURL(path.resolve(input)).href
  const {BROWSER='chrome',MOTION,EVIDENCE}=process.env
  const browser=BROWSER==='webkit'?await webkit.launch():await chromium.launch(BROWSER==='chrome'?{channel:'chrome'}:{})
  try{
    const page=await browser.newPage({
      isMobile:true,hasTouch:true,reducedMotion:MOTION==='full'?'no-preference':'reduce',
      viewport:BROWSER==='webkit'?{width:320,height:568}:{width:390,height:844}
    })
    page.setDefaultTimeout(8000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    async function capture(name){
      if(!EVIDENCE)return
      if(MOTION==='full')await page.waitForTimeout(300)
      await page.screenshot({path:path.join(EVIDENCE,name+'.png')})
    }
    const tap=selector=>page.locator(selector).tap()
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
    const phase=name=>page.locator('#dining[data-phase="'+name+'"]').waitFor()
    const market=async mode=>{
      await page.locator('#nmMarket[data-mode="'+mode+'"]').waitFor()
      const fits=await page.locator('#page').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1)
      assert.ok(fits,'晚市应完整显示，状态 '+mode)
    }
    async function enter(mode){
      if(await page.locator('#dnEvents').count())await tap('#dnEvents')
      await tap('#dnMarket')
      await market(mode)
    }
    async function play(){
      await tap('#nmPlay')
      await market('active')
      await page.waitForTimeout(280)
    }
    async function reload(data){
      if(data)await page.evaluate(s=>localStorage.setItem('miban-shop.v1',JSON.stringify(s)),data)
      await page.reload({timeout:60000})
    }
    async function pick(repeat=false){
      const label=await page.locator('#nmOrder .wanted').textContent()
      const btn=page.locator('#nmMenu button').filter({hasText:label})
      await btn.tap()
      if(repeat)await btn.evaluate(el=>el.click())
    }
    async function pause(event){
      if(event)await page.evaluate(name=>window.dispatchEvent(new Event(name)),event)
      else await tap('#nmPause')
      await market('pause')
      const run=(await state()).market.run
      await page.waitForTimeout(400)
      assert.deepEqual((await state()).market.run,run)
      return run
    }
    const finish=async()=>{
      await tap('#nmEnd')
      await tap('#nmConfirm')
      await market('result')
      await page.waitForTimeout(300)
    }

    await page.goto(url,{timeout:60000})
    await phase('order')
    const base=await state()
    // 用已过第 5 关的旧版测试档扩建水巷食堂。先给左桌下一单再开市。
    const legacy={...base,orders:5,coins:300,mido:{...base.mido,level:1,job:'counter',joined:true}}
    delete legacy.market
    await reload(legacy)
    await phase('order')
    await page.locator('[data-seat="1"][data-phase="order"]').waitFor()
    await tap('#dnAct')
    await phase('prep')
    const ingredient=food=>page.locator('#dnPrep button').filter({hasText:food}).tap()
    await ingredient('蜜桃')
    const start=await state()
    assert.equal(start.dining.seats[0].picked,1)
    await enter('intro')
    await capture('灯船开市')
    await play()
    await pick(true)
    await pick()
    await pick()
    await capture('水巷上菜')
    const run=await pause('mipupause')
    assert.equal(run.served,2)
    assert.equal(run.streak,2)
    assert.equal(run.index,1)
    assert.equal(run.score,4)
    await capture('切后台暂停')
    await tap('#nmBack')
    await reload()
    await phase('prep')
    assert.equal(await page.innerText('#dnNight'),'续摊')
    await tap('#dnNight')
    await market('pause')
    assert.equal(await page.locator('.nmResume span').count(),1)
    const resumeDish=await page.innerText('.nmResume span')
    assert.deepEqual((await state()).market.run,run)
    await play()
    assert.equal(await page.locator('#nmOrder .packed').count(),1)
    assert.equal(await page.innerText('#nmOrder .wanted'),resumeDish)
    await pick()
    assert.equal((await state()).market.run.score,7)
    await capture('连上三位')
    // 刻意选错时避开刚交菜后的同菜连点保护。
    await page.waitForTimeout(260)
    const wanted=await page.locator('#nmOrder .wanted').textContent()
    const names=await page.locator('#nmMenu button').allTextContents()
    await page.locator('#nmMenu button').nth(names.findIndex(t=>t!==wanted)).tap()
    assert.equal((await state()).market.run.streak,0)
    assert.match(await page.innerText('#nmNote'),/点错/)
    await pause('blur')
    await tap('#nmEnd')
    await tap('#nmCancel')
    await finish()
    const first=await state()
    assert.equal(first.coins,start.coins+7)
    assert.equal(first.market.best,7)
    assert.equal(first.market.run,null)
    assert.deepEqual(first.dining,start.dining)
    await capture('提前收摊')

    await tap('#nmAgain')
    await play()
    for(let i=0;i<17;i++)await pick()
    await market('result')
    const full=await state()
    assert.equal(full.coins,start.coins+26)
    assert.equal(full.market.best,26)
    assert.equal(full.market.run,null)
    assert.match(await page.innerText('.nmPrize'),/19\s*文/)
    await page.waitForTimeout(300)
    await capture('八客补差')
    // 重开不重复结账。特意等待第一位耗完耐心，检查队列前进。
    await tap('#nmAgain')
    await play()
    const seed=await pause()
    const near={...seed,elapsed:6100,spent:6100}
    await reload({...full,market:{...full.market,run:near}})
    await phase('prep')
    await enter('pause')
    await play()
    await page.locator('#nmWho').filter({hasText:'第 2'}).waitFor()
    assert.equal((await state()).market.run.served,0)
    await pick()
    await pause()
    await tap('#nmEnd')
    assert.match(await page.innerText('#nmConfirm'),/无差额/)
    await tap('#nmConfirm')
    await market('result')
    assert.equal((await state()).coins,full.coins)
    // 旧日记录重置，最后一秒自然收摊。
    const late={...seed,elapsed:28600,next:6,spent:500,served:2,score:4}
    await reload({...full,market:{day:20000101,best:26,run:late}})
    await phase('prep')
    await enter('pause')
    await play()
    await market('result')
    await page.waitForTimeout(300)
    await tap('#nmBack')
    await reload()
    await phase('prep')
    const renewed=await state()
    assert.equal(renewed.market.best,4)
    assert.equal(renewed.market.run,null)
    assert.equal(renewed.coins,full.coins+4)
    assert.deepEqual(renewed.dining,start.dining)
    assert.deepEqual(renewed.regulars,start.regulars)
    await ingredient('米粉')
    await phase('ready')
    await tap('#dnAct')
    await phase('bill')
    await tap('#dnAct')
    const paid=await state()
    assert.equal(paid.dining.served,start.dining.served+1)
    assert.equal(paid.dining.stars,start.dining.stars+3)
    assert.equal(paid.coins,renewed.coins+20)
    assert.deepEqual(errors,[])
    console.log(BROWSER,'水巷晚市通过，双桌保留、排队、连上、误触、暂停续单、耐心、提前收摊、每日补差与次日重置')
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
