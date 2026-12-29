// 赴宴舞台和节服试衣与日常造型共用画稿。预先栅格化底座、两种表情和手持道具，逐帧只转动关节。
// 只在需要画布时加载。照片按保存时的节服生成，不受当前穿搭影响。
;window.festivalCrew=(()=>{
 let loading
 const wardrobe=new Map()
 async function raster(svg){
  const img=new Image()
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('width="100%" height="100%"','width="320" height="320"'))
  await img.decode()
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=320
  canvas.getContext('2d').drawImage(img,0,0)
  return canvas
 }
 async function prepare(id,fest){
  const [body,head,hands,smiling]=window.riverLayers(id,fest)
  const smile=smiling||head.replaceAll('class="rxBlink"','class="rxBlink" opacity="0"').replaceAll('class="rxGrin" opacity="0"','class="rxGrin"')
  const layers=await Promise.all([body,head,hands,smile].map(raster))
  // 合作开食盒、放红果时要先空出爪子，避免同一只手还拿着随身道具。
  if(id===0||id===2||id===4){
   const alternate=window.riverLayers(id,fest,true)
   const joint=id===0?0:2
   const reaching=layers.slice()
   reaching[joint]=await raster(alternate[joint])
   wardrobe.set((fest?id+5:id)+10,reaching)
  }
  wardrobe.set(fest?id+5:id,layers)
 }
 function ready(){
  if(!loading)loading=Promise.all([window.riverAtlasReady?.(),window.paintedRiver?.ready?.()])
   .then(()=>Promise.all([0,1,2,3,4,6,7].map(k=>prepare(k%5,k>=5))))
   .catch(e=>{loading=null;throw e})
  return loading
 }
 const pivots=[[62,133,.13],[102,142,.085],[119,123,-.034],[128,126,-.043],[116,128,.046]]
 function draw(c,id,holiday,t=0,reach=false){
  const key=holiday&&(id===1||id===2)?id+5:id
  const pose=wardrobe.get(reach?key+10:key)||wardrobe.get(key)
  if(!pose)return
  const [base,face,arms,smile]=pose
  const phase=t*(2.15+id*.11)+id*1.7,rise=(1-Math.cos(phase))*.5
  const [ax,ay,arc]=pivots[id]
  function joint(layer,x,y,angle,dy){
   c.save()
   c.translate(x,y+dy);c.rotate(angle)
   c.drawImage(layer,-x,-y,200,200)
   c.restore()
  }
  c.save()
  c.scale(1.5,1.5)
  c.drawImage(base,0,0,200,200)
  joint(Math.cos(phase+.5)<-.92?smile:face,100,123,Math.sin(phase)*.03,2*rise-1)
  joint(arms,ax,ay,arc*Math.sin(phase-.45),2*rise-2)
  c.restore()
 }
 return {ready,draw}
})()
