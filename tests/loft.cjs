const {chromium,webkit}=require('playwright-core'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict'),p=require('node:path')
const wk=process.env.BROWSER==='webkit'
const run=async(play,opts={})=>{
const width=+process.env.SIZE||(wk?320:390),height=+process.env.HEIGHT||(wk?610:844)
const browser=await (wk?webkit.launch():chromium.launch({channel:'chrome',headless:true}))
const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
const errors=[];page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
page.setDefaultTimeout(7500)
const one=sel=>page.locator(sel),tap=sel=>one(sel).tap(),wait=n=>page.waitForTimeout(n),snap=async(name,delay=315)=>{await wait(delay);if(process.env.EVIDENCE)return page.screenshot({path:p.join(process.env.EVIDENCE,name+'.png')})}
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1'))),reload=async data=>{if(data)await page.evaluate(data=>localStorage.setItem('miban-shop.v1',JSON.stringify(data)),data);await page.reload()}
try{
 await page.goto(pathToFileURL(p.resolve(process.argv[2]||p.join(__dirname,'../桃夭/半两米铺.html'))).href)
 if(opts.level!==undefined){
 const d=await state()
 Object.assign(d,{coins:350,orders:25,sound:false,kiosk:{picked:1,count:3}})
 if(opts.level)d.home={level:opts.level,owned:[0,3,6,9],placed:[0,3,6,9],visited:true,invites:0}
 d.farm.pet=opts.pet||'cat'
 await reload(d)
 }
 const home=async()=>{await tap('#dnHome');if(await one('#skipLesson').isVisible())await tap('#skipLesson')}
 await play({page,tap,one,snap,wait,home,reload,state,assert})
 assert.deepEqual(errors,[])
}catch(e){await snap('error',50);throw e}finally{await browser.close()}
}

const prefix=wk?'w':'c',label=prefix+(process.env.SIZE||(wk?320:390))
run(async({page,tap,one,snap,wait,home,reload,state,assert})=>{
 const doc=async()=>{assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));assert(await page.evaluate(()=>{const p=document.querySelector('#page');return p.clientWidth+1>=p.scrollWidth}))}
 const lf=async(...cmd)=>{for(const act of cmd){
    if(act.startsWith('~'))await snap(label+act.slice(1),320)
    else{await tap('[data-lf="'+act+'"]');await doc()}
 }}
 const enter=async()=>{await home();await tap('#loftLink')}
 const stock=async n=>assert.deepEqual((await state()).loft.stock,n)
 const visit=async(level=2,extra={})=>{const v=await state()
   Object.assign(v.home,{level,visited:true,placed:level?[0,3,6,9]:[-1,-1,-1,-1],owned:level?[0,3,6,9]:[]})
   Object.assign(v,extra)
   await reload(v);await enter()
 }
 await enter()
 await lf('take','~空地','build')
 await tap('#build');await wait(520);await tap('#build')
 assert.equal((await state()).home.level,1)
 await tap('#loftLink');await lf('~一楼','pick0','~播种','sow2')
 const growing=await state()
 assert.equal(growing.loft.beds[0].kind,2)
 await lf('pick0','play','~橘饼','done','nav1','~待建','build')
 await tap('#build');await wait(530);await tap('#build')
 assert.equal((await state()).home.level,2)
 await tap('#loftLink');await lf('pick1','sow1','~两箱')
 const ref=await state()
 await lf('nav1','edit','pickItem0','cell0','cell5','~断路')
 assert(await one('[data-lf=commit]').isEnabled())
 await lf('turn','pickItem1','cell4','pickItem2','cell6','set1','pickItem3','cell7','~封路')
 assert(await one('[data-lf=commit]').isDisabled())
 assert(await one('.lfMove').count()>0)
 await lf('return','cell6','return','set1','pickItem4','cell7','set2','pickItem8','cell3','~绕路','commit')
 const first=(await state()).loft.layouts[0]
 assert.equal(first[5],9);assert.equal(first[6],-1);assert.equal(first[7],4)
 await lf('room1','edit','set2','pickItem6','cell0','set1','pickItem5','cell4','set0','pickItem2','cell10','turn','commit','~暮雨')
 assert.deepEqual((await state()).loft.layouts[0],first)
 await lf('room0','~朝花','edit','cell5','return','cancel','stay','cancel','leave')
 assert.deepEqual((await state()).loft.layouts[0],first)
 await lf('nav2','~街坊','rule','invite0','~量尺','again','seat','invite0','~矮凳','again','invite1','~木伯','use','~试摆','cancel','leave')
 assert.deepEqual((await state()).loft.layouts[0],first)
 const old=await state()
 assert.deepEqual(old.farm,ref.farm);assert.deepEqual(old.route,ref.route);assert.equal(old.coins,ref.coins)
 assert.equal(old.home.invites,ref.home.invites+3)
 old.farm.pet='dog';old.loft.beds.forEach(b=>b.ready=Date.now()-20)
 await reload(old);await enter();await lf('~花开','pick0','~收花')
 await stock([0,0,1])
 await lf('flower2','cancel','flower2','send','~回信','bag','flower2','bag','cancel','pick1','flower1','place','~初摆','back')
 await stock([0,0,0])
 assert.equal((await state()).farm.favor[3],old.farm.favor[3]+1)
 await tap('#restoreYard');await snap(label+'店内')
 await enter(); await lf('nav1','play','~芝麻');await wait(2200);await snap(label+'芝麻叼回');await lf('done','nav0','bag','clear','cancel','pick0','sow0','back')
 assert.equal((await state()).loft.display,-1)
 const save=await state();save.sewing={joined:true}; save.loft.beds[0].ready=Date.now()+1300
 await visit(2,save)
 await wait(2000);await lf('pick0');await stock([1,0,0])
 await lf('cancel','play','~拖垫子','done','back')
 const save2=await state()
 assert.equal(save2.loft.picked,3)
 const malformed=await page.evaluate(()=>window.readLoft({home:{level:2},loft:{layouts:[[3,3,3,4,6,0,1,2,1,5,12,99]],beds:[{kind:'foo',ready:1}],stock:[-1,'100',Infinity]}}))
 assert.deepEqual(malformed.stock,[0,0,0]);assert.deepEqual(malformed.beds,[null,null])
 assert.deepEqual(malformed.layouts[0],Array(12).fill(-1))
 assert.deepEqual(save2.loft.layouts[0],first)
 console.log('通过',label,save2.loft)
},{level:0})
