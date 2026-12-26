// 桃夭小家。每次取 art 都生成一份独立的内联 SVG，场景与商店可同时使用。
;(()=>{
 'use strict'
 const ink='#753d26',cream='#fff7ce',gold='#ffce55',pink='#ff9a89',jade='#356753'
 const colors={
  wood:['#ffcf7d','#da8242','#ae532a'],honey:['#fff3a7','#ffca58','#df802b'],
  clay:['#ffb387','#e77a55','#b14635'],red:['#ff9969','#ef5941','#b72934'],
  milk:['#fffff0','#ffeebc','#deb17a'],snow:['#ffffff','#fff6df','#eec8b0'],
  peach:['#fff3d6','#ffaf9a','#ed626d'],rose:['#ffced0','#fa8292','#d4415f'],
  leaf:['#cbe96c','#7fbe52','#4b8a50'],tea:['#acf098','#51bd87','#328267'],
  green:['#74b959','#407c4d','#255d49'],pool:['#43acac','#73dbca','#c5f4c8'],
  celadon:['#f0ffe8','#a4dfc5','#5eb093'],blue:['#b9e6ee','#7eb4d0','#537799'],
  stone:['#fbf1cd','#c8c7aa','#919d94'],violet:['#ebd0ff','#b997dc','#826fb4']
 }
 const paint=k=>Object.prototype.hasOwnProperty.call(colors,k)?'url(#~'+k+')':k
 const stroke=(w,c)=>' stroke="'+(w?c:'none')+'" stroke-width="'+w+'"'
 const P=(d,f='none',w=1.8,c=ink)=>'<path d="'+d+'" fill="'+paint(f)+'"'+stroke(w,c)+'/>'
 const E=(x,y,a,b,f,w=1.8,c=ink)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+paint(f)+'"'+stroke(w,c)+'/>'
 const G=(x,y,body,s=1,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+s+')">'+body+'</g>'
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const L=(d,c=cream,w=1.8)=>P(d,'none',w,c)
 const shine=(x,y,a=2.5)=>G(x,y,E(0,0,a,a*.52,'#fffce9',0),1,-28)
 const shadow=(w=42)=>E(50,94,w,6,'url(#~shade)',0)
 const vine=(d,w)=>L(d,ink,w+3)+L(d,'#b46b39',w)+L(d,'#ffc877',w*.2)
 const leaf=(x,y,a=0,s=1,f='leaf')=>G(x,y,P('M0 0Q-7-11 14-13Q14 2 0 0Z',f,1.45,jade)+L('M0 0L8-8','#598348',1.25),s,a)
 const flower=(x,y,s=1,f='peach')=>G(x,y,
  P('M0-6C6-13 12-6 7-2C15 0 11 9 5 6C6 14-5 14-5 6C-13 10-15 0-7-2C-13-8-4-14 0-6Z',f,1.5,'#a54538')+
  repeat(5,i=>G(0,0,L('M0 0L0-5','#fff0ad',1.3),1,i*72))+E(0,0,3,3,gold,1,'#a9462b')+shine(-1,-1,1.4),s)
 const pot=(f,wide=1)=>G(50,0,
  E(0,90,19,5,'wood')+P('M-25 67Q-24 95 0 93Q24 95 25 67Z',f)+
  P('M-26 63Q-31 68-26 73Q0 80 26 73Q31 69 26 63Z','honey')+
  E(0,64,27,6,'milk')+E(0,64,22,3.8,'#8e542e',1.1)+
  L('M-18 79Q-16 85-12 86M-22 69L-13 71')+flower(0,84,.63,'milk')+
  L('M-17 81Q-9 81-9 85M17 81Q9 81 9 85',cream,1.2),wide+' 1')
 const twig=shadow(34)+pot('clay')+
  vine('M50 65Q35 48 51 36T59 13',6)+vine('M44 51Q32 31 14 31M36 39L30 19M47 40Q69 48 82 27M71 39L86 43',3)+
  leaf(57,23,8)+leaf(24,31,-91,.85)+leaf(36,39,-139)+leaf(75,38,68)+leaf(44,59,32)+leaf(43,59,-75,.82)+
  [[18,29,.9],[30,17,.95],[31,34,1.04],[46,37,.83],[56,12,.94],[61,29,1.2],[80,27,1.1],[82,46,.85],[40,51,.74]].map(([x,y,s],i)=>flower(x,y,s,i%3===0?'rose':'peach')).join('')+
  shine(55,8)+E(14,45,3,4,'rose',1.3)+E(66,52,3,4,'peach',1.3)
 const laurel=shadow(34)+pot('celadon')+
  vine('M48 65Q50 44 57 36M49 57L34 41',7)+leaf(51,62,16,.8)+leaf(50,63,-82,.9)+
  P('M12 47Q3 29 24 24Q20 9 39 11Q54-5 68 12Q85 8 84 29Q99 41 83 52Q74 62 59 53Q42 64 32 52Q18 59 12 47Z','green',2,jade)+
  [[18,39,-67],[31,35,6],[51,17,50],[61,36,8],[37,46,75],[72,43,-50],[70,50,32],[38,20,-59]].map(([x,y,a])=>leaf(x,y,a,.95)).join('')+
  [[23,41],[30,22],[44,14],[54,32],[74,22],[80,42],[44,46]].map(([x,y])=>flower(x,y,.6,'honey')+flower(x-7,y+4,.41,'milk')+flower(x+6,y+4,.37,'honey')).join('')
 const stone=(x,y,s=1)=>G(x,y,P('M-14 0L-12-23L-5-32L3-31L11-20L16-3Q7 5-14 0Z','stone',1.6,'#64604e')+
  P('M-5-31L2-24L-2-11L5 1L15-3L10-20L3-31Z','#73898577',0)+L('M-9-22L-5-28L1-27'),s)
 const bamboo=shadow(46)+
  [[35,-11],[43,3],[55,16]].map(([x,a],i)=>G(x,77,repeat(i===0?3:4,j=>G(0,-j*16,P('M-3 0Q-2-9-4-16L4-16Q2-9 3 0Z','leaf',1.35,jade)+L('M-3-14H3M-1-12L-1-5',cream,1.1))),1,a)).join('')+
  [[27,36,-5],[43,25,179],[47,46,8],[67,32,15],[60,53,0],[40,18,-6]].map(([x,y,a])=>
   G(x,y,repeat(3,j=>G(0,0,P('M0 0Q10-9 23 0Q11 5 0 0Z',j===0?'tea':'leaf',1.3,jade),1,j*29-29)),a===179?.84:1,a)).join('')+
  P('M7 76Q50 68 93 76L86 90Q50 99 14 90Z','blue')+E(50,76,43,7,'green')+
  stone(60,74,1.1)+stone(78,77,.62)+stone(28,78,.55)+leaf(42,79,-54,.85)+leaf(46,79,15,.8)+
  P('M7 76Q50 86 93 76L91 82Q50 91 9 82Z','milk')+L('M20 87Q50 93 80 87','#ffeb99')

 // 矮桌的桌面略俯视，桌脚收在台面内侧。
 const table=(f,top)=>shadow(47)+
  [14,72].map(x=>G(x,0,P('M0 66H14L12 91Q7 95 1 91Z',f)+P('M1 86H13V90H1Z','honey',1.1))).join('')+
  P('M20 72Q20 89 33 82H67Q80 89 80 72Z',f)+P('M4 58Q3 69 7 73Q50 88 93 73Q97 69 96 58Z',f)+
  E(50,59,46,16,top)+E(50,59,42,13,'none',1,cream)+L('M10 70Q50 84 90 70',gold,1.2)
 const cup=(x,y,s=1)=>G(x,y,E(0,0,8,2,'#74331454',0)+P('M-7-9Q-7 1 0 0Q7 1 7-9Z','celadon',1.3)+E(0,-9,7,2.6,'milk',1.25)+E(0,-9,5,1.6,'#91ba4b',0),s)
 const plate=(x,y,s=1)=>G(x,y,E(0,0,18,6,'blue',1.25)+E(0,-2,18,6,'snow',1.3),s)
 const potTea=G(40,53,P('M8-19C32-28 29-2 10-5L9-9C22-6 25-23 9-14Z','tea')+
  P('M-9-17Q-19-14-24-22L-29-20Q-20-3-8-5Z','celadon')+
  E(0,-10,15,12,'tea')+P('M-12-19Q0-31 12-19Q4-15-12-19Z','celadon')+E(0,-25,3.6,3,'honey')+flower(1,-9,.56,'milk')+shine(-8,-13,3))
 const sweet=(x,y,f='peach',s=1)=>G(x,y,P('M-8-4Q-9-12 0-13Q9-12 8-4Q8 2 0 1Q-8 2-8-4Z',f,1.4)+shine(-4,-8,2.4)+flower(1,-9,.26,'honey'),s)
 const teaTable=table('wood','honey')+potTea+cup(25,64)+cup(46,66)+plate(72,56,.94)+leaf(62,55,13,.85)+sweet(78,54,'leaf')+sweet(66,57,'milk')
 const feast=table('clay','wood')+P('M26 45L18 74Q50 82 82 74L74 45Z','peach',1.2)+
  G(50,53,P('M-23-9L-21 5Q0 15 21 5L23-9Z','wood')+E(0,-8,23,7,'honey')+E(0,-8,20,5,'green',1.3)+
   sweet(-7,-10,'peach',1.12)+sweet(8,-10,'peach',1.12)+sweet(-12,-4,'rose')+sweet(12,-4,'rose')+sweet(0,-3)+L('M-18 2Q0 8 18 2',cream,1.3))+
  cup(17,57,.9)+cup(83,57,.9)+plate(49,69,.8)+sweet(49,67,'milk',.86)+flower(24,69,.55)+flower(75,69,.56)
 const banquet=table('red','red')+L('M11 66Q50 82 89 66',gold)+flower(50,78,.63,'honey')+
  plate(24,51,.9)+sweet(19,50,'honey')+sweet(30,51,'peach')+plate(76,51,.9)+sweet(70,51,'milk')+sweet(81,50,'leaf')+
  G(50,48,P('M-17-10Q-15 7 0 5Q15 7 17-10Z','red')+E(0,-10,17,5,'honey')+E(-7,-12,6,6,'milk',1.3)+E(6,-13,7,7,'peach',1.3)+E(0,-17,7,6,'snow',1.35)+L('M-12-6Q0 1 12-6',gold,1.5))+
  cup(17,65,.9)+cup(83,65,.9)+plate(50,63,1.17)+leaf(55,62,15,.68)+
  P('M38 59L31 54V65L38 61Q51 71 65 60Q51 49 38 59Z','honey',1.3)+E(58,59,1.4,1.4,ink,0)+L('M51 58L50 62M46 58L45 61',cream,1.2)

 const lotus=(x,y,s=1)=>G(x,y,[-57,57,0].map(a=>G(0,0,P('M0 0Q-10-8 0-20Q10-8 0 0Z','rose',1.5,'#ad4051'),1,a)).join('')+
  P('M0 1Q-10 0-12-10Q-6-10 0-6Q6-10 12-10Q10 0 0 1Z','peach',1.4,'#b24e47')+E(0,-3,4,2.2,gold,.8),s)
 const pad=(x,y,s=1)=>G(x,y,P('M0 1L12 4C4 12-20 6-16-2C-12-10 19-9 16 2Z','leaf',1.4,jade)+L('M0 0L-8-4M-2 1L-10 3M1-1L8-3',cream,1.1),s)
 const wave=(x,y,s=1)=>G(x,y,L('M-7 0Q0 3 7 0','#fafedb',1.7),s)
 const tank=shadow(39)+P('M16 52Q9 68 22 84Q28 94 50 94Q72 94 78 84Q91 68 84 52Z','celadon')+
  E(50,52,38,13,'milk')+E(50,52,33,9,'pool')+L('M20 67Q20 76 29 82M17 53L21 56',cream,3)+
  P('M28 70Q50 79 72 70','none',1.4,jade)+flower(50,79,.86)+
  L('M34 52Q32 31 19 28M49 54Q44 39 53 26M62 49Q63 30 77 29',jade,2.5)+pad(22,28,.95)+lotus(51,34,1.25)+lotus(75,35,.74)+pad(68,52,.85)+pad(33,53,.68)+wave(48,55,.8)
 const koi=(x,y,angle=0)=>G(x,y,P('M11 0L20-6Q18 0 20 6L10 3C0 14-18 6-16 0Q-11-11 11-1Z','snow',1.4)+
  P('M-13-4Q-6-10-1-5Q-8 5-13-4M3-5Q9-5 11 1Q6 9 2 2Z','red',0)+E(-12,1,1.55,1.55,ink,0)+shine(-7,-5,2),1,angle)
 const pond=shadow(48)+P('M4 61Q1 93 50 94Q99 93 96 61Z','stone')+E(50,61,46,25,'stone')+
  L('M8 54L19 57M23 41L28 48M50 36V49M82 44L76 50M96 62L84 62M85 84L79 73M64 92L61 78M33 92L36 77M12 84L19 70','#836645',1.4)+
  E(50,59,39,19,'pool',1.8,jade)+leaf(24,44,-87,1.2)+leaf(22,45,-25,1.24)+pad(25,48,.95)+lotus(25,43,.96)+pad(76,51,.72)+
  koi(38,64,14)+koi(62,53,165)+wave(35,73,.72)+wave(67,66,.87)+E(21,57,1.8,1.8,cream,0)
 const wheel=shadow(46)+stone(32,71,1.8)+stone(15,76,.77)+leaf(23,35,-82,.92)+leaf(24,33,18,.9)+
  E(50,81,46,13,'stone')+E(50,79,41,9,'pool',1.35,jade)+P('M20 40Q35 31 38 46L40 71L48 78Q30 87 15 78Q24 67 20 40Z','pool',1.5,jade)+
  L('M26 42Q30 59 25 70M32 42L33 57','#efffe2',2.3)+stone(15,79,.58)+
  G(64,54,E(0,0,25,25,'none',6)+repeat(8,i=>G(0,0,L('M0 0V-23',ink,6)+L('M0 0V-23','#efac55',3)+P('M-4-23L-1-30H6L4-23Z','wood',1.4),1,i*45))+
   E(0,0,25,25,'none',3,gold)+E(0,0,7,7,'wood')+E(0,0,3,3,'honey',1.2))+
  wave(33,79)+wave(60,84)+pad(81,81,.78)+lotus(80,79,.55)

 // 檐下吊饰从顶心垂下，绳、流苏随物件一同缩放。
 const string=L('M50-1V43',ink,5)+L('M50 0V42',gold,2)+E(50,14,6,6,'red',2.2)
 const tassel=(x,y,f='red',s=1)=>G(x,y,L('M0 0V13',ink,3)+E(0,8,5,5,'honey',2)+P('M-3 13Q-8 22-7 33Q0 37 8 32Q6 20 3 13Z',f,2.2)+L('M-3 17H4M0 21L1 30',gold,1.8),s)
 const lantern=string+tassel(50,86)+E(50,58,34,33,'red',3)+E(50,58,24,33,'rose',2)+E(50,58,12,33,'peach',2)+
  P('M34 26Q50 20 66 26V33H34ZM36 85H64V93H36Z','honey',2.5)+flower(49,58,1.7,'milk')+flower(27,45,.81,'peach')+flower(77,67,.9,'honey')+shine(33,38,5)
 const bell=string+E(50,66,9,10,'honey',2.5)+L('M50 77V87',ink,3)+G(50,84,P('M-11-1H11V35H-11Z','milk',2.4)+flower(0,15,.78),1,-14)+
  P('M17 63Q18 57 23 51C22 11 78 11 77 51Q84 59 83 63Z','celadon',2.7)+E(50,62,33,7,'blue',2.5)+E(50,62,26,3,jade,0)+
  L('M32 44Q33 34 43 31',cream,3.5)+flower(55,46,1.1)+leaf(63,46,-8,.85)+E(50,67,5,6,'honey',2)
 const rabbit=string+tassel(50,88,'rose',.95)+
  P('M28 48C5 5 42 6 45 45L58 43C72 1 98 31 74 44L61 49Z','milk',3)+
  L('M34 27L38 42M64 42Q73 26 77 35',pink,6)+
  E(50,66,36,29,'milk',3)+P('M34 89H66L68 97H32Z','red',2.5)+flower(24,48,1.2)+
  E(39,62,3,5,ink,0)+E(62,62,3,5,ink,0)+L('M47 68L53 74M53 68L47 74',ink,3)+
  E(28,70,6,4,pink,0)+E(72,70,6,4,pink,0)+flower(68,83,.72,'rose')+shine(39,48,5)
 const defs=Object.entries(colors).map(([key,stops])=>'<linearGradient id="~'+key+'" x1="0%" y1="0%" x2="15%" y2="100%">'+stops.map((stop,i)=>'<stop offset="'+i*50+'%" stop-color="'+stop+'"/>').join('')+'</linearGradient>')
 let id=0
 function svg(body,i){
  const grad=defs.filter((_,j)=>body.includes('#~'+Object.keys(colors)[j]+')')).join('')
  const base=i<9?'<radialGradient id="~shade"><stop stop-color="#713619" stop-opacity=".44"/><stop offset="1" stop-color="#924120" stop-opacity="0"/></radialGradient>':''
  const align=i<3?'translate(0 7) scale(1 .93)':i<6?'translate(0 -27) scale(1 1.27)':i<9?'translate(0 -8) scale(1 1.08)':'scale(1 .795)'
  const text='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>'+grad+base+'</defs><g transform="'+align+'" stroke-linecap="round" stroke-linejoin="round">'+body+'</g></svg>'
  return ()=>text.replaceAll('~','mipuHome'+(++id)+'-')
 }
 window.furnishings=[
  ['陶盆桃枝',8,twig,'桃花落了一朵，刚好簪在耳边。'],
  ['金桂小树',36,laurel,'明早来收桂花，蒸一笼新糕。'],
  ['竹石清景',72,bamboo,'竹叶沙沙，像有人在翻书。'],
  ['竹茶案',12,teaTable,'茶刚好温了，来坐一会儿吧。'],
  ['桃花糕宴',42,feast,'最香的那块，就放在你手边。'],
  ['锦绣团圆席',96,banquet,'碗筷都摆好了，就等你回家。'],
  ['荷花缸',16,tank,'荷叶上有颗露珠，滚来滚去。'],
  ['锦鲤浅池',48,pond,'两条小鱼，又在比谁游得快。'],
  ['溪山水车',88,wheel,'咕噜咕噜，小水车也在磨米吗？'],
  ['绣球花灯',8,lantern,'花灯一亮，巷子就暖起来了。'],
  ['青瓷风铃',24,bell,'叮铃，是晚风来敲门了。'],
  ['玉兔灯',66,rabbit,'瞧，它的耳朵也折了一边。']
 ].map(([name,price,body,line],i)=>{
  const draw=svg(body,i)
  return {name,price,get art(){return draw()},line}
 })
})()
