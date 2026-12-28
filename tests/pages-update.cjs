// 用真实的 1.39 版开启堂食半单，模拟发布中局部文件仍在上一版的情况。
'use strict'
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {chromium,webkit}=require('playwright-core')
const repo=path.resolve(__dirname,'..')
const previous=file=>execFileSync('git',['show','41162df:docs/'+file],{cwd:repo,maxBuffer:40*1024*1024})
const oldPage=previous('index.html'),oldWorker=previous('sw.js')
const files=new Map(['index.html','manifest.webmanifest','icon180.png','icon192.png','icon512.png','sw.js'].map(key=>[key,fs.readFileSync(path.join(repo,'docs',key))]))
const revision=files.get('sw.js').toString().match(/const cacheId = prefix\+'([a-f0-9]+)'/)[1]
async function run(){
 let phase=0,retries=0
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),key=url.pathname.slice(1)||'index.html'
  if(!files.has(key)){res.writeHead(404);res.end();return}
  const versioned=url.searchParams.get('mipu')===revision
  if(versioned&&key==='index.html')retries++
  const file=key==='sw.js'&&!phase?oldWorker:key==='index.html'&&(phase<2||!versioned)?oldPage:files.get(key)
  res.setHeader('cache-control','no-store')
  res.setHeader('content-type',key==='sw.js'?'text/javascript':key==='index.html'?'text/html; charset=utf-8':key.endsWith('.png')?'image/png':'application/manifest+json')
  res.end(file)
 })
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 let browser
 try{
  browser=await(process.env.BROWSER==='webkit'?webkit.launch():chromium.launch({channel:'chrome'}))
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  const base='http://127.0.0.1:'+server.address().port+'/'
  page.setDefaultTimeout(15000)
  await page.goto(base,{timeout:60000})
  const data=()=>page.evaluate(()=>JSON.parse(localStorage['miban-shop.v1']))
  await page.waitForSelector('#dining[data-phase=order]')
  assert.equal((await data()).route.span,280)
  await page.tap('#dnAct')
  await page.tap('#dnPrep button:has-text("蜜桃")')
  const before=await data()
  assert.equal(before.dining.seats[0].picked,1)
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;await caches.open('another-project')})
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
  const update=()=>page.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready
   return new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>reject(Error('没有发现更新')),22000)
    function watch(){
     const candidate=reg.installing
     if(!candidate)return
     function check(){
      if(['redundant','activated'].includes(candidate.state)){
       clearTimeout(timeout);resolve(candidate.state)
      }
     }
     candidate.addEventListener('statechange',check)
     check()
    }
    reg.addEventListener('updatefound',watch,{once:true})
    reg.update().catch(reject)
   })
  })
  phase=1
  assert.equal(await update(),'redundant')
  assert.equal(retries,1)
  const ids=()=>page.evaluate(()=>caches.keys())
  assert((await ids()).some(k=>k.endsWith('ac814d7cb7347c8b')))
  assert(!(await ids()).some(k=>k.endsWith(revision)))
  phase=2
  assert.equal(await update(),'activated')
  assert.equal(retries,2)
  assert((await ids()).includes('another-project'))
  assert(!(await ids()).some(k=>k.endsWith('ac814d7cb7347c8b')))
  assert((await ids()).some(k=>k.endsWith(revision)))
  await page.context().setOffline(true)
  await page.reload({timeout:45000});await page.waitForSelector('#dining[data-phase=prep]')
  assert.equal(page.url(),base)
  const after=await data()
  assert(after.route.span>=300)
  assert.deepEqual(after.dining,before.dining)
  await page.tap('#dnPrep button:has-text("米粉")');await page.waitForSelector('#dining[data-phase=ready]')
  await page.tap('#dnAct');await page.waitForSelector('#dining[data-phase=bill]')
  await page.tap('#dnAct');await page.waitForSelector('#dining[data-phase=order]')
  assert.equal((await data()).dining.served,1)
  console.log('PASS 旧文件拒绝激活，保留 1.39。重取成功后切到',after.route.span,'关，原入口断网补单，保留其他项目缓存')
 }finally{await browser?.close();server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
