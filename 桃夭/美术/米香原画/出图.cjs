// 在作品目录运行 node 美术/米香原画/出图.cjs，图鉴直接复用游戏分层与动作。
const fs=require('node:fs'),path=require('node:path')
const read=name=>fs.readFileSync(path.resolve(__dirname,'../..',name),'utf8')
const art=['画架','街坊','摆渡','河畔','量窗']
const data=(file,type='webp')=>'data:image/'+type+';base64,'+fs.readFileSync(path.resolve(__dirname,file)).toString('base64')
const images={midou:data('../米兜原画.png','png'),paintedWindow:data('开窗.webp'),paintedGuest:data('堂食.webp')}
const html=`<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<title>半两米铺 · 米香里的街坊</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
${art.map(a=>read(a+'.css')).join('\n')}
*{box-sizing:border-box}
body{margin:0;color:#6a341c;background:#f2d39f;font:500 16px "Songti SC","Noto Serif CJK SC",serif}
main{width:min(100%,920px);margin:auto;container-type:inline-size}
#book{position:relative;isolation:isolate;background:radial-gradient(ellipse at 47% 34%,#fffdf5 32%,#fff3d9 82%,#f9ddb2);padding:0 3cqw 2.6cqw}
#book::before{content:"";position:absolute;inset:1cqw;z-index:-1;outline:.12cqw solid #b06c3e77;border:.43cqw solid #d7a859;border-radius:3cqw;pointer-events:none}
#book::after{content:"";position:absolute;inset:1.95cqw;z-index:-1;border:.1cqw solid #d1a75d94;border-radius:2.3cqw;pointer-events:none}
header{text-align:center;padding:4cqw 0 2.2cqw;line-height:1.16}
h1{font:900 5.25cqw/1.2 "Kaiti SC","STKaiti","KaiTi",serif;letter-spacing:.3cqw;margin:1cqw 0 .2cqw;color:#793a22}
header strong{display:flex;color:#a04a2b;font-size:2.1cqw;letter-spacing:.52cqw;align-items:center;justify-content:center;gap:1.6cqw}
header strong::before,header strong::after{content:"";height:.15cqw;width:11cqw;background:#c58451;box-shadow:0 .36cqw #efcea1}
header i{font-style:normal;color:#dc7e62;display:inline-block;padding:0 1.5cqw;font-size:3cqw;vertical-align:middle}
section{display:flex;justify-content:center;gap:1cqw;position:relative;padding:1.25cqw 0 2.25cqw}
section+section{border-top:1px dashed #c580434f;padding-top:2.2cqw}
button{font:inherit;cursor:pointer;border:0;color:inherit;background:none;padding:0;display:flex;flex-direction:column;align-items:center;width:22cqw;touch-action:manipulation}
button:focus-visible{outline:.35cqw solid #af552c;border-radius:1.5cqw}
button span{display:grid;place-items:center;width:21.5cqw;height:23cqw}
button span>svg{display:block;width:100%;height:100%;pointer-events:none}
button b{font-size:2.62cqw;line-height:1.25;letter-spacing:.15cqw}
button small{font:500 1.76cqw/1.5 "PingFang SC","Microsoft Yahei",sans-serif;letter-spacing:.09cqw;color:#996140}
footer{display:flex;justify-content:center;align-items:center;gap:2cqw;padding:.65cqw 0 1.35cqw;font:500 max(13px,1.7cqw) "PingFang SC",sans-serif;color:#93512d}
footer button{padding:.6em .8em;border-radius:2em;color:white;background:#9e442d;width:auto}
#book>svg{width:15cqw;height:14cqw;position:absolute;top:1.85cqw;left:2cqw;pointer-events:none}
#book>svg+svg{left:auto;right:2cqw;transform:scaleX(-1)}
@media(max-width:600px){
 button b{font-size:3.2cqw}
 button small{font-size:2.4cqw}
 header strong{font-size:3cqw}
 section{padding:3cqw 0}
 footer{flex-wrap:wrap;font-size:12px}
}
</style>
<main>
<div id="book">
<header><strong>半两米铺</strong><h1><i>✿</i>米香里的街坊<i>✿</i></h1></header>
<section></section><section></section><section></section>
<footer>轻点街坊，打声招呼<button id="fest" aria-pressed="false">换上长桌节服</button></footer>
</div>
</main>
<svg aria-hidden="true" width="0" height="0" style="position:absolute"><defs><image id="mdOriginal" width="1254" height="1254"/></defs></svg>
<script>
const ART=${JSON.stringify(images)}
document.getElementById('mdOriginal').setAttribute('href',ART.midou)
;
${art.map(a=>read(a+'.js')).join('\n;')}
;(()=>{
 const bloom=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+Array.from({length:5},(_,j)=>'<ellipse cy="-8" rx="6" ry="8" fill="#ffb89c" stroke="#bc6941" stroke-width="1" transform="rotate('+j*72+')"/>').join('')+'<circle r="5" fill="#ffdf83" stroke="#ae683b"/></g>'
 const branch='<svg viewBox="0 0 145 125" aria-hidden="true"><path d="M0 94Q19 22 133 20M33 48Q49 27 49 0M72 28L111 44" stroke="#a96839" fill="none" stroke-width="5"/><path d="M55 41Q85 41 79 73Q56 78 55 41M103 21Q111 1 139 10Q132 25 103 21M25 63Q22 21 6 38Q2 61 25 63" fill="#96af74" stroke="#836745" stroke-width="2"/>'+bloom(36,49,1.44)+bloom(66,25,1.08)+bloom(109,42,.91)+bloom(17,75,.77)+'</svg>'
 document.getElementById('book').insertAdjacentHTML('afterbegin',branch+branch)
 const info=[
  ['小满','花铺送春',1],['阿笼','摇橹捎糕',2],['桥头阿婆','绣坊穿针',0],['阿翎','飞燕送信',3],
  ['栗栗','提篮验菜',4],['芋圆','荷叶菜摊',1],['冰啵','刨冰小摊',2],['铃枝','绣一枝春',3],
  ['月牙','踮脚买糕','kid'],['浮浮','摆渡送餐',0],['木伯','量窗做柜','wood']
 ]
 let fest=false
 const b=document.getElementById('fest')
 function draw(){
  const rows=document.querySelectorAll('section')
  for(const r of rows)r.replaceChildren()
  info.forEach(([name,line,id],i)=>{
   const el=document.createElement('button')
   const art=i<4?visitorSprites[id]:typeof id==='number'?riverActor(id,{fest}):windowActor(id)
   el.innerHTML='<span>'+art+'</span><b>'+name+'</b><small>'+line+'</small>'
   el.setAttribute('aria-label','和'+name+'打招呼')
   let timer
   el.onclick=()=>{
    clearTimeout(timer)
    el.classList.add('rxHappy')
    timer=setTimeout(()=>el.classList.remove('rxHappy'),1320)
   }
   rows[Math.floor(i/4)].append(el)
  })
 }
 b.onclick=()=>{
  fest=!fest
  b.setAttribute('aria-pressed',fest)
  b.textContent=fest?'换回日常衣裳':'换上长桌节服'
  draw()
 }
 draw()
})()
</script>
</html>`
fs.writeFileSync(path.join(__dirname,'街坊图鉴.html'),html)
