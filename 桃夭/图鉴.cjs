// 桃夭衣橱。安装 Chrome 与 playwright-core 后运行 node 图鉴.cjs。
// 从本目录的角色.json、美术/suit*.png 读取，不访问外网。
const fs=require('node:fs')
const path=require('node:path')
const {chromium}=require('playwright-core')
const file=(...parts)=>path.join(__dirname,...parts)
const {name,outfits}=JSON.parse(fs.readFileSync(file('角色.json'),'utf8'))
if(!name || !Array.isArray(outfits) || outfits.length<24) throw Error('需要角色名、五套常服、十六套花签和三套游园装。')
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
const badge=['常服','R','SR','SSR','HR','隐藏','游园']
const ink=['#9e6143','#397b65','#446c98','#8d5286','#a96319','#af3b42','#b54522']
const colors=['#ffdfcc','#d9eedb','#d9eaf5','#f1dbf2','#ffe5a4','#ffceb8','#fce6be']
const tier=id=>id<5?0:id<9?1:id<13?2:id<17?3:id<20?4:id<21?5:6
const art=id=>'data:image/png;base64,'+fs.readFileSync(file('美术','suit'+id+'.png')).toString('base64')
const flower = Array.from({length:5},(_,i)=>`<path d="M0 0C-6 1-22-11-15-22Q-8-31 0-25Q11-31 16-21C21-11 9 0 0 0Z" transform="rotate(${i*72})"/>`).join('')
const motif = [
  `<g fill="#f7a599" stroke="#bc594d" stroke-width="1.5">${flower}</g><circle r="7" fill="#ffedbf" stroke="#bc594d" stroke-width="1.5"/>`,
]
const tree=`<g id="tree">
 <path d="M-10 84Q81 84 147 51T237 30M64 76Q108 72 153 108M142 52L155 15" fill="none" stroke="#825338" stroke-width="6" stroke-linecap="round"/>
 <g fill="#78a779"><path d="M122 68Q82 50 78 32Q117 39 122 68M153 101Q173 76 188 84Q176 100 153 101M197 36Q214 5 244 19Q228 35 197 36"/></g>
 ${[[67,83,1.25],[125,65,.91],[158,46,.65],[158,112,.62],[220,33,.6],[104,91,.46]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) scale(${r})">${motif[0]}</g>`).join('')}
 <path d="M218 91Q238 85 240 103Q226 105 218 91M179 145Q195 150 187 161Q174 159 179 145" fill="#f6a695"/>
