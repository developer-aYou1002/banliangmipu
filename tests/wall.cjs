// 用一张绣坊茶会进度样本和一份全奇遇样本，实际操作两墙、下载与分享，另验证备份。
const assert=require('node:assert/strict'),{chromium,webkit}=require('playwright-core'),fs=require('node:fs')
const Web=process.env.BROWSER==='webkit',dir=process.env.EVIDENCE
if(dir)fs.mkdirSync(dir,{recursive:true})
const url=require('node:url').pathToFileURL(require('node:path').resolve(process.argv[2]||require('node:path').join(__dirname,'../桃夭/半两米铺.html'))).href
async function run(){
 const b=await (Web?webkit.launch():chromium.launch({channel:'chrome'}))
 try{
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:Web?320:390,height:Web?568:844},offline:true,reducedMotion:'reduce',acceptDownloads:true})
 p.setDefaultTimeout(8000)
 const errs=[]
 p.on('pageerror',e=>{errs.push(e.message);console.error(e.stack)})
 const tap=s=>p.locator(s).tap(),ready=()=>p.locator('#savePic:not(:disabled)').waitFor()
 const data=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const shot=async n=>{if(!dir)return;await p.waitForTimeout(260);await p.screenshot({path:dir+'/'+n+'.png'})}
 const load=async()=>{await p.goto(url,{timeout:90000});await p.locator('#dnShop').waitFor()}
 const reload=async s=>{if(s)await p.evaluate(v=>localStorage['miban-shop.v1']=JSON.stringify(v),s);await p.reload({timeout:90000});await p.locator('#dnShop').waitFor()}
 const mount=async (k,n,frame)=>{await tap('[data-hang="'+k+'"]');await tap('[data-style="'+frame+'"]');await tap('[data-cell="'+n+'"]');await ready();const s=await data();assert.deepEqual(s.mido.walls[k][n],{id:5,style:frame})}
 async function exportPicture(name,w,h,file){
  await ready()
  let buf
  if(Web){
   await p.evaluate(()=>{window.captured=[];window.mipuPicture=(name,png,share)=>{window.captured.push({name,png,share});return true}})
   await tap('#savePic');await tap('#sendPic')
   const results=await p.evaluate(()=>window.captured)
   assert.equal(results.length,2)
   assert.deepEqual(results.map(a=>a.share),[false,true])
   assert.equal(results[0].name,'半两米铺-'+name+'.png')
   assert.ok(results[0].png===results[1].png)
   buf=Buffer.from(results[0].png.split(',')[1],'base64')
  }else{
   const wait=p.waitForEvent('download')
   await tap('#savePic')
   const dl=await wait
   assert.equal(dl.suggestedFilename(),'半两米铺-'+name+'.png')
   buf=fs.readFileSync(await dl.path())
   await p.evaluate(()=>Object.defineProperty(navigator,'canShare',{value:()=>false,configurable:true}))
   await tap('#sendPic')
   await p.locator('#picStatus img').waitFor()
   assert.deepEqual(Buffer.from((await p.getAttribute('#picStatus img','src')).split(',')[1],'base64'),buf)
  }
  assert.equal(buf.readUInt32BE(16),w);assert.equal(buf.readUInt32BE(20),h)
  if(dir)fs.writeFileSync(dir+'/'+file+'.png',buf)
  return buf
 }
 try{
 await load()
 const initial=await data()
 initial.stalls.rows[2].n=12
 initial.thread={cloth:1,frame:3,apron:2,gift:3,to:1}
 initial.keepsakes=[{...initial.thread,suit:0,stage:0,guests:[0,1]},null,null,null]
 await reload(initial)
 await tap('#dnShop');await tap('[data-open-wall=shop]');await shot('01-无奇遇进墙')
 assert.equal(await p.locator('.picked b').textContent(),'绣坊茶会')
 await tap('#onePrint');await ready();await shot('02-首张')
 assert.equal(await p.locator('#starPrize').count(),0)
 await exportPicture('绣坊茶会',1080,595,'03-导出原图')
 await mount('shop',0,1)
 await tap('#onePrint')
 await mount('home',5,3)
 await shot('04-小家墙')
 const state=await data()
 assert.deepEqual(state.mido.memories,[])
 assert.ok(!state.owned.includes(30));assert.ok(!state.mido.owned.includes(5))
 await reload()
 await p.evaluate(()=>window.showGathering(5));await ready()
 await tap('[data-hang="shop"]');await ready()
 assert.equal(await p.locator('[data-cell="0"] .wood1').count(),1)
 await shot('05-重开')
 assert.equal(await p.locator('.wallBoard .ndFlower svg').count(),1)
 await exportPicture('米铺照片墙',1536,860,'06-带相框绣扣')
 await tap('#wallDone')
 const mixed=await data()

 Object.assign(mixed,{orders:36,owned:[0,12,2,23,27,30],suit:30})
 Object.assign(mixed.mido,{joined:true,owned:[0,1,2,3,4,5],wear:5,bond:30,memories:[0,1,2,3,4]})
 mixed.mido.walls.shop[4]={id:1,style:2}
 await reload(mixed)
 await tap('#dnShop');await tap('[data-open-wall=shop]')
 assert.equal(await p.locator('[data-print]').count(),6)
 await tap('[data-print="2"]');await tap('#onePrint');await ready();await shot('08-奇遇')
 assert.equal(await p.locator('#starPrize').count(),1)
 await tap('[data-print="5"]');await tap('[data-hang=shop]')
 for(const [id,pos] of [[2,3],[3,1],[4,2],[0,5]]){await tap('[data-print="'+id+'"]');await tap('[data-cell="'+pos+'"]')}
 await shot('09-六格混挂')
 assert.ok(await p.locator('#page').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
 await exportPicture('米铺照片墙',1536,860,'10-整墙')
 await tap('[data-print="0"]');await tap('[data-cell="1"]')
 await tap('#unpin');await tap('[data-print="0"]');await tap('[data-cell="1"]')
 await tap('#wallDone');await reload()
 const final=await data()
 assert.deepEqual(final.mido.walls.shop.map(v=>v.id),[5,0,4,2,1,3])
 assert.deepEqual(final.mido.walls.home[5],{id:5,style:3})
 assert.deepEqual(final.mido.memories,[0,1,2,3,4]);assert.equal(final.mido.wear,5);assert.equal(final.suit,30)
 await tap('#dnShop');await shot('11-铺务重开');await tap('[data-open-wall=shop]');await ready();await shot('12-混墙重开')
 verifyBackup(final)
 assert.deepEqual(errs,[])
 console.log('PASS',Web?'WebKit 手机分享桥替身':'Chrome 下载与分享预览','无奇遇挂新图、两墙、预览、原尺寸导出、分享、绣扣、六格混挂、更换、换位、取下、重开、隐藏套装')
 }catch(e){await shot('failure');throw e}
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})

