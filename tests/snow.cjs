const run=require('./letters.cjs'),assert=require('node:assert/strict')
run(async({page:p,tap,stage,state,snap,food,accept})=>{
 const more=()=>tap('.iceTools button:last-child')
 async function fill(){
  const current=p.locator('.iceNow')
  const [,a,b]=(await current.innerText()).match(/(\d+)\/(\d+)/)
  for(let j=+a;j<+b;j++)await more()
  await tap('.iceNext.iceReady')
 }
 const stall=async()=>{await tap('#alMail');await tap('#acLetter1')}
 await stall();await tap('#acPreview');await snap('冰道试学');await tap('#rBack')
 await tap('#acStart');await more();await more();await tap('#acPause')
 await p.reload({timeout:70000});await stage('order');await stall();await tap('#acStart')
 assert.match(await p.innerText('.iceNow'),/2\/4/)
 await more();await more();await more();await tap('.iceNext');await snap('刮平提示')
 await tap('.iceTools button:first-child');await fill()
 await tap('#acWork');await tap('#acJoin');await snap('冰啵当班');await tap('#acExit')
 await tap('#dialog .close')
 await accept();await tap('#dnAct');await tap('#frGrow');await tap('[data-plot="0"]');await tap('#toOrder')
 const dish=()=>tap('[data-fresh="rice"]')
 await dish();await snap('冰品加菜')
 await tap('#iceHand');await more();await tap('#iceQuit');assert.equal((await state()).farm.produce.rice,3)
 await dish();await tap('#iceAuto');assert.equal((await state()).farm.produce.rice,3);await snap('确认代刨');await tap('#frOK')
 await p.waitForTimeout(400);await snap('端甜米雪');assert.equal((await state()).farm.produce.rice,2)
 await p.reload({timeout:70000});await stage('prep')
 assert.equal((await state()).dining.seats[0].ice,true)
 await tap('#dnAct');await tap('#frOK');assert.equal((await state()).farm.produce.rice,3)
 await tap('#dnAct');await dish();await tap('#iceHand');await fill();await p.waitForSelector('#iceCounter',{state:'hidden'})
 await food('香米');await food('茶叶');await stage('ready');await tap('#dnAct');await stage('bill');await snap('冰品账单');await tap('#dnAct')
 assert.equal((await state()).farm.produce.rice,2);assert.equal((await state()).coins,46)
 await stage('order');await stall()
 for(let n=2;n<=12;n++){
  await tap('[data-ac="'+n+'"]')
  for(let t=0;t<Math.ceil(n/4);t++){
   if(n===10&&t===2)await snap('三色雪山')
   await fill()
  }
  await tap('#acList');assert.equal((await state()).stalls.rows[1].n,n)
 }
 await snap('完成十二杯')
 assert.equal((await state()).coins,46)
 console.log('十二杯、三种配方、冰啵当班、刮平、续局、取消、代刨、读档退回、亲手刨冰结账22文通过')
}).catch(e=>{console.error(e);process.exitCode=1})
