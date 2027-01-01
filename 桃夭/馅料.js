// 合成盘和袖袋使用同一张矢量小图。每个 SVG 独立封装色板，缩放和拖放时无需引用页面元素。
window.fillingArt=(()=>{
 const ink='#783e27',glint='#fffde9'
 const path=(d,c,s=ink,w=2.1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
 const fill=(d,c)=>path(d,c,'none')
 const line=(d,c=ink,w=1.6)=>path(d,'none',c,w)
 const dot=(x,y,r,c,h=r)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+c+'"/>'
 const at=(x,y,r,k,body)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+body+'</g>'
 const color=id=>'url(#'+id+')'
 function icon(defs,body){
  const gradients=Object.entries(defs).map(([id,[a,b,c]])=>'<linearGradient id="'+id+'" x2="25%" y2="100%">'+
   '<stop stop-color="'+a+'"/><stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>').join('')
  const xml='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" stroke-linecap="round" stroke-linejoin="round">'+
   '<defs>'+gradients+'</defs>'+body+'</svg>'
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)
 }
 const leaf=(x,y,r,s)=>at(x,y,r,s,path('M0 0Q-5-19 24-17Q21 5 0 0Z','#bddd49','#6d5326',1.8)+
  fill('M1-1Q11-3 22-16Q15-1 1-1','#6ca833')+line('M-2 2L14-10','#627730',1.5)+line('M4-9L8-12','#f9ffb4',2))
 const petal=(x,y,s,c)=>at(x,y,0,s,Array.from({length:5},(_,i)=>at(0,0,i*72,1,dot(0,-5,3.9,c,5.4))).join('')+dot(0,0,3.1,'#ffe589'))
 const shine=(x,y)=>at(x,y,-44,1,dot(0,0,4,glint,1.9)+dot(7,0,1.5,glint))
 const bowl=(base,inside,trim,pattern)=>
  path('M32 72L33 81Q48 88 63 81L64 72Z',trim)+
  path('M8 45C10 88 84 90 88 45Z',base)+
  fill('M14 60C34 79 73 68 86 49C81 82 34 91 14 60','#88322130')+
  line('M11 53C22 73 75 74 85 53',trim,2.5)+
  path('M8 45C8 23 88 23 88 45S8 67 8 45Z','#fff4ca')+
  path('M13 45C13 29 83 29 83 45S13 61 13 45Z',inside,trim,1.5)+pattern
 const teaDust=icon({tea:['#ecfa73','#94ce37','#478427'],jade:['#d9ffed','#60cbac','#238282']},
  bowl(color('jade'),'#9dda5c','#38795f',petal(48,70,.65,glint)+line('M20 60L25 64M32 68L33 68',glint,3))+
  leaf(55,34,-24,1.06)+leaf(57,36,20,1.12)+
  path('M14 45Q22 40 29 32Q46 13 60 29Q72 41 82 45Q78 56 48 56Q22 56 14 45Z',color('tea'),'#657626',1.8)+
  fill('M34 54Q76 44 54 26Q70 40 80 46Q68 57 34 54','#62a82e')+
  line('M29 40Q35 31 42 30M23 45L24 44','#fbffb5',3)+
  dot(47,33,1.4,'#84bd25')+dot(56,40,1.9,'#6ca428')+dot(50,44,1,'#598825')+dot(34,46,1.2,'#ebff7a'))
 const yamMash=icon({yam:['#ffd3ea','#da90ee','#9046bc'],honey:['#fff8d0','#ffd068','#e58a3b'],wood:['#fff4ac','#ffb356','#dc733c']},
  bowl(color('honey'),'#8c499d','#b35e32',line('M20 60L24 64M31 67L33 68',glint,3)+petal(48,70,.67,'#fff2cd'))+
  path('M52 38L75 8C81 1 92 10 85 17L61 42Z',color('wood'))+
  line('M70 19L78 10',glint,2.8)+
  path('M15 47Q12 36 26 31Q26 23 38 21Q49 19 51 12Q62 16 60 26Q72 27 72 36Q81 38 81 48Q56 66 15 47Z',color('yam'))+
  fill('M60 28Q57 39 28 39Q65 43 69 35Q69 30 60 28M72 38Q66 50 31 52Q65 61 80 47Q80 42 72 38','#9f49b1')+
  line('M28 31Q49 36 60 26M32 43Q61 49 72 36','#8b4093',2.1)+
  line('M34 27L40 25M22 40L26 38M43 50L53 50','#ffe3f5',3.8)+dot(46,24,1.6,glint))
 const glass=['#fffef4','#ffe9cd','#f0bda5']
 const cherry=(x,y)=>at(x,y,0,1,path('M0-7C12-11 12 8 0 8C-12 8-12-10 0-7Z',color('fruit'),'#a93423',1.45)+dot(-3,-3,2.2,glint))
 const rubyJam=icon({glass,fruit:['#ff957b','#ff4d46','#b9173c'],cloth:['#fffde1','#ffbc7b','#eb6739']},
  path('M23 23C23 39 13 31 13 52L15 74Q16 87 48 87Q80 87 81 74L83 52C83 31 73 39 73 23Z',color('glass'))+
  path('M18 47Q33 42 49 46T78 46L77 72Q78 82 48 82Q18 82 19 72Z',color('fruit'),'#bf4544',1.5)+
  path('M35 43H61Q68 46 70 64Q68 77 48 78Q24 76 26 59Q26 49 35 43Z','#fff6cb','#de8935',1.6)+
  line('M40 62Q39 48 49 46Q61 49 56 64','#6d7223',2.4)+leaf(47,47,14,.64)+cherry(40,62)+cherry(56,65)+
  path('M20 19Q48 7 76 19L86 38Q81 44 72 39Q65 46 56 39Q48 46 40 39Q31 46 25 39Q16 44 10 38Z',color('cloth'))+
  line('M24 26L18 37M39 25L34 40M56 26L60 40M71 26L77 38','#dd4e32',4)+
  path('M20 16C22 6 74 6 76 16L75 26Q48 34 21 26Z',color('fruit'))+
  line('M22 17Q48 24 74 17','#aa2724',1.7)+line('M28 14L41 12M19 51L20 62M72 69L72 71',glint,3))
 const peach=(x,y,s)=>at(x,y,0,s,
  path('M0 16C-21 12-17-6-9-10L0-17L9-10C23-1 16 12 0 16Z',color('pink'),'#ac4629',1.9)+
  line('M0-14Q7-9 4 0','#ef775c',1.8)+shine(-8,-3)+leaf(-1,15,42,.68))
 const peachJam=icon({glass,pink:['#ff858f','#ffb389','#fff0ae'],syrup:['#ffed90','#ffa643','#ed603b']},
  path('M24 27C23 39 7 35 9 60Q11 86 48 86Q85 86 87 60C89 35 73 39 72 27Z',color('glass'))+
  path('M15 49Q27 44 46 48Q64 52 81 48C88 68 74 81 48 81C22 81 8 68 15 49Z',color('syrup'),'#c76938',1.5)+
  path('M20 21Q19 14 48 14Q77 14 76 21V31Q48 38 20 31Z',color('syrup'))+
  line('M21 21Q48 28 75 21','#d77c38',2.2)+line('M25 20L39 18',glint,3)+
  leaf(53,21,-6,.94)+leaf(53,21,42,.68)+petal(53,21,.73,'#ff9094')+
  peach(47,56,1.3)+shine(19,48)+dot(22,66,2,glint)+line('M77 55Q78 61 75 64',glint,3))
 const ice=(x,y,r)=>at(x,y,r,1,path('M-6-8H6Q9-8 9-5V5Q9 8 6 8H-6Q-9 8-9 5V-5Q-9-8-6-8Z','#fffcdbad','#fffcde',1.8)+line('M-5 1V-4H0',glint,2.6))
 const peachTea=icon({glass,pink:['#ff8a81','#ffc695','#fff0ac'],tea:['#fff49b','#ffb149','#f47654']},
  path('M18 32L24 78Q25 88 47 88Q69 88 70 78L76 32Z',color('glass'))+
  path('M23 39Q47 45 71 39L66 76Q65 83 47 83Q29 83 28 76Z',color('tea'),'#bf6335',1.4)+
  path('M19 27Q47 17 75 27Q85 35 76 39Q47 47 18 39Q10 34 19 27Z','#ffdc77')+
  path('M41 34L28 15L9 11L11 4L32 8L48 32Z','#ff7369')+
  line('M16 7L15 10M23 9L22 11M34 15L31 17M39 22L36 24',glint,3)+
  leaf(51,31,-21,.97)+leaf(57,32,5,1.18)+
  ice(32,33,-12)+ice(54,37,18)+ice(40,52,-12)+
  peach(69,61,1.32)+line('M26 46L28 56M31 67L31 70',glint,3.7)+dot(39,73,2.4,'#e66b3d')+dot(47,76,2,glint))
 return {teaDust,yamMash,rubyJam,peachJam,peachTea}
})()
