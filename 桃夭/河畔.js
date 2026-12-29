// 五位沿河伙伴。坐标系为 200 × 200，脚掌落在 187，身体、小爪和用具各保留完整轮廓。
// 返回的 SVG 可脱离样式作为静态图解码。每张图的局部颜料唯一，以兼容同屏陈列和照片导出。
;(()=>{
 'use strict'
 let count=0
 const names=['浮浮','芋圆','冰啵','铃枝','栗栗']
 // 米兜原画的另外三格。坐标始终使用 1254 方形原画，便于逐条核对轮廓。
 // 内联角色直接复用米兜的 #mdOriginal。独立导出用 standalone 选项，节服舞台
 // 首次打开才缓存三小格，避免为每个动作层重复解码整张图集。
 const frames={
  2:[22,587,655,76,600,540,608],
  3:[576,582,661,650,598,514,617],
  4:[625,5,600,660,8,540,570]
 }
 const cards={}
 let atlas
 window.riverAtlasReady=()=>atlas??=(async()=>{
  const image=new Image()
  image.src=ART.midou
  await image.decode()
  const c=document.createElement('canvas')
  c.width=64;c.height=70
  c.getContext('2d').drawImage(image,254,174,64,70,0,0,64,70)
  cards.eye=c.toDataURL()
  for(const [i,[,,,x,y,w,h]] of Object.entries(frames)){
   c.width=Math.ceil(w*.72);c.height=Math.ceil(h*.72)
   c.getContext('2d').drawImage(image,x,y,w,h,0,0,c.width,c.height)
   cards[i]=c.toDataURL('image/jpeg',.965)
  }
 })().catch(e=>{atlas=null;throw e})
 function original(i,options,split){
  const [left,top,span,sx,sy,sw,sh]=frames[i]
  const fest=i===2&&options.fest,uid='rxInk'+(++count)+'_',defs=[]
  const inline=!split&&!options.standalone&&document.getElementById('mdOriginal')
  const src=inline?'mdOriginal':uid+'page'
  if(!inline){
   const tile=split&&cards[i]
   defs.push('<image id="'+src+'" preserveAspectRatio="none" x="'+(tile?sx:0)+'" y="'+(tile?sy:0)+'" width="'+(tile?sw:1254)+'" height="'+(tile?sh:1254)+'" href="'+(tile||ART.midou)+'"/>')
  }
  const p=(d,f,s='none',w=4)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
  const line=(d,s,w)=>p(d,'none',s,w)
  const oval=(x,y,a,b,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"/>'
  function wash(id,tints,radial=false){
   const tag=radial?'radialGradient':'linearGradient',k=uid+id
   defs.push('<'+tag+' id="'+k+'" '+(radial?'':'x2=".15" y2="1"')+'>'+tints.map((t,k)=>'<stop offset="'+k/(tints.length-1)+'" stop-color="'+(t||tints[0])+'" stop-opacity="'+(t?1:0)+'"/>').join('')+'</'+tag+'>')
   return 'url(#'+k+')'
  }
  const skin=wash('cream',['#fff2e4','#fff1e4','#fff1e4',null],true),fur=wash('cheek',['#fff8ef','#fff0e2','#f4d0bd'])
  const rouge=wash('pink',['#ff907b','#ffbaa7',null],true),honey=wash('shine',['#fffde0','#ffdb83','#e69a44'])
  const gold='#ffdc88',brown='#8c4428'
  const group=(role,v,attrs='')=>'<g class="rx'+role+'"'+attrs+'>'+v+'</g>'
  const move=(x,y,v)=>'<g transform="translate('+x+' '+y+')">'+v+'</g>'
  const pivot=(role,x,y,v)=>move(x,y,group(role,move(-x,-y,v)))
  function cut(d,inside='<use href="#'+src+'"/>'){
   const id=uid+'part'+defs.length
   defs.push('<clipPath id="'+id+'"><path clip-rule="evenodd" d="'+d+'"/></clipPath>')
   return '<g clip-path="url(#'+id+')">'+inside+'</g>'
  }
  const closed=(x,y,r=0)=>'<g transform="translate('+x+' '+y+') rotate('+r+')">'+oval(0,0,41,43,skin)+line('M-20 1Q-1-19 20 1','#813c20',10)+'</g>'
  const lids=v=>group('Grin',v,' opacity="0"')
  const glint=(x,y,r)=>pivot('Glint',x,y,oval(x,y,r,r,'#fff'))
  const shine=(x,y,r=1)=>'<g transform="translate('+x+' '+y+') scale('+r+')">'+p('M0-19Q2-1 14 0Q1 1 0 19Q-1 1-14 0Q-2-1 0-19Z',honey,'#df8124',2.8)+'</g>'
  const surprise=(x,y)=>group('Spark',shine(x,y)+shine(x+20,y-25,.55),' opacity="0"')
  function mouth(x,y,outline){
   return oval(x,y+4,39,36,skin)+pivot('Murmur',x,y-8,cut(outline))
  }
  const flush=(x,y)=>group('Tint',oval(x,y,55,30,rouge),' opacity="0"')
  // 画布里分别转动脸和双手。游戏中的关节还包括小耳朵、挂件、脚和手持物。
  function layers(base,head,hands,feet){
   const wrap=s=>'<g transform="scale('+(200/span)+') translate('+(-left)+' '+(-top)+')">'+s+'</g>'
   const cls=options.avatar?'alActor alWho'+i+(fest?' ftUniform ':' '):options.crew?'liArt ':''
   const opening='<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 200 200" class="'+cls+'rxActor miPaint rxOriginal rxID'+i+(fest?' rxFest':'')+'" stroke-linejoin="round" stroke-linecap="round" aria-label="'+names[i]+'" role="img">'
   const svg=s=>opening+'<defs>'+defs.join('')+'</defs>'+s+'</svg>'
   if(split)return [feet+base,head,hands].map(v=>svg(wrap(v)))
   const shadow=oval(100,185,51,6,'#9a512e22')+oval(100,185,39,4,'#8d402122')
   return svg(shadow+wrap(feet)+group('Sway',wrap(base)+group('Look',wrap(head))+wrap(hands)))
  }
  function moon(x,y,r){
   return '<g transform="translate('+x+' '+y+') scale('+r+') rotate(-22)">'+p('M35 17A40 40 0 1 1-10-40Q-32 13 35 17Z',honey,'#a36026',3)+shine(15,-14,.68)+'</g>'
  }
  function penguin(){
   const ink='#584464',blue=wash('indigo',['#8790c1','#4a558d','#323369']),aqua=wash('jade',['#b6f2de','#57baba','#40869b'])
   const tuft=pivot('Feather',320,698,cut('M228 685C219 686 212 655 237 632C264 601 343 611 347 649Q354 683 318 711Q304 661 270 655Q238 645 228 685Z'))
   const skull='M126 931Q74 944 119 857Q111 843 124 823Q169 719 300 689L319 711L343 686Q410 680 442 711C557 742 519 793 471 786L487 818Q464 829 461 845Q430 871 427 889L446 939Q411 945 387 976L359 979Q291 942 209 960L171 978Q142 962 126 931Z'
   const face=p('M164 915Q179 976 248 985L387 992Q519 967 487 821L420 788Q354 824 278 857Z',fur,ink,4)+
    p('M279 729Q296 685 356 689L392 729Z','#7c86bd')+cut(skull)+
    oval(461,877,34,35,skin)+line('M472 878L478 867M460 881L466 870M448 882L454 872','#ed9587',4)+
    glint(292,858,6)+glint(420,827,6)+lids(closed(291,868,-12)+closed(424,836,-12))+
    mouth(368,871,'M334 859Q355 821 394 850L392 860Q386 898 378 905Q361 911 334 866Z')+
    flush(241,905)+flush(459,878)
   const badge=fest?p('M119 822Q176 706 351 686Q413 681 445 714Q289 692 122 857Z',blue,ink,4)+
    line('M126 836Q233 692 409 701',gold,5)+shine(164,791,.6)+shine(289,727,.6)+
    oval(200,774,37,37,honey)+oval(200,774,32,32,blue)+moon(200,775,.62)+
    pivot('Beads',193,804,line('M191 804L180 844M209 806L205 834',gold,4)+oval(180,845,6,8,honey)+oval(205,835,5,7,honey)):''
   const head=face+badge+tuft+surprise(470,685)
   const torso='M233 1003Q346 1030 444 1001L461 1011Q509 1088 503 1104L481 1123Q479 1157 439 1169Q425 1154 406 1159L354 1176L305 1176Q260 1167 237 1159L211 1170Q167 1171 145 1134Q130 1120 144 1080L191 1000Z'
   const feet=p('M220 1159Q320 1136 426 1160Q417 1172 330 1181Q272 1185 220 1159Z',fur,ink,3)+pivot('StepL',244,1167,cut('M220 1165Q259 1172 307 1174Q318 1204 242 1199Q200 1198 220 1161Z'))+
    pivot('StepR',401,1167,cut('M355 1174L414 1156Q448 1163 434 1188Q422 1203 374 1196Q351 1194 355 1174Z'))
   const left=pivot('Fin',226,1007,cut('M102 1033Q124 995 191 987Q233 975 241 1002Q238 1033 211 1056Q159 1101 108 1074Q88 1061 102 1033Z'))
   const mantle='M190 981L440 970L501 1102Q408 1168 148 1122Z'
   const body=p('M136 1086L162 973Q271 943 440 960L466 1090Q343 1159 171 1127Z',blue,ink)+cut(torso)+
    (fest?p(mantle,blue,'#795243',6)+line('M175 1116Q288 1145 478 1104',gold,5)+
      p('M268 994L379 985L404 1140Q325 1160 243 1145Z',aqua,gold,6)+
      line('M165 1112Q192 1083 208 1110Q225 1085 246 1117M417 1114Q436 1088 454 1105Q466 1084 481 1094',gold,5)+
      moon(324,1103,.85)+shine(206,1072,.75)+shine(413,1065,.7)+
      '<g opacity=".14">'+cut(mantle)+'</g>'+
      '<g stroke-dasharray="7 8">'+line('M276 1027Q270 1098 256 1135M376 1025Q382 1082 393 1131','#fff3c4',3.2)+'</g>'+
      line('M185 993Q158 1062 164 1117M455 1004Q482 1064 490 1098',gold,5):'')+left
   const collar=cut('M163 992Q168 977 191 966Q251 939 360 978Q375 961 393 969Q416 941 457 935L486 950Q457 957 445 1002L426 1009L440 1093Q409 1096 381 1048Q337 1100 321 1098Q297 1074 360 1011Q307 1034 222 988Z')
   const cherry=pivot('CherryStem',526,819,cut('M497 821Q496 790 520 792Q535 759 553 760Q564 761 554 769Q532 771 529 794Q555 798 545 817L525 831Z'))
   const ice=cut('M440 882L449 867L459 860L473 842Q481 819 502 812L512 828L527 830L539 814Q564 815 569 835Q586 845 585 860Q595 864 596 879Q614 886 590 917Q579 942 540 952L537 957Q582 964 555 980Q519 992 491 978Q465 961 503 960L504 951Q454 945 440 905Q431 890 440 882Z')+cherry+shine(463,881,.43)
   const lantern=pivot('Light',520,942,line('M525 962L532 850',brown,13)+line('M525 962L532 850',gold,7)+
    oval(530,867,60,60,honey)+oval(530,867,54,54,blue)+line('M506 810Q534 766 550 810',gold,5)+moon(529,871,1.06)+shine(583,808)+
    pivot('Beads',550,913,line('M550 913L566 979M552 927L578 962',gold,5)+oval(566,979,7,11,honey)+oval(578,962,6,8,honey)))
   const fin=p('M454 986Q464 932 526 929Q554 1016 475 1043L446 1001Z',wash('fin',['#ced1e5','#9896c6','#65618f']),ink)+
    cut('M453 997L468 970Q495 996 533 985Q520 1034 480 1043Z')
   const right=options.reach?'':pivot('Lift',459,997,fin+(fest?lantern:ice))
   return layers(body,head,collar+right,feet)
  }
  function deer(){
   // 铃铛跟着耳根移动，铜铃另有一层延迟。耳尖和耳饰不共用转轴。
   const left=pivot('DoeEar',792,769,cut('M804 721Q729 670 675 709Q655 726 669 776Q678 815 717 823L717 817L728 816L730 830Q756 839 791 818L815 777Z')+
    pivot('Chime',722,822,cut('M717 817Q732 808 727 830Q747 838 735 857Q777 899 735 904Q717 933 709 900Q668 895 712 855Q697 843 717 817Z')))
   const right=pivot('DoeEarR',1043,742,cut('M1002 709Q1020 664 1070 640Q1113 623 1136 639Q1153 660 1135 729Q1117 781 1071 785L1029 762Z'))
   const antlers=cut('M839 686L819 690Q811 680 782 676Q759 651 782 646L809 654Q811 631 823 620Q842 611 839 634Q830 655 844 672Z M939 710Q952 685 931 675Q921 640 956 665Q974 644 948 623Q937 590 977 616L988 634Q1023 604 1022 633Q1020 645 993 654Q977 676 975 710Z')
   const flower=pivot('Petal',841,712,cut('M807 721Q791 691 833 686Q849 658 872 680L873 692Q892 689 892 710Q893 725 874 726Q872 749 845 746Q825 764 810 743Q768 758 771 729Q774 714 807 721Z'))
   const face=p('M809 771Q884 738 977 780Q1069 794 1078 855Q1078 934 1011 973L876 972Q768 937 809 771Z',fur)+
    cut('M797 731L809 746L840 745L871 731L889 702Q916 696 943 700L945 707L974 706Q1041 722 1078 824Q1129 885 1068 926L1059 910Q1073 895 1039 899Q1033 875 1024 901Q990 888 1001 906L1022 911Q968 918 946 946Q917 944 871 965Q753 940 776 839L788 812Q791 797 804 763Z')
   const head=left+right+antlers+face+line('M890 702Q916 695 943 699M977 704Q1012 708 1041 742',brown,3.7)+flower+
    glint(891,844,7)+lids(closed(888,853,-8))+
    cut('M955 825H982V845H955Z')+mouth(968,869,'M941 839Q961 823 987 840Q990 877 982 891Q954 906 941 852Z')+flush(864,893)+flush(1050,855)+surprise(766,667)
   const rose=wash('veil',['#e4afc5','#af719c','#f8d6dc'])
   const tail=pivot('DoeTail',756,1070,cut('M773 1027Q727 1009 694 1035Q677 1066 723 1099Q734 1075 762 1053Z'))
   const hem='M811 1000Q796 970 827 955L881 965L931 947L1000 962L1084 963Q1129 985 1130 1024Q1157 1063 1123 1090Q1144 1112 1113 1121Q1126 1152 1083 1147Q1072 1172 1030 1168L995 1159L950 1171Q916 1193 869 1174L819 1176L809 1168Q772 1182 754 1151Q718 1141 725 1100Q672 1084 698 1038Q710 1023 736 1029L777 1007Q780 991 809 991Z'
   // 在移动的绷子下面补出同色衣襟，下摆保留原画的花边和花纹。
   const background=p('M714 1076Q717 1036 751 1030L781 1018L779 1071L743 1102Q724 1097 714 1076Z','#df9964',brown,3.2)+p('M796 1031Q809 946 922 939L1073 950Q1118 984 1118 1073Q1090 1139 1036 1159Q1009 1165 969 1158L798 1104Z',rose)
   const skirt=background+cut(hem,cut('M644 935H1172V1192H644Z M674 1010H738L732 1050L716 1101H680Z M844 993Q908 917 982 939L1104 943L1110 1001Q1066 1079 999 1073L1033 1087L1038 1159L978 1162L976 1088Q908 1068 884 1008Z'))
   const feet=pivot('StepL',847,1171,cut('M811 1168Q855 1183 885 1169Q892 1208 843 1203Q807 1202 811 1168Z'))+
    pivot('StepR',987,1165,cut('M947 1174L985 1155L1031 1165Q1026 1203 981 1202Q948 1202 947 1174Z'))
   const hoop=cut('M943 948Q970 910 1018 909L1003 907Q992 889 1023 895Q1034 878 1040 902Q1069 901 1059 916Q1086 927 1085 960L1101 1000Q1065 1063 1006 1063Q952 1063 937 1007Z')
   const paw=pivot('Needle',872,1010,cut('M809 1022Q875 943 918 946Q962 935 960 978Q941 1004 917 1016Q912 1082 869 1056Q823 1082 809 1022Z')+
    line('M945 974Q971 979 995 971','#cb6b60',2.5)+line('M950 976L972 962','#a56340',3))
   const sleeve=cut('M1090 958Q1125 944 1112 1000Q1103 1021 1089 1022Q1056 970 1090 958Z')
   const knot=pivot('Silk',1009,1061,cut('M985 1060Q1007 1050 1027 1065Q1037 1078 1018 1087Q1030 1124 1030 1152Q1009 1166 982 1154Q983 1105 993 1086Q972 1078 986 1064Z'))
   return layers(tail+skirt,head,pivot('DressLoop',1010,1009,hoop+sleeve+paw+knot),feet)
  }
  function hedgehog(){
   const chest=wash('chest',['#965430','#ad6640','#7c4225']),green=wash('dress',['#e7e2a6','#a5a369','#808642'])
   const outline='M723 208Q702 168 725 162Q743 155 756 152Q756 115 771 116Q786 112 800 114Q799 101 810 83Q813 74 854 86Q870 40 900 69Q920 42 925 43Q937 45 952 61Q970 43 984 61L1033 89L1084 121Q1128 102 1118 152Q1164 165 1151 191Q1184 197 1156 235Q1202 258 1160 292Q1200 327 1150 345Q1178 383 1139 393Q1158 430 1111 435Q1129 479 1088 482Q1094 532 1050 529Q1046 540 1026 542Q1013 532 949 544L896 549L818 545Q795 537 790 534Q751 540 760 490Q719 490 731 450Q684 447 712 399Q689 388 687 381Q686 374 705 341Q649 325 703 278Q682 260 681 244Q682 231 723 208Z'
   const apple='M982 89Q980 54 1014 31Q1042 15 1067 45Q1080 24 1087 25Q1094 27 1094 39L1079 47L1074 54L1088 53C1116 27 1161 48 1153 101L1150 104Q1146 95 1134 94Q1114 93 1104 86Q1106 131 1062 140Q1060 102 1009 122Q1003 85 982 89Z'
   const inner='M787 202Q751 242 761 292L779 315L727 361L725 405Q735 467 772 496L795 497L786 532L843 538L846 501L916 461L917 424Q974 437 1024 401L1018 364Q1086 366 1076 284L1057 210Q1002 147 924 201Q865 137 787 202Z'
   const spines=cut(outline,cut('M652 0H1196V566H652Z'+apple+inner))
   const base=p('M721 339L761 196L984 74L1098 142L1115 319L1054 493L868 535L815 544L777 530L731 448Z',chest)+spines
   const apron=p('M767 371Q851 334 1018 366L1022 425L950 498Q920 550 793 526Q769 521 779 506Z',green,brown,3)+
    cut('M910 424Q956 434 1008 413L1021 464L1030 507Q1031 536 923 532L847 526L845 499Q914 489 910 424Z')+
    '<g stroke-dasharray="11 9">'+line('M783 466Q765 521 860 519','#e8d39f',4)+'</g>'
   const fruit=pivot('SpineApple',1047,116,cut(apple)+glint(1030,54,7))
   const ears=pivot('RoundEarL',814,199,cut('M782 212Q743 186 782 145Q824 109 844 172Z'))+
    pivot('RoundEarR',1046,216,cut('M1015 192Q1046 148 1087 178Q1119 222 1065 248Z'))
   const face=p('M801 223Q883 198 981 216Q1093 245 1050 352Q942 366 814 340Q751 323 801 223Z',fur,brown,4)+
    cut('M779 219Q839 121 928 204Q1019 134 1067 243Q1103 331 1017 364Q946 322 886 337Q837 264 786 311Q741 294 779 219Z')
   // 眼睛睁开时借用同一原画中米兜眼睛的高光、瞳色，笑起来露出栗栗原来的弯眼睛。
   const retina=split&&cards.eye?'<image x="254" y="174" width="64" height="70" href="'+cards.eye+'"/>':undefined
   const open=(x,y,angle)=>'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+oval(0,0,43,29,skin)+
    '<g transform="scale(.82) translate(-286 -210)">'+cut('M260 211C260 178 293 174 307 194Q321 220 298 235Q260 246 260 211Z',retina)+'</g>'+glint(3,-8,5)+'</g>'
   const head=ears+face+group('Blink',open(851,235,11)+open(988,256,11))+
    cut('M902 231H928V247H902Z')+mouth(917,274,'M892 242Q906 232 943 246Q940 294 916 305Q891 303 892 249Z')+flush(813,263)+flush(1020,295)+surprise(742,101)
   const paws=cut('M876 357Q888 318 963 348Q1004 364 1019 410Q980 434 917 420L882 392Z')
   const basket=cut('M716 372Q745 354 766 355Q768 315 812 301Q853 289 886 340L894 397Q927 391 896 443Q902 491 854 498L783 495Q741 485 742 442L732 433L742 407L758 388Z')
   const tassel=pivot('BasketSilk',814,482,cut('M806 478Q823 464 824 489L835 526Q832 540 795 533L806 492Z'))
   const feet=pivot('StepL',858,539,cut('M816 539L899 545Q892 569 857 567Q826 568 816 539Z'))+
    pivot('StepR',986,539,cut('M946 542Q996 528 1027 538Q1018 576 973 565Q950 561 946 544Z'))
   const seam=options.reach?line('M781 459Q820 488 869 471Q884 442 871 418L783 424Q775 455 781 459','#797239',4)+
    '<g stroke-dasharray="10 7">'+line('M793 432Q783 474 861 464L864 433Z','#f5e3a1',3)+'</g>':''
   const hands=seam+pivot('Gift',957,394,(options.reach?'':basket+tassel)+paws)
   return layers(base+apron+fruit,head,hands,feet)
  }
  return i===2?penguin():i===3?deer():hedgehog()
 }

 function make(i,options,split){
  if(!Number.isInteger(i)||!names[i])return ''
  if((i===0||i===1)&&window.paintedRiver){
   const fresh=window.paintedRiver(i,options,split)
   if(fresh)return fresh
  }
  if(i>=2)return original(i,options,split)
  const fest=(i===1||i===2)&&!!options.fest,uid='riverInk'+(++count)+'_',colors=new Map(),defs=[]
  const ink=['#9b5521','#9b4c3b','#544367','#994f30','#884127'][i]
  function dye(spec){
   if(!spec.includes(' '))return spec
   if(colors.has(spec))return colors.get(spec)
   const [type,...tints]=spec.split(' '),r=type==='r',n=r?'radialGradient':'linearGradient'
   const attrs=r?'cx="40%" cy="35%" r="68%"':'x1="30%" y1="0" x2="53%" y2="100%"'
   const id=uid+defs.length,url='url(#'+id+')'
   defs.push('<'+n+' id="'+id+'" '+attrs+'>'+tints.map((t,j)=>'<stop offset="'+(j/(tints.length-1))+'" stop-color="'+t.slice(0,7)+'"'+(t.length>7?' stop-opacity="'+(parseInt(t.slice(7),16)/255).toFixed(2)+'"':'')+'/>').join('')+'</'+n+'>')
   colors.set(spec,url);return url
  }
  const brush=(f,s,w)=>' fill="'+dye(f)+'"'+(s===0?' stroke="none"':(s?' stroke="'+s+'"':'')+(w?' stroke-width="'+w+'"':''))
  const p=(d,f='none',s,w)=>'<path d="'+d+'"'+brush(f,s,w)+'/>'
  const a=(x,y,rx,ry,f,s,w)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+brush(f,s,w)+'/>'
  const e=(x,y,rx,ry,f)=>a(x,y,rx,ry,f,0)
  const line=(d,s,w=1.5)=>p(d,'none',s,w)
  const g=(k,v)=>'<g class="rx'+k+'"'+(k==="Spark"||k==="Grin"?' opacity="0"':'')+'>'+v+'</g>'
  const tr=(t,v)=>'<g transform="'+t+'">'+v+'</g>'
  const at=(x,y,v,r=0,sc=1)=>tr('translate('+x+' '+y+') rotate('+r+') scale('+sc+')',v)
  const turn=(x,y,r,v)=>tr('rotate('+r+' '+x+' '+y+')',v)
  const cream='r #fffdf3 #fff1d8 #efbd94',honey='r #fffac1 #ffcb59 #e58a29',apple='r #ffbb9d #f35d50 #b62933',mint='l #bfe0bd #75bc9e #3d876f',petal='r #fff7db #ffac9f #de5e65'
  const m=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
  const flower=(x,y,sc,f=cream)=>at(x,y,m(5,j=>turn(0,0,j*72,a(0,-4.8,3.5,4.5,f,'#c88047',.85)))+a(0,0,2.35,2.35,honey,'#b96129',.8),-10,sc)
  const flash=(x,y,r=1)=>at(x,y,p('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6','#fff9cc','#efad46',.9),0,r)
  const stitch=(d,c='#fff0ba',w=1.45)=>'<g stroke-dasharray="3 3">'+line(d,c,w)+'</g>'
  const glint=(x,y,s=1)=>at(x,y,e(0,0,3.7,1.9,'#ffffffbd')+e(6,2,1.3,1.3,'#fff8daba'),-28,s)
  const leaf=(x,y,r,sc,f='l #dcec89 #85b953 #4b823c')=>at(x,y,p('M0 0Q-12-9-2-22Q11-13 0 0Z',f,'#687639',1.5)+line('M0 0L-2-15','#fff7b1',1.2),r,sc)
  const spark=(x,y)=>g('Spark',flash(x,y,1.3)+flash(x+9,y-6,.57))
  const happySmile=at(0,0,p('M-8-1Q-7 13 0 13Q7 12 8-1Z','l #bb3d39 #fc907b','#8b392b',1.6)+p('M-5 7Q0 2 5 7Q1 16-5 7Z','#ffb197',0))
  function face(x,y,dist,smile,ar=1){
   const eye=(side)=>{
    const iris=a(0,0,7.7,8.65,'l #391c19 #663126 #a45e35','#5a291f',1.1)+e(-2,-3.8,2.65,2.5,'#fffef9')+e(3.8,3,1.25,1.2,'#ffdbb0')+line('M-4 5Q0 8 3 5.5','#edaa6f',.8)
    const closed=tr('scale('+side+',1)',line('M-7 1Q-.8-7 7 1','#673323',3.6))
    return at(x+side*dist,y,g('Blink',g('Iris',iris))+g('Grin',closed),0,ar)
   }
   const flush=side=>at(x+side*(dist+13),y+11,
    e(0,0,15.5,9.5,'r #ff8876c9 #ff97789f #ffabaa00')+
    line('M-4-2l-2 4M1-3l-2 5M6-2l-2 4','#f67a6d',1.6))
   return g('Face',g('Blush',flush(-1)+flush(1))+eye(-1)+eye(1)+at(x,y+4,g('Mouth',smile)))
  }
  const muzzle=p('M-2-1Q0-2 2-1Q1 2 0 2T-2-1','#ef8872','#ad5444',1)+at(0,7,happySmile,0,.68)+line('M-8 5Q-4 10 0 5Q4 10 8 5','#7f3928',2.1)
  const feet=(color,outline=ink)=>[0,1].map(j=>g('Toe'+j,
   a(79+42*j,178,14,9,color,outline,2.15)+e(75+42*j,181,4,1.6,'#ffffff61'))).join('')
  const bow=(x,y,sc,f)=>at(x,y,p('M0-2C-13-13-17-13-17-1Q-17 11-2 3L-5 15L1 11L3 4Q19 13 18-2Q19-13 0-2Z',f,ink,1.6)+a(0,0,4,4,honey,ink,1.2),-7,sc)
  const bell=(x,y,s)=>at(x,y,line('M0-8v8','#98542b',2)+a(0,0,3,4,honey,'#9b5414',1.4)+a(0,15,3,3,honey,'#b4651c',1.6)+p('M-8 13Q-9 3 0 2Q9 3 8 13Z',honey,'#ad581b',1.6)+line('M-9 13H9','#ab5c24',2)+e(-2,6,2,1.2,'#fffbd8'),0,s)
  const jacket=(f,ed,s)=>p('M72 106Q59 120 52 161Q46 171 60 174Q98 184 142 173Q154 171 147 159Q140 123 128 106Z',f,s)+line('M54 164Q102 180 147 163',ed,4)+stitch('M56 158Q100 175 144 158')
  const wrap=(head,body,front,foot,back='',tilt=0)=>{
   const top=g('Head',turn(100,103,tilt,head))
   return split?[back+foot+body,top,front]:back+foot+g('Breathe',body+top+front)
  }
  // 浮浮。鱼篓跟着提手摆，水面上的两尾小鱼探头，另一只翅膀向岸上招呼。
  function duck(){
   const down='r #fff5ad #ffd468 #f7a038',sail='l #84bde0 #5789b7 #415482',blue='#424676'
   const brim='l #fff4bd #f6c875 #d38a39',beak='l #ffc256 #ff8e33 #e95824'
   const hat=g('Hat',
    p('M42 57Q53 14 95 15Q136 13 153 54Z',brim)+
    line('M56 38Q89 25 138 35M63 30Q93 22 131 28','#c98936',1.2)+
    p('M45 51Q74 29 146 39L152 49Q99 42 45 59Z',sail,blue,1.5)+stitch('M56 48Q90 35 143 43','#fae4ae')+
    p('M23 76Q34 49 85 44Q147 37 171 55Q179 60 170 66Q154 61 137 60Q83 60 33 82Q20 85 23 76Z',brim)+
    line('M31 73Q70 38 164 56','#fff2b8',2.8)+stitch('M38 75Q93 44 164 61','#cf8632',1.2)+
    p('M92 43C76 17 89 4 97 18C100 25 99 30 98 33Q109 10 119 14Q130 19 105 39L99 43Z',down,ink,1.7)+
    g('Tag',bow(33,73,.98,sail))+flower(43,67,.95))
   const head=p('M39 71C49 26 130 19 155 66C182 112 143 133 99 130C68 131 28 122 33 91Q34 79 39 71Z',down)+
    line('M40 78Q37 89 40 95','#fff2a2',2.3)+glint(52,71,.9)+
    face(104,91,26,p('M-9-1Q-7 13 0 13Q6 13 9-2Z','l #b33d24 #fd8774','#a94d26',1.9)+p('M-12-1Q-6-8 0-6Q8-7 13-1Q12 5 0 2Q-12 6-12-1Z',beak,'#bc581a',1.6)+line('M-6-2Q0-6 6-3','#ffde74'))+hat+spark(161,35)
   const body=p('M76 119C51 122 40 168 63 177Q75 184 102 176Q143 184 144 155Q143 132 124 117Z',sail,blue)+
    stitch('M109 164Q116 154 126 161Q135 155 142 161')+line('M109 169Q116 159 126 166Q135 160 141 166','#d3f3fb')+
    p('M61 123L129 166L135 157L72 119Z',brim,ink,1.5)+
    p('M69 121Q90 128 128 116Q121 144 101 148Q90 146 69 121Z',sail,blue,1.6)+line('M80 128Q97 150 117 129','#e4f6ff',2.1)+
    a(126,139,4,4,honey,ink,1.2)
   const flipper=g('Wave',p('M128 132C126 122 159 118 166 108Q170 104 173 108Q180 117 169 127Q162 136 147 146Q134 150 128 132Z',down)+line('M151 132Q160 127 163 122','#d58b39',1.6)+line('M140 127Q157 119 159 116','#fff3b7',2.2))
   const bucket=g('Pail',
    line('M22 152Q31 112 65 136Q72 142 74 152','#794124',5)+line('M22 152Q31 112 65 136Q72 142 74 152','#ffc875',2.9)+
    a(47,149,23,6,'#587773','#9f5e31',1.5)+
    g('Fish',[0,1].map(j=>at(39+j*16,146,p('M-7 7Q-9-5-2-11Q7-13 7 7Z','l #87bbc4 #cdebd8 #fffbdf','#54777f',1.4)+e(-3,-5,1.8,1.8,'#304459'),j?23:-27)).join(''))+
    p('M23 148Q44 155 72 148L68 171Q50 183 28 172Z',mint,'#965026',2)+line('M29 152Q46 157 68 152','#fff0bd',2.5)+
    line('M32 163Q38 157 43 163Q50 156 56 163Q60 158 65 162M34 168Q38 162 44 168Q50 161 56 168Q60 163 64 167','#cbecdc',1.7)+
    p('M32 153Q29 161 32 162Q36 163 36 153','#6abdb8','#508a84',1)+glint(54,157,.4))
   const arm=g('Carry',bucket+turn(60,133,15,a(60,133,15,10,down))+glint(56,128))
   const web=[0,1].map(j=>g('Toe'+j,at(80+j*39,179,tr('scale('+(j?-1:1)+' 1)',p('M-8-6Q7-9 12-6Q19 8 0 8Q-29 8-8-6Z',beak)+line('M-11 4L-7 1M-3 5L-2 2','#dc7126',1.6))))).join('')
   return wrap(head,body+(options.reach?'':flipper),arm,web,p('M66 167Q47 173 38 147Q47 154 62 150Z',down),-5)
  }
  function lotus(x,y,r,sc){
   return at(x,y,leaf(-3,2,-66,.9)+leaf(3,2,66,.9)+[-53,53,-27,27,0].map(v=>turn(0,0,v,p('M0 0Q-14-8 0-23Q13-8 0 0Z','l #ff6e84 #ffbaab #fffad3','#b75b56',1.1)+line('M0-2Q-4-8-1-16','#ffe5bb',1))).join('')+a(0,0,4,2,honey,ink,.9),r,sc)
  }
  // 芋圆。叶片上的小水珠溜到帽檐，耳朵前后轻颤，抱着萝卜晃一晃。
  function pig(){
   const pink='r #fff1e5 #ffd6c5 #f6a789',ear='l #ffb8a8 #f89f93 #e77769',pea='l #def293 #a7cc62 #689745',moss='#66742e'
   const leafCap=g('Leaf',
    p('M45 47C48 15 83 33 69 16Q63 4 76 10C85 22 118 6 141 28Q163 39 159 61Q147 69 120 48Q103 34 57 59Q35 76 45 47Z',pea,moss,2.4)+
    line('M48 54Q101 14 150 54M69 40L66 31M96 33L87 25M112 34L120 24M131 41L136 33','#719138')+
    line('M52 48Q95 19 140 43','#f2f4aa',2)+
    g('Drop',a(119,30,5,4,'r #edfbd2 #add979 #679b45','#739344',1)+e(118,28,1.8,1.4,'#ffffff'))+(fest?lotus(71,39,-22,1):glint(85,29)))
   const head=p('M32 86C32 50 56 22 101 22C141 22 170 48 170 92Q168 136 101 130Q27 135 32 86Z',pink)+
    p('M34 95C41 122 85 131 143 117C118 132 55 133 39 110Z','#e98d6e44',0)+
    g('EarL',p('M54 37C35 33 7 53 12 76Q16 93 36 84Q57 71 62 45Q62 38 54 37Z',ear)+line('M45 44Q18 55 19 72','#ffdfca',3)+line('M34 78Q50 72 54 51','#e07f69',1.6))+
    g('EarR',p('M148 41Q171 29 184 65C196 93 150 92 140 48Q139 43 148 41Z',ear)+line('M152 43Q171 45 179 63','#ffd5c4',2.6)+(fest?bell(170,81,.75):''))+
    face(101,82,29,at(0,2,at(0,11,happySmile,0,1.08)+
      p('M-17 2C-17-9-9-12 0-9C13-12 19-4 17 3Q14 12 0 11Q-14 13-17 2Z','r #ffb4ad #f88e84 #ea776e','#b85348',1.7)+
      e(-6,1,2.3,4,'#bd4e47')+e(6,1,2.3,4,'#bd4e47')+glint(-8,-6,.76),0,.88))+
    e(81,61,4.5,1.7,'#df8775')+e(120,62,4.5,1.7,'#df8775')+leafCap+spark(37,23)
   const tail=g('Tail',line('M66 164C38 182 18 153 37 155C50 158 33 177 23 159','#994e32',7.4)+line('M66 164C38 182 18 153 37 155C50 158 33 177 23 159','#ffb59b',3.7))
   const dress=fest?'l #ffbc91 #ec6560 #ba3343':pea,edge=fest?ink:moss
   const body=jacket(dress,'#ffebae',edge)+
    p('M83 123Q101 134 116 123L131 173Q99 182 70 173Z',fest?mint:'l #fffdd5 #e6ed93 #bbd169',edge,1.8)+
    (fest?lotus(98,169,2,.67):flower(96,161,.76))+
    bow(82,133,.92,fest?petal:pea)
   const radish=at(111,146,
     p('M-16-5C-16-22 18-23 15-3Q11 17-2 28Q0 19-5 18Q-15 11-16-5Z',cream,'#a26839',1.6)+
     line('M-12 4L-4 3M-6 11H-1M6-2L14-4','#d39d63')+
     g('Leaves',leaf(-3,-15,-43,.98)+leaf(1,-15,24,1.17)+leaf(0,-14,-5,1.05)),37)
   const blossom=at(122,148,line('M-14 5Q-1-4 1-21','#51763a',4)+lotus(0,-16,4,1.15),18)
   const hooves=turn(83,143,30,a(83,143,10.5,9,pink,ink,1.9))+turn(128,144,-16,a(128,144,10,9,pink,ink,1.9))+
     line('M87 138L92 140M121 142L125 141','#dd8972')
   const sleeves=p('M70 119Q48 124 53 144Q61 158 78 154L89 132Z M132 121Q150 122 151 144Q145 157 131 157L122 130Z',dress,edge)+line('M70 151L80 134M133 133L139 150','#fff6c9',3)
   const boot=[0,1].map(j=>g('Toe'+j,at(79+j*41,179,tr('scale('+(j?-1:1)+' 1)',p('M-9-11Q0-8 11-11L13 3Q9 10-14 8Q-22 6-9-3Z',honey)+line('M-8-5H10','#fff3bc',2)+glint(-8,3,.7))))).join('')
   return wrap(head,body,g('Cuddle',sleeves+(fest?blossom:radish)+hooves),boot,tail,-3)
  }
  const shadow=e(101,183,59,9,'r #a6542d66 #ad593000'),art=[duck,pig][i]()
  const cls=options.avatar?'alActor alWho'+i+(fest?' ftUniform ':' '):options.crew?'liArt ':''
  const svg=content=>'<svg xmlns="http://www.w3.org/2000/svg" class="'+cls+'rxActor rxID'+i+(fest?' rxFest':'')+'" width="100%" height="100%" viewBox="0 0 200 200" role="img" aria-label="'+names[i]+'" stroke="'+ink+'" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs.join('')+'</defs>'+content+'</svg>'
  return split?art.map(svg):svg(shadow+art)
 }
 window.riverActor=(i,options={})=>make(i,options,false)
 window.riverLayers=(i,fest,reach)=>make(i,{fest,reach},true)
})()
