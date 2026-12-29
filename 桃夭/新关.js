// 闯关和补星共用同一份关卡配置、逐轮判定与标记。格号从左上角 0 计。
;window.riverTrail=(()=>{
 const stages=[]
 function install(chapter,budgets){
  function add(name,...rows){
   chapter(name,...rows.map(([dish,recipe,turns,flowers,boost,task,ice,wood])=>{
    if(task.rails)ice=[...new Set(task.rails.flat())].filter(i=>!wood?.includes(i))
    budgets.push(turns)
    stages.push(task)
    return [dish,recipe,flowers,boost,ice,wood]
   }))
  }
  add('浮浮的渡口',
   ['末班船的青团','30200',10,[16,18],null,{bags:[12]}],
   ['船头甜桃','33000',10,[6,16],null,{bags:[6]}],
   ['米香小舟','40201',11,[7,17],null,{bags:[2]}],
   ['双桨桃酥','04003',11,[11,13,17],'row',{bags:[11,13]}])
  add('芦苇浅滩',
   ['芦叶糕','30400',11,[7,18],null,{bags:[8]}],
   ['竹篓薯饼','30040',14,[10,14],'row',{bags:[10,14]}],
   ['两岸樱桃','03004',14,[6,12,18],'cross',{bags:[5,9]}],
   ['双桥茶船','30230',12,[8,-12,16],'col',{bags:[2,10]}])
  add('青石船坞',
   ['篷下小酥','00404',11,[6,13,16],'col',{bags:[2]}],
   ['灯影桃冻','04202',15,[5,12,19],'cross',{bags:[5,9]}],
   ['三色帆','30303',13,[8,16,18],'row',{bags:[10,12,14]}],
   ['花炮迎船','50040',12,[6,-12,18],'cross',{bags:[1,3,12]}])
  add('仓门夜渡',
   ['灯下米卷','40400',12,[7,17],'col',{bags:[2]},[],[12]],
   ['紫玉货箱','00054',13,[8,12,16],'row',{bags:[6,8]},[],[11,13]],
   ['霜叶清茶','04401',14,[10,12,14],null,{bags:[0,4]},[7,17],[15,19]],
   ['桥东货船','50400',13,[11,-12,13],'cross',{bags:[1,3]},[15,19],[6,8,17]])
  add('满舱归来',
   ['杏红米饼','44000',13,[7,11,13],'row',{bags:[6,8]},[],[16,18]],
   ['船夫的早饭','40500',15,[6,12,18],'col',{bags:[0,2,4]},[11,13],[7,17]],
   ['同舟甜汤','04303',16,[8,-12,16],'cross',{bags:[5,7,9]},[6,8,12],[15,17,19]],
   ['渡口团圆饭','50403',15,[6,-12,18],'col',{bags:[1,2,3]},[5,9,22],[11,12,13]])
  add('芋圆的小灶',
   ['一笼春天','30300',10,[16,18],null,{scents:[12]}],
   ['叶香馒头','30500',12,[8,18],null,{scents:[6]}],
   ['桃瓣小包','44000',12,[5,9],null,{scents:[2,22]}],
   ['两笼米糕','50300',11,[6,12,18],'row',{scents:[11,13]}])
  add('巷口花摊',
   ['桂香软酪','50003',12,[11,13],null,{scents:[7,17]}],
   ['双花藕粉','03303',12,[7,-12,17],null,{scents:[6,18]}],
   ['紫米蒸糕','40050',13,[6,8,17],null,{scents:[1,3,22]}],
   ['花笺糖糕','34003',13,[1,3,-12,17],'col',{scents:[10,14,22]}])
  add('满院木樨',
   ['荷香糯卷','50400',12,[6,8,12],'row',{scents:[10,14]}],
   ['花影甜果','04005',12,[7,12,17],'col',{scents:[2,8,22]}],
   ['十里桂香','30403',13,[11,13,-17],'row',{scents:[0,4,20,24]}],
   ['四合香酥','50430',12,[6,-12,18],'cross',{scents:[7,11,13,17]}])
  add('蒸笼深巷',
   ['蜜渍紫薯','05040',12,[8,12,16],null,{scents:[6,18]},[],[7,17]],
   ['茶露冰糕','00504',13,[5,12,19],null,{scents:[2,22]},[6,8,16,18]],
   ['碧玉花糕','40500',13,[6,-12,18],'row',{scents:[5,7,9]},[16,18],[11,13]],
   ['南巷栗饼','40440',13,[7,12,17],'col',{scents:[6,8,16,18]},[11,13],[2,22]])
  add('向晚双笼',
   ['白露凉糕','50005',13,[6,8,16,18],'row',{scents:[2,22]},[12],[5,9]],
   ['糯香果盏','43004',13,[7,11,13,17],null,{scents:[0,4,20,24]},[6,18],[8,16]],
   ['小满桂圆','05404',13,[6,12,18],'row',{scents:[1,3,21,23]},[5,9,15,19],[7,17]],
   ['两笼一家亲','50503',14,[-6,12,-18],'cross',{scents:[11,13]},[7,17,21,23],[0,4,20,24]])
  // 冰道里的木箱先截住滑行，拆开后留下通道。
  const row=i=>[0,1,2,3,4].map(k=>i*5+k)
  const col=i=>[0,1,2,3,4].map(k=>i+k*5)
  add('冰啵初雪',
   ['第一碗雪','05003',11,[7,17],null,{rails:[row(3)]}],
   ['冻米团','50004',12,[6,12,18],null,{rails:[col(2)]}],
   ['青梅雪饮','04500',12,[5,12,19],null,{rails:[row(1),row(3)]}],
   ['冰上双舞','05400',11,[6,-12,18],'row',{rails:[col(1),col(3)]}])
  add('映月冰桥',
   ['紫玉碎冰','40050',12,[2,12,22],null,{rails:[[0,1,2],[22,23,24]]}],
   ['双鲜雪片','04005',12,[7,11,13],null,{rails:[[0,5,10],[14,19,24]]}],
   ['桂香冰盏','30303',12,[6,-12,18],null,{rails:[row(2),col(2)]}],
   ['月下冰铃','34004',12,[8,12,16],'col',{rails:[col(0),row(2),col(4)]}])
  add('雪花飞廊',
   ['红豆凉粉','00055',12,[7,11,17],'row',{rails:[col(0),col(2),col(4)]}],
   ['云顶果酪','04304',12,[6,8,16,18],'col',{rails:[row(0),row(2),row(4)]}],
   ['冰糖叶糕','50500',12,[7,12,17],'cross',{rails:[row(0),row(4),col(0),col(4)]}],
   ['满天星雪','53004',12,[-6,12,-18],'cross',{rails:[row(1),row(3),col(1),col(3)]}])
  add('河岸冰洞',
   ['米香霜花','50005',12,[7,17],'row',{rails:[row(2)]},[],[12]],
   ['紫薯云朵','05050',12,[2,16,18],null,{rails:[col(1),col(3)]},[],[11,13]],
   ['桃花雪塔','44003',13,[11,12,13],null,{rails:[row(0),row(4)]},[],[2,22]],
   ['穿林打雪','04503',13,[7,12,17],'col',{rails:[row(1),row(3),col(2)]},[],[7,17]])
  add('冰湖开道',
   ['冰糖甜露','30503',12,[6,12,18],'row',{rails:[col(0),col(4)]},[],[10,14]],
   ['寒梅小筑','05044',13,[1,3,21,23],'col',{rails:[row(1),row(3)]},[],[6,8,16,18]],
   ['四喜雪团','50404',14,[6,-12,18],null,{rails:[row(0),row(4),col(2)]},[],[2,11,13,22]],
   ['冰啵的雪山','40604',13,[-6,8,16,-18],'cross',{rails:[row(2),col(2),row(0),row(4)]},[],[12,5,9,15,19]])
  add('绣坊起针',
   ['阿婆的绣样','40400',12,[10,14],'row',{needle:[16,18]}],
   ['绿芽小点','30600',13,[7,17],null,{needle:[11,13]}],
   ['平针桃酥','44000',13,[6,18],null,{needle:[7,12,17]}],
   ['双叶绣花饼','00405',12,[5,12,19],'cross',{needle:[6,8,18]}])
  add('春线绕窗',
   ['小满的花结','05004',13,[11,13],'row',{needle:[7,17,22]}],
   ['柳丝米线','50500',14,[7,17],null,{needle:[5,12,19]}],
   ['花信甜糕','05050',14,[6,12,18],'col',{needle:[2,8,14]}],
   ['窗花四角','40403',15,[7,-12,17],'row',{needle:[6,8,18,16]}])
  add('金针一束',
   ['银线香茶','05400',13,[6,18],'col',{needle:[2,12,22]}],
   ['穿梭甜酪','40403',14,[11,13,-17],'row',{needle:[10,12,14,9]}],
   ['铃枝豆沙包','00406',15,[8,12,16],'cross',{needle:[6,7,8,18]}],
   ['针脚桂圆糕','04404',15,[7,12,17],'cross',{needle:[5,11,13,19]}])
  add('云锦织坊',
   ['绣带双拼','60004',13,[12,17],'row',{needle:[6,8,13]},[],[11,18]],
   ['荷叶酥卷','40500',14,[7,12,17],'col',{needle:[11,13,18]},[1,3,22]],
   ['雪色锦缎','04006',15,[10,14,17],'row',{needle:[7,11,13,8]},[16,18],[12]],
   ['针线五彩盏','30404',14,[6,-12,18],'cross',{needle:[7,13,17,11]},[5,19],[8,16]])
  add('桃花绣屏',
   ['锦心薯糖','00055',14,[8,12,17],'row',{needle:[5,7,9]},[16,18],[2,22]],
   ['花边紫酪','40053',15,[7,12,17],'col',{needle:[11,6,8,13]},[1,3,21,23],[10,14]],
   ['绣楼千层糕','05503',16,[6,12,18],'row',{needle:[7,11,17,13]},[5,9,15,19],[8,16]],
   ['桃夭绣春饼','50603',15,[2,-12,22],'cross',{needle:[6,16,17,18,8]},[1,3,21,23],[5,9,15,19]])
  add('浮浮来送请帖',
   ['一船花香','40400',12,[16,18],'row',{bags:[12],scents:[11,13]}],
   ['花铺茶点','05400',13,[5,9,17],null,{bags:[2],scents:[6,8]}],
   ['堤岸米卷','60300',14,[7,12,17],'row',{bags:[6,8],scents:[10,14]}],
   ['香飘双渡','40404',15,[-6,12,-18],'cross',{bags:[1,3],scents:[7,17]}])
  add('栗栗来添果',
   ['果香冰粥','50005',13,[6,8,17],'row',{rails:[row(2)],scents:[7,17]}],
   ['桃花冷酿','04304',13,[2,12,22],null,{rails:[col(1),col(3)],scents:[10,14]}],
   ['金桂冰心','05403',14,[5,12,19],'col',{rails:[row(1),row(3)],scents:[2,22]},[],[7,17]],
   ['两色雪花','50404',14,[2,-12,22],'cross',{rails:[row(0),row(4)],scents:[6,8,16,18]},[],[10,14]])
  add('铃枝来铺席',
   ['花绣饭包','50500',13,[7,12,17],'row',{needle:[6,8],scents:[11,13]}],
   ['绣线银芽','04404',14,[6,12,18],'col',{needle:[7,17,22],scents:[10,14]}],
   ['桃纹茶盏','40503',14,[7,11,13,17],'row',{needle:[6,12,18],scents:[8,16]},[],[2,22]],
   ['花开满桌','50504',15,[-7,12,-17],'cross',{needle:[6,8,18,16],scents:[2,10,14,22]},[],[11,13]])
  add('冰啵来开路',
   ['山泉白露','40006',14,[6,12,18],'row',{bags:[2],rails:[col(1),col(3)]}],
   ['船灯冷糕','50404',14,[5,9,12],'col',{bags:[6,8],rails:[col(2)]},[],[7,17]],
   ['绣雪团花','50600',15,[7,-12,17],'row',{needle:[6,8,18],rails:[col(0),col(4)]},[],[10,14]],
   ['桥头迎客酥','40405',15,[6,-12,18],'cross',{needle:[7,11,17,13],rails:[row(0),row(4)]},[],[2,22]])
  add('百家灯火',
   ['巷口第一盏','05005',14,[11,13],'col',{lamps:true,bags:[2],needle:[6,18]}],
   ['两盏清茶','40504',15,[6,12,18],'row',{lamps:true,bags:[6,8],needle:[7,17,22]}],
   ['小满的灯笼','04604',16,[-7,12,-17],'cross',{lamps:true,bags:[5,9],needle:[11,7,13,17]},[],[10,14]],
   ['给掌柜的半块糕','55004',15,[-6,12,-18],'cross',{lamps:true,bags:[6,8],needle:[7,10,17,14]},[],[11,13]])
  add('一碗软糕',
   ['双耳软糕','33000',11,[16,17],null,{bowls:[16,17]}],
   ['花瓣蘸蜜','03003',11,[7,17],null,{bowls:[7,17]}],
   ['桂香糯米','40300',12,[10,12,14],'row',{bowls:[10,14]}],
   ['春芽小饼','30400',12,[6,12,18],null,{bowls:[6,18]}])
  add('并排坐坐',
   ['两勺薯泥','30040',11,[11,13],'row',{bowls:[11,13]},[7,17]],
   ['小笼红果','40004',12,[7,11,17],null,{bowls:[6,16]},[11,13]],
   ['叶裹樱桃','00404',13,[7,-12,17],'col',{bowls:[2,22]},[6,12,18]],
   ['半月双拼','04040',13,[9,12,15],null,{bowls:[8,16]},[7,11,13,17]])
  add('隔桌递碗',
   ['春露花茶','04500',12,[6,10,18],'row',{bowls:[5,9]},[],[12]],
   ['红玉小盏','00054',13,[7,12,17],'col',{bowls:[1,21]},[10,14],[11]],
   ['长巷茶糕','40303',14,[6,-12,18],null,{bowls:[1,18]},[6,8,16,18],[12]],
   ['早荷笼糕','40400',14,[3,-7,21],'cross',{bowls:[3,21]},[],[6,8,16,18]])
  add('窗边留热',
   ['杏花圆子','54000',13,[7,11,13],'row',{bowls:[10,13]},[10,14],[12]],
   ['银丝紫团','50040',14,[6,-12,18],'col',{bowls:[7,24]},[6,8,18],[11,17]],
   ['双喜果盘','03304',15,[3,11,-17],null,{bowls:[3,15]},[1,9,17],[6,12,18]],
   ['踏青春卷','40500',15,[5,-12,19],'cross',{bowls:[5,19]},[7,11,13,17],[2,22]])
  add('月牙自己挑',
   ['兔耳糕','35003',13,[6,8,12],'row',{bowls:[6,8]},[12],[11,13]],
   ['两弯月亮','03053',14,[7,-11,19],'col',{bowls:[8,21]},[7,17],[6,12,18]],
   ['门边的画','04503',15,[6,11,-18],'cross',{bowls:[4,20]},[6,8,16,18],[2,10,14,22]],
   ['月牙请客','54004',16,[-6,12,-18],'cross',{bowls:[0,24]},[7,11,13,17],[1,5,19,23]])
  add('热气上来',
   ['筛雪小糕','33000',13,[17,22],'cross',{sieves:[17]}],
   ['薄荷松团','40300',13,[6,11,16],'row',{sieves:[11]}],
   ['晨露桂香','30400',14,[8,12,17],'col',{sieves:[17]},[6,8]],
   ['轻纱豆泥','00044',14,[7,12,17],'cross',{sieves:[12]},[6,8,16,18]])
  add('翻一翻面',
   ['花窗双糕','34000',15,[6,12,18],'row',{sieves:[11,13]}],
   ['细粉薯糕','40040',15,[7,11,18],'col',{sieves:[7,17]}],
   ['果粒金糕','44003',16,[6,-12,17],'cross',{sieves:[7,13]},[6,12,18]],
   ['燕尾青饼','04304',16,[7,-11,16],'cross',{sieves:[6,18]},[7,11,13,17]])
  add('花粉落格',
   ['梅花留白','44000',14,[11,12,13],'cross',{sieves:[12,13]},[7,17]],
   ['一瓣甜心','30403',15,[7,-12,18],'cross',{sieves:[7,12]},[10,14,22]],
   ['杏黄花糕','55000',16,[6,12,-17],'cross',{sieves:[2,16]},[6,8,12,18]],
   ['重瓣香糕','00405',17,[7,-11,13,17],'cross',{sieves:[10,14]},[7,11,13,17],[12]])
  add('隔箱取筛',
   ['船头青米','40500',15,[6,8,17],'row',{sieves:[6,8]},[],[7,17]],
   ['渡口蜜桃','45000',16,[6,-12,18],'col',{sieves:[8,18]},[6,16],[11,13]],
   ['船舱点心','40033',16,[6,8,-17],'cross',{sieves:[6,17]},[7,13,18],[11,12]],
   ['隔岸梅花','05004',17,[6,-12,18],'cross',{sieves:[7,18]},[6,12,16],[8,11,13,17]])
  add('两袋点心',
   ['花糕封口','40005',14,[8,11,13],'row',{sieves:[11,13]},[7,17],[12]],
   ['双色桃包','04303',14,[6,-12,18],'cross',{sieves:[6,13]},[7,11,17],[8,16]],
   ['随船小食','05304',17,[-7,12,16],'cross',{sieves:[8,16]},[7,11,13,17],[6,12,18]],
   ['纸包两两','60035',15,[6,-12,18],'cross',{sieves:[7,13]},[6,8,16,18],[11,12,17]])
  const canal=(spring,beds,tiles)=>({canal:{spring,beds,tiles}})
  add('窗台新芽',
   ['小满的花籽','33000',11,[16,18],null,canal(15,[19],[16,17,18])],
   ['花箱初绿','30300',12,[6,12,18],'col',canal(2,[22],[7,12,17])],
   ['金盏团子','40003',12,[7,11,16],'row',canal(4,[0],[1,2,3]),[1,3]],
   ['桃花小饮','35000',13,[8,12,-16],null,canal(21,[3],[16,17,18,13,8]),[7,11]])
  add('一瓢井水',
   ['石井甜汤','40040',12,[6,11,18],'row',canal(5,[17],[6,7,12]),[7,17]],
   ['白露花饮','00304',13,[7,12,18],'col',canal(14,[6],[13,12,11,8,7]),[10,18]],
   ['两行薄荷','30500',14,[6,13,-18],null,canal(0,[14],[1,2,7,12,13,5,10,11]),[8,16],[6]],
   ['木勺点露','03304',13,[8,11,-17],'cross',canal(22,[4],[17,12,7,2,3,18,19,14,9]),[],[8,13]])
  add('水分两路',
   ['花边青饼','40500',13,[7,12,17],'row',canal(2,[10,14],[7,12,11,13])],
   ['日照窗台','04004',14,[8,-12,16],'col',canal(10,[2,22],[11,12,7,17]),[6,18]],
   ['翠叶初分','00434',15,[7,12,-18],null,canal(20,[5,23],[15,16,17,18,10,11,6]),[7,17],[12]],
   ['雨水紫团','44005',13,[-6,13,17],'cross',canal(4,[10,22],[3,8,13,12,11,17,18,23]),[2,7,16],[6,14]])
  add('冰下春溪',
   ['春水茶饼','30400',13,[7,11,18],'row',canal(10,[14],[11,12,13,5,6,7,8,9]),[11,12,13]],
   ['冰泉甜果','03304',14,[8,12,16],'col',canal(22,[2],[17,12,7,21,16,11,6,1]),[7,12,17],[18]],
   ['融雪花盏','05005',15,[7,-12,18],'cross',canal(14,[1,21],[13,12,7,17,2,22,8,18,3,23]),[7,12,17],[6,16]],
   ['斜桥东风','50504',14,[6,8,-12,17],'cross',canal(1,[10,23],[6,11,12,17,22,5,2,3,8,13,18]),[6,11,12,17],[7,16]])
  add('燕子来信',
   ['小满的回信','45000',14,[6,8,17],'col',canal(2,[6,18],[7,12,13,17]),[10,14],[11]],
   ['窗上蓝花','03404',15,[7,-11,18],'row',canal(10,[3,23],[11,12,13,8,18,7,17,2,22]),[6,12,16],[9,19]],
   ['夹花信笺','50403',14,[6,-12,18],'cross',canal(22,[0,4],[17,12,7,2,1,3,11,13,6,8,5,9]),[7,11,12,13,17],[10,14]],
   ['燕归花开','05505',13,[-6,16,-18],'cross',canal(2,[21,23],[7,12,17,1,6,11,16,3,8,13,18]),[7,12,17],[10,14]])
  const shuttle=(count,path)=>({loom:{count,path}})
  const back=[0,1,2,3,4,3,2,1],turn=[0,1,2,3,4,9,8,7,6,5],reverse=[4,3,2,1,0,5,6,7,8,9]
  add('第一匹布',
   ['试梭米糕','34000',11,[16,18],null,shuttle(1,[3,2,1,0,1,2,3,4])],
   ['软糯白绢','40300',11,[11,13,17],'row',shuttle(3,back)],
   ['紫绒糖糕','30040',12,[7,11,18],null,shuttle(4,[4,3,2,1,0,1,2,3]),[6,8]],
   ['布边樱饼','44003',13,[6,-12,18],'col',shuttle(5,back),[7,17],[11,13]])
  add('梭子往返',
   ['桃染点心','54000',12,[6,8,12],'col',shuttle(4,[1,2,3,2]),[16,18]],
   ['粉霞果瓣','03005',13,[7,12,18],'row',shuttle(5,[7,8,9,8,7,6,5,6]),[],[11,13]],
   ['青缎春团','40500',13,[6,-12,16],'col',shuttle(6,back),[7,11,13,17]],
   ['门边新帘','00504',14,[6,-11,17],null,shuttle(7,[5,6,7,8,9,8,7,6]),[12,18],[8,16]])
  add('转角花边',
   ['梭儿拐弯','40400',12,[12,16,18],'row',shuttle(5,[3,4,9,8,7,6,5,0,1,2])],
   ['圆角花布','00054',13,[7,-12,17],'col',shuttle(6,reverse),[],[6,8,16,18]],
   ['翠纱桃花','04404',14,[6,-12,18],null,shuttle(7,turn),[7,11,13,17],[12]],
   ['绣巾甜点','50304',14,[7,11,13,-17],'cross',shuttle(8,reverse),[6,8,16,18],[7,17]])
  add('花梭过冰',
   ['霜糖双卷','40005',13,[7,11,18],'row',shuttle(5,turn),[6,7,8,12,17]],
   ['碎冰青团','05400',13,[6,-12,16],'col',shuttle(6,reverse),[7,8,11,13,16,17],[12]],
   ['冰花软糕','30404',14,[8,11,-18],'cross',shuttle(7,turn),[1,3,6,8,16,18,21,23],[7,17]],
   ['薄雪茶糕','40504',15,[-6,12,18],'col',shuttle(8,reverse),[5,7,9,11,13,15,17,19],[10,14]])
  add('风吹短帘',
   ['晴窗小糕','55000',13,[7,11,13],'row',shuttle(6,reverse),[6,8,16,18]],
   ['竹帘点露','50404',14,[6,-12,18],'cross',shuttle(7,turn),[1,7,13,19],[5,11,17,23]],
   ['桃夭春衫','05044',15,[7,-11,13,17],null,shuttle(8,reverse),[6,8,16,18],[2,10,14,22]],
   ['燕尾金线','50405',14,[-6,8,16,-18],'col',shuttle(10,turn),[1,3,7,17,21,23],[6,8,16,18]])
  add('热碗送米',
   ['开窗第一碗','43000',12,[16,18],null,{bags:[12],bowls:[16,18]}],
   ['晨渡双盏','05400',13,[7,11,18],'col',{bags:[2],bowls:[11,13]},[7,17]],
   ['菜市热粥','50303',14,[6,-12,18],'row',{bags:[6,8],bowls:[10,14]},[2,22],[11,13]],
   ['两船满载','60044',15,[-7,11,13,17],'cross',{bags:[1,3],bowls:[7,17]},[6,8,16,18],[11,13]])
  add('竹筛添香',
   ['桂香印糕','45000',13,[8,12,16],'cross',{sieves:[12],scents:[11,13]}],
   ['双模红果','04005',14,[7,11,17],'row',{sieves:[11,13],scents:[6,18]},[7,17]],
   ['隔窗花影','05404',15,[6,-12,18],'col',{sieves:[7,17],scents:[6,8,16,18]},[10,14],[11,13]],
   ['一笼桂花','64004',14,[-6,8,16,-18],'cross',{sieves:[6,18],scents:[7,11,13,17]},[],[2,10,14,22]])
  add('冰渠浇花',
   ['冰露团子','33003',12,[7,12,17],'row',{...canal(10,[14],[11,12,13]),rails:[row(2)]}],
   ['双溪青饼','40500',14,[8,11,17],'col',{...canal(2,[20,24],[7,12,11,16,21,13,18,23]),rails:[col(1),col(3)]}],
   ['霜花小饮','00405',15,[7,-12,18],'row',{...canal(10,[4,24],[11,12,7,17,8,18,3,23,13,14,9,19]),rails:[row(1),row(3)]},[],[6,16]],
   ['两畦春光','06505',15,[6,11,-13,18],'cross',{...canal(22,[0,4],[17,12,7,2,1,3,11,13,6,8,5,9]),rails:[row(1),row(3),col(2)]},[],[6,18]])
  add('梭过针脚',
   ['新帘起针','44000',13,[7,12,17],'row',{...shuttle(4,turn),needle:[7,17]}],
   ['店前飞燕','04044',14,[6,-12,18],'col',{...shuttle(6,reverse),needle:[16,12,8]},[7,17]],
   ['百花帘边','50304',15,[-6,12,18],'row',{...shuttle(7,turn),needle:[6,7,13,18]},[8,16],[11,17]],
   ['春衣绣成','05405',15,[7,-11,13,-17],'cross',{...shuttle(8,reverse),needle:[17,12,11,7]},[6,8,16,18],[10,14]])
  add('全巷开张',
   ['上学路的早糕','45004',15,[6,-12,18],'cross',{sieves:[12],bowls:[6,18]},[7,11,13,17]],
   ['渡口两份甜','60404',14,[7,-11,13,17],'cross',{sieves:[7,17],bowls:[11,13]},[6,8,16,18],[2,22]],
   ['花间茶初沏','00455',15,[6,12,-18],'row',{...canal(10,[4,24],[11,12,7,8,3,17,18,23,13,14,9,19]),...shuttle(7,reverse)},[7,12,17],[6,16]],
   ['桃花巷百窗齐开','56500',15,[-6,8,16,-18],'cross',{...canal(2,[21,23],[7,12,17,1,6,11,16,3,8,13,18]),...shuttle(11,turn)},[7,12,17],[5,9,15,19]])
  add('朝上开伞',
   ['伞尖桃花','23000',12,[11,13],null,{canopies:[17]}],
   ['花扣糯米','30300',12,[6,7,8],null,{canopies:[12]}],
   ['雨脚酥','04003',12,[10,11,12],null,{canopies:[6]}],
   ['送信茶','04300',12,[8,13,18],'row',{canopies:[7]}])
  add('转向扫箱',
   ['巷口米糕','34000',12,[6,16],null,{canopies:[11]},[],[5,10,15]],
   ['干花书签','00304',12,[7,17],null,{canopies:[13]},[],[9,14,19]],
   ['邮绳结','30303',13,[12,8,16],'col',{canopies:[7]},[],[1,2,3,21,23]],
   ['一把伞两个人','43003',13,[-6,12,18],null,{canopies:[16,8]},[],[0,4,20,22,24]])
  add('伞边碎冰',
   ['雨洗青团','40300',12,[7,13],null,{canopies:[12]},[6,7,8]],
   ['月牙的小靴子','04004',13,[6,12,18],'row',{canopies:[11]},[7,12,17]],
   ['落在发梢的雨','30403',13,[12,-17,22],null,{canopies:[8,16]},[1,2,3,15,20]],
   ['撑过小桥','33004',14,[7,11,-13,17],'col',{canopies:[6,18]},[0,5,10,14,19,24],[12]])
  add('两把接力',
   ['青石板路','44000',12,[7,17],null,{canopies:[11,12]}],
   ['檐下躲雨','30034',13,[8,12,-16],'row',{canopies:[13,8]},[2,7,12],[15,20]],
   ['伞骨上的风','04403',14,[7,12,17,18],null,{canopies:[6,7,8]},[0,1,2,3,4]],
   ['叠起半条巷','40304',14,[6,-8,-16,18],'cross',{canopies:[7,12,17]},[16,18,21,22,23],[0,4]])
  add('伞下送米',
   ['一篓新米','44000',13,[16,18],null,{canopies:[17],bags:[11]}],
   ['过河的糯米','03304',14,[7,11,17],'row',{canopies:[13,18],bags:[7]},[],[16,17]],
   ['船头迎客','43004',14,[6,8,16,-18],'col',{canopies:[12,17],bags:[6,8]},[16,17,18]],
   ['一起回渡口','44004',16,[-6,8,16,-18],'cross',{canopies:[11,13,12],bags:[5,9]},[10,14],[15,19]])
  add('水车转一格',
   ['石臼下的雨','33000',12,[12,16,18],null,{wheels:[17]}],
   ['舀一勺清水','30300',12,[7,11,13],null,{wheels:[12]}],
   ['抬槌落槌','03004',12,[3,7,9,13],null,{wheels:[8]}],
   ['滚圆的粑粑','04300',12,[12,16,18,22],'row',{wheels:[17]}])
  add('预判连消',
   ['蘸一点桂蜜','40300',12,[5,7,11],null,{wheels:[6]},[7,11]],
   ['簸箕里的桃','04004',13,[11,17,21],null,{wheels:[16]},[11,17,21]],
   ['雨滴绕一圈','33003',13,[-7,11,13,17],null,{wheels:[12]},[7,11,13,17]],
   ['磨坊午后','30403',12,[8,-12,16],'row',{wheels:[11]},[6,10,12,16],[3,23]])
  add('带着花炮转',
   ['花生碎碎','44000',12,[6,8,12],'col',{wheels:[7]},[2,6,8]],
   ['烟花裹粉','03303',13,[11,13,17],'row',{wheels:[17]},[16,18,22]],
   ['抹上芝麻','30403',13,[2,-6,12,20],'row',{wheels:[11]},[10,12,16],[1,3,21,23]],
   ['小春雷','44003',13,[-6,8,-16,18],'cross',{wheels:[13]},[8,14,18],[0,10,20]])
  add('双车错位',
   ['转动的雨珠','34000',12,[7,11,13,17],null,{wheels:[6,18]}],
   ['东家的臼','40303',13,[6,8,16,18],'row',{wheels:[7,16]},[2,12,21]],
   ['西家的磨','03404',14,[-7,11,-13,17],'col',{wheels:[11,18]},[6,12,17,23],[4,20]],
   ['两朵水花','43004',14,[6,-8,12,16,-18],'cross',{wheels:[8,16]},[3,7,17,21],[1,5,19,23]])
  add('送到伞沿',
   ['纸伞挡雨','44000',13,[11,13,17],'col',{wheels:[12],canopies:[17]}],
   ['跟着水流走','43003',14,[-6,12,18],'row',{wheels:[8],canopies:[13,18]},[3,7,9]],
   ['水光映桃花','50304',14,[7,11,-13,17],'col',{wheels:[16,8],canopies:[12]},[5,9,15,19],[2,22]],
   ['卷袖迎客','44004',16,[-6,8,16,-18],'cross',{wheels:[7,18],canopies:[11,13]},[0,4,6,8,17,20,23],[10,14]])
  add('双印传话',
   ['信封里的花','33000',12,[11,13],null,{seals:[[17,2]]}],
   ['雨声寄语','03003',12,[8,16],null,{seals:[[6,18]]}],
   ['招呼桥头','30300',12,[11,12,13],null,{seals:[[4,16],[0,18]]}],
   ['歪歪邮票','40003',12,[7,10,17],'row',{seals:[[1,22],[14,16]]}])
  add('隔箱敲印',
   ['渡口报信','34000',12,[6,12,18],null,{seals:[[7,17]]},[],[16,18,22]],
   ['船篷下的甜果','04004',12,[11,-13,17],null,{seals:[[6,14],[18,10]]},[],[5,9,15,19]],
   ['打个平安结','30303',13,[7,11,13,17],'row',{seals:[[5,18],[9,16]]},[],[11,13,21,23]],
   ['走街串巷','40303',13,[-6,12,18],'col',{seals:[[0,22],[4,20],[2,24]]},[],[1,3,5,9,21,23]])
  add('两对辨纹',
   ['猫爪小笺','44000',12,[7,12,17],null,{seals:[[6,13],[11,18]]}],
   ['一张一张看','03034',12,[11,12,13],'col',{seals:[[10,19],[9,15],[2,22]]}],
   ['邮包的角','44300',13,[-6,8,16,18],null,{seals:[[4,11],[10,24],[14,20]]},[],[5,9,15,19]],
   ['四面来信','30304',13,[-7,11,13,-17],'row',{seals:[[1,19],[3,21],[5,23],[9,15]]},[],[0,4,20,24]])
  add('隔岸破冰',
   ['小手套','44000',12,[7,11,17],null,{seals:[[16,3],[18,1]]},[1,3]],
   ['印泥暖一暖','03403',13,[6,-8,12,17],'col',{seals:[[20,4],[24,0],[2,18]]},[0,2,4,20,24]],
   ['融掉白霜','30044',14,[7,11,13,17],null,{seals:[[0,12],[5,14],[10,19]]},[0,5,10,12,14,19],[3,21]],
   ['踏雪归家','50303',14,[-6,8,16,-18],'cross',{seals:[[0,18],[4,16],[20,8],[24,6]]},[0,4,20,24],[2,10,14,22]])
  add('借风送信',
   ['橘色回信','44000',13,[11,13,17],null,{seals:[[12,2]],canopies:[17]}],
   ['伞尖邮戳','04303',14,[6,-8,12,18],'row',{seals:[[2,22],[5,19]],canopies:[7,16]},[2,5,19,22]],
   ['风吹桂花','33005',14,[7,-11,13,17],'col',{seals:[[3,11],[10,24],[13,21]],canopies:[6,18]},[3,10,21,24],[5,19]],
   ['巷口邮差','54004',15,[-6,8,12,16,-18],'cross',{seals:[[5,13],[11,9],[0,22],[4,20]],canopies:[7,17]},[0,4,20,22,24],[1,3,15,19]])
  const baskets=(a,b,c,d=c)=>[[a,c],[b,d]]
  add('先装一笼',
   ['分一半给你','33000',12,[11,13],null,{bins:baskets('rice','peach',3)}],
   ['豆沙青团','30300',12,[7,17],null,{bins:baskets('leaf','rice',3)}],
   ['桃味要甜','04003',12,[6,12,18],null,{bins:baskets('berry','peach',3,4)}],
   ['紫米心','30040',12,[11,12,13],'row',{bins:baskets('rice','yam',4)}])
  add('切换口味',
   ['左边多一些','44000',13,[6,8,12],null,{bins:baskets('rice','peach',5,3)},[17,18]],
   ['点一点樱桃','00304',13,[11,13,-17],null,{bins:baskets('leaf','berry',4,5)},[6,8,16,18]],
   ['一碟芋泥','40044',14,[7,11,13,17],'col',{bins:baskets('yam','rice',5)},[],[1,3,21,23]],
   ['拼出花朵','04330',14,[-6,8,16,-18],'row',{bins:baskets('peach','leaf',6)},[12,16],[1,9,15,23]])
  add('大消取舍',
   ['甜香一条街','44000',12,[7,12,17],'row',{bins:baskets('rice','peach',6)}],
   ['一屉山色','50400',13,[11,-12,13],'col',{bins:baskets('leaf','rice',5,7)},[7,11,13,17]],
   ['两只大海碗','03404',14,[-7,11,13,17],'cross',{bins:baskets('leaf','berry',6,7)},[],[0,4,20,24]],
   ['雨点酥','40304',15,[6,-8,-16,18],'cross',{bins:baskets('berry','rice',7,8)},[6,8,16,18],[1,3,21,23]])
  add('伞下分食',
   ['米糕藏伞下','44000',13,[6,12,18],null,{bins:baskets('peach','rice',4),canopies:[17]}],
   ['枣泥双色','00404',14,[11,13,-17],'row',{bins:baskets('berry','leaf',5),canopies:[6,18]},[2,22]],
   ['对半咬一口','43003',14,[7,11,13,17],'col',{bins:baskets('peach','rice',6),canopies:[8,16]},[],[0,5,19,24]],
   ['紫薯夹心','40043',15,[-6,8,16,-18],'cross',{bins:baskets('rice','yam',7),canopies:[7,11,13]},[2,6,8],[10,14,22]])
  add('水车上菜',
   ['转过来一笼','44000',13,[6,12,18],null,{bins:baskets('rice','peach',4),wheels:[17]}],
   ['小车送绿团','03403',14,[11,-13,17],'row',{bins:baskets('leaf','peach',6),wheels:[6,18]},[0,12,24]],
   ['水声催菜','30340',14,[7,11,13,17],'col',{bins:baskets('rice','yam',6),wheels:[8,16]},[],[0,5,19,24]],
   ['屋檐下的两笼甜','45003',14,[-6,8,12,16,-18],'cross',{bins:baskets('peach','rice',7),wheels:[6,18]},[0,2,12,22,24],[4,9,15,20]])
  add('水车送米',
   ['归航的米袋','33000',12,[7,11,13],null,{wheels:[18],bags:[16]}],
   ['水磨米糕','30400',13,[6,8,12],null,{wheels:[12],bags:[6,8]}],
   ['夕照船头','04004',14,[7,-12,17],'row',{wheels:[6,18],bags:[1,3]},[7,11,13,17]],
   ['船到渡口','40304',15,[6,12,-16,18],'col',{wheels:[8,16],bags:[0,2,4]},[11,13],[5,19,22]])
  add('对印翻筛',
   ['桃花印','44000',13,[7,11,13],'cross',{seals:[[2,22]],sieves:[12]}],
   ['篱笆捎信','03403',14,[8,-12,16],'row',{seals:[[5,19],[9,15]],sieves:[11,13]},[2,22]],
   ['隔岸的竹香','44300',15,[-6,8,16,-18],'col',{seals:[[0,18],[4,16],[10,14]],sieves:[7,17]},[],[5,9,15,19]],
   ['双喜笺','40054',15,[7,-11,-13,17],'cross',{seals:[[0,24],[4,20],[2,22]],sieves:[6,18]},[0,4,20,24],[10,14]])
  add('分笼趁热',
   ['趁热尝尝','44000',13,[6,12,18],null,{bins:baskets('peach','rice',4),bowls:[16,17]}],
   ['樱桃蒸糕','04004',14,[11,13,-17],'row',{bins:baskets('berry','peach',6),bowls:[7,17]},[6,8,16,18]],
   ['花样点心','40303',15,[7,-12,16,18],'col',{bins:baskets('rice','leaf',7,6),bowls:[6,18]},[],[5,9,15,19]],
   ['青团出笼','30504',15,[6,-8,16,-18],'cross',{bins:baskets('leaf','berry',7),bowls:[8,16]},[0,4,20],[2,22]])
  add('伞沿引水',
   ['滴答浇花','44000',13,[7,12,17],null,{canopies:[17],...canal(10,[14],[11,12,13])}],
   ['廊下新绿','30403',14,[6,8,-12],'row',{canopies:[7,17],...canal(10,[3,23],[11,12,13,8,18,7,17,2,22])},[12,13]],
   ['荷叶接雨','55004',15,[7,-12,16,18],'col',{canopies:[11,13],...canal(2,[21,23],[7,12,17,1,6,11,16,3,8,13,18])},[0,4],[5,9,15,19]],
   ['春雨两岸','50505',15,[-6,8,12,16,-18],'cross',{canopies:[6,18],...canal(22,[0,4],[17,12,7,2,1,3,11,13,6,8,5,9])},[0,7,12,17,24],[10,14,21,23]])
  add('归伞开巷',
   ['街尾借伞','44000',13,[7,12,17],null,{canopies:[11],seals:[[18,11]]},[],[5,6,7]],
   ['过桥相送','44300',14,[6,-12,18],'row',{canopies:[6,18],seals:[[6,14],[18,10]]},[0,4,20]],
   ['檐下等你','43004',15,[7,-11,-13,17],'col',{canopies:[8,16],seals:[[8,21],[16,3],[2,22]]},[0,4,20,24],[5,9,15,19]],
   ['雨过桃花巷','77007',15,[-6,8,12,16,-18],'cross',{canopies:[11,13],seals:[[18,11],[20,13],[0,24],[4,22]]},[0,4,8,9,20,24],[5,6,7,15,19]])
  // 新章接在这里。
 }
 const task=i=>stages[i-100]
 const adjacent=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1
 // 已凿开的水道永久保留。从泉眼向四邻灌水，孤立的水道要等上游接通。
 function waterway(canal,dug){
  const {spring,beds}=canal,wet=new Set([spring])
  for(const p of wet)for(const n of dug)if(!wet.has(n)&&adjacent(p,n))wet.add(n)
  const dry=beds.filter(b=>![...wet].some(i=>adjacent(i,b)))
  return {wet,dry}
 }
 // 边框顺时针走动。0～4 为从上到下五行，5～9 为从左到右五列。
 const crosses=(p,lane)=>lane<5?Math.floor(p/5)===lane:p%5===lane-5
 // 伞沿以伞扣为中心向上下左右扫出平行的三格。格号不跟着棋子掉落。
 function brim(p,dir){
  const d=[-5,1,5,-1][dir],k=dir%2?5:1,q=p+d
  return [q-k,q,q+k]
 }
 const wheelLanes=p=>[p-5,p+1,p+5,p-1]
 // 只移动可掉落的符号与花炮。先完成各列补位，再沿四个风斗走一格。
 function rotate(m,hits,seen,fall,powers){
  if(!m?.spun)return
  const moved=task(m.stage).wheels.filter(p=>hits.includes(p)&&!seen.has(p))
  if(!moved.length)return
  const before=fall.next.slice(),badges=powers.slice(),arcs=[]
  for(const p of moved){
   seen.add(p)
   const ring=wheelLanes(p)
   ring.forEach((a,k)=>{
    const b=ring[(k+1)%4]
    fall.next[b]=before[a]
    powers[b]=badges[a]
    arcs.push([a,b,p])
   })
  }
  return {before,badges,arcs}
 }
 function spill(m,p,marked){
  if(!m)return
  const def=task(m.stage)
  if(m.mailed)def.seals.forEach(([a,b],k)=>{
   if(!m.mailed[k]&&(p===a||p===b))marked.add(p===a?b:a)
  })
  if(m.umb){
   const k=def.canopies.indexOf(p)
   if(k>=0&&m.umb[k]>=0)for(const n of brim(p,m.umb[k]))marked.add(n)
  }
 }
 function control(m,kind,k){
  if(kind==='umbrella'&&m?.umb?.[k]>=0){
   const d=m.umb[k]=(m.umb[k]+1)%4
   return '伞沿朝'+'上右下左'[d]+'，击中伞扣扫过三格'
  }
 }
 function restore(i,old){
  const def=task(i)
  if(!def)return null
  const prior=old?.stage===i?old:{}
  const bags=(def.bags||[]).map((p,k)=>{
   const n=prior.bags?.[k]
   return n===-1||Number.isInteger(n)&&n>=p&&n<20&&n%5===p%5?n:p
  })
  const scents=(def.scents||[]).filter(p=>!Array.isArray(prior.scents)||prior.scents.includes(p))
  const sewn=Number.isInteger(prior.sewn)&&prior.sewn>=0&&prior.sewn<=def.needle?.length?prior.sewn:0
  const result={stage:i,bags,scents,sewn}
  if(def.bowls){
   result.served=prior.served===true
   const active=!result.served&&def.bowls.includes(prior.hot)&&[1,2,3].includes(prior.heat)
   result.hot=active?prior.hot:-1
   result.heat=active?prior.heat:0
  }
  if(def.sieves)result.faces=def.sieves.map((_,k)=>[0,1,2,3].includes(prior.faces?.[k])?prior.faces[k]:3)
  if(def.canal)result.dug=def.canal.tiles.filter(p=>Array.isArray(prior.dug)&&prior.dug.includes(p))
  if(def.loom){
   const {path,count}=def.loom
   result.stop=Number.isInteger(prior.stop)&&prior.stop>=0&&prior.stop<path.length?prior.stop:0
   result.woven=Number.isInteger(prior.woven)&&prior.woven>=0&&prior.woven<=count?prior.woven:0
  }
  if(def.canopies)result.umb=def.canopies.map((_,k)=>{
   const d=prior.umb?.[k]
   return Number.isInteger(d)&&d>=-1&&d<4?d:0
  })
  if(def.wheels)result.spun=def.wheels.filter(p=>Array.isArray(prior.spun)&&prior.spun.includes(p))
  if(def.seals)result.mailed=def.seals.map((_,k)=>prior.mailed?.[k]===true)
  if(def.bins){
   result.packed=def.bins.map(([,limit],k)=>{
    const n=prior.packed?.[k]
    return Number.isInteger(n)&&n>=0&&n<=limit?n:0
   })
   const k=prior.basket===1?1:0
   result.basket=result.packed[k]<def.bins[k][1]||result.packed[1-k]===def.bins[1-k][1]?k:1-k
  }
  return result
 }
 function describe(i){
  const t=task(i)
  if(!t)return ''
  let rules=[]
  if(t.bags)rules.push('消除米袋同列下方的食材，送到底行船舱。木箱挡路要先拆箱。')
  if(t.scents)rules.push('桂花碟的上下左右能添香。在有蒸汽的格子消除，点香所有笼屉。')
  if(t.rails)rules.push('消除带箭头的冰格，冰啵沿直线滑到底。先拆木箱，才能滑过。')
  if(t.needle)rules.push(t.lamps?'按数字顺序在灯笼格消除，点亮席边的小灯。':'从红色针脚开始，按数字顺序消除针脚上的食材。提前碰到后面的针脚不会扣分。')
  if(t.bowls)rules.push('两碗趁热。在碗格消除，再用 3 步点亮另一碗。同一步点亮两碗也行，超时只需重新点亮。')
  if(t.sieves)rules.push('每只竹筛横竖各消一次，箭头只显示还差的方向。十字花炮的交点能翻两面。')
  if(t.canal)rules.push('消掉虚线框里的食材，接通蓝色水滴与花畦。只走上下左右，选一条路通水就行。')
  if(t.loom)rules.push('在实线高亮行或列消除就能织布，每步最多一段。有效交换后布梭移向虚线，错过可等它回来。')
  if(t.canopies)rules.push('点黄伞转向，不扣步。消掉伞扣上的食材，扫开虚线内三格。每把伞只开一次。')
  if(t.wheels)rules.push('消到水车中心，补齐后周围四格顺时针换位。每台至少转一次，点圆轮看去向。')
  if(t.seals)rules.push('消除一枚邮戳所在格，另一枚同图邮戳也会命中。每对只传一次。')
  if(t.bins)rules.push('点笼选食材，连消也只装选中的笼，每步最多三份。满笼自动切换。')
  return rules.join('')
 }
 const flips=m=>m.faces.reduce((n,x)=>n+(x&1)+(x>>1),0)
 function label(m){
  if(!m)return ''
  const n=m.bags.filter(i=>i>=0).length
  let todo=n?['送米'+n]:[]
  if(m.scents.length)todo.push('桂'+m.scents.length)
  const nPins=task(m.stage).needle?.length
  if(m.sewn<nPins)todo.push((task(m.stage).lamps?'灯':'针')+(m.sewn+1)+'/'+nPins)
  if(m.served===false)todo.push(m.hot<0?(m.packed?'热2碗':'热碗×2'):'余'+m.heat+'步')
  if(m.faces&&flips(m))todo.push('翻筛'+flips(m))
  if(m.dug){
   const left=waterway(task(m.stage).canal,m.dug).dry.length
   if(left)todo.push('浇花'+left)
  }
  if(m.woven<task(m.stage).loom?.count)todo.push('织布'+(task(m.stage).loom.count-m.woven))
  if(m.umb?.some(x=>x>=0))todo.push('伞'+m.umb.filter(x=>x>=0).length)
  if(m.spun){
   const left=task(m.stage).wheels.length-m.spun.length
   if(left)todo.push('车'+left)
  }
  if(m.mailed?.includes(false))todo.push('印'+m.mailed.filter(v=>!v).length)
  if(m.packed){
   const left=task(m.stage).bins.reduce((n,[,limit],k)=>n+limit-m.packed[k],0)
   if(left)todo.push((m.served===false?'笼':'装笼')+left)
  }
  return todo.join(' · ')
 }
 // 一次消除与每一轮连消都各自推进。木箱被拆后，从这一轮起就可通过。
 function advance(zone,hits,last=true,axes=[],ingredients=[]){
  const m=zone.mission
  const broken=window.breakTiles(zone,hits)
  const slides=[]
  // 只沿直接命中的冰格所在冰道滑行，同轮拆开的箱子从下一次消除起放行。
  for(const lane of task(m?.stage)?.rails||[]){
   const starts=lane.filter(p=>hits.includes(p)&&zone.ice.includes(p))
   for(const p of starts){
    const k=lane.indexOf(p)
    let start=k,end=k
    while(start>0&&!zone.wood.includes(lane[start-1]))start--
    while(end+1<lane.length&&!zone.wood.includes(lane[end+1]))end++
    const track=lane.slice(start,end+1).filter(i=>zone.ice.includes(i))
    const extra=track.filter(i=>!broken.includes(i))
    if(track.length>1&&!slides.some(([a,b])=>a===track[0]&&b===track.at(-1))){
     broken.push(...extra)
     slides.push([track[0],track.at(-1)])
    }
   }
  }
  const ice=zone.ice.filter(p=>!broken.includes(p)),wood=zone.wood.filter(p=>!broken.includes(p))
  if(!m)return {ice,wood,mission:null}
  const next={...m,bags:m.bags.map(p=>{
   if(p<0)return -1
   let to=p
   for(const i of hits)if(i>p&&i%5===p%5&&!wood.includes(to+5))to+=5
   return to>=20?-1:to
  })}
  next.scents=m.scents.filter(p=>!hits.some(i=>adjacent(p,i)))
  if(slides.length)Object.defineProperty(next,'slides',{value:slides})
  // 同一轮花炮可一次穿过数个连续针脚，提早碰到的离散针脚仍需重新命中。
  const pins=task(m.stage).needle
  while(next.sewn<pins?.length&&hits.includes(pins[next.sewn]))next.sewn++
  // 头一碗用 0 暂存本次交换中刚加热的状态。只在最后一轮连消后结算倒计时。
  const def=task(m.stage)
  if(def.bowls&&!m.served){
   for(const p of def.bowls)if(hits.includes(p)){
    if(next.hot<0)next.hot=p
    else if(next.hot!==p)next.served=true
   }
   if(next.served){next.hot=-1;next.heat=0}
   else if(last&&next.hot>=0){
    next.heat=next.heat===0?3:next.heat-1
    if(!next.heat)next.hot=-1
   }
  }
  if(def.sieves)next.faces=def.sieves.map((p,k)=>m.faces[k]&~(axes[p]||0))
  if(def.canal)next.dug=def.canal.tiles.filter(p=>m.dug.includes(p)||hits.includes(p))
  if(def.loom&&m.woven<def.loom.count){
   const path=def.loom.path
   // 连消途中只记录触碰，直到交换全部结束后才织一段、挪一格。
   const touched=m.caught||hits.some(p=>crosses(p,path[m.stop]))
   if(last){
    next.woven=m.woven+Number(touched)
    next.stop=(m.stop+1)%path.length
   }else if(touched)Object.defineProperty(next,'caught',{value:true})
  }
  if(m.umb)next.umb=m.umb.map((d,k)=>hits.includes(def.canopies[k])?-1:d)
  if(m.spun)next.spun=def.wheels.filter(p=>m.spun.includes(p)||hits.includes(p))
  if(m.mailed){
   const from=def.seals.map(pair=>hits.find(p=>pair.includes(p)))
   next.mailed=from.map((p,k)=>m.mailed[k]||p!==undefined)
   Object.defineProperty(next,'postmark',{value:from})
  }
  if(m.packed){
   // 本手连消只追踪最初选的那一笼。计数不进存档，最后一轮才换笼。
   const k=m.basket,[food,limit]=def.bins[k],loaded=m.loading||0
   const amount=Math.min(limit-m.packed[k],3-loaded,hits.filter(p=>ingredients[p]===food).length)
   next.packed=m.packed.slice()
   next.packed[k]+=amount
   if(!last)Object.defineProperty(next,'loading',{value:loaded+amount})
   else if(next.packed[k]===limit)next.basket=1-k
  }
  return {ice,wood,mission:next}
 }
 function value(zone,hits,axes,ingredients){
  if(!zone.mission)return 32*window.breakTiles(zone,hits).length
  const next=advance(zone,hits,true,axes,ingredients)
  let score=32*(zone.ice.length+zone.wood.length-next.ice.length-next.wood.length)
  zone.mission.bags.forEach((p,k)=>{
   if(p>=0)score+=26*((next.mission.bags[k]<0?20+p%5:next.mission.bags[k])-p)/5
  })
  score+=36*(zone.mission.scents.length-next.mission.scents.length)
  score+=64*(next.mission.sewn-zone.mission.sewn)
  const m=zone.mission,n=next.mission
  if(!m.served&&n.served)score+=164
  else if(m.hot===-1&&n.hot>=0)score+=52
  if(m.faces)score+=82*(flips(m)-flips(n))
  const canal=task(m.stage).canal
  if(canal){
   const before=waterway(canal,m.dug),after=waterway(canal,n.dug)
   if(before.dry.length)score+=20*(n.dug.length-m.dug.length)+19*(after.wet.size-before.wet.size)+80*(before.dry.length-after.dry.length)
  }
  if(m.woven<n.woven)score+=63
  if(m.umb)score+=81*m.umb.filter((d,k)=>d>=0&&n.umb[k]<0).length
  if(m.spun)score+=80*(n.spun.length-m.spun.length)
  if(m.mailed)score+=62*n.mailed.filter((v,k)=>v&&!m.mailed[k]).length
  if(m.packed)score+=22*(n.packed[m.basket]-m.packed[m.basket])
  return score
 }
 function paint(root,m,old){
  root.querySelectorAll('.riverMark').forEach(e=>e.remove())
  if(!m)return
  const cells=root.querySelectorAll('.mb-tile')
  if(!cells.length)return
  function pin(i,kind,name,html){
   const el=document.createElement('span')
   el.className='riverMark '+kind
   el.setAttribute('aria-label',name)
   el.innerHTML=html;cells[i].appendChild(el)
   return el
  }
  const def=task(m.stage)
  if(m.umb)m.umb.forEach((d,k)=>{
   if(d<0)return
   const p=def.canopies[k]
   for(const dest of brim(p,d))pin(dest,'rainZone','伞沿覆盖','')
   const btn=pin(p,'rainKnob','伞扣朝'+'上右下左'[d]+'，点按转向','<svg viewBox="0 0 36 36"><path d="M18 4V28Q16 35 12 31" fill="none" stroke="#73350f" stroke-width="3" stroke-linecap="round"/><path d="M2 20Q5 -7 34 20Q30 17 26 21Q18 16 11 21Q6 18 2 20" fill="#ffc435" stroke="#813606" stroke-width="2.6"/><path d="M11 20Q15 0 18 8Q24 12 25 20" stroke="#cb6620" stroke-width="1.8" fill="#ffdf53"/></svg><b>'+'↑→↓←'[d]+'</b>')
   btn.dataset.rain='umbrella';btn.dataset.k=k
  })
  if(m.spun)for(const p of def.wheels){
   const turned=m.spun.includes(p)
   const wheel=pin(p,'rainKnob rainWheel'+(turned?' ran':''),turned?'已经转过，点看水车':'水车中心，点看转向',turned?'✓':'↻')
   wheel.dataset.rain='wheel';wheel.dataset.k=p
   wheelLanes(p).forEach((q,k)=>pin(q,'rainPaddle p'+k,'顺时针下一格','↘↙↖↗'[k]))
  }
  if(m.mailed)def.seals.forEach(([a,b],k)=>{
   if(m.mailed[k]){
    // 箱子和冰格之间只飞一封信，双端同一手命中也只结一次。
    if(old?.mailed?.[k]===false&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
     const [start,end]=m.postmark?.[k]===b?[b,a]:[a,b]
     const dest=pin(end,'rainLetter','送到了','✉')
     const x=cells[start].offsetLeft-cells[end].offsetLeft,y=cells[start].offsetTop-cells[end].offsetTop
     const fly=dest.animate?.([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate('+(x*.5)+'px,'+(y*.5-16)+'px) rotate(-22deg)'},{transform:'translate(0,0)'}],{duration:230,easing:'ease-out'})
     if(fly)fly.onfinish=()=>dest.remove()
    }
    return
   }
   for(const p of [a,b]){
    const other=p===a?b:a
    const pos='第'+(Math.floor(other/5)+1)+'行第'+(other%5+1)+'列'
    pin(p,'rainSeal ink'+k,'同纹邮戳在'+pos,['✿','◆','★','♥︎'][k])
   }
  })
  if(def.bowls&&!m.served)for(const i of def.bowls){
   const hot=i===m.hot
   pin(i,'riverBowl'+(hot?' hot':m.hot>=0?' target':''),hot?'热碗，剩 '+m.heat+' 步':'在这里消除热一碗',
    '<svg viewBox="0 0 44 40" aria-hidden="true"><path d="M12 15C6 9 17 9 12 3M22 15Q18 12 22 9T22 2M32 15C26 9 37 9 32 3" stroke="'+(hot?'#ffed92':'#ee8637')+'" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M3 18Q8 35 15 34V37H29V34Q36 35 41 18Z" fill="'+(hot?'#feae37':'#b9ebdc')+'" stroke="#814522" stroke-width="2.3"/><ellipse cx="22" cy="18" rx="19" ry="4" fill="#fff8da" stroke="#814522" stroke-width="2"/></svg>'+(m.hot>=0&&!hot?'<b>'+m.heat+'</b>':''))
  }
  if(def.sieves)def.sieves.forEach((p,k)=>{
   const mask=m.faces[k]
   if(mask)pin(p,'riverSieve'+(mask===3?'':' turned'),'竹筛，还需'+['','横消','竖消','横消与竖消'][mask],['','↔','↕','✚'][mask])
   else if(old?.faces?.[k])pin(p,'riverSieve flipped','已翻好两面','✓')
  })
  if(def.canal){
   const {spring,beds,tiles}=def.canal
   const {wet,dry}=waterway(def.canal,m.dug)
   const icon=(i,kind,title,inner)=>pin(i,'riverSpring '+kind,title,inner)
   icon(spring,'source','泉眼，挖水道去浇花','<svg viewBox="0 0 28 30"><path d="M14 2Q4 13 4 18a10 10 0 0 0 20 0Q24 13 14 2" fill="#4da6e1" stroke="#174e88" stroke-width="2"/><path d="M10 14Q6 19 11 22" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>')
   for(const bed of beds)icon(bed,dry.includes(bed)?'dry':'bloom',dry.includes(bed)?'花畦，等水来':'花畦开花了',dry.includes(bed)?'✿':'✓')
   for(const p of tiles){
    const open=m.dug.includes(p),flowing=wet.has(p)
    if(!open&&!dry.length)continue
    pin(p,'riverChannel '+(flowing?'flowing':open?'open':'dig'),flowing?'已通水':open?'水道等上游接通':'消除以挖开水道','')
    if(open)for(const q of [...wet,...beds]){
     if(!flowing||!adjacent(p,q))continue
     pin(p,'riverJoin j'+(q-p+5),'水流','')
    }
   }
  }
  if(def.loom&&m.woven<def.loom.count){
   const path=def.loom.path
   for(const ahead of [1,0]){
    const lane=path[(m.stop+ahead)%path.length]
    const horiz=lane<5
    const title=(ahead?'下步织':'现在织')+'第 '+(lane%5+1)+(horiz?' 行':' 列')
    for(let n=0;n<5;n++){
     const p=horiz?lane*5+n:lane-5+n*5
     const edge=(n===0?' start':n===4?' end':'')
     pin(p,'riverWeave '+(horiz?'row':'col')+(ahead?' later':' now')+edge,title,'')
     if(!ahead&&n===0)pin(p,'riverShuttle '+(horiz?'row':'col'),title,horiz?'➜':'↓')
    }
   }
  }
  const pins=task(m.stage).needle
  if(pins){
   if(m.sewn>=2&&!task(m.stage).lamps){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('class','riverMark thread');svg.setAttribute('viewBox','0 0 100 100')
    svg.setAttribute('aria-hidden','true')
    const point=i=>[20.2*(i%5)+3.2,20.2*Math.floor(i/5)+16.15]
    for(let k=1;k<m.sewn;k++){
     const [x,y]=point(pins[k-1]),[a,b]=point(pins[k])
     const seg=document.createElementNS(svg.namespaceURI,'path')
     seg.setAttribute('d','M'+x+' '+y+' L'+a+' '+b)
     seg.setAttribute('stroke','#ca4362');seg.setAttribute('stroke-width','1.15')
     seg.setAttribute('stroke-dasharray',old&&k>=old.sewn?'60':'1.7 .75')
     if(old&&k>=old.sewn)seg.setAttribute('class','newLine')
     svg.append(seg)
    }
    cells[0].parentElement.append(svg)
   }
   pins.forEach((i,k)=>pin(i,'riverStitch '+(task(m.stage).lamps?'lamp ':'')+(k<m.sewn?'sewn':k===m.sewn?'active':''),'第 '+(k+1)+(task(m.stage).lamps?' 盏灯':' 针')+(k<m.sewn?'已完成':k===m.sewn?'，在此消除':''),k<m.sewn?'✓':String(k+1)))
  }
  const rails=task(m.stage).rails
  if(rails){
   cells.forEach((el,i)=>{
    const lanes=rails.filter(l=>l.includes(i))
    if(lanes.length)pin(i,'riverRail','冰道，直线滑冰',lanes.length===2?'✚':lanes[0][1]-lanes[0][0]===5?'↕':'↔')
   })
   if(old&&!matchMedia('(prefers-reduced-motion:reduce)').matches)for(const [from,to] of m.slides||[]){
    const pic=pin(to,'riverSkater','冰啵在滑冰','')
    pic.innerHTML=window.alleyBook.avatar(2)
    pic.animate?.([{transform:'translate('+(cells[from].offsetLeft-cells[to].offsetLeft)+'px,'+(cells[from].offsetTop-cells[to].offsetTop)+'px) rotate(-8deg)'},{transform:'none'}],{duration:230,easing:'ease-out'})
   }
  }
  if(m.scents.length){
   for(const p of m.scents)pin(p,'riverScent','桂花碟，在上下左右消除','桂')
   cells.forEach((_,i)=>{
    if(m.scents.some(p=>adjacent(i,p)))pin(i,'riverWisp','在此消除给蒸笼添香','<svg viewBox="0 0 28 12"><path d="M7 10Q4 8 7 5T7 1M14 10Q11 8 14 5T14 1M21 10Q18 8 21 5T21 1" fill="none" stroke="#aa4e0e" stroke-width="2" stroke-linecap="round"/></svg>')
   })
  }
  if(old)for(const p of old.scents)if(!m.scents.includes(p))pin(p,'riverScent done','已添香','香')
  m.bags.forEach((p,k)=>{
   const src=old?.bags[k]??p
   if(src<0)return
   const landing=20+src%5
   if(p>=0)pin(landing,'riverDock','送米到这里','<svg viewBox="0 0 44 17"><path d="M2 4Q18 9 42 4L34 13H11Z" fill="#cb7b3b" stroke="#763a20" stroke-width="2"/><path d="M1 15Q6 11 11 15T21 15T31 15T43 15" stroke="#286e71" stroke-width="3" fill="none"/></svg>')
   const dest=p<0?landing:p
   const bag=pin(dest,'riverBag','米袋，消除下方食材','<img alt="" src="'+ART.bag+'">')
   if(dest>src&&bag.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
    bag.animate([{transform:'translateY('+(cells[src].offsetTop-cells[dest].offsetTop)+'px)'},{transform:'translateY(0)'},{transform:p<0?'scale(.5)':'translateY(-10%)'}],{duration:235,easing:'ease-out'})
   }
  })
 }
 // 练习只借用棋盘引擎，真实的订单、米兜蓄力、菜篮与花炮均不接入。
 function practice({idx,demo,onBack,popup,hide,sfx,route,entries,art,shot,save,budgets,barriers,petals,layers,boosts,decorateBoard}){
  const [dish,goal]=entries[idx]
  const lesson=idx>=399?['归伞开巷','交换亮格，让右边的花戳传信开左伞，扫开上方三箱。','箱子都清掉啦！闯关时也可以直接消左边的伞扣。']:idx>=380?['水车送米','交换亮格，让水车转起来，顺便把米送到船上。','转了一圈，米袋也上船了。两件事可以在一步里办好。']:idx>=360?['两味分笼','任选一笼，再交换亮格。猜猜哪一笼会装满？','只装所选的一笼！闯关时满笼自动切换，两笼都要装满。']:idx>=340?['双生邮戳','交换亮格，碰一下花戳，看看信会飞到哪一枚。','两枚一起送达！邮戳能隔着木箱传信。']:idx>=320?['四叶水车','点圆轮预看去向。交换亮格，让米兜的水车走一格。','水车转动啦！花炮和食材一起转，桃花留在原格。']:idx>=300?['小黄伞','点伞转向，虚线三格会一起消。交换亮起的两格开伞。','伞开啦！换个方向能帮你拆箱、碎冰或开别的伞。']:idx>=280?['热碗送米','交换亮起的两格，一起热两碗，还能送米上船。','米袋上船、两碗趁热！两项任务都做好才算送达。']:idx>=260?['穿梭送布','交换亮起的两格，在实线带里织一段布。','织好啦！每次成功交换后，虚线变实线。']:idx>=240?['引水过花畦','交换亮起的两格，凿开一条水道。','泉眼通到花畦啦！岔路任选，浇到花就好。']:idx>=220?['翻面竹筛','把十字花炮移到竹筛上，横竖各翻一面。','翻好两面啦！平常也可以分两次消。']:idx>=200?['两碗趁热','交换亮起的两格，一起点亮两只碗。','两碗都热啦！分开点亮时，第二碗要在三步内赶上。']:idx>=180?['渡口送香','交换亮起的两格，一次送米又添香。','两笼沾桂香，米袋也装船啦！']:idx>=160?['铃枝穿针','交换亮起的两格，顺着红色针脚走。','两针连成线啦！']:idx>=140?['冰啵滑行','交换中间一列最下两格，滑开整排冰。','整条冰道都滑开啦！']:idx>=120?['蒸笼添香','交换亮起的两格，在桂花碟旁消除。','这一笼沾上桂花香啦！']:['米袋上船','交换亮起的两格，把米袋送入船舱。','米袋到了船舱，随时可以再练。']
  const $=id=>document.getElementById(id)
  const max=demo?6:budgets[idx]
  let game,run,zone,state,progress,finished,exited
  popup('<h2 id="dtitle">'+(demo?lesson[0]+' · 试一手':'第 '+(idx+1)+' 关 · 补星')+'</h2><div class="rTip" id="rTip"></div><div class="rBoard" id="rBoard"></div><div id="rScore" class="rScore" aria-live="polite"></div><div class="buttons"><button class="soft" id="rHint">提示</button><button class="soft" id="rRetry">再来</button><button class="primary" id="rBack">'+(demo?'返回':'关卡图')+'</button></div>',()=>{
   exited=true;game?.destroy()
   if(typeof onBack==='function')onBack()
  })
  const board=$('rBoard')
  $('rBack').onclick=hide
  $('rHint').onclick=()=>game.hint()
  $('rRetry').onclick=()=>{if(!board.querySelector('[aria-busy=true]'))start()}
  const left=()=>max-state.challenge.used
  const targets=()=>demo?[]:Object.keys(goal).filter(k=>(progress[k]||0)<goal[k])
  const note=t=>{$('rTip').textContent=t}
  function draw(){
   const flowers=demo?[]:petals[idx]
   decorateBoard(board,zone,idx,run)
   const counts=Object.keys(goal).map(k=>shot(k)+Math.min(goal[k],progress[k]||0)+'/'+goal[k]).join(' ')
   $('rScore').innerHTML=(demo?'试学不扣库存、不记成绩':counts+'　✿ '+run.picked.length+'/'+flowers.length)+'　剩 '+left()+' 步'
  }
  function end(win){
   if(exited||finished)return
   finished=true
   note(win?(demo?lesson[2]:'本次回玩已完成。'):'重来不会影响原单。')
   let msg=win?(demo&&idx>=120?'成功啦！':'送到啦！'):'步数用完啦',detail=win?'这份试学不会改变原来的订单。':'可以免费重试，原单不会变。'
   if(win&&!demo){
    const stars=1+Number(left()>=Math.ceil(max/3))+Number(petals[idx].length===run.picked.length)
    const prior=route.best[idx]||0
    route.best[idx]=Math.max(prior,stars);save()
    msg='★'.repeat(stars)+'☆'.repeat(3-stars)
    detail=(prior<stars?'补星成功':'已保留最好成绩')+' · 最高 '+route.best[idx]+' 星'
   }
   if(win)sfx('win')
   board.insertAdjacentHTML('beforeend','<div class="rResult" role="status">'+msg+'<small>'+detail+'</small></div>')
   board.firstElementChild.inert=true
   const rack=board.querySelector('.rainBins');if(rack)rack.inert=true
   $('rHint').disabled=true
  }
  function collect(counts,combo,hits,after){
   if(exited||finished)return
   zone=after||advance(zone,hits)
   for(const k of Object.keys(counts))progress[k]=(progress[k]||0)+counts[k]
   for(const i of hits)if(!run.picked.includes(i)&&petals[idx].includes(i)){
    if(layers[idx]?.includes(i)&&!run.touched.includes(i))run.touched.push(i)
    else run.picked.push(i)
   }
   draw()
   if(demo&&idx===360&&zone.mission.packed.includes(3)||!targets().length&&!zone.wood.length&&!zone.ice.length&&!label(zone.mission))end(true)
   else if(!left())end(false)
   else note(label(zone.mission)?describe(idx):'按单收集食材，清完冰块与木箱。')
  }
  function start(){
   if(game)game.destroy()
   finished=false;progress={}
   run={picked:demo?[...petals[idx]]:[],touched:[]}
   zone={ice:[],wood:[],...barriers[idx],mission:restore(idx)}
   // 归伞试学只示范花戳与左伞，其他机关留到正关。
   if(demo&&idx===399){
    zone.wood=[5,6,7];zone.ice=[]
    zone.mission.umb[1]=-1
    zone.mission.mailed.fill(true,1)
   }
   const powers=Array(25).fill('')
   if(demo&&idx===220)powers[22]='cross'
   if(!demo&&boosts[idx])powers[12]=boosts[idx]
   state={match:{},orders:1,challenge:{used:0,powers}}
   game=window.mountMatch(board,{state,targets,art,sfx,note,obstacles:()=>zone,save(){},head:draw,left,out:()=>end(false),collect})
   $('rHint').disabled=false
   draw()
   note(demo?lesson[1]:dish+' · '+(describe(idx)||'回玩只补星，采齐桃花和节省步数各加一星。'))
   if(demo)for(const i of [17,22])board.querySelector('[data-i="'+i+'"]').dataset.move=i===17?'down':'up'
  }
  start()
 }
 function notice(zone,after){
  if(!after)return ''
  const before=zone.mission,next=after.mission
  const delivered=before.bags.filter(p=>p>=0).length-next.bags.filter(p=>p>=0).length
  const effects=[]
  const melt=zone.ice.length-after.ice.length
  if(task(next.stage).rails&&melt>=2)effects.push('冰啵滑行 ×'+melt)
  if(next.sewn>before.sewn)effects.push(task(next.stage).lamps?'亮起 '+next.sewn+' 盏灯':'绣好 '+next.sewn+' 针')
  if(delivered)effects.push('米袋上船 ×'+delivered)
  if(before.scents.length>next.scents.length)effects.push('蒸笼添香 ×'+(before.scents.length-next.scents.length))
  if(next.served&&!before.served)effects.push('两碗齐啦')
  else if(next.served===false&&before.hot>=0&&next.hot<0)effects.push('凉啦，重新热两碗')
  else if(next.hot>=0)effects.push('再热一碗 · 余'+next.heat+'步')
  if(next.faces&&flips(next)<flips(before))effects.push(flips(next)?'翻好 '+(flips(before)-flips(next))+' 面':'竹筛翻齐啦')
  if(next.dug){
   const canal=task(next.stage).canal
   const blooms=waterway(canal,before.dug).dry.length-waterway(canal,next.dug).dry.length
   if(blooms)effects.push('花开啦 ×'+blooms)
  }
  if(next.woven>before.woven)effects.push(next.woven===task(next.stage).loom.count?'织好整匹布啦':'织布 +1')
  if(before.umb?.some((d,k)=>d>=0&&next.umb[k]<0))effects.push('黄伞撑开啦')
  if(next.spun?.length>before.spun?.length)effects.push('水车转了一格')
  if(next.mailed?.some((v,k)=>v&&!before.mailed[k]))effects.push('双印捎信')
  if(next.packed){
   const k=before.basket,gain=next.packed[k]-before.packed[k]
   if(gain)effects.push(next.basket===k?'装笼 +'+gain:'装满啦，换笼')
  }
  return effects.join(' · ')
 }
 function request(i,alley,dish){
  const id=[2,1,0,3][i%4]
  const guest={...alley.order(id)}
  if(i===300)return {...alley.order(1),wish:'小心，雨要落到花苗上了。点一下黄伞就能转向。',reply:'花没淋着，倒是我的耳朵湿了一点。'}
  if(i===319)return {...alley.order(2),wish:'替我撑伞挡一挡，船上的米可不能淋湿。',reply:'等雨停了，我也去送两个人回家。'}
  if(i===320)return {...alley.order(0),wish:'水车慢慢转，刚磨好的米浆更细腻。',reply:'你看，米兜把两边袖口都卷好啦。'}
  if(i===339)return {...alley.order(1),wish:'从水车底下过来，手里的伞还滴着水呢。',reply:'米兜那份，帮我多滚两圈花生碎。'}
  if(i===340)return {...alley.order(3),wish:'送去花铺的这封信，记得盖上桃花戳。',reply:'回来路上，小满把花托给我啦。'}
  if(i===359)return {...alley.order(3),wish:'最后四封信寄给四个老朋友，一起送到吧。',reply:'信都到了，还有一封专程来找掌柜呢。'}
  if(i===360)return {...alley.order(1),wish:'一笼桃味，一笼原味，给花铺门口的两位客人。',reply:'正好，他们交换着各吃了半笼。'}
  if(i===379)return {...alley.order(2),wish:'船上的货都没打湿，能往船头送两笼甜的吗？',reply:'甲板上坐一圈，正好分完！'}
  if(i===380)return {...alley.order(2),wish:'雨小了。把最后一袋米运到岸边，我们就能回家。',reply:'米袋干干的，连袋口的结都好好的。'}
  if(i===399)return {...alley.order(1),wish:'从左边开伞扫箱，或从右边传花戳给左伞。走哪边都能到家。',reply:'看呀！雨停了，桃花巷的窗户都开了。'}
  if(i===200)return {...alley.order(0),wish:'月牙今天自己去挑糕。劳你把盘子端低些呀。',reply:'她自己付的钱，回来一路都在笑。'}
  if(i===219)return {...alley.order(0),wish:'今天她说要请我一起吃，两只碗都得是热的。',reply:'这块价牌是月牙写的，挂在小窗正合适。'}
  if(i===220)return {...alley.order(1),wish:'我从笼仔那儿借了个筛子，横竖都得过一次。',reply:'细细的米粉，刚好做个花样子。'}
  if(i===239)return {...alley.order(2),wish:'两位船客，一人一袋，劳你用竹筛筛细些。',reply:'一袋桂花，一袋红果，闻味道就知道是哪份啦。'}
  if(i===240)return {...alley.order(1),wish:'挖条浅浅的水渠，花畦就不怕渴了。',reply:'第一朵蓝花，留给你的窗边。'}
  if(i===259)return {...alley.order(3),wish:'两畦花想喝水，走中间近，走两边好挖。',reply:'小满说，燕子来信开花时，风铃也响了。'}
  if(i===260)return {...alley.order(0),wish:'绵绵借来一架织机，红梭子指着哪里，就往哪里送线。',reply:'这一截做滚边，刚好给你的小窗添些颜色。'}
  if(i===279)return {...alley.order(0),wish:'月牙挑了燕尾帘，想请你帮忙赶最后一段。',reply:'她穿着我做的新鞋，从新帘子底下跑过去啦。'}
  if(i===280)return {...alley.order(2),wish:'今天要捎两个孩子来吃糕，船上的米也托你了。',reply:'踩着船里的米袋，我也看见窗里的糕了。'}
  if(i===299)return {...alley.order(3),wish:'等花喝足水，再把这匹布织完，巷里的窗就要亮了。',reply:'快看！从巷口到桥头，每扇窗前都有人向你招手。'}
  if(i===199)return {...alley.order(3),wish:'这是最后一份请帖。掌柜，我帮你把灯点起来吧。',reply:'桃花糕留了一半，大的那块给你！长桌合影可以换上夜景啦。'}
  if(i===180)return {...alley.order(2),wish:'今晚一条船，正好把米袋和桂花糕一起送去长桌。',reply:'浮浮已经替你留好座位啦。'}
  if(i===160)return {...alley.order(0),wish:'你来给我送一份茶点，顺道学绣只小兔好不好？',reply:'耳朵歪一点儿，像你！铃枝说这下可以拆掉铃铛上的布了。'}
  if(i===140)return {...alley.order(3),wish:'给我留点碎冰好不好？给冰啵的第一碗雪当个小山尖。',reply:'小山尖还没融化呢，我送到啦！'}
  if(i===120)return {...alley.order(1),wish:'芋圆说有新蒸笼，能替我试试花铺的桂花吗？',reply:'闻一闻，像是整个春天都住进来了。'}
  if(i===100)return {...guest,wish:'我去捎最后一船客人，还能给我留一笼青团吗？',reply:'是热的！掰一半给在岸边等我的浮浮。'}
  return {...guest,wish:['绣坊的姑娘们想尝','替花铺的客人捎一份','今晚靠岸，我来领','送完信想吃'][id]+dish+'。',reply:['把空盒留下，下次给你带绣样。','明早我把花送到窗前。','浮浮已经把空盘子洗好啦！','这次我把信送到船上了！'][id]}
 }
  return {bins:m=>task(m?.stage)?.bins,wheelLanes,rotate,spill,control,notice,request,practice,install,restore,describe,label,advance,value,paint}
})()
