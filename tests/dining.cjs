// 先生成游戏，准备 playwright-core 和 Chrome，运行 node tests/dining.cjs [本地页面或网址]。
// BROWSER=webkit 可测 WebKit，MOTION=full 可保留完整动画，EVIDENCE 指向可选的截图目录。
'use strict'
const assert = require('node:assert/strict')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {chromium, webkit} = require('playwright-core')

async function main() {
  const source = process.argv[2] || path.join(__dirname, '../桃夭/半两米铺.html')
  const url = /^(https?:|file:)/.test(source) ? source : pathToFileURL(path.resolve(source)).href
  const {BROWSER = 'chrome', MOTION, EVIDENCE} = process.env
  const browser = BROWSER === 'webkit' ? await webkit.launch() :
    await chromium.launch(BROWSER === 'chrome' ? {channel:'chrome'} : {})
  try {
    const page = await browser.newPage({
      viewport:BROWSER === 'webkit' ? {width:375, height:667} : {width:390, height:844},
      isMobile:true, hasTouch:true, reducedMotion:MOTION === 'full' ? 'no-preference' : 'reduce'
    })
    page.setDefaultTimeout(8000)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('miban-shop.v1')))
    const tap = selector => page.locator(selector).tap()
    const phase = name => page.locator(`#dining[data-phase="${name}"]`).waitFor()
    const seat = i => `#dining [data-seat="${i}"]`
    const at = (i, name) => page.locator(`${seat(i)}[data-phase="${name}"]`).waitFor()
    const select = async i => {
      await tap(seat(i))
      await page.locator(`${seat(i)}[aria-pressed=true]`).waitFor()
    }
    const capture = name => EVIDENCE && page.screenshot({path:path.join(EVIDENCE, name + '.png')})
    async function checkLayout() {
      const {offset, overflow} = await page.locator('#app').evaluate(el => ({
        offset:el.scrollLeft, overflow:el.scrollWidth - el.clientWidth
      }))
      assert.equal(offset, 0, '打开铺务后主场景不应横向偏移')
      assert.ok(overflow <= 1, '主场景横向超出 ' + overflow + 'px')
    }
    const ingredient = name => page.locator('#dnPrep button').filter({hasText:name})
    async function accept() {
      await phase('order')
      await tap('#dnAct')
      await phase('prep')
      const hint = await page.locator('#dnHint').innerText()
      const labels = (await page.locator('#dnPrep button').allTextContents()).map(x => x.trim())
      const wanted = labels.filter(x => hint.includes(x))
      assert.equal(wanted.length, 2, '食谱要能对应两种可选食材')
      return {wanted, wrong:labels.find(x => !hint.includes(x))}
    }
    async function serve() {
      await phase('ready')
      await tap('#dnAct')
    }

    // 只固定日期，实际流程按正常计时器运行，避免跨午夜时误报。
    await page.clock.setFixedTime(new Date('2026-01-31T12:00:00Z'))
    await page.goto(url, {timeout:60000})
    await phase('order')
    await page.locator('#dining[data-stage="0"]').waitFor()
    await checkLayout()
    const initial = await state()
    assert.equal(initial.dining.served, 0)
    // 全程使用独立空白上下文，不写存档，不跳过开店流程。
    for (let n = 1; n <= 5; n++) {
      const {wanted} = await accept()
      for (const name of wanted) await ingredient(name).tap()
      await serve()
      await phase('bill')
      await tap('#dnAct')
      assert.equal((await state()).dining.served, n)
      if (n === 2) {
        await tap('#dnStars')
        assert.ok(await page.locator('#dnBonus').isDisabled())
        await tap('#dnReturn')
      }
    }
    const left = await accept()
    await ingredient(left.wanted[0]).tap()
    const before = await state()
    assert.equal(before.coins, initial.coins + 90)
    assert.ok(before.dining.seats[0].picked)
    await tap('#dnShop')
    await tap('#mdExpand')
    await tap('#mdBack')
    await page.locator('#dining[data-stage="1"]').waitFor()
    await at(0, 'prep')
    await at(1, 'order')
    await checkLayout()
    const upgraded = await state()
    assert.equal(upgraded.coins, initial.coins)
    assert.deepEqual(upgraded.dining.seats[0], before.dining.seats[0])

    // 右桌拿错一次，再放对一样，确保选料和扣星只记在右桌。
    await select(1)
    const right = await accept()
    await ingredient(right.wrong).tap()
    await ingredient(right.wanted[0]).tap()
    const partial = (await state()).dining
    assert.deepEqual(partial.seats[0], before.dining.seats[0])
    assert.equal(partial.seats[1].miss, 1)
    assert.ok(partial.seats[1].picked)
    assert.notEqual(partial.seats[0].guest, partial.seats[1].guest)
    await capture('双桌备料')
    for (const route of [null, ['#dnPlay', 'header h1 span'], ['#dnHome', '#restoreYard']]) {
      if (route) {
        await tap(route[0])
        await tap(route[1])
      } else await page.reload({timeout:60000})
      await phase('prep')
      await page.locator(`${seat(1)}[aria-pressed=true]`).waitFor()
      assert.deepEqual((await state()).dining.seats, partial.seats)
      assert.ok(await ingredient(right.wanted[0]).isDisabled())
    }

    // 左桌烹饪时给右桌备料。上菜后两桌独立等结账。
    await select(0)
    assert.ok(await ingredient(left.wanted[0]).isDisabled())
    await ingredient(left.wanted[1]).tap()
    await select(1)
    await ingredient(right.wanted[1]).tap()
    await at(0, 'ready')
    await serve()
    await select(0)
    await serve()
    await at(0, 'bill')
    await at(1, 'bill')
    await capture('两桌结账')
    await tap('#dnAct')
    // 同一帧内模拟额外点击，不让测试框架自动等待按钮恢复可用。
    await page.locator('#dnAct').evaluate(b => { for (let i=0; i<4; i++) b.click() })
    await at(1, 'bill')
    const first = await state()
    assert.equal(first.dining.served, 6)
    assert.equal(first.coins, upgraded.coins + 20)
    await page.reload({timeout:60000})
    await at(1, 'bill')
    await select(1)
    await tap('#dnAct')
    await at(0, 'order')
    await at(1, 'order')
    const end = await state()
    assert.equal(end.dining.served, 7)
    assert.equal(end.dining.stars, 20)
    assert.equal(end.dining.income, 128)
    assert.equal(end.coins, upgraded.coins + 38)
    assert.equal(end.orders, initial.orders)
    await tap('#dnLedger')
    await tap('#dnBonus')
    assert.ok(await page.locator('#dnBonus').isDisabled())
    await tap('#dnReturn')
    await page.reload({timeout:60000})
    await phase('order')
    await tap('#dnStars')
    assert.ok(await page.locator('#dnBonus').isDisabled())
    const rewarded = await state()
    assert.equal(rewarded.coins, end.coins + 12)
    assert.equal(rewarded.dining.income, end.dining.income)
    assert.equal(rewarded.dining.perfect, 6)
    await tap('#dnReturn')
    await page.clock.setFixedTime(new Date('2026-02-01T12:00:00Z'))
    await tap('#dnLedger')
    assert.ok(await page.locator('#dnBonus').isDisabled())
    const next = await state()
    assert.equal(next.dining.income, 0)
    assert.equal(next.dining.today, 0)
    assert.equal(next.dining.perfect, 0)
    assert.equal(next.dining.claimed, false)
    assert.equal(next.dining.served, 7)
    assert.equal(next.coins, rewarded.coins)
    assert.deepEqual(next.dining.seats, end.dining.seats)
    // 独立旧档样例。1.23 的右侧座位没有独立订单，升级后只应多进一位客人。
    const legacy = {
      ...next, orders:15,
      mido:{...next.mido, level:2, joined:true, job:'counter'},
      dining:{served:7, stars:20, day:next.dining.day, income:0, today:0,
        recipe:7, step:2, picked:1, miss:0}
    }
    await page.evaluate(v=>localStorage.setItem('miban-shop.v1',JSON.stringify(v)),legacy)
    await page.reload({timeout:60000})
    await at(0,'prep')
    await at(1,'order')
    assert.ok(await ingredient('鲜虾').isDisabled())
    assert.equal((await state()).dining.seats[0].recipe,7)
    await ingredient('鲤鱼').tap()
    await select(1)
    const banquet = await accept()
    for(const name of banquet.wanted)await ingredient(name).tap()
    await serve()
    await select(0)
    await serve()
    await at(0,'bill')
    await at(1,'bill')
    assert.match(await page.locator('#dnCollect').innerText(),/44/)
    await tap('#dnCollect')
    await page.locator('#dnCollect').evaluate(b=>b.click())
    await page.reload({timeout:60000})
    await at(0,'order')
    await at(1,'order')
    const combined = await state()
    assert.equal(combined.coins,legacy.coins+44)
    assert.equal(combined.dining.served,9)
    assert.equal(combined.dining.income,44)
    assert.equal(combined.dining.perfect,2)
    assert.notEqual(combined.dining.seats[0].guest,combined.dining.seats[1].guest)
    await checkLayout()
    console.log(BROWSER, '1.23 旧单升级、庭院双桌、米兜合收 44 文通过')
    assert.deepEqual(errors, [])
    console.log(BROWSER, '堂食回归通过，7 单、20 星、收入 128 文，闯关进度未变')
  } finally {
    await browser.close()
  }
}
main().catch(e => { console.error(e); process.exitCode = 1 })
