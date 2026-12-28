// node 拼装.cjs，依赖 pngjs、playwright-core 和 Chrome。工作目录参数为预览输出路径。
const fs=require('fs'),{PNG}=require('pngjs'),{chromium}=require('playwright-core')
process.chdir(__dirname)
function parts(name,cols,rows){
 const {width:W,height:H,data:d}=PNG.sync.read(fs.readFileSync(name+'.png'))
 return Array.from({length:cols*rows},(_,i)=>{
  const c=i%cols,r=Math.floor(i/cols)
  let x=c*W/cols,y=r*H/rows,end=x+W/cols,bottom=y+H/rows
  if(name==='heads'&&!r){if(c)x=583;else end=583}
  const center=Math.floor((x+end)/2)+W*Math.floor((y+bottom)/2)
  const seen=new Uint8Array(W*H),stack=[center]
  if(name==='heads')stack[0]=center-95*W
  let a=W,b=H,e=0,f=0
  while(stack.length){
   const k=stack.pop(),u=k%W,v=Math.floor(k/W)
   if(u<x||u>=end||v<y||v>=bottom||seen[k]||d[k*4+3]<48)continue
   seen[k]=1;a=Math.min(a,u);b=Math.min(b,v);e=Math.max(e,u);f=Math.max(f,v)
   stack.push(k+1,k-1,k-W,k+W)
  }
  const p=new PNG({width:e-a+1,height:f-b+1})
  for(let j=b;j<=f;j++)for(let k=a;k<=e;k++){
   const z=j*W+k
   if(seen[z])d.copy(p.data,4*((j-b)*p.width+k-a),4*z,4*z+4)
  }
  console.log(name,i,a,b,e,f)
  return 'data:image/png;base64,'+PNG.sync.write(p).toString('base64')
 })
}
;(async()=>{
 const src=[...parts('heads',2,2),...parts('b0',4,3),...parts('b1',4,3),...parts('b2',3,2),...parts('pins',3,2)]
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage()
 const {art,preview}=await page.evaluate(async src=>{
  const images=await Promise.all(src.map(async u=>{let i=new Image();i.src=u;await i.decode();return i}))
  const art={},canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
  const sheet=document.createElement('canvas'),s=sheet.getContext('2d')
  sheet.width=1200;sheet.height=1200;s.fillStyle='#fff1da';s.fillRect(0,0,1200,1200)
  // 动画层按需解码，与静态收藏图共用同一套原稿。
  for(const [i,img] of images.entries()){
   if(i>0&&i<4)continue
   canvas.width=img.width;canvas.height=img.height
   ctx.drawImage(img,0,0)
   art['part'+i]=canvas.toDataURL('image/webp',.92)
  }
  for(let m=0;m<4;m++)for(let i=0;i<30;i++){
   const head=images[m],body=images[4+i]
   canvas.width=canvas.height=m?384:560
   ctx.scale(canvas.width/680,canvas.width/680)
   ctx.imageSmoothingQuality='high'
   const [cx,chin,scale]=[[261,298,1.1],[332,285,1.02],[255,282,1.1],[297,307,1.08]][m]
   const h=()=>ctx.drawImage(head,340-cx*scale,360-chin*scale,head.width*scale,head.height*scale)
   const b=()=>ctx.drawImage(body,340-(i>=27?185:164),324,i>=27?370:328,316)
   if(m===2){b();h()}else{
    h();b()
    ctx.save();ctx.beginPath();ctx.rect(241,290,198,76);ctx.clip();h();ctx.restore()
   }
   if(i>=24){
    const pin=images[i+10],width=[155,189,160,165,202,218][i-24]
    const y=[58,93,75,54][m]
    ctx.drawImage(pin,(m===1?460:484)-width/2,y-34,width,width*pin.height/pin.width)
   }
   art[(m?['','happy','shy','sleep'][m]:'suit')+i]=canvas.toDataURL('image/webp',m?.86:.92)
   if(!m||i>=24)s.drawImage(canvas,i%6*200,(!m?Math.floor(i/6)*165:825+(m-1)*125)+2,!m?165:125,!m?165:125)
  }
  return {art,preview:sheet.toDataURL()}
 },src)
 fs.writeFileSync(process.argv[2]+'/all.png',Buffer.from(preview.split(',')[1],'base64'))
 const file='../游戏图包.json',pack=JSON.parse(fs.readFileSync(file))
 Object.assign(pack,art);pack.ending='data:image/webp;base64,'+fs.readFileSync('灯会.webp').toString('base64')
 fs.writeFileSync(file,JSON.stringify(pack))
 }finally{await browser.close()}
})()
