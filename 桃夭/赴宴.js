// 1080 × 595 的同一张长桌，逐席表演与拍照共用。
;window.dinnerArt=(()=>{
 const library=new Map(),images={}
 const svg=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('width="100%" height="100%"','').replace('<svg ','<svg width="320" height="320" '))
 function load(k,url){
  if(!library.has(k)){
   const img=new Image();img.src=url
   library.set(k,img.decode().then(()=>images[k]=img).catch(e=>{library.delete(k);throw e}))
  }
  return library.get(k)
 }
 function ready(t){
  const assets=['riverFriends','midou','midouCostumes','starMouse','dining'+t.stage,'suit'+t.suit]
  return Promise.all([window.festivalCrew.ready(),...assets.map(k=>load(k,ART[k])),
   ...[0,1,2,3].map(i=>load('n'+i,svg(window.portraits[i]))),
   ...[1,2,3].map(i=>load('e'+i,svg(window.needle.emblem(i).replace('width="64" height="64"','')))),
   ...[0,...t.food].map(i=>load('f'+i,svg(window.diningPlate(i))))]).then(()=>{})
 }
 const mask={},clothRoll=new WeakMap()
 // 桌布的斜纹平铺只绘一次，每一帧复用同一块布面。
 function weave(c){
  if(!clothRoll.has(c)){
   const a=document.createElement('canvas')
   a.width=a.height=28
   const q=a.getContext('2d')
   q.fillStyle='#fff8d929'
   for(let j=0;j<7;j++)for(let i=0;i<7;i++)q.fillRect(i*4,j*4+(j+i)%2,3,1)
   clothRoll.set(c,c.createPattern(a,'repeat'))
  }
  return clothRoll.get(c)
 }
 const thumb=id=>document.querySelector('#'+id+' path')?.getAttribute('d')

 function draw(canvas,t,beat,time=0){
  if(canvas.width!==1080)canvas.width=1080
  if(canvas.height!==595)canvas.height=595
  const c=canvas.getContext('2d'),d=t.decor||{},all=beat===4,s=Math.sin(time*3),k=(1-Math.cos(Math.min(Math.PI,time*2.7)))/2
  const save=fn=>{c.save();fn();c.restore()}
  const at=(x,y,r,fn)=>save(()=>{c.translate(x,y);c.rotate(r);fn()})
  function brush(x,y,h,a,b){const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
  function paint(bg,stroke,w=3){c.fillStyle=bg;c.fill();if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
  function oval(x,y,w,h,...a){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);paint(...a)}
  function rect(x,y,w,h,r,...a){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);paint(...a)}
  const put=(im,x,y,w,h=w)=>{if(im)c.drawImage(im,x-w/2,y-h,w,h)}
  const ink='#7a3422',gold='#ffd681',milk='#fff0ca'
  const cloth=['#d7774e','#77ae89','#75aebc','#bb5570'][d.cloth||0]
  const light=['#e98c32','#ff5652','#79d3c2','#ffb435'][d.light||0]
  const dark=['#97451d','#315e4d','#345682','#872841'][d.sign||0]
  function line(path,col,w){
   c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.stroke(new Path2D(path))
  }
  function sparkle(x,y,z){
   if(z<.01)return
   at(x,y,.06,()=>{
    c.scale(z,z)
    c.fillStyle='#fffbd6';c.fill(new Path2D('M0-18Q1-1 14 0Q1 1 0 18Q-1 1-14 0Q-1-1 0-18Z'))
   })
  }
  function blossom(x,y,z,a=0){
   at(x,y,a,()=>{
    c.scale(z,z)
    for(let j=0;j<5;j++){
     c.rotate(Math.PI*.4)
     oval(0,-13,9,13,brush(0,-26,25,'#fffbe4','#ff9d9c'),'#b86553',1.1)
    }
    oval(0,0,6,6,gold,'#cc732c',2)
   })
  }
  const room=images['dining'+t.stage]
  c.drawImage(room,0,0,room.width,room.height*.79,0,0,1080,595)
  rect(0,0,1080,595,0,brush(0,0,560,t.night?'#14254fbf':'#fff3b93a','#ffb15d64'))
  if(t.night){
   rect(0,0,1080,365,0,brush(0,0,365,'#142351d4','#273f6344'))
   for(let i=0;i<27;i++)sparkle((i*151+30)%1080,(i*131+35)%246,.18+.34*(1+Math.sin(i+time*3)))
  }
  rect(-2,-20,1084,40,9,dark,ink,5)
  rect(0,8,1080,3,0,gold)
  for(let j=0;j<4;j++){
   const left=40+250*j
   line('M'+left+' 10q125 54 250 0','#925734',5)
   for(let m=1;m<18;m++){
    const f=m/18
    oval(left+250*f,10+108*f*(1-f),m%3?3:5,m%3?3:5,m%3?'#fff1bc':'#ffce73')
   }
  }
  for(let i=0;i<9;i++){
   const x=40+125*i,y=i%2?52:31,r=i%2?18:13
   at(x,12,.09*Math.sin(time*2+i),()=>{
    const gl=c.createRadialGradient(0,y,2,0,y,83)
    gl.addColorStop(0,'#fffad0cc');gl.addColorStop(1,'#ffc96a00')
    oval(0,y,83,83,gl)
    rect(-1,0,2,y,1,ink);rect(-3,y+r,6,26,2,gold,ink,1)
    rect(-r*.55,y-r*1.5,r*1.1,r*3,5,gold,ink)
    oval(0,y,r,r*1.21,brush(0,y-r,2*r,milk,light),ink)
    oval(0,y,.63*r,1.21*r,'#fff4bb56','#cc693c',1.6)
    blossom(0,y,.51,i/8)
    if(t.night){
     c.globalCompositeOperation='screen'
     oval(0,y,83,83,gl)
    }
   })
  }
  function cut(id,img,x,y,w,h,path){
   save(()=>{
    c.scale(300/w,300/h);c.translate(-x,-y)
    if(path||mask[id]){mask[id]??=new Path2D(path);c.clip(mask[id])}
    else{c.beginPath();c.rect(x,y,w,h);c.clip()}
    c.drawImage(img,0,0)
   })
  }
  function actor(who,x,base,size,lean=0){
   const breathe=Math.sin(time*3+x*.013)
   oval(x,base-2,size*.35,size*.053,'#6c321c37')
   at(x,base-4*breathe,lean+.015*breathe,()=>{
    c.scale(size/300,size/300);c.translate(-150,-300)
    if(who==='p'||who==='i'){
     const id=who==='p'?1:2
     window.festivalCrew.draw(c,id,t.fest?.[id-1],time)
    }else if(who==='f'){
     cut('f',images.riverFriends,-120,88,671,721,'M49 320C19 224 119 140 204 181C211 127 259 102 263 128Q260 138 249 163C305 105 372 155 318 173L270 191Q425 189 382 280L395 316C442 376 393 418 371 432L377 445C443 460 447 531 423 549Q432 561 414 571Q447 695 372 712L370 725C440 740 429 782 332 771Q278 767 309 734L309 722Q280 722 280 715Q265 726 225 724Q265 786 141 773Q70 753 164 724L165 714Q87 732 37 696L24 610Q7 595 25 573Q35 502 94 491Q84 473 110 448L96 436Q58 437 47 415Q44 459 24 421Q-4 426 22 380L34 374Q-21 344 49 320Z')
    }else if(who==='l'){
     cut('l',images.midou,630,0,594,594,mask.l?null:thumb('liBody')+thumb('liApple'))
    }else if(who==='r'){
     c.translate(300,0);c.scale(-1,1)
     cut('r',images.midou,639,592,597,646,'M805 688Q759 676 779 650Q783 644 810 655Q827 592 838 635L834 652L843 672Q885 670 873 693Q885 689 892 702Q929 692 944 698Q945 688 931 675Q921 640 956 665Q974 644 948 623Q937 590 977 616L988 634Q1023 604 1022 633Q1020 645 993 654L975 698Q991 699 1001 708C1009 661 1138 590 1142 663Q1156 784 1071 785L1083 825Q1129 885 1068 926Q1083 940 1083 955Q1144 972 1124 1041Q1158 1082 1123 1090Q1143 1112 1113 1121Q1124 1156 1083 1147Q1071 1171 1030 1168Q1023 1213 946 1193L946 1181Q925 1192 891 1183Q857 1222 810 1184Q750 1179 754 1150Q718 1141 725 1100Q672 1084 698 1038Q710 1023 736 1029L777 1007Q780 991 809 991Q797 967 826 955Q754 921 784 830Q759 835 733 831L731 854Q779 892 735 902Q719 933 705 900Q665 894 713 853L710 818Q662 796 663 731C661 689 737 676 804 717Q795 703 805 688Z')
    }else if(who==='m'){
     const m=t.mouse||0
     if(m===5)put(images.starMouse,150,300,300)
     else if(m)cut('coat',images.midouCostumes,m%2?20:637,m>2?635:5,596,610,'')
     else cut('m',images.midou,53,13,548,574,mask.m?null:thumb('mdShape'))
    }else if(who==='b'){
     put(images['suit'+t.suit],150,300,300)
     if(t.apron)put(images['e'+t.apron],150,263,49)
    }else{
     const n=+who,color=n===0?'#c984a1':n===2?'#559e9f':'#c58c49'
     rect(58,174,184,119,45,brush(0,180,109,milk,color),ink,4)
     for(const sx of all||!paired?[78,221]:[221]){
      oval(sx,257,31,28,brush(0,240,50,milk,color),ink,4)
      oval(sx,273,21,18,'#fff2dc',ink,4)
     }
     line('M78 211Q99 250 194 289M221 208Q195 241 132 273',ink,14)
     line('M78 211Q99 250 194 289M221 208Q195 241 132 273',milk,9)
     oval(150,267,15,14,gold,ink)
     blossom(150,267,.50)
     put(images['n'+n],150,244,274)
     if(t.gift&&t.to===n)put(images['e'+t.gift],215,265,52)
    }
   })
  }
  const friends=['f','i','r'],guests=['2','l','0']
  const side=t.seats?.[beat]??beat,paired=side===beat
  if(all){
   ;['f',guests[t.seats?.[0]??0],'b','m','r'].forEach((z,i)=>actor(z,113+i*213,312,i===2?263:215,(2-i)*.025))
  }else{
   const team=['m','l','p','i']
   const leads=beat===3?['m','b']:[friends[beat],guests[side]]
   const flank=[...new Set([...(t.team||[]).map(id=>team[id]),'b','m','p','i','l'])].filter(z=>z&&!leads.includes(z))
   actor(flank[0],81,364,156,.09);actor(flank[1],994,364,154,-.09)
   if(beat===3){
    const x=575+151*k
    rect(x-161,145,322,34,17,dark,gold,6)
    for(const end of [-153,153])oval(x+end,158,15,15,gold,ink,4)
    rect(x-154,169,308,252,34,ink,gold,6)
    rect(x-117,189,234,196,22,dark,gold,6)
    rect(x-153,353,306,53,26,'#ffd49d',ink,5)
    blossom(x,242,1.7)
   }
   actor(beat===3?'m':friends[beat],304,402,313,.042+s*.018)
   actor(beat===3?'b':guests[side],beat===3?805-80*k:759,beat===3?366+43*k-17*Math.sin(Math.PI*k):404,beat===3?309:313,-.055-s*.017)
  }
  const y=all?293:373
  rect(-25,y,1130,325,68,brush(0,y,231,'#ffe2a4','#d88b44'),ink,10)
  for(let j=0;j<8;j++){
   rect(0,y+22+j*36,1080,3,1,'#ac5e2735')
   line('M'+(j*195%940)+' '+(y+17+j*36)+'q61 -6 112 0t102 1','#fff4c454',3)
  }
  rect(0,y+8,1080,all?135:149,8,cloth,ink,3)
  rect(0,y+8,1080,all?135:149,8,brush(0,y,144,'#fff9da52','#633a2e2a'))
  rect(0,y+8,1080,all?135:149,8,weave(c))
  for(let x=8;x<1080;x+=25)for(const off of [17,all?134:148])rect(x,y+off,16,3,1,milk)
  for(const x of all?[35,294,786,1045]:[35,318,786,1045]){
   if(t.cloth)put(images['e'+t.cloth],x,y+99,43)
   else blossom(x,y+78,.65)
  }
  // 小瓷盏和轻烟留出中心位置，让三盘菜和桌边绣样始终可见。
  for(const x of all?[171,901]:[373,709])at(x,all?368:513,0,()=>{
   if(all)c.scale(.82,.82)
   oval(0,4,52,12,'#59342245')
   oval(0,0,50,12,'#a2ccb8',ink,3)
   oval(0,-3,42,9,milk,'#d09e5f',2)
   rect(-33,-48,66,47,21,brush(0,-40,46,'#f8ffff','#72b4a3'),ink,3)
   oval(0,-44,34,11,milk,ink,3)
   oval(0,-42,25,6,'#b48538')
   blossom(0,-20,.41)
   for(let j=0;j<2;j++){
    const drift=(time*.5+j*.49)%1
    save(()=>{
     c.globalAlpha=.74-drift*.73
     line('M'+(-5+j*14)+' '+(-57-drift*19)+'q-9 -7 0 -16t-2 -18','#fff4de',4)
    })
   }
  })
  function meal(i,x,y,w){
   oval(x,y-w*.094,w*.47,w*.106,'#79341e4c')
   if(!all)at(x+w*.57,y-74,-.13,()=>{
    rect(-14,15,40,14,7,milk,ink,2)
    for(const n of [0,11]){
     rect(n,-14,6,84,3,gold,ink,2)
     rect(n,48,6,14,2,ink)
     rect(n,54,6,3,1,gold)
    }
   })
   put(images['f'+i],x,y,w)
  }
  if(all){
   const guestsBelow=['p','i',guests[t.seats?.[1]??1],guests[t.seats?.[2]??2]]
   if(t.all)guestsBelow.splice(2,0,'3','1')
   guestsBelow.forEach((z,i)=>actor(z,t.all?[90,245,403,675,834,992][i]:[105,288,792,975][i],578,t.all?160:194,(2.5-i)*.041))
   t.food.forEach((n,i)=>meal(n,397+i*143,i===1?492:414,141))
  }else{
   t.food.forEach((n,i)=>meal(n,[180,540,893][i],i===1?584:502,152))
   const h=342
   const paw=(x,y)=>{
    oval(x,y,26,22,brush(x,y-23,47,'#fffbed','#ffdb9c'),ink,4)
    line('M'+(x-12)+' '+(y-9)+'q7 -5 14 -4','#fffaf2',4)
   }
   function reach(x0,y0,x,y,hue){
    const rad=Math.atan2(y-y0,x-x0),len=Math.hypot(x-x0,y-y0)
    at(x0,y0,rad,()=>{
     const bend=Math.min(len*.21,28)
     const sleeve='M0 0Q'+len*.47+' '+bend+' '+len+' 0'
     line(sleeve,ink,40);line(sleeve,brush(0,-15,40,milk,hue),34)
     if(len>58){
      rect(len-39,-18,23,42,8,milk,ink,2)
      rect(len-33,-17,7,40,3,gold)
      oval(len-29,0,5,5,hue,ink,1.5)
     }
    })
   }
   if(paired&&beat===0){
    const angle=-.29*k,center=540-27*k,lidY=h-128*k
    reach(386,307,center-104*Math.cos(angle),lidY-104*Math.sin(angle),'#6e93aa')
    reach(677,313,center+104*Math.cos(angle),lidY+104*Math.sin(angle),'#73afa4')
    rect(435,h,210,105,19,brush(0,h,100,'#f58145','#a32421'),ink,5)
    rect(437,h+58,206,11,3,gold,ink,2)
    rect(518,h+50,44,34,9,gold,ink,4)
    oval(540,h,100,24,milk,ink,4)
    put(images.f0,540,h+17,105*k)
    blossom(536,h+62,.68)
    for(let i=0;i<3;i++)sparkle(465+i*73,263-i*8,k*(.72+.22*Math.cos(time*6+i)))
    at(center,lidY,angle,()=>{
     rect(-112,-18,224,38,17,'#ce4d32',ink,5);rect(-92,-9,184,11,6,gold)
     rect(-20,-35,40,20,7,gold,ink,4)
     line('M-69 -12H82','#fff4b6',3)
     paw(-104,0);paw(104,0)
    })
   }else if(paired&&beat===1){
    const x=675-135*k,y=309-86*k-Math.sin(k*Math.PI)*79
    const hx=x+27+Math.max(0,k-.8)*272,hy=y-19+Math.max(0,k-.8)*316
    reach(700,322,hx,hy,'#b8af71')
    reach(411,323,461,328,'#7a9bd2')
    oval(540,418,70,12,milk,ink)
    rect(523,356,34,61,12,'#ffe4c3',ink,4)
    oval(540,318,96,70,brush(0,319,62,'#ffafe9','#fddb9f'),ink,5)
    for(let j=0;j<9;j++)line('M'+(466+18*j)+' 342l'+(4-j)*9+' 34','#fff4d1',3)
    for(let j=0;j<5;j++)oval(482+j*29,294-Math.sin(j*.78)*37,28,34,'#ffd8dd')
    oval(540,287,45,49,'#fff8fa')
    for(let j=0;j<33;j++){
     const px=462+j*49%157,py=257+j*41%49+(Math.abs(px-540)*.23)
     if(py<304)oval(px,py,j%4+2,j%4+1,j%2?'#e785aa87':'#ffb7a8a8')
    }
    rect(435,312,210,29,14,'#fcd275',ink,4)
    blossom(540,326,.77)
    paw(444,320);paw(hx,hy)
    line('M'+x+' '+y+'q-1 -36 22 -42',ink,6)
    at(x+6,y-26,.52,()=>oval(-11,0,17,7,'#a7c554','#6a5c30',3))
    oval(x,y,25,24,brush(x,y-24,44,'#ff7f52','#d73044'),ink,4)
    oval(x-8,y-9,7,6,'#fff2db')
    sparkle(502,207,k);sparkle(560,170,.7*k)
   }else if(paired&&beat===2){
    reach(677,331,477+k*135,229+k*58,'#d78aaf')
    sparkle(441,187,.65*k);sparkle(406,257,.74*k)
    at(422+k*159,235+k*78,-k*.48,()=>{
      for(const sign of [-1,1])at(0,-3,sign*.42,()=>{
       const ribbon='M0 0q'+(18*sign)+' 12 '+(8*sign)+' 52'
       line(ribbon,'#933f72',20);line(ribbon,'#ffb7cf',16);line(ribbon,'#fff3da',3)
      })
      rect(-51,-34,102,65,19,brush(0,-31,65,'#ffe9d9','#e395bd'),'#933f72',5)
      rect(-51,-5,102,12,6,'#ffe5f2')
      for(const sign of [-1,1])at(0,-3,sign*.24,()=>{
       oval(18*sign,0,18,13,'#e886b7','#933f72',3)
      })
      blossom(0,-3,.7)
      paw(51,-7)
    })
   }else if(beat===3){
    const split=Math.max(0,k-.3)/.7
    for(const side of [-1,1]){
     const x=514+side*35*split+split*20,yy=366-28*split
     if(side===-1)reach(372,287,x-26,yy-3,gold)
     else reach(789-80*k,290+18*k,x+26,yy-4,'#f596a6')
     save(()=>{
      c.beginPath();c.rect(x+(side<0?-82:0),yy-160,82,170);c.clip();put(images.f0,x,yy,143)
     })
     if(split>.16){
      at(x,yy-64,0,()=>{
       c.scale(side,1)
       oval(0,0,6*split,48,'#ffdfb5','#995134',2)
       oval(0,-17,3*split,19,'#ed8b83')
      })
     }
     paw(x+side*22,yy-4)
    }
    sparkle(541,244,split)
    sparkle(525,300,split*.65)
   }else{
    at(525,226,-.1+s*.062,()=>{
     oval(0,0,73,40,milk,ink,3)
     for(let j=0;j<3;j++)blossom(-39+j*39,-7*Math.sin(time*4+j),.48)
    })
   }
  }
  for(let j=0;j<2;j++){
   at(j?1080:0,0,0,()=>{
    if(j)c.scale(-1,1)
    line('M0 92Q19 15 132 6','#754626',11)
    for(const [x,y,z] of [[15,68,.76],[37,37,1.25],[70,17,.76],[97,2,1.14]]){
     at(x,y,x*.17,()=>oval(20,3,24,8,'#88b45f','#547341',2))
     blossom(x,y,z,.12*Math.sin(time*3+x))
    }
   })
  }
  for(let n=0;n<7;n++){
   const px=n%2?88+87*n:974-57*n
   const py=18+(time*39+n*163)%570
   at(px+Math.sin(time+n)*36,py,n+time,()=>oval(0,0,5,10,'#ffddd9bd'))
  }
 }
 return {ready,draw}
})()
