// 名字和座位次序分开。对话只记在这一轮相遇里，重排桌位、换装或离店不会写入订单。
;(()=>{
 // 每对街坊有两段轶事，换了座位也由同一位讲述。街坊编号沿用招牌菜。
 const stories={
  '01':[
   [0,'小满，花开了？','开啦，给您挑一枝！','我照着绣朵小的。'],
   [1,'阿婆，帕子绣好啦？','你瞧，少片花瓣。','刚巧，我这儿有！']],
  '02':[
   [0,'阿笼，袖子又破啦？','船钩拉了个小口子。','来，两针就好。'],
   [2,'阿婆，过河坐我船！','还收两颗糖吗？','一颗，咱俩分！']],
  '03':[
   [3,'阿婆，有家书！','小孙女又画兔子啦？','这回画了您呀！'],
   [0,'阿翎，围巾还暖和吗？','暖！飞过桥都冒汗。','那就松一扣。']],
  '12':[
   [1,'阿笼，靠岸啦！','嗯，捎了朵河里的花。','呀，花心里睡着只蜂！'],
   [2,'小满，船头缺点绿。','挂盆薄荷好不好？','摇一桨，香一路！']],
  '13':[
   [3,'小满，你闻闻这封信。','是我家的桂花！','香得我没看门牌。'],
   [1,'阿翎，帮我带枝花？','好呀，寄给谁？','送给送信的你！']],
  '23':[
   [2,'阿翎，今天谁先到？','我！你绕了三座桥。','下回我也借双翅膀！'],
   [3,'阿笼，借个地方歇脚。','船头给你留着呢。','那我帮你望风！']]
 }
 // 两个人都来过两回后，之前说过的小事有了下文。
 const reunions={
  '01':[0,'小满，试试新帕子。','这朵花怎么还会动？','绣了只小蜜蜂呀。'],
  '02':[2,'阿婆，糖我带来啦！','说好一人一半呢？','一半已经在嘴里啦！'],
  '03':[0,'阿翎，替我捎幅绣。','咦，是我送信的样子！','这是给你留的。'],
  '12':[2,'小满，薄荷长高啦！','我去帮你修修枝？','正好，船上煮壶茶。'],
  '13':[3,'还记得你送我的花吗？','都过了好些天啦。','压进信里，还是香的。'],
  '23':[3,'今天换我给你带路！','走水路还是天上？','沿着我的影子划！']
 }
 const traits=[
  ['来，先尝一小口。','嗯，火候正好。'],
  ['挑了最香的给你！','香得胡子都翘啦！'],
  ['来，分你一大口！','唔！再划十里也行！'],
  ['特快送达，接好！','好吃得想飞一圈！']
 ]
 window.tableFriends=({root,bonds,views,waiting,guestName,visits,reduced})=>{
  const room=root.querySelector('.dnRoom'),stage=Number(root.dataset.stage)
  const line=document.createElement('div')
  line.className='dnChat'
  line.setAttribute('role','status')
  line.setAttribute('aria-atomic','true')
  line.innerHTML='<b></b><span></span>'
  room.append(line)
  // 早铺只有一个订单。门口等候者来自账本上的候位单，不多占一席。
  let queue
  if(!stage){
   const node=document.createElement('button')
   node.className='dnQueue side1'
   node.onclick=()=>invite(queue)
   room.append(node)
   queue={node,phase:'wait'}
  }else{
   const tray=document.createElement('div')
   tray.className='dnTea'
   tray.setAttribute('aria-hidden','true')
   tray.innerHTML=teaSet(stage)
   room.append(tray)
  }
  const pair=queue?[views[0],queue]:views
  const mate=v=>pair[1-pair.indexOf(v)]
  let timer,scene='',round=0,previous=[],turn=0
  function later(ms,fn){
   clearTimeout(timer)
   timer=setTimeout(fn,ms)
  }
  function free(){
   return !document.hidden&&!document.querySelector('dialog[open]')&&
    pair.every(v=>!['serve','eat','leave','enter'].includes(v.phase)&&v.node.dataset.welcome!=='thanks')
  }
  function stop(){
   clearTimeout(timer)
   room.querySelector('.bondToken')?.remove()
   scene=''
   delete root.dataset.friends
   line.removeAttribute('data-side')
   for(const {node} of pair){
    delete node.dataset.social
    node.querySelector('.peSample')?.remove()
   }
  }
  function say(v,text){
   line.dataset.side=pair.indexOf(v)
   line.firstChild.textContent=guestName(v.t)
   line.lastChild.textContent=text
  }
  function chat(prefer){
   if(!free()){
    if(round<2&&!document.hidden)later(1800,()=>chat(prefer))
    return
   }
   const ids=pair.map(v=>v.t.guest).sort()
   const key=ids.join(''),lines=stories[key]
   if(!lines)return
   stop()
   const familiar=Math.min(...ids.map(i=>visits[i]))
   const topics=familiar>=2?[...lines,reunions[key]]:lines
   const special=bonds.conversation(pair,round)
   if(special&&root.dataset.date){
    const token=document.createElement('span')
    token.className='bondToken'
    token.dataset.item=key
    token.innerHTML=window.friendKeepsake(key)
    room.append(token)
   }
   let spoken=0
   const [lead,...script]=special||topics[(round+familiar)%topics.length]
   let who=pair.find(v=>v.t.guest===lead)
   if(prefer&&prefer!==who){
    script.unshift(['来，挨着我暖和些。','我正要去找你呢！','往里挪挪，一起坐！','我歇会儿，听你说！'][prefer.t.guest])
    who=prefer
   }
   root.dataset.friends=scene=round++?'chat':'meet'
   function next(){
    if(!free()||!script.length){
     stop()
     // 常客只自发聊两轮。掌柜轻点街坊，仍然可以接着听。
     if(round<2&&!reduced.matches)later(12500,chat)
     return
    }
    const answer=mate(who)
    who.node.dataset.social='tell'
    answer.node.dataset.social='listen'
    say(who,script.shift())
    if(++spoken===2)bonds.earn(pair,'talk')
    who=answer
    later(2120,next)
   }
   next()
  }
  function invite(v){
   if(!free()||scene==='share'||scene==='toast')return
   stop()
   // 点客人先向掌柜回礼，再把话头递给邻座。
   later(v===queue?50:1130,()=>chat(v))
  }
  function share(giver){
   const friend=mate(giver)
   if(['serve','enter','leave'].includes(friend.phase)||friend.node.dataset.welcome==='thanks')return
   const toast=friend.phase==='eat'
   const planned=bonds.earn(pair,'share',toast)
   stop()
   root.dataset.friends=scene=toast?'toast':'share'
   giver.node.dataset.social='offer'
   friend.node.dataset.social=toast?'clink':'taste'
   const recipe=giver.t.snack?snackCounter.recipe(giver.t.snack):giver.t.recipe,food=snackCounter.food(giver.t)
   if(!toast){
    // 把刚出锅的同一道菜分一小碟，使用对方掌心的原画坐标，不触碰该桌自己的餐盘。
    const sample=friend.node.querySelector('.peSnack').cloneNode(false)
    sample.setAttribute('class','peSample')
    sample.dataset.recipe=recipe??giver.t.snack
    const source=giver.node.querySelector('.peSnack')
    const bite=document.createElementNS(source.namespaceURI,'g')
    bite.append(...Array.from(source.children,n=>n.cloneNode(true)))
    sample.append(bite)
    friend.node.querySelector('.peSnack').after(sample)
   }
   say(giver,toast?'碰个爪，开动啦！':traits[giver.t.guest][0])
   const like=specials.likes(friend.t.guest,recipe)
   later(1250,()=>{
    say(friend,planned?['下回我带糖，等你呀！','下回一起吃，带花来！','下回我划船来接你！','下回约这儿，我先飞来！'][friend.t.guest]:toast?'下回还坐一块儿！':like?food+'，我最爱啦！':traits[friend.t.guest][1])
    later(1560,stop)
   })
  }
  function sync(){
   const changed=views.some((v,i)=>v.t!==previous[i]?.ticket)
   const entered=views.find((v,i)=>v.phase==='eat'&&previous[i]?.phase!=='eat')
   const serving=views.some(v=>v.phase==='serve'||v.phase==='leave')
   const arrived=views.some((v,i)=>v.phase==='order'&&previous[i]?.phase==='enter')
   previous=views.map(v=>({ticket:v.t,phase:v.phase}))
   if(changed){
    stop()
    round=0
    if(queue){
     queue.t=waiting()
     queue.node.innerHTML=window.visitorSprites[queue.t.guest]
     queue.node.setAttribute('aria-label','和候位的'+guestName(queue.t)+'聊聊')
     queue.node.dataset.guest=queue.t.guest
     queue.node.dataset.name=guestName(queue.t)
     if(turn++)views[0].node.dataset.fromLine=''
    }
   }
   if(views.some(v=>v.phase==='leave'))bonds.leave()
   else if((arrived||changed)&&views.every(v=>v.phase!=='enter'))bonds.meet(pair)
   if(serving){
    stop()
    return
   }
   if(entered){
    share(entered)
   }else if((arrived||changed)&&views.every(v=>v.phase!=='enter')&&!scene){
    later(reduced.matches?180:510,chat)
   }
  }
  return {sync,invite,destroy:stop}
 }
function teaSet(stage){
 const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 168" aria-hidden="true" fill="none" stroke="#874522" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
 const petal=(x,y,r)=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0Q-21 -4 -14 -13L-10 -12Q-4 -22 0 0Z" fill="#ffc4bb" stroke="#d16f4f" stroke-width="2"/>`
 const blossom=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="none" fill="#fff3cc">
  <path d="M-4 -4C-12 -20 11 -21 5 -5C19 -13 25 7 7 4C19 16 0 22 0 7C-3 23 -18 14 -7 4C-24 6 -17 -13 -4 -4"/>
  <circle r="4.3" fill="#ffaf34"/></g>`
 if(Number(stage)===2)return svg(`
  <ellipse cx="163" cy="108" rx="81" ry="19" fill="#75341e" stroke="none" opacity=".32"/>
  <path d="M80 86Q96 125 160 123Q224 125 240 86" fill="#609891"/>
  <ellipse cx="160" cy="86" rx="80" ry="27" fill="#fff8cd"/>
  <ellipse cx="160" cy="86" rx="68" ry="21" fill="#a9dacf" stroke="#42817a"/>
  <path d="M113 76Q91 57 127 54Q117 35 150 46L142 71Z" fill="#8fb263"/>
  <path d="M117 75Q121 38 157 37Q192 38 194 76Q157 102 117 75Z" fill="#fff8d9"/>
  <path d="M102 83C102 42 164 43 166 89Q127 107 102 83Z" fill="#fca58a"/>
  <path d="M102 79C107 43 154 47 155 79Q129 94 102 79" fill="#ffd1c2" stroke="none"/>
  <path d="M157 89C154 39 216 42 217 82Q203 100 157 89Z" fill="#85b65c"/>
  <path d="M159 82Q162 47 192 55Q211 62 207 81Q191 90 159 82" fill="#c8dc7e" stroke="none"/>
  <path d="M116 69L124 64M173 68L181 63" stroke="#fff5df" stroke-width="7"/>
  ${petal(148,72,13)}${petal(200,76,86)}`)
 const cup=x=>`<g transform="translate(${x} 70)">
  <ellipse cy="29" rx="23" ry="6" fill="#793b1d" stroke="none" opacity=".32"/>
  <path d="M-21 0Q-20 32 0 30Q20 32 21 0" fill="#5e9683"/>
  <path d="M-19 4Q-14 26 -2 25Q12 26 13 5" fill="#a8d5b8" stroke="none"/>
  <ellipse rx="21" ry="9" fill="#ffefc2"/>
  <ellipse cy="2" rx="15" ry="5" fill="#d6872b" stroke="none"/>
  <path d="M-10 0L-5 -1" stroke="#ffdb7c" stroke-width="3"/>${blossom(1,17,.46)}</g>`
 return svg(`
  <path d="M26 103H294V159L280 161L276 137Q257 136 256 123H64Q63 136 44 137L40 161L26 159Z" fill="#985026"/>
  <path d="M31 119V153M287 119V153M49 119L54 119M266 119H271" stroke="#df8f4d" stroke-width="6"/>
  <path d="M4 95V107Q4 114 12 114H308Q316 114 316 107V95" fill="#b66934"/>
  <path d="M35 34Q39 29 46 29H274Q281 29 285 34L315 90Q319 100 308 100H12Q1 100 5 90Z" fill="#edab68"/>
  <path d="M9 95H310M21 70H299M31 47H289" stroke="#ffd68f" stroke-width="4"/>
  <path d="M33 56H140M189 86H298M33 86Q28 80 55 81T107 77" stroke="#c2793f" stroke-width="2"/>
  <path d="M111 29H209L222 98H98Z" fill="#c5c780" stroke="#945728" stroke-width="2.4"/>
  <path d="M116 32L105 95M204 32L215 95" stroke="#fef2b6" stroke-width="4"/>
  <ellipse cx="162" cy="80" rx="51" ry="11" stroke="none" fill="#774928" opacity=".37"/>
  <path d="M193 42C224 15 237 63 196 65" stroke-width="15"/>
  <path d="M193 42C224 15 237 63 196 65" stroke="#b2ddc1" stroke-width="8"/>
  <path d="M123 69Q105 62 98 39L88 34Q101 25 108 35L132 54C150 17 201 22 204 56C206 94 122 95 123 69Z" fill="#529280"/>
  <path d="M96 34Q102 31 107 36L129 57Q143 24 179 34C205 58 173 85 139 71Q127 67 125 60Q108 55 101 38" fill="#a4d7ba" stroke="none"/>
  <path d="M132 35Q159 5 187 35Q165 50 132 35Z" fill="#addec8"/>
  <circle cx="160" cy="18" r="8" fill="#ffbf40"/>
  <path d="M146 31L155 27M137 56L140 50" stroke="#fff6d0" stroke-width="5"/>
  ${blossom(167,59,.86)}${cup(69)}${cup(251)}${petal(97,63,-20)}${petal(221,90,56)}`)
}
})()
