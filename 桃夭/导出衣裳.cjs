// node 导出衣裳.cjs，需 Chrome 和 playwright-core。按固定的服装编号拆图。
// 同一图集中格子的顺序不会影响游戏存档。图集供制作使用，运行时仅读取单张立绘。
const fs=require('node:fs'), path=require('node:path'), {chromium}=require('playwright-core')
const file=n=>path.join(__dirname,n+'.png')
const sheets=[
 ['配角/初见',3,2,[null,null,0,null,null,4],12],
 ['配角/市集',3,2,[null,null,1,null,null,7],12],
 ['配角/江湖',3,2,[null,null,9,null,null,13],12],
 ['配角/绮梦',3,2,[null,null,19,null,null,20],12],
 ['美术/桃夭日常',3,3,[2,3,5,6,8,10,11,12,14],75],
 ['美术/桃夭华裳',2,2,[15,16,17,18],199],
 ['美术/游园新装',2,2,[21,22,23,24],55]
]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const p=await browser.newPage(),seen=new Set()
  for(const [name,cols,rows,ids,cutoff] of sheets){
   const pieces=await p.evaluate(async({src,cols,rows,ids,cutoff})=>{
    const im=new Image();im.src=src;await im.decode()
    const w=im.width/cols,h=im.height/rows
    if(w!==h||!Number.isInteger(w))throw Error('需要等分方格的图集')
    const cell=document.createElement('canvas'),out=document.createElement('canvas')
    cell.width=w;cell.height=h;out.width=out.height=640
    const c=cell.getContext('2d',{willReadFrequently:true}),d=out.getContext('2d')
    d.imageSmoothingQuality='high'
    return ids.flatMap((id,i)=>{
     if(id===null)return []
     c.clearRect(0,0,w,h)
     c.drawImage(im,-(i%cols)*w,-Math.floor(i/cols)*h)
     const raw=c.getImageData(0,0,w,h),pix=raw.data
     let l=w,t=h,r=0,b=0
     for(let a=3;a<pix.length;a+=4){
      // 图集的半透明底雾不参与单元边界计算，保留轮廓的抗锯齿。
      const alpha=pix[a]=Math.max(0,Math.min(255,(pix[a]-cutoff)*255/(248-cutoff)))
      if(alpha<80)continue
      const j=(a-3)/4,x=j%w,y=Math.floor(j/w)
      l=Math.min(x,l);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)
     }
     if(r-l<.45*w||b-t<.7*h)throw Error('立绘尺寸异常 '+id)
     c.putImageData(raw,0,0)
     d.clearRect(0,0,640,640)
     // 身高、脚底统一。按脸中心而非飘带中心定位。
     const face=[256,256,220,608,256,999,221,256,611,256,1009,222,612,256,1001,316,943,316,943,256,256,326,312,325,313][id]%w
     const scale=Math.min(575/(b+1-t),300/Math.max(face-l,r-face))
     d.drawImage(cell,320-face*scale,602-(b+1)*scale,w*scale,h*scale)
     return [{id,bytes:out.toDataURL().split(',')[1],bounds:[l,t,r,b]}]
    })
   },{src:'data:image/png;base64,'+fs.readFileSync(file(name)).toString('base64'),cols,rows,ids,cutoff})
   for(const {id,bytes,bounds} of pieces){
    console.log(id,bounds)
    fs.writeFileSync(file(id===24?'美术/桃花灯':'美术/suit'+id),Buffer.from(bytes,'base64'));seen.add(id)
   }
  }
  if(seen.size!==25)throw Error('造型数量异常')
 }finally{await browser.close()}
})()
