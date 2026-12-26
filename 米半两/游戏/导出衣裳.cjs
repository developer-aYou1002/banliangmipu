// node 导出衣裳.cjs 需要 Chrome 和 playwright-core。脚本只读已生成的四季衣裳图集。
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require('playwright-core')
const file = name => path.join(__dirname, '美术', name + '.png')
;(async () => {
  const source = 'data:image/png;base64,' + fs.readFileSync(file('四季衣裳')).toString('base64')
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage()
    const sprites = await page.evaluate(async url => {
      const atlas = new Image()
      atlas.src = url
      await atlas.decode()
      if (atlas.width !== 1254 || atlas.height !== 1254) throw Error('请重新标定四季衣裳图集坐标。')
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 640
      const context = canvas.getContext('2d')
      context.imageSmoothingQuality = 'high'
      return [0, 1, 2, 3].map(i => {
        // 对齐青衫原版约 482 像素的脸宽，双眼中轴 x=320，眼线 y=232，脚底 y=597。
        // 第四张留出仙衣的飘带。四套共用同一导出尺寸和坐标。
        const left = i === 3 ? 40 : 78, width = i === 3 ? 538 : 463
        const sx = (i % 2) * 627 + left, sy = Math.floor(i / 2) * 627 + 20
        const k = 482 / 445
        context.clearRect(0, 0, 640, 640)
        context.drawImage(atlas, sx, sy, width, 563, 320 - (324 - left) * k, 43, width * k, 563)
        return canvas.toDataURL('image/png').split(',')[1]
      })
    }, source)
    sprites.forEach((bytes, index) => fs.writeFileSync(file('suit' + (index + 1)), Buffer.from(bytes, 'base64')))
  } finally { await browser.close() }
})()