</g>`
const mural=`<svg class="sky" viewBox="0 0 1500 277" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="water" x2="0" y2="1"><stop stop-color="#94cabb"/><stop offset="1" stop-color="#dcecd9"/></linearGradient>
 <linearGradient id="light" x2="0" y2="1"><stop stop-color="#f5ae76"/><stop offset="1" stop-color="#ffd796"/></linearGradient>
 <g id="hills">
 <path d="M0 135Q32 124 83 149Q128 162 175 129Q233 83 279 126L344 163Q377 166 419 197L544 249H0" fill="#dcead6"/>
 <path d="M0 167Q82 117 164 155T294 161Q358 118 388 165Q413 195 478 208L575 263H0" fill="url(#water)"/>
 <path d="M0 184Q98 142 171 194T314 211Q405 196 538 259H0" fill="#81b8a5"/>
 <path d="M0 204Q89 186 176 219T288 229Q324 214 430 256H0" fill="#508c80"/>
 <path d="M0 233H277M51 214H180M260 238H360M174 216H271M300 190H407M301 197H353" stroke="#fff0c5" stroke-width="3" stroke-linecap="round" opacity=".9"/>
 </g>
 <g id="cloud" fill="none" stroke="#d7a556" stroke-width="3.4" stroke-linecap="round" opacity=".83"><path d="M-60 6H45C64 6 59-9 50-9Q44-8 46-5M-35-3H23C46-3 46-27 31-27C16-28 20-13 29-17M-10-3C-10-12 0-15 6-11M1 15H86"/></g>
 </defs>
 <circle cx="1233" cy="113" r="62" fill="url(#light)"/>
 <use href="#hills"/><use href="#hills" transform="translate(1500 0) scale(-1 1)"/>
 <use href="#cloud" transform="translate(353 99) scale(.96)"/><use href="#cloud" transform="translate(1188 134) scale(-1 1)"/>
 ${tree}
 <use href="#tree" transform="translate(1500 0) scale(-.86 .86)"/>
 </svg>`

const bloom=`<svg viewBox="-35 -35 70 70">${motif[0]}</svg>`
const spark=`<svg class="ornament" viewBox="0 0 70 70">
 <path fill="#d6a14e" d="M38 4C39 25 44 31 61 33C44 35 40 40 38 61C36 40 30 35 14 33C31 31 36 25 38 4Z"/>
 <circle fill="#cf8b47" cx="14" cy="53" r="4"/><circle fill="#e0a84f" cx="57" cy="13" r="3"/></svg>`
function figure(id,hero=false){
 const tierNo=tier(id)
 if(typeof outfits[id]?.[0]!=='string')throw Error('缺少衣装名 '+id)
 const suit=escape(outfits[id][0])
 const title=`<figcaption><b>${badge[tierNo]}</b>${suit}</figcaption>`
 const flair=hero?`<div class="flair">${spark}${spark}</div>`:''
 return `<figure data-id="${id}" style="--accent:${ink[tierNo]};--soft:${colors[tierNo]}">
  <div class="portrait">${flair}<img src="${art(id)}" alt="${suit}"></div>
  ${title}</figure>`
}
const heroes=[21,22,23].map(id=>figure(id,true)).join('')
const rows=Array.from({length:4},(_,r)=>{
  const cards=[5,6,7,8].map(k=>figure(k+r*4)).join('')
  return `<section class="tier" style="--wash:${colors[r+1]}">${cards}</section>`
}).join('')
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
body{--song:"Songti SC","STSong","SimSun",serif;color:#364c3c;font-family:"PingFang SC",sans-serif;font-weight:600}
main{position:relative;overflow:hidden;width:1440px;height:2220px;background:linear-gradient(#fff8df,#fff1d3 14%,#fff6df 34%,#ffecd2 55%,#fff6dd)}
main:after{content:"";position:absolute;inset:15px;border-radius:30px;border:2.5px solid #b98742;outline:2px solid #f4d7a1;outline-offset:5px;pointer-events:none}
.sky{position:absolute;inset:0 0 auto;width:100%}
header{position:relative;height:242px;text-align:center;padding-top:35px}
h1{font:900 116px/1.05 var(--song);color:#275e54;letter-spacing:14px;padding-left:14px;-webkit-text-stroke:1.8px currentColor;text-shadow:0 4px 0 #eed6a3}
.seal{position:absolute;left:995px;top:53px;width:83px;height:83px;font:900 31px/1.07 var(--song);color:#fff7d4;background:#bf5441;padding:8px 5px 5px;border-radius:11px;box-shadow:inset 0 0 0 3px #bf5441,inset 0 0 0 5px #fff0cf;transform:rotate(3deg)}
.sub{display:flex;align-items:center;justify-content:center;gap:20px;font-size:32px;font-weight:600;letter-spacing:4px;color:#885a30;line-height:1.3;margin:12px auto 0}
.sub:before,.sub:after{content:"";height:12px;width:123px;background:radial-gradient(circle at right 7px top 50%,#c79b54 0 5px,transparent 6px),linear-gradient(90deg,transparent,#c79b54) left center/110px 2px no-repeat}
.sub:after{transform:rotate(180deg)}
.heroes,article{position:relative;margin:0 48px;display:grid}
.heroes{height:520px;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
figure{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center}
.portrait{position:relative;display:grid;width:100%;place-items:center}
img{z-index:1;position:relative;display:block;object-fit:contain}
.portrait:after{content:"";position:absolute;bottom:6%;height:5%;width:52%;border-radius:50%;background:#89563127;filter:blur(3px)}
figcaption{display:flex;align-items:center;justify-content:center;gap:11px;white-space:nowrap;color:#493527;font:800 36px/1.26 var(--song);letter-spacing:1px}
b{display:block;font:750 25px/37px "PingFang SC",sans-serif;letter-spacing:.25px;text-align:center;min-width:51px;color:#fffdf2;background:var(--accent);padding:0 10px;border-radius:9px}
figure[data-id="20"] b{background:linear-gradient(115deg,#9f2f46,#bf4e20)}
.heroes figure{border-radius:212px 212px 34px 34px;border:3px solid #c89759;background:linear-gradient(0deg,#fffdf0 16%,var(--soft));box-shadow:0 6px #ebc788,inset 0 0 0 6px #fffdf0}
.heroes figure:before{content:"";position:absolute;inset:15px;border-radius:inherit;border:1.5px solid #dcac6f9c;pointer-events:none}
.heroes figure:first-child{--soft:#d4efe0!important}
.heroes .portrait{height:425px}
.heroes img{width:423px;height:423px}
.heroes figcaption{font-size:44px;gap:14px;margin-top:-2px;margin-bottom:10px}
.heroes b{font-size:29px;padding:0 14px;line-height:44px;border-radius:12px}
.flair{position:absolute;inset:0}
.ornament{position:absolute;width:43px;height:43px;left:13%;top:25%;opacity:.92}
.ornament+.ornament{width:35px;height:35px;left:auto;right:11%;top:38%;transform:scaleX(-1)}
h2{height:105px;display:flex;align-items:center;justify-content:center;font:900 48px/1.2 var(--song);letter-spacing:8px;color:#305f51;gap:19px;padding-top:7px}
h2 svg{width:42px;height:42px}
h2:before,h2:after,footer:before,footer:after{content:"";width:285px;height:2.5px;background:linear-gradient(90deg,transparent,#d5af70)}
h2:after,footer:after{transform:rotate(180deg)}
article{gap:14px}
.tier{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));padding:0 9px;height:310px;border-radius:32px;border:2px solid #d1ad7a;background:linear-gradient(172deg,#fffdf3 8%,#fffdf5 53%,var(--wash) 192%);box-shadow:0 4px #edd09e,inset 0 0 0 4px #fffef7}
.tier figure+figure:after{position:absolute;left:0;height:72%;width:1.5px;background:linear-gradient(transparent,#d6b78788 30%,#d6b78788 70%,transparent);content:""}
.tier .portrait{height:250px}
.tier img{width:250px;height:250px}
.tier .portrait:before{content:"";position:absolute;width:208px;height:208px;border-radius:50%;background:linear-gradient(160deg,var(--soft),#fffcf1);outline:1.5px solid #c794483e;outline-offset:5px}
.tier figcaption{margin-top:-2px;margin-bottom:11px}
footer{height:63px;display:flex;align-items:center;justify-content:center;gap:20px}
footer svg{height:36px;width:36px;margin-top:-4px}
</style></head><body><main>${mural}
<header><h1>${escape(name)}衣橱</h1><div class="seal">半两<br>米铺</div><div class="sub">游园 3 款 · 常服 5 款 · 花签 16 款</div></header>
<div class="heroes">${heroes}</div><h2>${bloom}花签图鉴${bloom}</h2>
<article>${rows}</article><footer>${bloom}</footer></main></body></html>`
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:1440,height:2220},locale:'zh-CN'})
  await p.setContent(html)
  await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...document.images].map(im=>im.decode()))
    if(document.images.length!==19||document.querySelectorAll('article figure').length!==16)throw Error('缺少立绘。')
    for(const el of document.querySelectorAll('figcaption')){
      if(el.scrollWidth>el.parentElement.offsetWidth-12||el.getBoundingClientRect().bottom>window.innerHeight-33)throw Error('名称溢出 '+el.textContent)
    }
  })
  await p.screenshot({path:file('桃夭衣橱.png')})
 }finally{await b.close()}
})()

