const run=require('./letters.cjs'),assert=require('node:assert/strict')
const solutions=[[2, 0, 3, 2], [1, 2, 3, 4, 5, 0, 6, 3], [1, 2, 3, 4, 1, 5, 6, 7, 8, 1, 9], [1, 2, 3, 4, 1, 6, 2, 4, 5, 0, 7, 6, 3], [1, 2, 3, 0, 4, 5, 6, 0, 7, 8, 9, 0], [1, 2, 3, 0, 4, 5, 6, 0, 7, 8, 9, 0, 10, 11, 12, 0], [1, 2, 0, 3, 4, 0, 5, 6, 0, 7, 8, 0, 9, 10, 0], [1, 2, 0, 3, 4, 0, 5, 6, 0, 7, 8, 0, 9, 10, 2, 4, 6, 8, 10, 0], [1, 2, 3, 4, 5, 6, 7, 0], [1, 2, 3, 4, 5, 6, 7, 0, 8], [1, 2, 3, 4, 5, 6, 7, 0, 8, 10, 9, 0], [1, 2, 3, 4, 5, 6, 8, 9, 6, 7, 0, 10, 11, 12, 0]]
run(async({page:p,tap,stage,state,snap})=>{
 await tap('#alMail');await snap('沿河信匣');await tap('#acLetter2');await tap('#acPreview');await snap('穿针');await tap('#rBack')
 await tap('#acSew');await tap('[data-pattern="3"]');assert(await p.locator('#ndSave').isDisabled());await tap('#ndBack')
 await tap('#acStart')
 const hole=i=>tap('[data-hole="'+i+'"]')
 for(let n=0;n<12;n++){
  if(n===0){
   await hole(1);await tap('.threadActions button:first-child')
   await hole(1);await tap('#acPause')
   await p.reload({timeout:60000});await stage('order');await tap('#alMail');await tap('#acLetter2');await tap('#acStart')
   assert.equal(await p.locator('.stSewn').count(),1)
  }
  if(n===9){await hole(8);await tap('.threadActions button:first-child')}
  if(n===11)await snap('长耳兔')
  for(const i of solutions[n])await hole(i)
  if(n!==11)await tap('#acContinue')
 }
 await tap('#acSew')
 for(const [place,which] of [[0,1],[2,2],[1,3]]){
  await tap('[data-place="'+place+'"]');await tap('[data-pattern="'+which+'"]');await tap('#ndSave')
 }
 await snap('试穿');await tap('#ndGive');await tap('#ndCancel');assert.equal((await state()).thread.gift,0)
 await tap('#ndGive');await tap('[data-recipient="1"]');await tap('#ndSend');await tap('#ndBack');await tap('#acBack');await tap('#alLater')
 await snap('绣样上桌')
 const now=await state()
 assert.deepEqual(now.thread,{cloth:1,apron:3,frame:2,gift:3,to:1})
 assert.equal(now.stalls.rows[2].n,12)
 now.home.level=1;now.regulars.visits=[1,1,0,0];now.farm.produce.leaf=2
 await p.evaluate(s=>localStorage.setItem('miban-shop.v1',JSON.stringify(s)),now)
 await p.reload({timeout:60000});await stage('order');await tap('#dnHome');await tap('#friends');await tap('#teaParty')
 await tap('[data-pair="0"]');await tap('#startTea');await snap('送绣扣')
 await tap('#ndTea');await p.locator('#savePic:enabled').waitFor();await snap('茶会合照')
 await tap('[data-hang="home"]');await tap('[data-cell="2"]');await snap('家中留影');await tap('#wallDone')
 const old=await state();assert.equal(old.mido.walls.home[2].id,5);assert.equal(old.keepsakes[0].apron,3);assert.equal(old.farm.produce.leaf,0)
 old.thread.apron=0;old.suit=1;old.owned=[0,1]
 await p.evaluate(s=>localStorage.setItem('miban-shop.v1',JSON.stringify(s)),old)
 await p.reload({timeout:60000});await stage('order');await tap('#alMail');await tap('#acLetter2');await tap('#acSew');await tap('#ndPhoto')
 await p.locator('#savePic:enabled').waitFor()
 const s=await state()
 assert.equal(s.keepsakes[0].suit,0);assert.equal(s.mido.walls.home[2].id,5);assert(!s.mido.memories.length)
 console.log('绣坊十二题、拆线续针、三处试穿、撤回、送小满绣扣、茶会拍照挂墙与换装回看通过')
}).catch(e=>{console.error(e);process.exitCode=1})
