// 断网模拟 Android 存储桥和 iOS 本地页，走设置面板导出和导入，分享面板用测试替身。
'use strict'
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright-core')
const path=require('node:path')
const toURL=p=>require('url').pathToFileURL(path.resolve(__dirname,'../桃夭',p)).href
async function run(){
 const chrome=await chromium.launch({channel:'chrome'}),wk=await webkit.launch()
 try{
 const pages=[]
 for(let [browser,src] of [[chrome,'App/Android/app/src/main/assets/game.html'],[wk,'App/iOS/Mipu/game.html']]){
  let p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:360,height:740},reducedMotion:'reduce',offline:true})
  if(browser===chrome)await p.addInitScript(()=>{window.MipuNative={readProgress:()=>sessionStorage.slot||null,writeProgress:v=>{sessionStorage.slot=v;return true}}})
  p.setDefaultTimeout(8000)
  await p.goto(toURL(src));await p.waitForSelector('#dining[data-phase=order]')
  let tap=q=>p.tap(q)
  const read=()=>p.evaluate(()=>JSON.parse(window.MipuNative?.readProgress()||localStorage['miban-shop.v1']))
  async function menu(){if(await p.isVisible('#bkImport'))return;await tap('#dnSettings');await tap('#openBackup')}
  async function load(buf){
   await menu();await p.setInputFiles('#bkFile',{name:'mipu.json',mimeType:'application/json',buffer:buf})
   await Promise.all([p.waitForEvent('load'),tap('#bkConfirm')])
   await p.waitForSelector('#dining')
   return read()
  }
  async function dump(){
   await p.evaluate(()=>window.mipuShare=(n,text)=>{window.backup=text;return true})
   await menu();await tap('#bkExport')
   return Buffer.from((await p.evaluate(()=>window.backup)).split(',')[1],'base64')
  }
  pages.push({load,dump,tap,p,read})
 }
 const [android,ios]=pages
 // 构造没有印章、鱼篓、分工、晚市或装饰字段的旧档。所有数据来自隔离浏览器。
 const old=await android.read()
 for(const key of ['regulars','market','creel','decor'])delete old[key]
 delete old.mido.lili
 old.mido.level=1
 const seat=old.dining.seats[0]
 delete seat.fresh;delete seat.signature
 old.dining.next=2
 old.dining.seats.push({...seat,guest:2,recipe:1,step:4})
 const base=await android.load(Buffer.from(JSON.stringify({game:'miban-shop',version:1,data:old})))
 assert.equal(base.dining.seats[1].step,4)
 assert.equal(base.mido.lili,'rest')
 Object.assign(base,{ferry:{spot:2,path:[6,3,4],found:[1,1,1,1],tank:[1,0,1,1],box:true,armed:false,order:'pair',cargo:'reed',nonce:3,sailing:true,sent:1,released:0}})
 Object.assign(base.stalls.rows[3],{n:3,lv:4,seed:{path:[6,3]}})
 const d=base.dining
 Object.assign(d,{stars:39,served:16});base.orders=5;base.dispatch={sent:[1,2,1,1],pick:0};Object.assign(base.mido,{joined:true,job:'runner',lili:'guard'})
 Object.assign(base,{decor:{sign:2,cloth:1,light:3,active:2,counts:[3,1,0],claimed:1},creel:{carp:2,blue:1,pink:1,shrimp:0},market:{day:20261228,best:7,run:{seed:123,next:2,served:2,streak:2,score:4,index:1,spent:500,elapsed:3000}}})
 Object.assign(base.letters,{done:3,seen:true,sign:false})
 Object.assign(base.stalls.rows[0],{n:6,lv:7,joined:true,seed:{pos:[0,1,3,7,8]}})
 Object.assign(base.stalls.rows[1],{n:5,lv:6,joined:true,seed:{height:3,index:0}})
 Object.assign(base.dining.seats[0],{fresh:'rice',ice:true,step:2})
 Object.assign(base.stalls.rows[2],{n:10,lv:11,seed:{line:[0,1,2]}})
 Object.assign(base.thread,{cloth:1,frame:2,to:1,gift:1})
 base.keepsakes[0]={...base.thread,suit:0,stage:1,guests:[0,1]}
 base.mido.walls.home[2]={id:5,style:1}
 const party={stage:1,mouse:0,night:false,all:false,food:[3,1,0],seats:[0,2,1],team:[1,2],fest:[0,0],decor:{sign:2,cloth:1,light:3},suit:0,...base.thread}
 Object.assign(base.dinner,{step:6,receipt:15,tasks:[0,1,2],subs:[2],food:[3,1,0],seats:[0,2,1],team:[1,2],party,round:1})
 base.keepsakes[1]={...party,guests:[2,0]}
 base.mido.walls.shop[3]={id:6,style:3}
 base.stalls.plot=1;base.stalls.crop=2
 Object.assign(base.kiosk,{picked:1,active:3,phase:1,count:4,measure:true,id:6})
 Object.assign(base.cook,{stars:9,joined:true,on:true,tray:true,display:2})
 Object.assign(base.loft,{opened:true,picked:3,stock:[1,0,1],invited:3})
 base.owned.push(31);base.suit=31
 Object.assign(base.sewing,{joined:true,dye:8,seen:7,suit:31,apron:base.thread.apron,sheep:true})
 base.sewing.home.tint=3
 base.bazaar={won:7,street:false,rounds:3,run:{t:2,team:[2,5],main:1,sales:[{i:2,kind:1}],look:null},
  last:{t:0,team:[],main:0,sales:[{i:0,kind:0},{i:2,kind:2},{i:1,kind:1}],look:null}}
 base.mido.walls.home[5]={id:12,style:2}
 base.mido.walls.shop[1]={id:10,style:3}
 await android.load(Buffer.from(JSON.stringify({game:'miban-shop',version:1,data:base})))
 const one=await ios.load(await android.dump())
 const two=await android.load(await ios.dump())
 for(const obj of [one,two]){
  for(const k of ['dining','market','creel','decor','regulars','letters','stalls','thread','keepsakes','ferry','dinner','loft','sewing','cook','kiosk','suit','bazaar'])assert.deepEqual(obj[k],base[k])
  assert.deepEqual(obj.mido.walls,base.mido.walls)
  assert.equal(obj.mido.lili,'guard');assert.equal(obj.mido.job,'runner')
 }
 console.log('PASS Chrome Android 旧版双桌导入 → WebKit iOS → Chrome Android 备份，断网；营业单、鱼篓、印章、排班、暂停半份晚市单、装饰、绣样、茶会照片墙、试航和在途货物、长桌座次、开窗日账本、街景群像与暂停场景一致')
 }finally{await chrome.close();await wk.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
