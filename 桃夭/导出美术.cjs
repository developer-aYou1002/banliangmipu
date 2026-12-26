// 生成两组有透明留白的棋子、手机图标和嵌入游戏的 WebP。需 Chrome 与 playwright-core。
const fs=require('node:fs'), path=require('node:path'), {chromium}=require('playwright-core')
const file=n=>path.join(__dirname,'美术',n+'.png'), data=n=>'data:image/png;base64,'+fs.readFileSync(file(n)).toString('base64')
const sheets=[
 ['点心与食材','rice peach leaf yam berry bag flour mochi cake',[
  [18,8,416,419],[422,36,803,408],[851,52,1236,403],[10,447,404,828],[419,430,827,815],[830,428,1235,820],[15,834,405,1244],[406,866,818,1221],[823,834,1244,1246]]],
 ['水乡珍藏','carp blue shrimp pink basket steam pole dress book',[
  [20,55,428,378],[432,62,825,376],[848,33,1228,395],[16,424,424,810],[430,408,842,791],[848,411,1242,799],[16,798,411,1223],[420,792,830,1220],[837,805,1238,1242]]]]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage()
  for(const [atlas,keys,boxes] of sheets){
   const result=await p.evaluate(async({src,boxes})=>{
    const im=new Image();im.src=src;await im.decode()
    if(im.width!==1254||im.height!==1254)throw Error('图集尺寸变更，请重新标定')
    return boxes.map(([l,t,r,b])=>{
     const c=document.createElement('canvas');c.width=c.height=240; const ctx=c.getContext('2d')
     const w=r-l,h=b-t,k=231/Math.max(w,h)
     ctx.imageSmoothingQuality='high';ctx.drawImage(im,l,t,w,h,(240-w*k)/2,(240-h*k)/2,w*k,h*k)
     return c.toDataURL().split(',')[1]
    })
   },{src:data(atlas),boxes})
   keys.split(' ').forEach((key,i)=>fs.writeFileSync(file(key),Buffer.from(result[i],'base64')))
  }
  const compressed={}
  const all={...Object.fromEntries([...sheets.flatMap(s=>s[1].split(' ')),...Array.from({length:24},(_,i)=>'suit'+i)].map(k=>[k,k])),lantern:'桃花灯',fair:'花朝游园',orchard:'桃园春风',box:'花签锦匣',theater:'花窗',shop:'春日米铺',lake:'钓鱼潭',ending:'留给你的半块'}
  for(const [key,original] of Object.entries(all)){
   compressed[key]=await p.evaluate(async ({src,key})=>{
    const im=new Image();im.src=src;await im.decode()
    const c=document.createElement('canvas')
    c.width=['box','lantern'].includes(key)?256:['fair','orchard'].includes(key)?980:key==='theater'?900:key==='shop'?1296:key==='lake'?960:im.width;c.height=Math.round(c.width*im.height/im.width)
    const d=c.getContext('2d');d.imageSmoothingQuality='high';d.drawImage(im,0,0,c.width,c.height)
    return c.toDataURL('image/webp',0.936)
   },{src:data(original),key})
  }
  fs.writeFileSync(path.join(__dirname,'美术','游戏图包.json'),JSON.stringify(compressed))
  for(const size of [180,192,512]){
   const icon=await p.evaluate(async ({src,size})=>{
    const im=new Image();im.src=src;await im.decode()
    const c=document.createElement('canvas');c.width=c.height=size
    const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,size)
    g.addColorStop(0,'#fff2c1');g.addColorStop(1,'#f6a95c')
    ctx.fillStyle=g;ctx.fillRect(0,0,size,size)
    ctx.imageSmoothingQuality='high';ctx.drawImage(im,-size*.035,-size*.01,size*1.07,size*1.07)
    return c.toDataURL().split(',')[1]
   },{src:data('suit0'),size})
   fs.writeFileSync(file('icon'+size),Buffer.from(icon,'base64'))
  }
 }finally{await browser.close()}
})()
