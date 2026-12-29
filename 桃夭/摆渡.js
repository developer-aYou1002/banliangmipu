// 浮浮和芋圆共用开窗原画。剪裁轮廓使用原图坐标，外层映射到赴宴舞台的 200 格画布。
// 同屏复用一份图集。照片和动画分层交给 Image 解码时，各自只嵌入一次图源。
;(()=>{
 'use strict'
 let next=0
 window.paintedRiver=function paintedRiver(i,options={},split=false){
  if(i!==0&&i!==1)return ''
  const key='boat'+(++next)+'_',fest=i===1&&!!options.fest,embed=split||options.standalone
  const sheet=embed?key+'atlas':'miWindowSheet',defs=[]
  const g=(c,v,a='')=>'<g class="'+c+'" '+a+'>'+v+'</g>'
  const at=(x,y,a='')=>'style="transform-origin:'+x+'px '+y+'px;'+a+'"'
  const joint=(c,x,y,v,a='')=>g(c,v,at(x,y,a))
  const p=(d,f,s='none',w=0)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
  const oval=(x,y,a,b,color)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+color+'"/>'
  const ink=(name,colors,axis='')=>{
   const id=key+name,type=axis?'linearGradient':'radialGradient'
   defs.push('<'+type+' id="'+id+'" '+(axis||'cx=".44" cy=".34" r=".72"')+'>'+colors.map((c,j)=>'<stop offset="'+j/(colors.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+type+'>')
   return 'url(#'+id+')'
  }
  const down='x1="0" x2="0" y1="0" y2="1"'
  const gold=ink('gold',['fff8c6','ffd46b','df8534'])
  function crop(d){
   const id=key+'edge'+defs.length
   defs.push('<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>')
   return '<g clip-path="url(#'+id+')"><use href="#'+sheet+'"/></g>'
  }
  // 眼底补上脸颊颜色，保留原画眼睛、高光和细小纹理。每只眼单独合拢。
  function eye(x,y,r,h){
   const fill=ink('eye'+Math.round(x),i?['fbe3d6','ffe0d4','fadacb']:x<400?['fce8b1','ffe5ab','fbd9a9']:['f9dfa1','fce4a6','f9dfa4'],down)
   const pupil=crop('M'+(x-r)+' '+y+'a'+r+' '+h+' 0 1 1 '+(2*r)+' 0a'+r+' '+h+' 0 1 1 -'+(2*r)+' 0')
   return oval(x,y,r+.4,h+.4,fill)+joint('bwLid',x,y,pupil)+
    g('bwGrin',p('M'+(x-r*.84)+' '+(y+4)+'q'+(r*.84)+' -25 '+(r*1.68)+' -1','none','#743921',10),'opacity="0"')
  }
  const gleam=(x,y,k=1)=>g('bwStar',p('M0-18Q3-3 13 0Q3 3 0 18Q-3 3-13 0Q-3-3 0-18Z','#fffac8','#ed9941',3),'transform="translate('+x+' '+y+') scale('+k+')"')
  function duck(){
   const downy=ink('plume',['fff4b8','ffdf91','fbbf62']),blue=ink('blue',['8b9ec2','6c80a6','52618c'])
   const toeA=crop('M210 1186L258 1162Q281 1176 321 1175L343 1196V1234H210Z')
   const toeB=crop('M358 1230V1200L388 1176Q423 1173 447 1162L502 1180V1230Z')
   const shoes=joint('bwToeA',282,1170,oval(286,1176,29,12,'#f5ab51')+toeA)+joint('bwToeB',419,1170,oval(415,1175,29,12,'#f5ab51')+toeB)
   const core=p('M242 969Q351 936 450 955Q473 969 484 1052L504 1096Q487 1154 428 1169Q329 1192 237 1150L211 1068Z',downy,'#ae6633',4)+
    p('M247 951Q310 960 371 977Q425 955 462 953L508 1091Q465 1125 402 1136L376 1103L355 1132Q301 1136 217 1107Z',blue)+
    crop('M260 952Q310 971 397 961L453 947Q447 996 466 1028Q478 1051 497 1057L530 1094L459 1160Q392 1191 257 1165L265 1139L277 1088Q292 1057 275 1042L270 1006Z')
   // 外侧这只翅膀属于底座。协作时由食盒的前景接手，不再画第二只手。
   const wave=joint('bwWave',469,990,crop('M436 959Q483 952 528 920L561 894L593 908L591 1018L535 1070L490 1057Q444 1047 436 959Z'))
   const bucket=crop('M108 1044L118 1008L157 976L206 977L259 1007L277 1043Q297 1060 270 1090L258 1152Q255 1178 121 1175Z')
   const arm=crop('M152 993Q168 945 215 941Q300 945 278 1022L269 1046L234 1034L230 1006Q182 1046 152 998Z')
   // 小鱼从提桶里探头，摆动半径限制在桶口。桶沿压在鱼的下半部。
   const fish=joint('bwFry',183,1070,crop('M147 1053Q155 1011 205 1029Q222 1032 225 1052L199 1072Q155 1075 147 1062Z'))
   const rim=crop('M125 1061Q176 1087 269 1067L264 1087Q196 1111 119 1081Z')
   const port=joint('bwPort',260,976,joint('bwPail',210,997,bucket+fish+rim)+arm)
   const hat=joint('bwStraw',368,791,crop('M65 745L190 731L253 628L448 630L506 697L589 747L566 822L516 826Q490 763 442 751Q357 760 210 826L196 887L168 886L158 948L69 916Z'))
   const dome=p('M196 889Q198 801 281 757Q462 684 513 812Q537 853 524 902L481 942Q350 991 223 941Q194 923 196 889Z',downy)
   const cheeks=crop('M181 906L198 817Q358 737 461 738L526 820L547 881Q528 948 445 960Q341 981 218 942Z')
   const grin=oval(390,885,44,43,'#ffeaab')+
    joint('bwQuack',390,864,crop('M341 877Q380 829 433 863L438 881L419 891Q413 931 389 928Q369 925 359 891L338 884Z'))
   const head=joint('bwHead',374,950,dome+cheeks+eye(310.5,857,24.3,25.5)+eye(452,845,23,25)+grin+hat+
    g('bwJoy',gleam(171,730)+gleam(140,758,.52)+gleam(545,846,.8),'opacity="0"'))
   return {base:shoes,body:core+(options.reach?'':wave),head,hands:port}
  }
  // 莲灯从花托、后瓣、烛心到前瓣分别绘制。节服的粉襦保留原画的织物肌理。
  function costume(){
   const blush=ink('blush',['fff6e6','ffb7b0','e66275'],down)
   const light=ink('light',['fffef2','fff3b4','ffc567'])
   const jade=ink('jade',['e4ee9a','84bc82','43826e'],down)
   const trim=ink('silk',['fff2c1','ffb778','d25c59'],down)
   const rose=ink('rose',['ffe2c8','ffa397','d85371'],down)
   const petal=(deg,scale,shade)=>g('',p('M0 0C-23-8-40-49 0-96C39-45 21-9 0 0Z',shade,'#b95a52',3)+p('M0-16Q-5-31 0-69','none','#ffeac6',2),'transform="rotate('+deg+') scale('+scale+')"')
   function flower(x,y,scale,angle,lit){
    const behind=petal(-78,.86,jade)+petal(78,.86,jade)+petal(-48,.95,rose)+petal(47,.95,rose)+petal(0,1.05,blush)
    const heart=lit?joint('bwFlame',0,-47,p('M0-43C-50-57-9-95 1-121C4-90 44-70 0-43',light,'#e08450',3)+oval(-4,-68,6,12,'#fffce4')):''
    return g('bwLotus',behind+heart+petal(-32,.81,blush)+petal(32,.81,blush)+petal(0,.66,blush)+oval(0,-2,19,7,gold),
     'transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')"')
   }
   defs.push('<filter id="'+key+'silks" filterUnits="userSpaceOnUse" x="702" y="920" width="428" height="286" color-interpolation-filters="sRGB">'+
    '<feColorMatrix values="1 .59 -.59 0 0  0 .29 .71 0 0  0 .35 .65 0 0  0 0 0 1 0"/></filter>')
   const silk=v=>g('bwSilk',v,'filter="url(#'+key+'silks)"')
   const train=p('M838 1059Q907 1026 992 1050Q992 1104 1007 1152Q989 1177 965 1170Q924 1191 894 1175Q868 1185 839 1161Q852 1105 838 1059Z',jade,'#ffc77b',5)+
    p('M854 1144Q876 1163 897 1156Q923 1170 965 1152Q987 1154 995 1138','none','#fff4b1',4)+
    p('M858 1120Q870 1127 879 1139Q877 1123 897 1105M972 1102Q986 1118 979 1137','none','#fff7c5',3)+
    flower(878,1138,.31,-24,false)+oval(976,1132,6,6,gold)
   const pin=joint('bwPin',797,750,flower(814,777,.67,-29,false)+p('M796 770Q790 796 754 804','none','#cca84b',5)+oval(754,807,11,13,gold))
   const lantern=flower(938,1087,1.07,5,true)+joint('bwFringe',937,1088,oval(937,1098,9,11,gold)+
     p('M935 1107Q917 1126 918 1149Q936 1159 958 1148Q955 1125 941 1107Z',trim,'#ae5643',3)+p('M935 1118L931 1141M941 1119L946 1144','none','#ffe1a0',3))
   return {silk,train,pin,lantern}
  }
  function pig(){
   const gear=fest?costume():null,wrap=v=>fest?gear.silk(v):v
   const skin=ink('skin',['fff2e7','ffe0d6','ffd6bd']),moss=ink('moss',['c5ca72','a5b55f','7c8c45'])
   const shoes=joint('bwToeA',822,1176,oval(821,1181,42,18,'#fbc2af')+crop('M754 1171Q795 1185 878 1188V1236H747Z'))+
    joint('bwToeB',981,1182,oval(979,1187,42,14,'#fbc2af')+crop('M917 1190Q979 1194 1040 1174V1235H918Z'))
   const tail=joint('bwTail',758,1079,crop('M696 1058L739 1053L763 1060L741 1119L712 1127L689 1108Z'))
   const apron=wrap(p('M817 967L996 952Q1048 1001 1074 1148Q1010 1194 847 1182Q766 1172 726 1147L764 1057Q753 1011 817 967Z',moss,'#92552e',4)+
    crop('M765 1071L811 1081L827 1090L826 1123L858 1116Q923 1107 973 1061L1058 1058Q1083 1076 1087 1119L1096 1150Q1068 1202 869 1190L758 1180L713 1151Z'))
   const under=fest?'':p('M845 1050Q909 1004 976 1052Q970 1081 955 1103Q899 1120 846 1118Z',ink('apron',['fffbe9','fce4c7','f2ce9d'],down))
   const ears=joint('bwEarA',787,778,crop('M643 905L637 802L725 745L770 740Q790 742 798 801Q786 891 710 898L663 905Z'))+
    joint('bwEarB',1049,781,crop('M1028 778L1075 744Q1180 763 1182 863L1163 900L1094 883Q1035 862 1028 778Z'))
   const cap=joint('bwCap',922,777,crop('M744 749L771 645L1002 645L1120 738L1092 756Q1079 748 1064 766Q1052 779 1027 779Q992 806 948 774Q927 762 893 783Q874 799 849 788Q830 784 806 795Q777 804 777 771Q775 742 744 749Z')+(gear?gear.pin:''))
   // 换装时拿掉萝卜，用另一边脸颊的同色纸纹补齐叶片原来遮住的地方。
   const cheek=g('',crop('M748 926Q792 901 844 916Q869 929 860 960Q796 972 752 941Z'),'transform="translate(1818 0) scale(-1 1)"')
   const head=joint('bwHead',908,961,p('M723 901C708 750 835 728 906 732Q1081 706 1097 887Q1102 973 952 978Q743 988 723 901Z',skin)+
     crop('M720 899Q791 880 803 790L947 745L1030 775Q1034 854 1096 883L1095 924L1074 941L1053 938Q1060 887 1005 922Q977 897 970 937Q955 938 961 960Q939 957 910 974L867 973Q830 951 787 965Q733 957 720 899Z')+
     cheek+p('M722 875Q714 951 788 968M1096 861Q1106 942 1043 962','none','#a86443',4)+
     eye(843,854,24.8,26.6)+eye(993,852,24.7,26)+
     oval(920,906,28,30,'#ffe2d5')+joint('bwSnout',919,873,crop('M866 868Q913 804 972 863V894L947 906Q937 950 895 937L890 903L865 887Z'))+
     ears+cap+g('bwJoy',gleam(725,742,1.12)+gleam(702,770,.56)+gleam(1116,739,.9),'opacity="0"'))
   const lArm=crop('M750 1020Q754 980 798 965C843 952 878 978 895 996L879 1001Q852 1005 839 1065L830 1083Q802 1095 769 1067Q746 1048 750 1020Z')
   const rArm=fest?g('',lArm,'transform="translate(1837 -4) scale(-1 1)"'):crop('M979 1048L1003 979L1081 988L1091 1030L1061 1057Q1018 1091 979 1048Z')
   const lPaw=crop('M828 1049Q850 986 885 998Q917 1020 891 1051Q864 1077 828 1049Z')
   const rPaw=crop('M972 1025C982 972 1036 997 1034 1034Q1029 1074 985 1051Q971 1043 972 1025Z')
   const carrot=p('M826 1119Q831 1126 850 1114C910 1118 967 1076 984 1049L950 986L845 1054Z','#b86e3c','#975630',3)+crop('M820 1119L839 1063L886 999Q952 926 991 987L986 1045C977 1076 900 1117 852 1116L828 1126Z')
   const greens=joint('bwGreens',989,979,crop('M960 961Q953 922 992 899L1055 901L1059 943Q1118 963 1074 997L1060 1004L1023 993L992 1002Z'))
   const glow=fest?gear.lantern:greens+carrot
   const hands=joint('bwHug',917,1044,wrap(lArm+rArm)+glow+
    joint('bwPawA',840,1046,lPaw)+joint('bwPawB',1020,1043,rPaw))
   return {base:tail+shoes,body:apron+(gear?gear.train:under),head,hands}
  }
  const {base,body,head,hands}=i?pig():duck()
  const cls=(options.avatar?'alActor alWho'+i+(fest?' ftUniform ':' '):options.crew?'liArt ':'')+'rxActor miPaint bwFriend rxID'+i+(fest?' rxFest':'')
  const smiles=head.replaceAll('class="bwLid"','class="bwLid" opacity="0"').replaceAll('class="bwGrin" opacity="0"','class="bwGrin"')
  const shadow=ink('shadow',['b36648','f9c78b'])
  const layer=content=>'<svg xmlns="http://www.w3.org/2000/svg" class="'+cls+'" width="100%" height="100%" viewBox="0 0 200 200" role="img" aria-label="'+(i?'芋圆':'浮浮')+'" stroke-linecap="round" stroke-linejoin="round"><defs>'+
   (embed?'<image id="'+sheet+'" href="'+ART.paintedWindow+'" width="1254" height="1254"/>':'')+defs.join('')+'</defs>'+
   '<g transform="translate('+(i?-182.72:.8)+' -191) scale(.31)">'+content+'</g></svg>'
  return split?[base+body,head,hands,smiles].map(layer):layer(
   g('',oval(i?912:334,1210,193,24,shadow),'opacity=".28"')+base+joint('bwBreath',i?916:369,1176,body+head+hands))
 }
})()