function verifyBackup(s){
 global.window={}
 require('../桃夭/百味.js')
 require('../桃夭/招牌铺.js');global.shopIdentity=window.shopIdentity
 require('../桃夭/晚市.js');global.nightMarket=window.nightMarket
 require('../桃夭/招牌.js');global.specials=window.specials
 require('../桃夭/绣坊.js')
 new Function('window',fs.readFileSync(__dirname+'/../桃夭/App/共享/backup.js','utf-8').replace('  const byId = id','  window.decode=decode;const byId = id'))(window)
 const decode=state=>window.decode(JSON.stringify({game:'miban-shop',version:1,data:state}))

 const ok=decode(s)
 assert.deepEqual(ok.mido.walls,s.mido.walls)
 assert.deepEqual(ok.keepsakes,s.keepsakes)
 const bad=(name,mutate)=>{
  const obj=structuredClone(s)
  mutate(obj)
  assert.throws(()=>decode(obj),undefined,name)
 }
 bad('非法编号',o=>o.mido.walls.shop[0].id=9)
 bad('缺失相册',o=>delete o.keepsakes)
 bad('未收录',o=>o.keepsakes[0]=null)
 bad('已清除的无效槽',o=>o.keepsakes[0]={})
 bad('未获得的旧合影',o=>o.mido.memories=[1,2,3,4])
 bad('同墙重复',o=>o.mido.walls.shop[1]={id:5,style:1})
 bad('越界相框',o=>o.mido.walls.shop[0].style=4)
 const old=structuredClone(s)
 old.mido.walls.shop[0]=old.mido.walls.home[5]=null
 delete old.keepsakes
 assert.deepEqual(decode(old).mido.walls,old.mido.walls)
 console.log('PASS 校验旧档与新墙、同照跨墙；拒绝假照片、非法槽及重复挂墙')
}
