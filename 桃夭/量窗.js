// 月牙与木伯。耳根、手肘、鞋跟和尺铆钉都在 180 × 194 的同一坐标系。
// 基础姿势和颜色写在 SVG 里，照片与不支持动画的绘图环境可以直接复用。
;(()=>{
 let seq=0
 window.windowActor=(who,coin=true)=>{
  const kid=who==='kid',id='qw'+(++seq)+'_'
  const tint=n=>'url(#'+id+n+')'
  const grad=(n,colors,center='.35 .25 .78')=>{
   const [x,y,r]=center.split(' ')
   const a=colors.split(' '),body=a.map((v,i)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+v.slice(0,6)+'" stop-opacity="'+(v.slice(6)||'1')+'"/>').join('')
   const type=r?'radialGradient':'linearGradient',coord=r?'cx="'+x+'" cy="'+y+'" r="'+r+'"':'x2="'+x+'" y2="'+y+'"'
   return '<'+type+' id="'+id+n+'" '+coord+'>'+body+'</'+type+'>'
  }
  const defs=grad('fur',kid?'fffcf5 fff1dd fbdcc1 eba67c':'f3b372 d98649 b56936 944823')+
   grad('cheek','fffcf5 fce7ca f2bd89')+grad('shoe',kid?'fff8e7 ffdfbd d89067':'f2b567 b56330 7c3b27')+
   grad('rose','ff8f84.96 ff9185.72 ff927e0','.5 .5 .5')+grad('eye','4c251b 6c301e a8522b e9a366','.5 .22 .85')+
   grad('pink','ffaaa5 fb897b d4594a')+grad('ear','ffcbba ff9f92 e47865','.4 .8 .9')+
   grad('top',kid?'ffb988 f87d62 d34e44 a73433':'b1d8a5 67ab8f 3b7e68 285c51')+
   grad('vest',kid?'ffcea8 fb816a ca463c':'ecc184 c58246 93502f')+
   grad('gold','fff3a2 ffc75c db7a26','.32 .2 .85')+grad('gold2','ffe7a1 e8a154 c37338','0 1')+
   grad('tail','c47b49 9d522f 6e3727','.7 .28 .85')+grad('cloud','fffffa fff4ca f6bd80')+
   grad('shade','753113.38 793915.27 8539150','.5 .5 .5')
  const flower=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')" stroke="#ba652c" stroke-width="1.25" fill="'+tint('cloud')+'">'+
   '<path d="M-3-5C-6-15 7-14 4-5C14-11 17 3 6 2C16 9 2 16 0 6C-2 16-16 9-6 2C-17 4-14-11-3-5Z"/>'+
   '<path d="M0-6V1M5-1L0 1 3 5M-3 5L0 1-6-1" fill="none" stroke="#ecad68"/><circle cy=".5" r="3" fill="'+tint('gold')+'"/></g>'
  const eye=(x,y)=>{
   return '<g transform="translate('+x+' '+y+')"><g class="qwOpen">'+
    '<ellipse rx="8" ry="10" fill="'+tint('eye')+'" stroke="#622817" stroke-width="1.45"/>'+
    '<path d="M-5 5Q0 11 5 5" fill="none" stroke="#ffb77a" opacity=".63" stroke-width="1.4"/>'+
    '<g stroke="none"><circle cx="-2.2" cy="-4.3" r="3.15" fill="#fff"/><circle cx="3.2" cy="3.5" r="1.22" fill="#ffd5a5"/></g></g>'+
    '<path class="qwLid" d="M-8 1Q0 8 8 1" fill="none" stroke="#73351e" stroke-width="3.2" opacity="0"/><path class="qwSmile" opacity="0" d="M-9 3Q-2-10 9 0Q-1-6-9 3Z" stroke="#72311f" fill="#72311f" stroke-width="3.8"/></g>'
  }
  const blush=(x,y)=>'<g transform="translate('+x+' '+y+')"><ellipse rx="23" ry="15" fill="'+tint('rose')+'" stroke="none"/>'+
   '<path d="M-7-2L-10 3M1-3L-3 4M8-3L5 3" stroke="#ec6b65" opacity=".84" stroke-width="2.3"/></g>'
  const rabbitHead=()=>`
   <g class="qwEarA">
    <path fill="${tint('fur')}" d="M45 64C22 38 22 11 40 11C56 10 65 32 69 52Z"/>
    <path fill="${tint('ear')}" stroke="none" d="M49 55C42 46 30 18 41 19S57 34 61 51Z"/>
    <path d="M33 25Q34 17 40 16" stroke="#fffdf6" fill="none"/>
   </g>
   <g class="qwEarB">
    <path fill="${tint('fur')}" d="M107 55C118 16 135 8 145 20C158 34 150 45 130 60Z"/>
    <path fill="${tint('ear')}" stroke="none" d="M115 52Q131 12 141 27Q147 35 125 55Z"/>
    <path fill="${tint('cheek')}" stroke-width="1.9" d="M129 18C140 9 159 21 153 34C147 49 130 37 129 18Z"/>
    <path d="M139 19q7 1 10 7" stroke="#fff6dc" stroke-width="2.5" fill="none"/>
   </g>
   <path fill="${tint('fur')}" d="M20 86Q22 51 66 43Q62 39 70 39Q78 39 84 42Q94 35 104 41L100 44C125 45 151 61 155 88Q162 95 159 105Q155 136 92 136C54 136 14 131 14 104Q13 94 20 86Z"/>
   <path d="M32 78Q44 53 76 50M73 46q11 5 24-2" stroke="#fff" stroke-width="3.6" opacity=".78" fill="none"/>
   <path d="M18 106Q34 132 89 130Q140 132 158 107Q152 135 91 135Q21 134 18 106" stroke="none" fill="#d37e4b" opacity=".19"/>
   <path d="M65 53Q75 66 84 57Q91 65 99 54" stroke="#f5cca3" stroke-width="2" fill="none"/>
   <path d="M28 72Q13 53 22 51Q33 48 28 72L42 49Q48 64 28 72" fill="#8db46e" stroke="#94723a" stroke-width="1.5"/>
   <path d="M20 99q0-7 6-13M26 95l4-7M34 110l2-3" stroke="#fff" fill="none" opacity=".78" stroke-width="2.8"/>
   <path d="M156 94l-5-8m1 9-4-5M46 124l-5-4m13 5-4-3" stroke="#e1a173" fill="none" opacity=".45" stroke-width="1.4"/>
   ${flower(28,67,1.22)}${flower(47,58,.64)}${flower(142,64,.84)}
   <g class="qwGaze">
    ${blush(47,107)}${blush(140,104)}
    <path d="M30 103l1-.5M122 104l2-2" fill="none" stroke="#fff" opacity=".88" stroke-width="2.6"/>
    ${eye(66,94)}${eye(124,91)}
    <path d="M59 78q3-4 8-3m51-2q4-3 8 0" stroke-width="1.9" stroke="#bd724b" fill="none"/>
    <path d="M92 101q4-4 8-.3q-3 5-8 .3" stroke="none" fill="#e88371"/>
    <path d="M86 109Q95 106 96 105Q100 108 106 108Q105 121 98 121Q90 121 86 109Z" fill="${tint('pink')}" stroke="#a34530" stroke-width="2"/>
    <path d="M92 118q6-6 11-2q-5 9-11 2" fill="#ffbbb0" stroke="none"/>
    <path d="M91 108v5l5-.2v-7" stroke="#b6563b" stroke-width="1.4" fill="#fffdf3"/>
    <path d="M82 105Q88 113 96 105Q104 112 109 104" stroke="#853623" stroke-width="2.55" fill="none"/>
   </g>`
  const beaverHead=()=>`
   <g class="qwEarA">
    <path d="M19 76C-5 46 29 23 48 48" fill="${tint('fur')}"/>
    <path d="M22 65C12 46 32 40 38 52Z" fill="${tint('ear')}" stroke="#994f33" stroke-width="1.5"/>
   </g>
   <g class="qwEarB">
    <path d="M116 46C132 22 162 44 145 68" fill="${tint('fur')}"/>
    <path d="M125 47Q145 31 143 59" fill="${tint('ear')}" stroke="#994f33" stroke-width="1.5"/>
   </g>
   <path d="M16 83C20 46 49 34 81 34C125 34 142 46 149 83C159 90 160 97 154 96Q163 102 152 116Q135 138 81 137Q30 137 14 114Q7 105 12 99Q4 100 16 83Z" fill="${tint('fur')}"/>
   <path d="M19 101C34 86 52 100 60 94Q81 77 102 93C113 99 138 85 151 101C158 118 135 135 81 135C28 134 10 119 19 101" fill="${tint('cheek')}" stroke="none"/>
   <path d="M25 109Q40 128 86 128Q138 127 146 112" stroke="#e89f69" fill="none" opacity=".4" stroke-width="2"/>
   <path fill="${tint('top')}" d="M24 60Q35 16 101 29Q130 34 142 57Q78 46 24 60Z"/>
   <path d="M30 53Q75 34 136 51" stroke="#ffeab7" stroke-width="2.4" fill="none"/>
   <path d="M40 43Q64 29 81 32" stroke="#b4d2a0" stroke-width="2" fill="none"/>
   <path d="M22 79l4-10m0 10 3-6M58 62l4-2m2 5 5-4M136 68l4 5m-7-1 2 3" opacity=".48" stroke="#ffdc99" fill="none" stroke-width="2.3"/>
   <path d="M37 47Q61 27 111 39" stroke="#ffefb3" opacity=".78" stroke-dasharray="3 3" stroke-width="1.25" fill="none"/>
   <g class="qwKnot">
    <path d="M121 43Q125 19 150 23Q156 38 131 45L146 51L138 62L120 47Z" fill="${tint('top')}"/>
    <path d="M129 39L142 30M129 45L138 51" fill="none" stroke="#315d4b" stroke-width="1.4"/>
    <rect x="113" y="35" width="17" height="17" rx="6" fill="${tint('top')}" stroke-width="1.8"/>
    <circle cx="121" cy="43" r="3" fill="${tint('gold')}" stroke-width="1"/>
   </g>
   <g class="qwGaze">
    <path fill="#fff0c7" stroke="none" d="M36 75Q39 62 53 66Q60 70 53 73Q48 72 36 75M104 65Q115 62 119 72L105 71Q98 71 104 65Z"/>
    ${eye(48,87)}${eye(106,85)}
    ${blush(32,104)}${blush(123,102)}
    <path d="M20 102l.8-.5M108 100l1-1" stroke="#fff" fill="none" opacity=".84" stroke-width="2.6"/>
    <path d="M62 109Q74 107 76 104Q82 109 91 108Q87 122 78 122Q68 122 62 109Z" fill="${tint('pink')}" stroke-width="2"/>
    <path d="M68 108v6q3 3 8 1q5 2 8-1v-6l-8-4Z" fill="#ffffeb" stroke-width="1.35"/><path d="M76 106v9" stroke-width="1.3"/>
    <path d="M59 104Q62 113 76 104Q86 112 94 103" fill="none" stroke="#8a4324" stroke-width="2.3"/>
    <path d="M68 94Q75 88 84 93Q91 99 76 103Q63 102 68 94Z" fill="${tint('eye')}" stroke-width="1.4"/>
    <path d="M70 96l4-2" fill="none" stroke="#ffd6a2" stroke-width="2"/>
    <g fill="#904f30" stroke="none"><circle cx="48" cy="109" r="1.4"/><circle cx="52" cy="114" r="1.4"/><circle cx="98" cy="112" r="1.4"/><circle cx="102" cy="107" r="1.4"/></g>
   </g>`
  const feet=[-1,1].map((d,i)=>'<g class="qwFoot'+i+'"><ellipse cx="'+(90+d*20)+'" cy="175" rx="14" ry="9" fill="'+tint('shoe')+'"/><path d="M'+(88+d*20)+' 178l1 5m4-5 1 4" stroke="#a95833" opacity=".56" stroke-width="1.5"/></g>').join('')
  const tail=kid?`
   <g class="qwSatchel">
    <path d="M36 159L23 153L22 129Q26 115 41 117L62 131L54 160Q42 164 36 159Z" fill="${tint('gold2')}"/>
    <path d="M22 138Q21 123 38 123H51L46 143L24 142Z" fill="${tint('gold')}" stroke-width="1.8"/>
    <circle cx="31" cy="143" r="3" fill="#ef9040" stroke-width="1.1"/>
   </g>
   <g class="qwTail"><path d="M49 146Q30 132 26 146Q13 151 23 160Q24 169 36 167Q47 173 52 161Z" fill="${tint('fur')}"/></g>`:`
   <g class="qwTail">
    <path d="M112 163Q135 155 139 134C142 114 168 106 172 128C177 155 148 180 114 175Z" fill="${tint('tail')}"/>
    <path d="M137 165L130 154M149 158L138 140M162 149L145 127M168 135L155 120M132 148L160 134M124 164L162 146M143 131L160 123" fill="none" stroke="#542711" opacity=".55" stroke-width="1.9"/>
    <path d="M167 125Q171 137 162 148" stroke="#ffc577" opacity=".8" fill="none" stroke-width="1.4"/>
   </g>`
  const outfit=kid?`
   <path d="M59 119Q46 138 40 167Q83 182 139 166Q134 141 114 120Z" fill="${tint('cloud')}"/>
   <path d="M57 121Q47 136 41 161Q86 177 136 161Q132 140 116 120Z" fill="${tint('top')}" stroke-width="2"/>
   <path d="M48 158Q87 170 129 158" fill="none" stroke="#ffdb90" stroke-width="2"/>
   <path d="M65 124L97 146L118 127M115 127L80 149" fill="none" stroke="#fff3c2" stroke-width="7"/>
   <path d="M49 135Q87 141 131 133L130 142Q80 152 53 144Z" fill="#a93f30" opacity=".34" stroke="none"/>
   <path d="M46 147Q78 138 122 144L127 151Q90 158 47 154" fill="${tint('vest')}" stroke="#a14023" stroke-width="1.4"/>
   <path d="M66 162L71 153M109 154L113 162" stroke="#b0482b" stroke-width="1.4" opacity=".7"/>
   <path d="M69 146l2 8m-8-8 2 9m50-11-2 7M53 167q36 10 75-1" fill="none" stroke="#f7b66d" stroke-width="1.55" stroke-dasharray="2 3"/>
   <g class="qwHem">
    <path fill="${tint('gold')}" stroke-width="1.2" d="M89 148q-20 3-14 13L91 152L106 164Q112 151 89 148Z"/>
    ${flower(91,148,.9)}
   </g>
   ${flower(61,155,.37)}${flower(122,153,.4)}`:`
   <path d="M46 125Q39 146 39 166Q81 180 132 166L121 123Z" fill="${tint('top')}"/>
   <path d="M43 161Q87 173 128 161" fill="none" stroke="#f6cf8a" stroke-width="2.6"/>
   <path d="M57 124L85 146L108 126" stroke="#fff0ca" stroke-width="6" fill="none"/>
   <path d="M63 120L62 144M105 120L107 144" stroke="#a3683d" stroke-width="10"/>
   <path d="M63 125L62 144M105 124L107 144" stroke="#efb662" stroke-width="5"/>
   <path d="M54 136Q81 139 114 135L119 171Q84 179 51 171Z" fill="${tint('vest')}" stroke-width="2.3"/>
   <path d="M57 141L56 166Q84 174 114 166L111 141Z" stroke="#ffd994" fill="none" stroke-width="1.6" stroke-dasharray="2.6 3"/>
   <circle cx="62" cy="142" r="4" fill="${tint('gold')}" stroke-width="1.2"/><circle cx="107" cy="142" r="4" fill="${tint('gold')}" stroke-width="1.2"/>
   <path d="M63 146l-1 18m6-17v18m34-19v19m6-18 1 17M58 158h52m-52 5h49" stroke="#f7d483" opacity=".39" fill="none" stroke-width="1.8"/>
   <path d="M71 146H98V156Q97 169 85 169T71 156Z" fill="#ad552d" stroke-width="1.4"/>
   <path d="M78 156L85 150L92 156M81 155V162H89V155" fill="none" stroke="#ffd77e" stroke-width="2.6"/>
   <path d="M38 134Q76 147 124 134L112 119H53Z" fill="#6f381f" opacity=".2" stroke="none"/>`
  const rabbitArms=()=>`
   <g class="qwArmA">
    <path d="M54 124Q42 122 36 144Q35 162 54 156L73 141Z" fill="${tint('top')}"/>
    <path d="M39 145Q51 142 56 153" stroke="#ffdd9d" fill="none" stroke-width="1.4"/>
    <ellipse cx="59" cy="141" rx="14" ry="10" transform="rotate(40 59 141)" fill="${tint('cloud')}" stroke-width="1.9"/>
    <ellipse cx="66" cy="135" rx="11" ry="13" transform="rotate(42 66 135)" fill="${tint('fur')}" stroke-width="2.1"/>
    <path d="M69 124l3 4m2-1 2 4" fill="none" stroke="#db925f" stroke-width="1.4"/>
   </g>
   <g class="qwArmB">
    <path d="M121 126Q137 122 142 143Q142 160 121 154L109 144Z" fill="${tint('top')}"/>
    <path d="M137 146Q124 143 125 152" stroke="#ffdd9d" fill="none" stroke-width="1.4"/>
    <ellipse cx="123" cy="141" rx="14" ry="10" transform="rotate(-40 123 141)" fill="${tint('cloud')}" stroke-width="1.8"/>
    ${coin?`<g class="qwCoin">
     <circle cx="111" cy="132" r="14" fill="#c87325"/>
     <circle cx="112" cy="130" r="13" fill="${tint('gold')}" stroke="#a05221" stroke-width="1.7"/>
     <circle cx="112" cy="130" r="10" fill="none" stroke="#fff2ac" stroke-width="1.35"/>
     <rect x="108" y="126" width="8" height="8" rx="1" fill="#b3542a" stroke="#a0441d" stroke-width="1.2"/>
     <path d="M108 135h9v-8" fill="none" stroke="#fff2a3" stroke-width="1.55"/>
    </g>`:''}
    <path d="M111 139Q114 129 121 131Q130 133 125 143T111 151Q104 148 111 139Z" fill="${tint('fur')}" stroke-width="2"/>
    <path d="M114 136l4 1m-1-4 4 1" stroke="#d98e61" stroke-width="1.2"/>
   </g>`
  const beaverArms=()=>`
   <g class="qwArmA">
    <path d="M43 125Q30 130 33 151Q40 160 55 155L65 144Z" fill="${tint('top')}"/>
    <ellipse cx="51" cy="145" rx="14" ry="9.5" transform="rotate(55 51 145)" fill="${tint('cloud')}" stroke-width="1.7"/>
    <path d="M59 150L52 120L55 112L61 119L67 148Z" fill="#ed7c4d" stroke-width="1.6"/>
    <path d="M53 119L55 113L60 118Z" fill="#ffd699" stroke="none"/>
    <path d="M57 135L54 121" stroke="#ffe79a" stroke-width="1.3" fill="none"/>
    <path d="M46 140Q43 132 53 130L62 130Q69 132 66 137Q70 142 65 146Q61 153 54 150Q47 148 46 140Z" fill="${tint('fur')}" stroke-width="2"/>
    <path d="M60 137h6m-6 6 5 1" stroke="#8c4025" stroke-width="1.5"/>
   </g>
   <g class="qwArmB">
    <path d="M119 124Q132 128 138 147Q134 160 115 155L102 143Z" fill="${tint('top')}"/>
    <ellipse cx="119" cy="146" rx="14" ry="10" transform="rotate(-60 119 146)" fill="${tint('cloud')}" stroke-width="1.7"/>
    <g class="qwRule">
     <g transform="rotate(16 110 143)">
      <rect x="39" y="136" width="84" height="14" rx="3" fill="${tint('gold2')}" stroke-width="2.1"/>
      <path d="M42 147H121" stroke="#ffda92" stroke-width="1.5"/>
      <path d="${Array.from({length:15},(_,i)=>'M'+(44+i*5)+' 137v'+(i%3===0?7:3.5)).join('')}" fill="none" stroke-width="1.5"/>
      <circle cx="110" cy="143" r="4" fill="${tint('gold')}" stroke-width="1.1"/>
     </g>
    </g>
    <path d="M106 152Q100 147 103 141Q105 134 111 138L118 139Q126 141 121 150Q114 157 106 152Z" fill="${tint('fur')}" stroke-width="2"/>
    <path d="M111 137l-1 4m6-2-1 4" stroke="#934729" stroke-width="1.45"/>
   </g>`
  return `<svg class="qwActor ${kid?'qwKid':'qwWood'} kwArt" viewBox="0 0 180 194" width="100%" height="100%" role="img" aria-label="${kid?'小兔月牙':'河狸木伯'}" xmlns="http://www.w3.org/2000/svg">
   <defs>${defs}</defs>
   <ellipse cx="${kid?90:95}" cy="182" rx="${kid?63:72}" ry="9" fill="${tint('shade')}"/>
   <g stroke="${kid?'#9c512b':'#743820'}" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round">
    ${feet}
    <g class="qwTorso">
     ${tail}${outfit}
     <g class="qwHead">${kid?rabbitHead():beaverHead()}</g>
     ${kid?rabbitArms():beaverArms()}
    </g>
   </g>
  </svg>`
 }
 // 保留旧活动入口，所有场景共用同一套角色。
 window.kioskArt=window.windowActor
})()
