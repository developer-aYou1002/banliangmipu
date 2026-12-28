// 新档从堂食第一桌开始，旧档从原有店铺和闯关进度升级。
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium,webkit}=require('playwright-core')
async function run(test){
 const w=process.env.BROWSER==='webkit',browser=await(w?webkit.launch():chromium.launch({channel:'chrome'}))
 try{
 const page=await browser.newPage({viewport:{width:w?320:390,height:w?615:844},hasTouch:true,isMobile:true,reducedMotion:process.env.FULL?'no-preference':'reduce'})
 const errors=[]
 page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 page.setDefaultTimeout(4900)
 const source=process.argv[2]||path.join(__dirname,'../桃夭/半两米铺.html')
 const tap=q=>page.locator(q).tap(),state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
 const snap=async name=>{if(process.env.EVIDENCE)await page.screenshot({path:path.join(process.env.EVIDENCE,name+'.png')})}
 const stage=id=>page.locator('#dining[data-phase="'+id+'"]').waitFor()
 const accept=async()=>{await stage('order');await tap('#dnAct');await stage('prep')}
 const food=txt=>page.locator('#dnPrep button').filter({hasText:txt}).tap()
 const sell=async()=>{await accept();await food('蜜桃');await food('米粉');await stage('ready');await tap('#dnAct');await stage('bill');await tap('#dnAct')}
 await page.goto(/^(http|file)/.test(source)?source:pathToFileURL(path.resolve(source)).href,{timeout:75000})
 await stage('order')
 const env={page,tap,state,snap,stage,accept,food,sell}
 if(test){await sell();await stage('order'); await test(env);assert.deepEqual(errors,[]);return}
 assert(!await page.locator('#alMail').isVisible())
 await sell();await stage('order');await snap('窗边来信')
 await accept();await food('香米')
 const before=await state()
 await tap('#alMail');await snap('浮浮来信')
 await tap('#alTry');await snap('试学')
 await tap('#rBoard [data-i="17"]');await tap('#rBoard [data-i="22"]')
 await page.locator('.rResult').waitFor();await tap('#rBack')
 await tap('#alWindow');await tap('[data-alfood="0"]');await tap('#alPause')
 await page.reload({timeout:60000});await stage('prep');await tap('#alMail');await snap('续做青团')
 assert(await page.locator('[data-alfood="0"]').isDisabled())
 await tap('[data-alfood="2"]');await tap('[data-alfood="1"]');await tap('#alSend')
 await page.waitForTimeout(1500);await snap('窗边青团');await tap('#alLeave')
 await tap('#alMail');await snap('阿笼回信');await tap('#alShelf');await tap('#alReplay1');await tap('[data-alfood="1"]');await tap('[data-alfood="0"]');await tap('#alSend')
 await page.waitForTimeout(1550);await snap('送到船头');await tap('#alAnswer');await tap('#alReturn')
 const after=await state()
 assert.equal(after.letters.done,3)
 for(const key of ['coins','orders','dining','farm','match'])assert.deepEqual(after[key],before[key])
 await tap('#alMail');await tap('#alSignToggle');await tap('#alBack')
 assert(!await page.locator('#alSign').isVisible())
 await food('茶叶');await stage('ready');await tap('#dnAct');await stage('bill');await tap('#dnAct')
 assert.equal((await state()).dining.served,2)
 assert.deepEqual(errors,[])
 console.log('来信双线，半单续做，回信、牌子及原桌结账通过',after.letters)
 }finally{await browser.close()}
}
module.exports=run
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
