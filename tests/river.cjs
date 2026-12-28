const run=require('./letters.cjs'),assert=require('node:assert/strict')
const chart=['3478','121036','5476745','34785','12103678','521036','214763','6785210','3012103678','874125430','143678521','121036303678']
run(async({page:p,tap,stage,state,snap})=>{
 const pier=i=>tap('.rvMap [data-pier="'+i+'"]')
 const before=await state()
 await tap('#alMail');await tap('#acLetter3');await tap('#acDock');await snap('渡口');await tap('#dyTrial');await tap('#acStart')
 await pier(8);assert.match(await p.locator('.rvNote').innerText(),/相通/)
 await pier(7);await tap('.rvBar button:first-child');await pier(3);await tap('#acPause')
 await p.reload({timeout:60000});await stage('order');await tap('#alMail');await tap('#acLetter3');await tap('#acStart')
 for(let i=0;i<12;i++){
  if(i===3||i===11)await snap('航线'+(i+1))
  if(i===8){
   for(const x of '3014')await pier(x)
   assert.match(await p.locator('.rvNote').innerText(),/单向/)
   for(let j=0;j<3;j++)await tap('.rvBar button:first-child')
  }
  for(const x of chart[i].slice(i?0:1))await pier(x)
  await tap('.rvGo')
  if(i!==11)await tap('#acContinue')
 }
 await tap('#acCards')
 for(const k of [2,1,0]){await tap('[data-card="'+k+'"]');await snap('明信片'+k)}
 await tap('#acCardBack');await tap('#acDock');await tap('#dyBack');await tap('#acBack');await tap('#alLater')
 const after=await state();assert.equal(after.stalls.rows[3].n,12)
 for(const k of ['coins','orders','ferry','creel','dining'])assert.deepEqual(after[k],before[k])
 console.log('十二条试航、续接回退、单向闸、三张明信片回看、码头往返不扣货通过')
}).catch(e=>{console.error(e);process.exitCode=1})
