// 运行方法同 dining.cjs。使用隔离浏览器，不读玩家的存档。
'use strict'
const assert = require('node:assert/strict')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {chromium, webkit} = require('playwright-core')

async function main() {
  const input = process.argv[2] || path.join(__dirname, '../桃夭/半两米铺.html')
  const url = /^(file:|https?:)/.test(input) ? input : pathToFileURL(path.resolve(input)).href
  const {BROWSER = 'chrome', MOTION, EVIDENCE} = process.env
  const browser = BROWSER === 'webkit' ? await webkit.launch() :
    await chromium.launch(BROWSER === 'chrome' ? {channel:'chrome'} : {})
  try {
    const page = await browser.newPage({
      isMobile:true, hasTouch:true, reducedMotion:MOTION === 'full' ? 'no-preference' : 'reduce',
      viewport:BROWSER === 'webkit' ? {width:320,height:568} : {width:390,height:844}
    })
    page.setDefaultTimeout(9000)
    const errors = []
    page.on('pageerror', e=>errors.push(e.message))
    const capture = name=>EVIDENCE && page.screenshot({path:path.join(EVIDENCE, name+'.png')})
    const tap = selector=>page.locator(selector).tap()
    const phase = name=>page.locator('#dining[data-phase="'+name+'"]').waitFor()
    const seat = (i, name)=>page.locator('[data-seat="'+i+'"][data-phase="'+name+'"]').waitFor()
    const state = ()=>page.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
    async function fixture(save) {
      await page.evaluate(v=>localStorage.setItem('miban-shop.v1',JSON.stringify(v)),save)
      await page.reload({timeout:60000})
    }
    async function special(n) {
      await tap('#dnSignature')
      const dish = '[data-special="'+n+'"]'
      await page.locator(dish).waitFor()
      await tap(dish)
      await page.locator('#dialog[open]').waitFor({state:'hidden'})
      assert.equal((await state()).regulars.special,n)
    }
    async function accept(guest, recipe, matching) {
      await phase('order')
      await tap('#dnAct')
      await phase('prep')
      const {active,seats} = (await state()).dining
      assert.equal(seats[active].guest,guest)
      assert.equal(seats[active].recipe,recipe)
      assert.equal(seats[active].signature,matching)
    }
    const pick = food=>page.locator('#dnPrep button').filter({hasText:food}).tap()
    async function serve() {
      await phase('ready')
      await tap('#dnAct')
    }
    async function pay() {
      await phase('bill')
      await tap('#dnAct')
      await page.locator('#dnAct').evaluate(b=>{for(let i=0;i<4;i++)b.click()})
      await phase('order')
      return state()
    }
    await page.goto(url,{timeout:60000})
    await phase('order')
    const fresh = await state()
    assert.equal(fresh.regulars.special,-1)
    const line = await page.locator('.dnLine').innerText()
    assert.ok(line.trim())
    await tap('#dnSignature')
    await page.locator('[data-special="0"]').waitFor()
    assert.equal(await page.locator('[data-special]:disabled').count(),6)
    await capture('早铺招牌簿')
    await tap('[data-special="0"]')
    await accept(1,0,true)
    await pick('蜜桃')
    // 接单后改挂紫薯糕，不改变小满已选的桃花糕。
    await special(2)
    await tap('#dnPlay')
    await tap('header h1 span')
    await phase('prep')
    await page.reload({timeout:60000})
    await phase('prep')
    const pending = await state()
    assert.equal(pending.regulars.special,2)
    assert.equal(pending.dining.seats[0].recipe,0)
    assert.ok(pending.dining.seats[0].signature)
    assert.ok(await page.locator('#dnPrep button').filter({hasText:'蜜桃'}).isDisabled())
    await pick('米粉')
    await serve()
    await phase('bill')
    assert.equal((await state()).farm.favor[1],0)
    const first = await pay()
    assert.deepEqual(first.regulars.visits,[0,1,0,0])
    assert.deepEqual(first.regulars.stamps,[0,1,0,0])
    assert.deepEqual(first.farm.favor,[0,1,0,0])
    // 下一桌换了客人，点印章册依然先看刚给小满盖的章。
    await phase('order')
    await tap('#dnSignature')
    assert.equal(await page.locator('#spBook.spNews').count(),1)
    await tap('#spBook')
    assert.equal(await page.locator('[data-regular="1"]').getAttribute('aria-pressed'),'true')
    assert.equal(await page.locator('#spBook.spNews').count(),0)
    await capture('小满新章')
    await tap('#spBack')
    await tap('#dnHome')
    await tap('#friends')
    await page.locator('[data-friend="1"]').waitFor()
    assert.match(await page.locator('[data-friend="1"]').innerText(),/♥\s*1\b/)
    await capture('小满好感')
    await tap('#backHome')
    await tap('#restoreYard')
    await phase('order')
    assert.deepEqual((await state()).regulars,first.regulars)

    // 阿笼不喜欢紫薯糕，照原单做青团。普通单只记来访。
    await accept(2,1,false)
    await pick('香米')
    await pick('茶叶')
    await serve()
    const ordinary = await pay()
    assert.deepEqual(ordinary.regulars.visits,[0,1,1,0])
    assert.deepEqual(ordinary.regulars.stamps,first.regulars.stamps)
    assert.deepEqual(ordinary.farm.favor,first.farm.favor)
    for(const id of [3,0]) {
      await accept(id,2,true)
      await pick('米粉')
      await pick('紫薯')
      await serve()
      await pay()
    }
    // 小满再次来店，点相同的招牌。好感增加，食谱章只收一枚。
    await special(0)
    assert.match(await page.innerText('#dnHint'),/小满.*第\s*2\s*次来/)
    assert.notEqual((await page.locator('.dnLine').innerText()).trim(),line.trim())
    await capture('小满回访')
    await accept(1,0,true)
    await pick('蜜桃')
    await pick('米粉')
    await serve()
    const repeat = await pay()
    assert.deepEqual(repeat.regulars.visits,[1,2,1,1])
    assert.deepEqual(repeat.regulars.stamps,[4,1,0,4])
    assert.deepEqual(repeat.farm.favor,[1,2,0,1])
    assert.equal(repeat.dining.served,5)
    assert.equal(repeat.orders,0)

    // 用已过第 5 关的守柜测试档扩建，左右桌先后接不同的招牌。
    await fixture({...repeat,orders:5,mido:{...repeat.mido,joined:true,job:'counter'}})
    await tap('#dnShop')
    await tap('#mdExpand')
    await tap('#mdBack')
    await seat(1,'order')
    await special(3)
    await accept(2,3,true)
    await pick('香米')
    await tap('[data-seat="1"]')
    await special(4)
    await accept(3,4,true)
    await pick('红果')
    await pick('米粉')
    await tap('[data-seat="0"]')
    await pick('鲜虾')
    await serve()
    await tap('[data-seat="1"]')
    await serve()
    await seat(0,'bill')
    await seat(1,'bill')
    await page.reload({timeout:60000})
    await seat(1,'bill')
    await capture('双桌招牌代收')
    await tap('#dnCollect')
    await page.locator('#dnCollect').evaluate(b=>b.click())
    await page.reload({timeout:60000})
    await seat(0,'order')
    await seat(1,'order')
    const together = await state()
    assert.equal(together.dining.served,7)
    assert.deepEqual(together.regulars.visits,[1,2,2,2])
    assert.deepEqual(together.regulars.stamps,[4,1,8,20])
    assert.deepEqual(together.farm.favor,[1,2,1,2])

    // 庭院测试档仅开放全菜单，沿用已取得的印章，实点补齐四封手信。
    await fixture({...together,orders:15,mido:{...together.mido,level:2}})
    const favorites = [[0,2,5],[0,1,6],[1,3,7],[2,4,8]]
    for(let round=0;round<4;round++){
      for(const i of [0,1]){
        await seat(i,'order')
        await tap('[data-seat="'+i+'"]')
        const {dining,regulars} = await state()
        const id = dining.seats[i].guest
        const preferred = favorites[id]
        const k = preferred.find(dish=>!(regulars.stamps[id]&(1<<dish))) ?? preferred[0]
        await special(k)
        await accept(id,k,true)
        const order = await page.innerText('#dnHint')
        const ingredients = await page.locator('#dnPrep button').allTextContents()
        for(const name of ingredients)if(order.includes(name))await pick(name)
        await serve()
      }
      await seat(0,'bill')
      await seat(1,'bill')
      await tap('#dnCollect')
    }
    await seat(1,'order')
    const complete = await state()
    assert.deepEqual(complete.regulars.stamps,[37,67,138,276])
    await tap('#dnSignature')
    await tap('#spBook')
    assert.match(await page.innerText('#spBook'),/12\s*\/\s*12/)
    const letters = new Set()
    for(const i of [0,1,2,3]){
      await tap('[data-regular="'+i+'"]')
      assert.equal(await page.locator('.spGot').count(),3)
      letters.add(await page.innerText('.spLetter p'))
    }
    assert.equal(letters.size,4)
    await capture('十二枚印章')
    await tap('#spMenu')
    await tap('#spClear')
    await page.reload({timeout:60000})
    await phase('order')
    const cleared = await state()
    assert.equal(cleared.regulars.special,-1)
    assert.deepEqual(cleared.regulars.stamps,complete.regulars.stamps)
    assert.deepEqual(cleared.farm.favor,complete.farm.favor)

    // 旧版已备一半的普通单，升级后再挂同一道招牌也不追发好感。
    const legacy = {...fresh,dining:{...fresh.dining,seats:[{
      guest:1,recipe:0,step:2,picked:1,miss:0,wrong:0
    }]}}
    delete legacy.regulars
    await fixture(legacy)
    await phase('prep')
    await special(0)
    await pick('米粉')
    await serve()
    const restored = await pay()
    assert.equal(restored.regulars.visits[1],1)
    assert.equal(restored.regulars.stamps[1],0)
    assert.equal(restored.farm.favor[1],0)
    assert.deepEqual(errors,[])
    console.log(BROWSER,'招牌回归通过，四位街坊、改挂锁单、回访、好感、12 枚章、4 封手信、双桌代收和旧档续单')
  } finally {
    await browser.close()
  }
}
main().catch(e=>{ console.error(e); process.exitCode=1 })
