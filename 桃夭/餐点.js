// 成品菜按经营菜单编号。图案只用局部形状，同一餐点可以同时出现在两桌、气泡和账本中。
window.diningPlate=(()=>{
 const edge='#773c22'
 const path=(d,fill,stroke=edge,w=3.5)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
 const paint=(d,fill)=>path(d,fill,'none')
 const line=(d,stroke=edge,w=2.5)=>path(d,'none',stroke,w)
 const oval=(x,y,a,b,c,stroke='none',w=3.5)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
 const group=(x,y,s,r,body)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`
 const leaf=(x,y,r,s=1)=>group(x,y,s,r,
  path('M0 0Q-3-20 26-16Q22 8 0 0Z','#aed747','#755526',2.5)+
  paint('M1 0Q13-1 24-15Q10-10 1 0','#59a64b'))
 const bloom=(x,y,s=1)=>group(x,y,s,0,
  path('M-4-5C-6-16 6-16 5-5C15-10 18 2 7 3C15 12 3 17 0 7C-4 17-15 10-7 3C-18 1-14-10-4-5Z','#fff0ec','#c5573c',2)+
  oval(0,0,4,4,'#ffb819'))
 const ball=(x,y,s,base,shade)=>group(x,y,s,0,
  oval(0,0,20,19,base,edge)+
  paint('M-17 6C-3 16 13 6 16-8C23 14-7 28-17 6',shade)+
  group(-7,-8,1,-32,oval(0,0,6,3,'#fffbe9'))+oval(2,-10,2,2,'#fffbe9'))
 const berry=(x,y,s=1)=>ball(x,y,s,'#ff5d52','#ce2641')
 const rice=(x,y,s=1)=>ball(x,y,s,'#fffef0','#ffdab2')
 const green=(x,y)=>ball(x,y,1,'#afe055','#62b442')
 const steam=line('M29 25C36 15 24 14 31 6M49 23C56 14 43 12 50 4','#fff7de',7)+
  line('M29 25C36 15 24 14 31 6M49 23C56 14 43 12 50 4','#cf8553',2.5)
 const prawn=path('M-5 4Q-19-6-22 4Q-23 10-15 12Q-21 18-12 22Q-5 24 0 12Z','#ff5b34',edge,2.8)+
  path('M-19-7C-10-29 17-24 21-5Q25 18-4 15L-6 4Q9 5 7-5Q3-13-6-6Q-16 3-19-7Z','#ff9957')+
  paint('M-17-5Q-9-3-3-11Q-4-5-14-4ZM-4 10Q14 13 19-7Q24 14-3 13Z','#e85527')+
  line('M-5-18L-1-11M10-16L6-10M18-4L10-3M15 8L8 4M3 12L1 6','#fff2c6',3)+
  line('M-13-10L-11-12','#fff8d9',3)
 const scallion=(x,y)=>group(x,y,1,-30,oval(0,0,5,3,'#cbf361','#46743a',3))
 const fish=path('M17 3Q22-15 38-13Q41-5 35 1Q42 9 34 16Q24 14 17 6Q-7 24-36 7Q-44 0-34-8Q-13-24 17-2Z','#ffc146')+
  paint('M-37 3Q-3 11 17-3L17 5Q-3 19-34 6M19 3L36-11L32 0L34 14Z','#ea7c31')+
  line('M-17-12Q-7-1-18 11M0-12L-6 4M11-7L5 5','#b34b24',3)+
  line('M-29-7L-24-9M-11-11L-7-11','#fff9b5',3)+
  oval(-25,-1,4,4,'#61321e')+oval(-26,-2,1.4,1.4,'white')
 function bowl(base,shade,broth){
  return path('M30 72V82Q48 90 66 82V72Z',shade)+
   path('M6 45Q9 80 48 80Q86 80 90 45Z',base)+
   paint('M14 63Q57 84 81 49L88 48Q81 79 46 78Q23 77 14 63',shade)+
   line('M18 59L24 64','#fff9d8',4)+line('M32 68L34 69','#fff9d8',3)+
   oval(48,45,42,17,'#fff7ca',edge)+oval(48,45,36,12,broth,'#c6824b',2)
 }
 const dishes=[
  // 桃花糕，竹蒸笼
  path('M7 53H89V67C81 88 18 88 7 67Z','#e7a153')+
  line('M15 65Q45 87 83 65','#ffd678',4)+line('M32 67L32 79M70 66L70 78','#9c5623',3)+
  oval(48,53,41,17,'#ffdc96',edge)+oval(48,53,35,12,'#974823')+
  leaf(54,38,-14,1.47)+
  path('M14 34H82V48Q81 56 69 56C60 68 36 68 28 57Q15 54 14 46Z','#ff9290')+
  line('M30 44L30 54M66 43L66 53','#d45c54',3)+
  path('M34 21C38 6 60 7 62 21C82 14 93 34 71 42C76 56 56 61 48 48C39 62 16 55 24 40C5 33 15 14 34 21Z','#ffb8b7')+
  line('M22 30Q22 24 29 24M41 19L45 17M31 44L34 42','#fff0db',4)+
  line('M47 32L33 39M48 32L63 39M48 33V24','#f37d79',4)+oval(48,33,10,7,'#ffcf42','#bc5b28',2.5)+oval(45,31,4,2,'#fff7b2'),
  // 青团，嫩叶托
  path('M6 65Q14 37 51 48Q75 37 90 61Q59 100 6 65Z','#70ad55')+
  oval(48,57,34,17,'#4d9143')+green(49,33)+green(27,54)+green(65,55)+
  line('M34 58L36 56M60 62L58 60M69 59L71 57','#fff8be',2.9)+
  path('M8 64Q33 76 78 71Q53 97 8 64Z','#afd848')+
  line('M22 71L59 78','#61a847',3)+leaf(51,22,9,.82)+bloom(55,24,.73),
  // 紫薯糕，层层米香
  oval(48,69,43,14,'#ffc261',edge)+oval(48,67,40,11,'#fff4cc')+
  path('M14 31L49 17L82 32V63L46 76L14 62Z','#c58ada')+
  paint('M46 46L80 33V62L46 74Z','#9a5db7')+
  path('M15 41L46 54L81 41V51L46 64L15 51Z','#fff2cb','#995039',2.4)+
  path('M14 31L49 16L82 32L46 45Z','#e5b3f2')+
  line('M23 31L45 40M20 55L20 60','#fff0f5',3)+
  line('M31 30L56 20M45 35L66 26','#bf78cd',4)+
  leaf(46,28,5,.74)+bloom(43,27,.76),
  // 鲜虾粥，青瓷碗
  steam+bowl('#a0ebea','#53b4c1','#ffedb3')+
  paint('M15 46Q18 38 28 41Q36 31 48 42Q61 37 79 48Q48 61 15 46','#fffce6')+
  group(55,32,1.07,-12,prawn)+scallion(31,44)+scallion(72,46)+
  line('M33 68Q38 74 43 68Q48 74 53 68Q58 74 63 68','#307fa6',3),
  // 红果团，糖衣竹签
  line('M15 83L70 25',edge,9)+line('M15 83L70 25','#ffce6e',4)+
  berry(34,63,.96)+rice(51,43,.96)+berry(65,24,.96)+
  path('M48 11Q58 10 69 20Q49 30 48 11Z','#8bc844','#74542a',2.6)+
  leaf(29,72,65,.98)+
  paint('M35 38Q51 48 56 37Q61 33 66 38Q70 46 63 49Q60 50 57 47Q52 57 47 52V48Q35 48 35 38','#ef6251'),
  // 茶香鱼，翠叶拼盘
  oval(48,54,44,25,'#70c6b2',edge)+oval(48,50,42,23,'#fff6cf',edge,2.5)+
  oval(48,52,35,16,'#cb6331')+
  leaf(25,45,-49)+leaf(29,40,-2,1.4)+leaf(58,58,50)+
  group(48,43,1,-9,fish)+leaf(42,59,58,.71)+leaf(43,57,21,.77)+
  line('M19 65L25 68M31 70L34 71','#fff6cf',3),
  // 桃花酿丸，粉釉盏
  bowl('#ffb5b0','#e87a79','#ff9d61')+
  leaf(53,28,-7)+
  path('M36 16Q17 37 39 50Q72 53 66 29Q62 18 51 22Q45 14 36 16Z','#ffa08e')+
  paint('M36 21Q46 26 46 36Q50 24 59 25Q71 42 50 47Q24 45 36 21','#ffe7a1')+
  rice(27,41,.64)+rice(66,40,.65)+rice(45,48,.59)+
  bloom(57,38,.66)+bloom(49,70,.73),
  // 双鲜煲，陶锅
  path('M12 47H3V56L18 65M84 47H93V56L78 65','#c45831')+
  path('M12 43V62Q14 83 48 83Q83 83 84 62V43Z','#d46336')+
  paint('M15 58Q50 68 82 54L81 63Q72 84 44 81Q22 80 15 69Q41 79 61 69L17 65Z','#94432f')+
  line('M24 69L34 73','#ffb762',3.5)+oval(48,43,40,19,'#f59f49',edge)+
  oval(48,43,35,14,'#c34b29',edge,2.5)+
  group(56,33,.81,-20,fish)+group(33,31,.87,-25,prawn)+leaf(43,48,31,.84)+scallion(69,48)+line('M32 60Q48 65 64 60','#ffcb6b',2.5),
  // 红果薯泥，轻乳花边托
  path('M16 59L25 78Q46 89 71 78L80 59Z','#ffbe59')+
  line('M30 64L35 79M47 65V82M66 64L62 79','#c6702e',3)+
  path('M16 61Q6 51 21 44Q15 35 32 31Q29 20 52 17Q52 25 64 29Q78 34 72 43Q87 48 78 61Q52 74 16 61Z','#dc9ce5')+
  paint('M20 62Q62 66 73 44Q84 55 75 60Q54 72 20 62','#a058af')+
  line('M22 44Q36 52 60 40M32 31Q36 36 49 34','#a558ae',3)+
  line('M21 54L26 56M28 39L31 40','#ffe1ef',4)+
  path('M18 35Q24 24 39 28Q60 24 73 39Q69 46 62 42Q56 55 48 49V42Q37 46 34 38Q28 51 21 45Z','#f85256','#993424',2.4)+
  line('M26 35L30 33M54 38L55 36','#ffbfb7',3.3)+leaf(51,27,-5,.98)+berry(45,19,.73)
 ]
 const icons=dishes.map(body=>'<svg class="dnPlate" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>')
 return index=>icons[index]||icons[0]
})()
