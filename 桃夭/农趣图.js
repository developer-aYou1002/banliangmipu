// 桃花巷 · 小菜园与小伙伴。土垄位置固定，长大时只换上方的植株。
;(() => {
 'use strict'
 const ink='#67331e', bark='#884119', green='#325c35', cream='#fff8d3', cocoa='#442219'
 const palette={
  wood:['#db9554','#ae623b','#90452c'],
  earth:['#ffda86','#df9053','#af5f38'],
  soil:['#9c5031','#b96335','#dc8041'],
  leaf:['#e7fb78','#a2d443','#509836'],
  jade:['#ade861','#59b862','#198364'],
  stem:['#fff78b','#dcbb40','#a37623'],
  gold:['#fff480','#ffbf38','#ee7e22'],
  yam:['#ff97c1','#ce4e98','#812b79'],
  plum:['#ff9bd4','#b75eb2','#742c7d'],
  red:['#ffbd88','#ff7162','#cb3841'],
  fur:['#fff2a9','#ffba65','#e78036'],
  snow:['#fffff8','#fff7e8','#ebcfb8'],
  dark:['#69677a','#49485b','#302938'],
  ear:['#f48678','#ffb29b','#ffdbb9'],
  celery:['#ceef82','#edffbf','#fff9df'],
  china:['#edfffb','#afe9d6','#63b7a6'],
  honey:['#ffeb96','#ffbc5d','#c46b29']
 }
 const paint=f=>Object.prototype.hasOwnProperty.call(palette,f)?'url(#@'+f+')':f
 const shape=(tag,attr,f,w,c)=>'<'+tag+' '+attr+' fill="'+paint(f)+'" stroke="'+(w?c:'none')+'" stroke-width="'+w+'"/>'
 const p=(d,f,w=2.55,c=ink)=>shape('path','d="'+d+'"',f,w,c)
 const e=(x,y,rx,ry,f,w=0,c=ink)=>shape('ellipse','cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"',f,w,c)
 const l=(d,c=cream,w=2)=>p(d,'none',w,c)
 const at=(x,y,body,s=1,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+body+'</g>'
 const gloss=(x,y,r=3,a=-25)=>at(x,y,e(0,0,r,r*.49,'#fffce3'),1,a)
 const shadow=(rx=45,y=92)=>e(50,y,rx,7,'url(#@shadow)')
 const bloom=(x,y,r,f='snow')=>at(x,y,
  p('M-5-5C-5-14 5-14 5-5C14-9 17 2 8 3C14 12 2 16 0 8C-3 16-14 10-8 3C-18 2-14-9-5-5Z',f,1.7,bark)+
  e(0,0,4,4,'gold',1.35,bark)+gloss(-1,-1,1.7),r)
 const twig=(x,y,a=0,s=1,f='leaf')=>at(x,y,
  p('M0 0Q-11-18 24-26C22-7 19 3 0 0Z',f,2.25,green)+
  l('M0 0Q6-11 17-19M8-9L16-10M8-9L7-15','#4d852f',1.45)+gloss(5,-13,3.8,-52),s,a)
 const blade=(d)=>p(d,'leaf',2.3,green)
 const mound=shadow(48,91)+
  p('M4 79Q4 69 20 66Q31 58 57 61Q71 60 83 68Q97 70 96 82Q94 95 50 96Q8 96 4 79Z','soil')+
  p('M4 78Q7 67 21 66Q28 57 44 60Q55 54 71 63Q86 62 90 72Q100 79 91 84Q82 92 53 90Q11 92 4 78Z','earth',2.35)+
  p('M20 75Q27 67 42 70Q47 65 61 70Q78 68 82 76Q77 84 50 83Q23 84 20 75Z','soil',1.5,bark)+
  l('M13 74L18 71M72 86L80 84M31 85L37 86','#ffe298',2.5)+
  e(15,81,2,1.5,bark)+e(85,77,2.6,2,bark)+e(46,86,1.5,1,bark)
 const crumbs=p('M29 81Q31 75 38 77Q43 70 53 77Q65 74 70 82','earth',1.75,bark)+gloss(41,78,2)+e(54,80,2,1.5,bark)
 const soil=mound+l('M34 77Q46 72 66 76','#773a22',3)+l('M36 80Q50 77 63 79','#ec9a4d',2)
 const sprout=mound+l('M49 77Q55 56 47 47',green,7)+l('M49 77Q55 56 47 47','#badb50',2.9)+
  at(49,52,twig(0,0,0,1.19),' -1 1')+twig(51,56,-8,1.23)+crumbs

 // 稻穗的谷粒从穗顶向两侧低垂，穗芒与叶片共用同一根主茎。
 const grain=(x,y,a,s=1)=>at(x,y,
  p('M0-10C-10-4-7 7 0 11C8 6 8-5 0-10Z','gold',2,bark)+gloss(-2,-3,3.3,-66),s,a)
 const rice=mound+
  blade('M42 74Q18 63 13 36Q31 37 42 74Z')+
  blade('M42 76Q29 44 13 18Q42 28 42 76Z')+
  blade('M45 75Q52 45 76 41Q63 62 45 75Z')+
  l('M44 77Q27 6 63 18Q77 22 85 46',ink,6)+l('M44 77Q27 6 63 18Q77 22 85 46','#f6b341',2.7)+
  l('M21 46L32 60M52 66L65 51','#fffaac',2)+
  grain(46,17,-37,.94)+grain(58,14,-54,.98)+grain(73,17,-63,.95)+grain(84,28,-45,.92)+
  grain(48,29,15)+grain(60,27,-2)+grain(72,32,-14)+grain(83,41,-27)+grain(88,54,-17,.88)+
  blade('M44 76Q49 62 73 60Q64 74 44 76Z')+crumbs
 const heartLeaf=(x,y,s,a,f)=>at(x,y,
  p('M0-3Q-10 0-16-13C-22-27-5-36 0-24C5-36 22-27 16-13Q13-5 0-3Z',f,2.3,green)+
  l('M0-25V-3M0-11L9-17M0-11L-9-17','#417b37',1.5)+gloss(-10,-23,4.3),s,a)
 const tuber=(x,y,s,a,f)=>at(x,y,
  p('M-17 13C-23 5-19-10-7-15Q9-23 19-24C16-17 27-11 23-1C19 11 8 15-5 16Q-18 17-22 19Z',f,2.65,'#683052')+
  l('M-2-12L0-9M13-6L16-3M-1 5L3 9M-12 9L-10 11','#932c65',2.2)+gloss(-10,-6,5.9,-45)+gloss(-15,1,2),s,a)
 const yam=mound+l('M32 57Q40 44 29 31M51 47L47 23M51 42L69 31',green,4)+
  heartLeaf(32,43,.9,-42,'jade')+heartLeaf(49,38,1.07,-8,'leaf')+heartLeaf(62,46,.92,46,'jade')+
  tuber(62,58,1.09,4,'plum')+tuber(37,57,1.18,-13,'yam')+crumbs
 // 青梗小白菜。叶柄从根部向外展，前后两层叶片抱住中心的嫩芽。
 const largeLeaf=(d,f)=>p(d,f,2.4,green)
 const side=
  largeLeaf('M47 72Q32 73 19 55Q8 48 12 39C5 26 18 18 26 23Q37 16 43 27Q55 34 47 72Z','jade')+
  p('M48 76L20 32L37 50L46 53L52 76','celery',0)+l('M31 48L19 44M32 48L32 36','#b5ec76',2)+
  largeLeaf('M46 79Q30 77 17 67Q5 63 9 53C5 42 17 36 24 42Q37 38 41 53L47 70Z','leaf')+
  p('M46 80C31 76 24 56 15 50Q32 61 40 63L46 53L54 72Z','celery',1.4,'#629444')+
  l('M22 57L16 59M28 60L27 53','#efffb7',1.9)+gloss(14,48,3,-52)
 const leaf=mound+largeLeaf('M50 69C31 53 21 20 35 17Q38 2 50 5Q62 2 65 17C80 22 70 53 50 69Z','leaf')+
  l('M50 41V14M50 32L38 20M50 32L62 20','#e0fb8e',2.8)+gloss(42,13,3.9,-39)+
  side+at(100,0,side,'-1 1')+
  largeLeaf('M39 61Q22 41 34 35Q34 25 43 26Q52 18 60 27Q70 29 68 37Q77 46 59 63Z','leaf')+
  p('M33 68Q46 71 50 31Q54 71 67 68Q65 85 49 83Q35 83 33 68Z','celery',1.7,'#659744')+
  l('M50 48L39 39M50 48L61 39M49 55L39 49M51 55L61 49','#faffbf',2.4)+
  l('M49 57Q47 66 45 72','#fffff5',3)+gloss(40,32,3.5,-31)+crumbs

 const handle=p('M13 62C5-1 88-11 86 60L78 61C80 5 21 13 21 62Z','honey',3)
 const garden=shadow()+handle+
  at(30,54,p('M-9 15Q-15 8-12-2Q-20-23-4-24Q12-25 11-7Q11 5-9 15Z','snow')+
   twig(-5,-19,-60,.74)+twig(-4,-19,-6,.81,'jade'),1,-10)+
  at(55,53,p('M0 20Q-30-21-5-24Q21-25 13 2L4 19Z','red')+
   l('M-9-12L-3-11M6-3H12','#ad4823',2.2)+twig(0,-23,-63,.73)+twig(1,-23,3,.81,'jade'),1,22)+
  twig(65,65,16,1.08)+
  p('M9 54L16 82Q49 99 84 82L91 54Z','honey',3)+
  l('M24 59L28 84M40 59L42 88M60 59L58 88M77 59L73 84M13 69Q50 82 87 69','#b36d27',2.1)+
  p('M9 48Q50 57 91 48Q99 53 92 59Q50 70 8 59Q1 54 9 48Z','gold',2.8)+
  l('M11 52L31 55M71 54L88 52')+bloom(50,72,1.32,'red')

 // 橘猫与奶狗用不同朝向、前后脚和尾巴保持四足轮廓。
 const eye=(x,y)=>e(x,y,4.25,5.7,cocoa)+e(x-1.1,y-2,1.55,1.65,'#fff')+e(x+1.2,y+2.8,1,.75,'#eaa759')
 const cheek=(x,y)=>e(x,y,6.3,3.5,'#ff9787')
 const kitty=
  p('M8 29Q6 5 13 3Q18 2 30 14Q39 12 47 14Q61 0 66 5Q71 11 68 32C85 68 38 75 14 63Q-5 55 8 29Z','fur',3.5)+
  p('M13 24Q12 15 14 10L23 19ZM55 19Q61 12 64 11L64 25Z','ear',1.5,'#b66045')+
  p('M7 48Q19 53 29 42Q35 35 39 42Q55 57 69 48Q67 65 39 66Q10 66 7 48Z','snow',0)+
  p('M26 18Q29 32 33 20M36 16Q39 37 43 16M46 18Q48 32 53 18M7 38L16 40L6 43M69 38L60 40L70 43','#c86b34',0)+
  gloss(19,29,4.4)+eye(22,42)+eye(50,42)+cheek(14,51)+cheek(58,51)+
  p('M32 46Q36 43 40 46L36 50Z','#ca5a54',1.55)+
  l('M36 50Q32 56 29 51M36 50Q40 56 44 51',cocoa,2.25)+
  l('M12 49L-1 47M12 53L0 56M61 49L74 47M61 53L73 56',ink,1.9)
 const paw=(x,y,s=1)=>at(x,y,p('M-6-13Q-8-8-8 0C-8 8 9 8 8 0Q8-8 6-13','snow',2.8)+l('M-2 1L-2 4','#c78a69',1.5),s)
 const cat=shadow(43,92)+
  p('M74 57C98 50 70 29 84 24C97 19 104 60 81 74Z','fur',3.3)+
  l('M85 37L94 34M86 48L95 46','#d16a2f',4)+
  p('M80 30Q83 19 91 29Q91 34 82 34Z','snow',0)+
  paw(45,84,.76)+paw(81,82,.79)+
  p('M26 73Q30 46 63 48Q95 49 87 76Q82 86 62 83Q31 83 26 73Z','fur',3.15)+
  p('M69 50L70 62L76 53L81 56L77 67L86 62Q81 53 69 50Z','#c86b34',0)+
  p('M30 73Q45 85 67 76L64 83L31 81Z','snow',0)+
  paw(32,88)+paw(68,87,.99)+
  at(5,9,kitty,.96,-3)
 const pup=
  p('M7 36C5 17 19 5 40 5C64 5 74 21 72 40Q78 63 43 66Q7 68 6 47Z','snow',3.6)+
  p('M51 8Q70 14 70 38C70 54 47 50 46 35Q44 14 51 8Z','dark',0)+
  p('M55 10C63-8 85 22 78 40Q76 46 70 44Q72 26 55 10Z','dark',3.3)+
  p('M27 10C8-2-4 24 1 41C5 56 17 49 19 38Q19 22 27 10Z','dark',3.3)+
  l('M6 29Q7 19 14 14M69 15L73 22','#9293a3',2.9)+
  p('M39 50C37 67 53 67 51 50Z','ear',2.3)+
  e(45,46,11,7,'#fffcea')+eye(30,37)+eye(58,37)+
  l('M53 27Q57 24 60 26','#ffe4af',3.4)+l('M27 27Q30 25 33 26','#c99d72',3.1)+
  cheek(24,46)+cheek(65,46)+e(45,44,5.8,3.9,cocoa)+gloss(44,43,1.9)+
  l('M45 46V50M37 50Q39 55 45 50Q51 55 54 50',cocoa,2.4)+l('M45 54V57','#d35c62',1.4)
 const dog=shadow(42,92)+
  p('M20 66C4 63-2 47 7 39Q14 33 17 45Q17 52 28 52Z','dark',3.1)+
  p('M6 48Q8 36 14 43L16 50Q10 47 6 48Z','snow',0)+
  paw(24,84,.8)+paw(58,84,.84)+
  p('M14 70Q11 48 33 45Q72 41 82 73Q76 86 29 82Q18 82 14 70Z','snow',3.35)+
  p('M16 69Q14 48 37 46Q48 47 44 57Q43 65 34 63Q24 62 22 72Z','dark',0)+
  p('M15 63Q16 47 33 46Q27 50 24 59Z','#727280',0)+
  paw(34,88,.96)+paw(72,88)+at(27,7,pup,.885,6)
 const pets=shadow(41,87)+at(3,21,kitty,.71,-9)+at(43,38,pup,.68,6)+
  at(66,15,p('M0-4C-10-16-22-1 0 12C22-1 10-16 0-4Z','red',2.6)+gloss(-5,-4),.92,11)

 // 茶会邀请。青瓷盖碗与一碟刚出笼的桃花糕。
 const tea=shadow()+
  l('M37 27Q45 22 39 16Q35 12 40 6M51 23Q58 18 53 14','#bf8855',3.5)+
  l('M36 26Q44 22 38 16Q34 12 39 6M50 22Q57 18 52 14','#fffbee',2.2)+
  p('M5 65Q44 48 94 63L92 82Q54 100 10 84Z','honey',3)+
  e(50,68,45,14,'wood',2.4)+
  p('M48 46Q79 27 87 20Q96 42 65 56Z','china',2.6)+
  l('M58 44L81 29',cream,3)+e(64,29,6,5,'gold',2)+
  e(38,67,29,8,'china',2)+
  p('M10 40Q13 67 34 69Q59 71 63 40Z','china',3)+e(36.5,40,26.5,9.7,'snow',3)+
  e(36.5,40,21,5.7,'leaf',1.6,green)+gloss(26,40,4)+twig(34,41,20,.32,'jade')+
  bloom(36,57,.88,'snow')+l('M18 50L22 56',cream,3)+
  e(70,73,23,9,'snow',2.6)+twig(63,70,8,1,'jade')+
  p('M52 68Q53 53 69 53Q88 53 88 69Q84 78 69 77Q54 77 52 68Z','ear',2.5)+
  bloom(69,61,.96,'red')+gloss(59,63)+l('M12 79L24 83M75 84L85 81',cream,2.2)

 const catalog={soil,sprout,rice,yam,leaf,garden,cat,dog,pets,tea}
 const shadowDef='<radialGradient id="@shadow"><stop stop-color="#743a1c" stop-opacity=".43"/><stop offset="1" stop-color="#98491f" stop-opacity="0"/></radialGradient>'
 const defs=Object.entries(palette).map(([key,colors])=>[key,'<linearGradient id="@'+key+'" x1="0%" y1="0%" x2="20%" y2="100%">'+colors.map((c,i)=>'<stop offset="'+(i*50)+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>'])
 // 本页可以同时出现庭院宠物、商店缩略图、茶会邀请等多个副本。
 let serial=0
 const icons=new Map()
 for(const [name,body] of Object.entries(catalog)){
  const gradients=defs.filter(([k])=>body.includes('url(#@'+k+')')).map(([,d])=>d).join('')
  icons.set(name,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>'+shadowDef+gradients+'</defs>'+body+'</svg>')
 }
 window.ruralArt=key=>(icons.get(key)||'').replaceAll('@','mipuRural'+(++serial)+'-')
})()
