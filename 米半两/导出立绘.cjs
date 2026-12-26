// 在安装了 Chrome 和 playwright-core 的环境运行 node 导出立绘.cjs
// 切出原画有效范围，按 640 方形画布内的脸部中轴、脚底基线对位。仅做游戏 PNG 格式导出。
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path')
const asset=file=>path.resolve(__dirname,file)
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try {
  const p=await b.newPage()
  const png=await p.evaluate(async src=>{
   const image=new Image()
   image.src=src;await image.decode()
   if(image.width!==1254||image.height!==1254)throw Error('原图尺寸变化，请重新核对导出坐标。')
   const c=document.createElement('canvas')
   c.width=640;c.height=640
   const ctx=c.getContext('2d')
   ctx.imageSmoothingQuality='high'
   // 纵向占 560px，脚底约在 y=600，脸部中线约在 x=320，右腮在画面左侧。
   ctx.drawImage(image,176,140,840,966,56,36,493.04,567)
   return c.toDataURL('image/png').split(',')[1]
  },'data:image/png;base64,'+fs.readFileSync(asset('米半两·稻穗青衫.png')).toString('base64'))
  fs.writeFileSync(asset('米半两·游戏立绘.png'),Buffer.from(png,'base64'))
 } finally {await b.close()}
})()
