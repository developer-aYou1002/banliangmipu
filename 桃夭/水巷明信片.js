// 沿河三景。把取到的回礼嵌进题册，也可单独摆进相框。
;window.waterPost=function(i){
 if(![0,1,2].includes(i))return ''
 const id='watercard'+i+'-',night=i===2,pond=i===1
 const name=['柳堤早船','荷塘放鱼','月下归帆'][i]
 const url=n=>'url(#'+id+n+')'
 const group=(x,y,s,r,art)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')">'+art+'</g>'
 const list=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
 const path=(d,fill,stroke='none',w=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
 const line=(d,c,w)=>path(d,'none',c,w)
 const oval=(x,y,a,b,c,opacity=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" opacity="'+opacity+'"/>'
 const disc=(x,y,n,c,o=1)=>oval(x,y,n,n,c,o)
 const grad=(n,colors)=>'<linearGradient id="'+id+n+'" x2="0" y2="1">'+colors.map((c,k)=>'<stop offset="'+k/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
 const shine=(x,y,k)=>group(x,y,k,0,path('M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11Z','#fff6c2'))
 const glare=(x,y,k)=>group(x,y,k,0,disc(0,0,27,'#ffbb45',.085)+disc(0,0,19,'#ffde6a',.18)+disc(0,0,11,'#ffe47f',.32))
 const ink=night?'#354164':'#665245',foam=night?'#96cdd0':'#fff4c5'
 const ripples=(x,y,k,c)=>group(x,y,k,0,
   list(3,j=>'<ellipse rx="'+(44+j*16)+'" ry="'+(12+j*7)+'" fill="none" opacity="'+(.84-j*.23)+'" stroke="'+c+'" stroke-width="2" stroke-dasharray="60 9 38 18" stroke-dashoffset="'+(-12*j)+'"/>'))
 const sky=grad('sky',night?['#302e67','#665d9a','#eca194']:['#8fd2d5','#ffedba','#ffdfad'])
 const water=grad('water',night?['#816a9e','#344981','#172e5b']:pond?['#308f93','#83cec0','#46a0a0']:['#e0efc3','#72c6b4','#4c999f'])
 const defs='<defs>'+sky+water+grad('petal',['#fe7792','#ffc3ba','#fff6dc'])+grad('lotus',['#bada75','#568e59'])+grad('wing',['#ffffd8','#fdbf40'])+grad('glow',['#fffbd6','#ffc669'])+'<clipPath id="'+id+'trim"><rect x="12" y="12" width="476" height="312" rx="5"/></clipPath></defs>'
 const houses=(x,y,s,r)=>group(x,y,s,0,list(5,j=>{
  let a=(j%3)*8
  return group(r*j*30,(j%2)*4,1,0,
   path('M-27 0V-'+(28+a)+'H23V0Z',night?'#484774':'#fff0ce')+
   path('M-34 -'+(25+a)+' Q-21 -'+(23+a)+' 0 -'+(49+a)+'Q24 -'+(24+a)+' 30 -'+(26+a)+'L23 -'+(19+a)+'H-26Z',night?'#343864':'#627777')+
   line('M-23 -'+(18+a)+'V0M18 -'+(18+a)+'V0',night?'#312f58':'#af7b57',4)+
   path('M-12 -17h21v14h-21Z',night?'#ffcf6e':'#cb8b69')+
   line('M-5 -17V0M2 -17V0',night?'#704157':'#f2c491',3))
 }))
 const bridge=(x,y,k)=>group(x,y,k,0,
   path('M-123 2Q0-114 123 2L73 4Q0-69-73 4Z',night?'#424369':'#f7dca9',night?'#35305f':'#b28860',2)+
   line('M-122 -8Q0-122 122-8',night?'#ec9e6a':'#af6642',5)+
   list(9,j=>group((j-4)*26,-65+(j-4)**2*2.6,1,0,line('M0-9V14',night?'#ce8460':'#9b653e',5)+disc(0,-9,4.5,night?'#ffd476':'#db9361'))))
 const boat=(x,y,k,art)=>group(x,y,k,0,
   oval(-4,13,125,10,night?'#151c44':'#237880',.42)+
   line('M-133 16Q-87 27-52 20M41 22Q82 27 112 14',foam,2.4)+art+
   path('M-127-22Q-60-9 29-13Q92-14 126-28L111-7Q105 5 82 9H-76Q-111 7-127-22Z',night?'#723b43':'#b86535',night?'#392642':'#703b29',4)+
   line('M-122-18Q-62 2 43-5Q91-7 117-19',night?'#ffbe66':'#f6c56a',5)+
   path('M-2-11q7 6 13 1l-1 13H1Z','#78412c'))
 function waterfront(){
  const x=night?162:316,y=night?77:75
  const ridge=night?'#424978':'#74afa3'
  return path('M0 0H500V185H0Z',url('sky'))+
   list(3,j=>disc(x,y,(night?42:29)+j*14,'#fff1bc',j===0?1:.18))+
   (night?list(31,j=>disc(35+(j*121)%430,22+(j*51)%98,1+j%3*.38,'#ffdf98',.78))+
    shine(254,58,.95)+shine(361,86,.7)+shine(81,74,.74):
    line('M226 70q7-2 12 4 2-9 12-8M246 52q9-3 15 5 3-10 12-9',ridge,4))+
   path('M0 135Q66 69 145 141Q215 89 296 125Q390 42 500 129V174H0Z',night?'#655889':'#9ac6ad')+
   path('M0 117Q98 88 182 163Q230 120 319 150Q404 87 500 107V183H0Z',ridge)+
   houses(42,169,.94,1)+houses(467,169,1.16,-1)+
   path('M0 165H500V338H0Z',url('water'))+
   list(38,j=>group(9+j*73%478,173+j*31%156,1,0,oval(0,0,4+(j*7)%26,1+j%2,foam,.22)))+
   list(13,j=>oval(x+Math.sin(j*7)*14,170+j*12,10+(j*13)%23,1.6,'#ffcf74',.72-j*.035))+
   bridge(night?211:323,171,night ? .82 : .70)
 }
 function willow(x,y,n,r){
  return group(x,y,n,r,list(5,j=>{
   const len=54+j*17
   return group(j*20,0,1,-15-j*3,
    line('M0-20Q-20 46 4 '+len,'#5d833f',2)+
    list(7,u=>group(-8+Math.sin(u*.91)*4,len*u/8,1,u%2?25:-42,
     path('M0 0Q-11 9 0 26Q7 9 0 0Z',u%2?'#4f975c':'#85b865'))))
  }))
 }
 const duck=group(16,-54,1,0,
  path('M-35 15Q-46 43-30 52H39Q48 33 26 11Z','#347ba0',ink,3)+
  path('M-24 17Q-63-2-62 23Q-59 41-36 41M25 23Q55-21 62-3Q65 33 37 37',url('wing'),ink,3)+
  path('M-36 18Q0 26 35 18Q18 32 1 31L-12 41-17 33Z','#fff8dc',ink,2.5)+
  path('M-45-10Q-47-48 1-50Q49-51 45-9Q64 20 17 22L-21 21Q-57 17-45-10Z',url('wing'),ink,3.5)+
  line('M-30-6Q-24-16-17-7M16-7Q23-18 29-9','#63351f',4)+
  oval(-32,4,9,5,'#fa9871')+oval(32,4,9,5,'#fa9871')+
  path('M-14 1Q0-8 14 1Q6 19 0 17Q-8 17-14 1Z','#eb793d',ink,2.2)+
  line('M-9 3Q0 8 9 3','#8f4c28',1.7)+
  group(-6,-37,1,-12,path('M-40 0Q-41-31-7-34Q27-35 37-3Z','#ffbe57',ink,3.5)+
   path('M-41-9Q0-18 39-9V0H-43Z','#306984',ink,2.5)+oval(0,1,58,9,ink)+oval(0,0,55,6,'#ffcf6e')+
   path('M-26-11Q-43-24-52-16Q-47-6-31-7L-46 12-37 14Z','#5281a1',ink,2)))
 const parcels=group(-70,-44,1,0,path('M-25 0H29V32H-25Z','#e98c49',ink,2.8)+path('M-30-8H34V2H-30Z','#ffce71',ink,2.8)+line('M-3-6V30M9-6V30','#943a27',5)+path('M0-10Q-28-28-16-30Q-6-31 1-16Q14-39 22-24Q24-15 0-10Z','#ff7663',ink,2))
 const morning=()=>waterfront()+boat(206,271,1.16,parcels+duck)+
  line('M-6 133Q62 65 144 0','#795942',17)+willow(24,8,1.34,13)+willow(169,-29,.79,6)+
  list(8,j=>group(97+j*51,217+Math.sin(j*2.1)*62,.9,j*72,oval(0,0,7,4,'#ffaba6')))+shine(380,209,1.25)+shine(337,292,.87)
 function lotus(x,y,n,r){
  return group(x,y,n,r,
   oval(0,6,56,9,'#236860',.5)+
   list(5,j=>group(0,3,1,[-66,66,-35,35,0][j],path('M0 0Q-30-21 0-58Q30-21 0 0Z',url('petal'),'#dc6b82',2.4)+line('M0-12Q-6-28-1-42','#fff0d7',2)))+
   oval(0,4,16,6,'#ffbd68'))
 }
 const pad=(x,y,k,r)=>group(x,y,k,r,
  path('M0 0L54-7C63-46-50-59-57-5S59 49 56 15Z',url('lotus'),'#397e52',2.4)+
  line('M-46 4L0 0-29-32M-18 30L0 0 16-31M27 26L0 0','#448559',2.1)+
  oval(-23,-13,7,5,'#daf0c1')+disc(-12,-8,3,'#fff7cd'))
 const koi=(x,y,k,r)=>group(x,y,k,r,
  path('M-39 2Q-54-28-87-28Q-80-10-71-3Q-85 2-94 17Q-66 21-39 2Z','#ffb68b','#ab563f',2.2)+
  path('M-1-12Q-14-47-29-35Q-22-17-14-9M8 13Q-13 44-31 27L-8 4Z','#ffcc97','#ae6347',2.2)+
  path('M-54 2C-5-16-9-38 33-27C83-14 48 30 9 17Q-15 6-54 4Z','#fff8df','#966046',2.5)+
  path('M-24-8Q-8-23-6-22Q3-13-3-3Q13-2 4 14L-8 10Q-26-1-24-8M12-15Q9-27 27-27Q47-27 35-11Q28-2 12-15Z','#ed6441')+
  oval(31,8,8,5,'#fda562')+disc(44,-10,5,'#4d382e')+disc(45,-12,2,'white')+
  line('M-34 2Q-19-6-8-5','#f6c283',3))
 function pondView(){
  return path('M0 0H500V338H0Z',url('water'))+
   list(60,j=>disc(j*67%498,7+j*97%318,1+j%5,'#e8fbbe',.22))+
   pad(37,18,1.2,15)+pad(102,85,1.31,6)+pad(170,21,1.06,92)+lotus(109,91,1.02,6)+
   pad(303,41,.65,18)+pad(51,236,.9,-24)+pad(16,199,.57,31)+pad(196,304,.83,116)+
   ripples(228,141,1.25,'#f8ffcf')+koi(221,134,1.19,-27)+
   ripples(301,210,.88,'#fff8cb')+koi(303,206,.88,158)+
   pad(482,201,1.15,146)+pad(421,282,1.65,-18)+pad(324,304,.8,154)+
   lotus(419,279,1.22,-8)+lotus(345,299,.63,-12)+
   list(4,j=>disc(280+j*10,91-j*11,3+j%3.4,'#dcf4dc',.76))+
   shine(101,172,1.19)+shine(343,144,.84)+shine(248,257,.64)
 }
 function lamp(x,y,k){
  return group(x,y,k,0,glare(0,0,1.45)+line('M0-27V28','#ffbd57',3)+
   path('M-6-12Q-23 0-6 12H6Q23 0 6-12Z',url('glow'),'#eb714c',2)+
   line('M-6-12H6M-6 12H6','#ce5437',4))
 }
 const sail=group(297,230,.96,0,
  line('M0 0V-155','#502f47',7)+path('M-3-149Q-68-111-72-35L-4-19Z',url('glow'),'#834250',4)+
  path('M9-133Q57-93 70-41L9-23Z','#eb8961','#78364e',4)+
  line('M-7-116L-32-114M-7-75L-56-82M-7-44L-69-61','#bc5f4e',3)+
  line('M15-100L37-97M15-66L54-73','#9f454b',4)+
  path('M3-151Q41-148 54-160L44-148 58-137Q33-126 3-133Z','#f55946'))
 function evening(){
  return waterfront()+list(5,j=>lamp(130+j*40,97+(j-2)**2*6,.67))+
   sail+boat(294,240,.98,lamp(-78,-39,1)+lamp(88,-39,.75))+
   list(5,j=>group(13+j*6,332,1,-22+j*15,path('M-4 0Q-10-48 6-77Q3-36 5 0Z','#1d4159','#202953',1.5)+line('M0 0Q-12-59-7-92','#374970',3)+oval(-6,-89,3.5,15,'#cb774b')))+
   list(3,j=>group([109,365,437][j],[289,273,303][j],[.81,.61,.86][j],0,oval(0,9,32,5,'#ffc281',.32)+lotus(0,0,.53,0)+glare(0,-28,.88)+disc(0,-28,6,'#ffeda0')))+
   shine(220,263,.8)+shine(261,298,.64)+shine(110,186,.72)
 }
 const stamp=group(440,59,1,9,
  path('M-31-31H31V31H-31Z','#fff4d6','#fff4d6',2)+
  list(4,n=>group(0,0,1,90*n,list(9,j=>disc(j*7-28,-31,3,'#fff4d6'))))+
  '<rect x="-31" y="-31" width="62" height="62" fill="'+['#abcf99','#9de1d5','#65699c'][i]+'" stroke="#fff4d6" stroke-width="4" stroke-dasharray="4 4"/>'+
  (night?disc(0,0,21,'#ffe99a')+disc(9,-6,18,'#65699c')+shine(11,-1,.92):pond?lotus(0,13,.46,0):group(1,6,.26,0,duck))+
  '<circle cx="-31" cy="20" r="24" fill="none" stroke="#8a3e2f" stroke-width="2.2" opacity=".7"/>'+
  '<g opacity=".8">'+list(3,j=>group(-90,9+j*8,1,0,line('M0 0q17-5 30 0T62 0','#9f4635',2)))+'</g>')
 return '<svg viewBox="0 0 500 336" style="display:block;width:100%;height:auto;aspect-ratio:500/336;margin:7px auto;border-radius:12px;box-shadow:0 3px 0 #b47a47" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+name+'水巷明信片" stroke-linecap="round" stroke-linejoin="round">'+defs+
  '<rect x="1" y="1" width="498" height="334" rx="15" fill="#fff6d9" stroke="#c68850" stroke-width="2"/><g clip-path="'+url('trim')+'">'+[morning,pondView,evening][i]()+stamp+'</g></svg>'
}
