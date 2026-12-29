// From the archived standalone game, build two identical self-contained app resources.
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const read = p => fs.readFileSync(path.resolve(__dirname,p),'utf8')
let html = read('../半两米铺.html')
// 教学会调用各玩法的组件。核对打包后的页面和本地模块，避免只更新了提示文字。
const modules = ['画架','摆渡','河畔','量窗','新关','来信','早市','街景','百窗','羊咩','裁衣','花房','笼仔','矮窗','长桌','航线','绣坊','刺绣','雪花','小摊','蒸笼','教学','米铺','match','merge','fish','外送','garden','pairs','catch','bamboo','锦衣阁','街坊','小家','田园','米兜','经营','招牌','自家菜','分工','晚市','铺装','招牌铺','迎客','同桌','约饭','时辰','漫游','暖居','掌柜','四季','借伞','捣糕','传伞','雨摊','听雨']
  .flatMap(name=>[name+'.js',name+'.css']).concat('信物.js','节服.js','赴宴.js','水巷明信片.js','餐点.js','兔兔动作.js','同伴.js','照片墙.js','花签.js','家具.js','农趣图.js')
for (const name of modules) {
  const source = read('../'+name).trim()
  if (!source || !html.includes(source)) throw Error('缺少最新的 '+name+'，请先在游戏目录运行 node 打包.cjs')
}
function edit(needle,value) {
  if (html.split(needle).length !== 2) throw Error('找不到唯一插入点 '+needle)
  html = html.replace(needle, () => value)
}
const policy = "default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'"
edit('<meta charset="UTF-8">','<meta charset="UTF-8">\n<meta http-equiv="Content-Security-Policy" content="'+policy+'">')
edit('localStorage.getItem(STORE)', '(window.mipuStorage || localStorage).getItem(STORE)')
edit('localStorage.setItem(STORE,JSON.stringify(s))', '(window.mipuStorage || localStorage).setItem(STORE,JSON.stringify(s))')
edit('</style>', '\n'+read('共享/backup.css')+'\n</style>')
edit('<script>const ART=', '<script>\n'+read('共享/native.js')+'\n'+read('共享/backup.js')+'\n</script>\n<script>const ART=')
edit("$('#log').onclick=()=>story(true)",`$('#log').onclick=()=>story(true)
 window.mipuBackup({s,popup,heading,main,tool,hide,guide,save,note})`)
edit("$('#settings').onclick=guide",`$('#settings').onclick=guide
window.addEventListener('mipupause',()=>{
 engine?.pause?.()
 if(ac?.state==='running')ac.suspend().catch(()=>{})
})
window.addEventListener('mipusaveerror',()=>note('文件还没准备好，请稍后重试'))
window.mipuBack=()=>{
 if(dialog.open){hide();return true}
 if(mode===6&&!$('.fg-map')){engine.map();return true}
 if(mode!==8){go(8);return true}
 return false
}`)
edit('浏览器限制存档，本次可继续游玩','本机存档受限，请及时导出备份')
edit('进度自动保存在当前浏览器。换设备或清除浏览数据会失去此处存档。','进度自动保存在本机。换机或卸载前，请先导出备份。')
edit('当前浏览器限制本地存储，关闭页面后进度可能丢失。','当前设备限制本地存储，关闭游戏后进度可能丢失。')
for(const target of ['Android/app/src/main/assets/game.html','iOS/Mipu/game.html']){
 const file = path.join(__dirname,target)
 if(process.argv.includes('--check')){
  if(read(target)!==html) throw Error('请先更新应用资源 '+target)
 }else{
  fs.mkdirSync(path.dirname(file),{recursive:true})
  fs.writeFileSync(file,html)
  console.log(target,Buffer.byteLength(html))
 }
}
