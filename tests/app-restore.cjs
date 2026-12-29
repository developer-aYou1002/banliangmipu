// 断网模拟 Android 存储桥和 iOS 本地页，走设置面板导出和导入，分享面板用测试替身。
'use strict'
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright-core')
const path=require('node:path')
const toURL=p=>require('url').pathToFileURL(path.resolve(__dirname,'../桃夭',p)).href
const encode=data=>Buffer.from(JSON.stringify({game:'miban-shop',version:1,data}))
async function run(){
 const chrome=await chromium.launch({channel:'chrome',headless:true})
 let wk
 try{
 wk=await webkit.launch({headless:true})
 const pages=[]
 for(let [browser,src] of [[chrome,'App/Android/app/src/main/assets/game.html'],[wk,'App/iOS/Mipu/game.html']]){
  let p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:360,height:740},reducedMotion:'reduce',offline:true})
  if(browser===chrome)await p.addInitScript(()=>{window.MipuNative={readProgress:()=>sessionStorage.slot||null,writeProgress:v=>{sessionStorage.slot=v;return true}}})
  p.setDefaultTimeout(15000)
  await p.goto(toURL(src));await p.waitForSelector('#dining[data-phase=order]')
  let tap=q=>p.tap(q)
  const read=()=>p.evaluate(()=>JSON.parse(window.MipuNative?.readProgress()||localStorage['miban-shop.v1']))
  async function menu(){if(await p.isVisible('#bkImport'))return;await tap('#dnSettings');await tap('#openBackup')}
  async function choose(buf){
   await menu();await p.setInputFiles('#bkFile',{name:'mipu.json',mimeType:'application/json',buffer:buf})
  }
  async function reject(data,why){
   const before=await read()
   await choose(encode(data))
   await p.locator('#bkMessage.bk-error, #bkConfirm').first().waitFor()
   assert.equal(await p.locator('#bkConfirm').count(),0,why+'，不得进入确认覆盖页')
   assert.deepEqual(await read(),before,why+'，不得改写现有进度')
   // 重新打开管理器，下一份坏档必须独立报错。
   await tap('#bkBack');await tap('#openBackup')
  }
  async function load(buf){
   await choose(buf)
   await Promise.all([p.waitForEvent('load'),tap('#bkConfirm')])
   await p.waitForSelector('#dining')
   return read()
  }
  async function dump(){
   await p.evaluate(()=>window.mipuShare=(n,text)=>{window.backup=text;return true})
   await menu();await tap('#bkExport')
   return Buffer.from((await p.evaluate(()=>window.backup)).split(',')[1],'base64')
  }
  pages.push({load,dump,tap,p,read,reject})
 }
 const [android,ios]=pages
 const initial={
  umbrella:{first:-1,start:0,seen:0},
  pound:{done:0,box:[0,0],day:0,slow:false,apron:false,run:null},
  relay:{finished:0,path:[],sent:0},
  rainStall:{practiced:false,day:0,served:0,open:null,book:null},
  rainHome:{done:0,order:[0,1,2],decor:[0,1,2,3],styles:0,favorite:-1,slow:false,marks:false,round:null,photos:[-1,-1],story:null},
  daybook:{tick:0,meals:0,auto:false,met:-1,stamps:0,held:-1,turn:-1},
  stroll:{at:0,tick:-1,pick:0,seed:0,choice:-1,visits:[0,0,0,0],done:0,album:0,first:true},
  cozyRoom:{items:[[0,17,68],[1,22,31],[2,82,67],[3,80,23]],visits:[0,0,0,0],last:[-1,-1,-1,-1],play:[0,0],guest:null},
  merchant:{rank:0,auto:true,who:1,stock:[[],[],[]],xp:[0,0,0,0,0,0],hold:[null,null],net:0,last:null},
  seasons:{stories:[0,0,0,0],achieved:0,wear:-1,played:-1}
 }
 const keys=Object.keys(initial)
 function checkDefaults(s){
  for(const key of keys)assert.deepEqual(s[key],initial[key],'旧档缺少 '+key+' 时应使用初始值')
 }
 // 构造没有印章、鱼篓、分工、晚市、装饰或同桌簿字段的旧档。所有数据来自隔离浏览器。
 const old=await android.read()
 for(const key of ['regulars','market','creel','decor','friendships',...keys])delete old[key]
 delete old.mido.lili
 old.mido.level=1
 const seat=old.dining.seats[0]
 delete seat.fresh;delete seat.signature
 old.dining.next=2
 old.dining.seats.push({...seat,guest:2,recipe:1,step:4})
 const base=await android.load(encode(old))
 checkDefaults(base)
 assert.equal(base.dining.seats[1].step,4)
 assert.equal(base.mido.lili,'rest')
 const emptyPairs=Object.fromEntries(['01','02','03','12','13','23'].map(k=>[k,{talk:0,share:0,dates:0}]))
 assert.deepEqual(base.friendships.pairs,emptyPairs,'旧档不应凭空增加好感')
 assert.deepEqual(base.friendships.line,[])
 assert.equal(base.friendships.meeting.key,'12')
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
 // 两对等约，一对正在赴约。本次聊过也分过，换机重开不能再计一次。
 const queued={talk:2,share:2,dates:0}
 base.friendships={
  pairs:{...emptyPairs,'01':{...queued},'23':{...queued},'12':{talk:3,share:3,dates:1}},
  line:[{key:'23',due:17},{key:'01',due:18}],
  meeting:{key:'12',served:d.served,talk:true,share:true,date:true}
 }
 // 1.45 双桌进度带同桌簿，尚无桃花巷的五项记录。用另一端导入，检查旧关系仍可继续。
 const v145=structuredClone(base)
 for(const k of keys)delete v145[k]
 const legacy=await ios.load(encode(v145))
 checkDefaults(legacy)
 assert.deepEqual(legacy.friendships,base.friendships)
 assert.deepEqual(legacy.dining,d)
 // 时辰、漫游、做客中途、两桌预留料及四季挂件需要原样转移。
 base.daybook={tick:43,meals:2,auto:true,met:42,stamps:15,held:3,turn:14}
 base.stroll={at:2,tick:43,pick:2,seed:5,choice:1,visits:[2,1,1,0],done:5,album:33,first:false}
 Object.assign(base.home,{level:1,owned:[1],invites:3,visited:true})
 base.farm.pet='cat'
 base.cozyRoom={items:[[0,17,68],[1,22,31],[2,82,67],[4,80,23],[8,50,27],[10,51,76]],
  visits:[2,1,0,0],last:[23,42,-1,-1],play:[3,1],guest:{id:1,step:1}}
 const hold=d.seats.map(({guest,recipe},i)=>({guest,recipe,k:i?1:2,who:1,paid:i?4:3,extra:i?11:7}))
 base.merchant={rank:1,auto:true,who:1,stock:[[4,5],[5],[3,2]],xp:[0,3,0,0,0,0],hold,net:11,
  last:{guest:1,recipe:0,k:0,who:1,paid:4,extra:8}}
 base.seasons={stories:[1,2,3,1],achieved:15,wear:4,played:43}
 // 已结过 16 桌。店里留着两桌预留料、雨摊两盒、两面墙的留影和一段还没走完的回家路。
 base.umbrella={first:3,start:1,seen:3}
 base.relay={finished:3,path:[0,1,0],sent:0}
 base.pound={done:12,box:[1,1],day:9,slow:true,apron:true,run:null}
 base.rainStall={practiced:true,day:11,served:16,
  open:{day:11,group:2,pick:1,sample:0,helper:2,step:2,trial:false,send:0},
  book:{day:10,group:0,pick:0,sample:-1,helper:0,step:5,trial:true,send:0}}
 base.rainHome={done:7,order:[2,1,0],decor:[1,3,0,2],styles:1,favorite:3,slow:true,marks:false,round:null,photos:[0,31],story:{path:1,step:2}}
 base.mido.walls.shop[0]={id:13,style:1}
 base.mido.walls.home[0]={id:14,style:2}
 const imported=await android.load(encode(base))
 for(const k of keys)assert.deepEqual(imported[k],base[k],k+' 首次导入有误')
 const one=await ios.load(await android.dump())
 const two=await android.load(await ios.dump())
 for(const obj of [one,two]){
  for(const k of [...keys,'home','friendships','dining','market','creel','decor','regulars','letters','stalls','thread','keepsakes','ferry','dinner','loft','sewing','cook','kiosk','suit','bazaar'])assert.deepEqual(obj[k],base[k])
  assert.deepEqual(obj.mido.walls,base.mido.walls)
  assert.equal(obj.mido.lili,'guard');assert.equal(obj.mido.job,'runner')
 }
 // 每个坏档只改一项，验证导入在覆盖确认前终止，并保留本机进度。
 const cases={
  umbrella:[v=>{v.start=17},v=>{v.first=2}],
  relay:[v=>{v.path[0]=2},v=>{v.finished=2;v.sent=15}],
  pound:[v=>{v.done=10},v=>{v.box[1]=20}],
  rainStall:[v=>{v.day=12},v=>{v.open.step=8},v=>{v.open.day=10},v=>{v.practiced=false;v.book=null}],
  rainHome:[v=>{v.order=[0,0,1]},v=>{v.photos[0]=-1},v=>{v.photos[1]=29},v=>{v.story.step=5}],
  friendships:[
   f=>{delete f.pairs['03']},
   f=>{f.pairs['12'].dates=2},
   f=>{f.line[1].key=f.line[0].key},
   f=>{f.line[0].key='13'},
   f=>{f.meeting.share=1},
   f=>{f.meeting.key='02'}
  ],
  daybook:[b=>{b.meals=3},b=>{b.met=b.tick+1},b=>{b.held=4},b=>{b.stamps=16}],
  stroll:[v=>{v.album=1},v=>{v.done|=8},v=>{v.visits.pop()},v=>{v.seed=6}],
  cozyRoom:[r=>{r.items[2]=[2,18,69]},r=>{r.items[3][0]=0},r=>{r.last[0]=-1},r=>{r.guest.id=3}],
  merchant:[m=>{m.stock[1].push(5)},m=>{m.stock[0][0]=1},m=>{m.net=0},m=>{m.hold[1].k=0},m=>{m.last.extra=999}],
  seasons:[v=>{v.stories[1]=4},v=>{v.stories[2]=0},v=>{v.achieved=14},v=>{v.played=1e9+1}]
 }
 let count=0
 for(const [field,broken] of Object.entries(cases)){
  for(const corrupt of broken){
   const bad=structuredClone(base)
   corrupt(bad[field])
   const why=field+' '+corrupt.toString()
   await android.reject(bad,why)
   await ios.reject(bad,why)
   count++
  }
 }
 console.log('PASS Chrome Android 旧版双桌与 WebKit iOS 1.45 同桌簿导入 → Android → iOS → Android。时辰、漫游、做客、进货、四季、同桌、伞架、食盒、传伞、小摊与听雨廊双向一致，'+count+' 类坏档双端拒绝。营业单、鱼篓、印章、排班、暂停半份晚市单、装饰、绣样、茶会照片墙、试航和在途货物、长桌座次、开窗日账本、街景群像与暂停场景一致')
 }finally{await chrome.close();await wk?.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
