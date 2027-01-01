const {chromium,webkit}=require('playwright-core'),assert=require('assert/strict'),fs=require('fs')
global.window={}
require('../桃夭/百味.js')
require('../桃夭/招牌铺.js');global.shopIdentity=window.shopIdentity
require('../桃夭/晚市.js');global.nightMarket=window.nightMarket
require('../桃夭/招牌.js');global.specials=window.specials
new Function('window',fs.readFileSync(__dirname+'/../桃夭/App/共享/backup.js','utf-8').replace('  const byId = id','  window.decode=decode;const byId = id'))(window)
const decode=state=>window.decode(JSON.stringify({game:'miban-shop',version:1,data:state}))
const target=process.argv[2]||__dirname+'/../桃夭/半两米铺.html'
const url=/^https?:/.test(target)?target:require('url').pathToFileURL(target).href
const folder=process.env.EVIDENCE
if(folder)fs.mkdirSync(folder,{recursive:true})
async function main(kind){
 const b=kind==='webkit'?await webkit.launch():await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({reducedMotion:'reduce',viewport:{width:320,height:568},isMobile:true,hasTouch:true})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(5000)
 const tap=q=>p.tap(q),wait=n=>p.waitForTimeout(n),cap=async name=>{if(!folder)return;await wait(300);await p.screenshot({path:folder+'/'+kind+'-duo-'+name+'.png'})}
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
 const restore=async v=>{await p.evaluate(v=>localStorage['miban-shop.v1']=JSON.stringify(v),v);await p.reload()}
 const phase=v=>p.waitForSelector('#dining[data-phase="'+v+'"]'),act=()=>tap('#dnAct'),seat=i=>tap('#dnSeats button[data-seat="'+i+'"]')
 const pick=k=>tap('[data-fresh="'+k+'"]'),confirm=()=>tap('#frOK'),add=async k=>{await act();await pick(k);await confirm()}
 const prep=name=>tap('#dnPrep button:has-text("'+name+'")')
 await p.goto(url);await phase('order')
 const old=await state();delete old.creel;delete old.dining.seats[0].fresh
 old.found.blue=8;old.fish={total:8,perfectCount:0}
 await restore(decode(old));await phase('order')
 const normal=await state()
 // 口碑不足、未达到宴席目标的存档不能带入锁定外观或冒领记录。
 for(const invalid of [{sign:3},{cloth:-1},{active:1},{counts:[3,0,0]},{claimed:1}]){
  assert.throws(()=>decode({...normal,decor:{...normal.decor,...invalid}}))
 }
 const styled={...normal,dining:{...normal.dining,stars:42},decor:{sign:2,light:3,cloth:1,active:2,counts:[3,1,0],claimed:1}}
 assert.deepEqual(decode(styled).decor,styled.decor)
 assert.equal(normal.found.blue,8);assert.equal(normal.creel.blue,0)
 await act();await phase('prep');await prep('蜜桃')
 await act();assert.ok(await p.isDisabled('#frOK'));await tap('#frGrow')
 assert.match(await p.innerText('#gardenBook'),/小满的桃花糕/)
 await tap('#gardenBook [data-plot].ripe');await tap('#toOrder')
 assert.equal((await state()).dining.seats[0].picked,1)
 await pick('rice');await cap('收菜回铺');await tap('#frBack')
 assert.equal((await state()).farm.produce.rice,3)
 await prep('米粉');await phase('ready');await act();await phase('bill');await act();await phase('order')
 const rich=await state();assert.equal(rich.coins,old.coins+18)
 rich.orders=5;rich.dispatch={sent:[1,2,1,1],pick:0}
 Object.assign(rich.mido,{joined:true,level:1,job:'counter'})
 rich.dining.seats=[{guest:1,recipe:0,step:1,picked:0,miss:0,wrong:0},{guest:2,recipe:3,step:1,picked:0,miss:0,wrong:0}]
 rich.dining.next=3;rich.farm.produce.yam=1;rich.creel.blue=1
 rich.regulars.special=0
 await restore(decode(rich));await phase('order')
 await act();await phase('prep');await add('yam');await prep('蜜桃');await cap('prep')
 await seat(1);await phase('order');await act();await phase('prep');await act();assert.ok(await p.isDisabled('[data-fresh=yam]'))
 await pick('blue');await cap('select');await confirm()
 const pending=await state()
 assert.equal(pending.dining.seats[0].fresh,'yam');assert.equal(pending.dining.seats[1].fresh,'blue')
 assert.equal(pending.dining.seats[0].signature,true)
 assert.equal(pending.creel.blue,0);assert.equal(pending.farm.produce.yam,0)
 for(const [k,value] of [['fresh','rice1'],['fresh',42],['step',1],['step',0]]){
  const invalid=structuredClone(pending);invalid.dining.seats[1][k]=value
  assert.throws(()=>decode(invalid))
 }
 for(const creel of [{foo:1},{pink:-1},{carp:false},{shrimp:'1'}])assert.throws(()=>decode({...pending,creel}))
 await restore(decode(pending));await phase('prep')
 await act();await confirm();assert.equal((await state()).creel.blue,1)
 await add('blue');await prep('香米');await prep('鲜虾');await phase('ready');await cap('ready')
 await act();await phase('bill');await seat(0);await phase('prep')
 assert.equal((await state()).dining.seats[0].picked,1)
 await prep('米粉');await phase('ready');await act();await phase('bill');await cap('bill');assert.match(await p.innerText('#dnHint'),/含加菜 4 文/)
 const bill=await state();assert.equal(bill.coins,rich.coins)
 await restore(decode(bill));await phase('bill')
 assert.equal(await p.textContent('#dnCollect'),'代收 50 文')
 await tap('#dnCollect');await phase('order')
 const paid=await state()
 assert.equal(paid.dining.served,rich.dining.served+2)
 assert.equal(paid.coins,rich.coins+50);assert.equal(paid.creel.blue,0)
 assert.equal(paid.farm.produce.yam,0);assert.equal(paid.found.blue,8)
 assert.equal(paid.regulars.stamps[1],1)
 assert.equal(paid.farm.favor[1],rich.farm.favor[1]+1)
 await restore(decode(paid));await phase('order');assert.equal((await state()).coins,paid.coins)
 await act();await phase('prep');await act();await tap('#frCatch')
 await tap('#cast');await p.waitForSelector('#cast:has-text("提竿")',{timeout:8500});await tap('#cast')
 await p.waitForSelector('#cast:has-text("再一竿")')
 const catchState=await state()
 assert.equal(Object.values(catchState.creel).reduce((a,b)=>a+b,0),1)
 await tap('header h1 span');await pick(Object.keys(catchState.creel).find(k=>catchState.creel[k]))
 assert.match(await p.innerText('#frQuote'),/结账 .6 文/)
 await cap('鱼篓');await confirm();await p.reload();await phase('prep')
 assert.ok((await state()).dining.seats[0].fresh)
 assert.deepEqual(errors,[])
 console.log(kind,'PASS 旧档、免费单、双桌、备料、撤回、重开、备份、代收、招牌印章与好感')
 }finally{await b.close()}
}
main(process.env.BROWSER||'chrome').catch(e=>{console.error(e);process.exitCode=1})
