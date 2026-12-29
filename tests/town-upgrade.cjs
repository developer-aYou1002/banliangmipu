// node tests/town-upgrade.cjs [终版半两米铺.html] [可选截图目录]
// 从同一来源连续升级。只点界面，用只读的存档快照核对各版。若从仓库外运行，请设置 MIPU_REPO。
// 需要 1.45 至 1.49 的仓库历史。可用 FROM49 覆盖已知的 1.49 提交。
'use strict'
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const {execFileSync}=require('node:child_process'),{once}=require('node:events')
const assert=require('node:assert/strict')
const {chromium,webkit}=require('playwright-core')
const wk=process.env.BROWSER==='webkit'
const root=[process.env.MIPU_REPO,path.resolve(__dirname,'..'),process.cwd(),path.resolve('..')]
 .find(dir=>dir&&fs.existsSync(path.join(dir,'.git'))&&fs.existsSync(path.join(dir,'桃夭/打包.cjs')))
if(!root)throw Error('请从半两米铺仓库根目录运行，或用 MIPU_REPO 指定工作副本')
const out=process.argv[3]||process.env.EVIDENCE
const file='桃夭/半两米铺.html',final=process.argv[2]||path.join(root,file)
const refs=[
 '93d7bb50440b8797c2aec30fbcf1926f561cd466',
 '7303598a2b18d293d35470097e17ed54a42f19ff',
 '4f7229594975d1bc884725c4faeeb4c375d5a18a',
 '5f303a386fe52e59e7909cf67b5a93bc18ddfecb'
]
const from49=process.env.FROM49||'c7444b3b490b86fa1a6017012d8926fdc16f81b9'
assert.match(from49,/^[a-f0-9]{7,40}$/)
refs.push(from49)
const load=ref=>ref?execFileSync('git',['show',ref+':'+file],{cwd:root,maxBuffer:80*1024*1024}):fs.readFileSync(final)
async function run(){
 if(out)fs.mkdirSync(out,{recursive:true})
 let html=load(refs[0])
 const server=http.createServer((req,res)=>{
  if(req.url!=='/banliangmipu/'){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
  res.end(html)
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 const url='http://127.0.0.1:'+server.address().port+'/banliangmipu/'
 let browser,p
 try{
  browser=await (wk?webkit.launch({headless:true}):chromium.launch({headless:true,channel:'chrome'}))
  p=await browser.newPage({viewport:wk?{width:320,height:568}:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:process.env.MOTION==='full'?'no-preference':'reduce'})
  p.setDefaultTimeout(14000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  const one=q=>p.locator(q),tap=q=>one(q).tap(),text=q=>one(q).innerText()
  const phase=n=>one('#dining[data-phase="'+n+'"]').waitFor()
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('miban-shop.v1')))
  const add=n=>one('#dnPrep button').filter({hasText:n}).tap()
  const queued=()=>one('.dnQueue').getAttribute('data-guest')
  const open=async q=>{await tap('#townEntry');if(q)await tap(q)}
  const shot=async title=>{
   if(!out)return
   await p.waitForTimeout(320)
   await p.screenshot({path:path.join(out,title+'.png')})
  }
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000})
  await phase('order')
  await one('.dnChat[data-side="1"]').waitFor()
  await tap('#dnAct');await phase('prep');await add('蜜桃')
  const half=await state(),queue=await queued()
  assert.equal(half.dining.seats[0].guest,1)
  assert.ok(half.dining.seats[0].picked)
  assert.equal(half.dining.served,0)
  assert.equal(queue,'2')
  assert.equal(half.friendships.pairs['12'].talk,1)
  assert.equal(half.daybook,undefined)
  await shot('45-桃花糕只放蜜桃')
  // 每次刷新都在同一个标签、同一个 URL 上，网页自读上一版进度。
  const checkHalf=async label=>{
   await phase('prep')
   assert.equal(p.url(),url)
   const cur=await state()
   for(const key of ['dining','coins','friendships','regulars'])assert.deepEqual(cur[key],half[key],label+' 改变了 '+key)
   assert.equal(await queued(),queue,label+' 抢走已候位的阿笼')
   return cur
  }
  async function upgrade(n){
   const before=await checkHalf('切换前')
   html=load(n===50?null:refs[n-45])
   await p.reload({waitUntil:'domcontentloaded',timeout:90000})
   const upgraded=await checkHalf('1.'+n)
   for(const k of ['daybook','stroll','cozyRoom','merchant','seasons','home','farm']){
    if(before[k]!==undefined)assert.deepEqual(upgraded[k],before[k],'旧版 '+k+' 进度有变化')
   }
   console.log('1.'+n,'已保留半单、铜钱',upgraded.coins,'候位',queue)
   return upgraded
  }
  const a=await upgrade(46)
  assert.equal(a.daybook.tick,0)
  await open();await tap('#townAuto');await tap('#townRest')
  await shot('46-晌午迎客')
  await tap('#townExit')
  const b=await upgrade(47)
  assert.equal(b.daybook.tick,1);assert.equal(b.daybook.auto,true)
  await open('#townStroll');await tap('#swWork')
  const clue=await text('.swPrompt')
  const seq=(await one('[data-card]').allTextContents()).map((word,id)=>[clue.indexOf(word),id])
   .filter(([rank])=>rank>=0).sort(([a],[b])=>a-b)
  assert.equal(seq.length,2,clue)
  for(const [,id] of seq)await tap('[data-card="'+id+'"]')
  await one('.swAgain').waitFor()
  await tap('#swFind');await tap('[data-answer="1"]')
  await shot('47-花铺和偶遇')
  await tap('#swResume');await tap('#swHome')
  const c=await upgrade(48)
  assert.equal(c.stroll.visits[0],1)
  assert.ok(c.stroll.album>0)
  await open('#townHome');await tap('#czPet');await tap('#czCat');await tap('#czPat')
  await tap('#czBack');await tap('#czEdit');await tap('[data-czpick="1"]')
  const area=await one('#czScene').boundingBox()
  await p.touchscreen.tap(area.x+area.width*.48,area.y+area.height*.29)
  await tap('#czSave');await shot('48-橘饼和新花瓶位置')
  await tap('#czExit');await tap('#townExit')
  if(refs[4]){
   await upgrade(49);await open('#townBusiness');await one('#mc').waitFor()
   await shot('49-进货清单');await tap('#mcExit')
  }
  const d=await upgrade(50)
  assert.equal(d.farm.pet,'cat');assert.equal(d.cozyRoom.play[0],1)
  assert.ok(Math.abs(d.cozyRoom.items.find(([id])=>id===1)[1]-48)<2)
  await open('#townBusiness');await one('#mc').waitFor();await tap('#mcExit')
  await open('#townSeasons');await tap('#fcStart')
  const flowers=(await text('#fcPrompt')).split('→').map(s=>s.trim())
  assert.equal(flowers.length,3)
  for(const flower of flowers)await one('[data-piece]').filter({hasText:flower}).tap()
  await tap('[data-ending="0"]')
  await shot('50-春日物语');await tap('#fcExit')
  const spring=await upgrade(50)
  assert.equal(spring.seasons.stories[0],1)
  await add('米粉');await phase('ready');await tap('#dnAct');await phase('bill')
  await shot('50-补米粉结账')
  assert.equal((await state()).coins,half.coins)
  await tap('#dnAct');await phase('order')
  const paid=await state()
  assert.equal(paid.dining.served,1)
  assert.equal(paid.coins,half.coins+18)
  assert.equal(paid.dining.seats[0].guest,+queue)
  assert.equal(paid.friendships.pairs['12'].share,1)
  for(const k of ['stroll','cozyRoom','seasons','farm'])assert.deepEqual(paid[k],spring[k],k+' 收款时出现不相关变化')
  await p.reload({waitUntil:'domcontentloaded',timeout:90000});await phase('order')
  const again=await state()
  assert.equal(again.coins,paid.coins);assert.deepEqual(again.dining,paid.dining)
  await shot('50-阿笼接替未重复收款')
  assert.deepEqual(errors,[])
  console.log('PASS',wk?'WebKit':'Chrome',refs.map(r=>r.slice(0,7)).join(' → '),'→ 1.50，首单跨版备料、时辰、偶遇、花瓶与宠物、过节，原候位接替，结一次 18 文')
 }catch(error){
  if(out&&p)await p.screenshot({path:path.join(out,'失败.png')}).catch(()=>{})
  throw error
 }finally{
  if(browser)await browser.close()
  server.close()
 }
}
run().catch(error=>{console.error(error);process.exitCode=1})
