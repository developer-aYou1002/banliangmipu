// 街坊头像。所有明暗直接叠色，没有全局 ID，可在同一页重复使用。
;(() => {
  const face = drawing => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false" fill="#fff6e9" stroke="#542d20" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`
  // 同心椭圆逐层提亮，渐变不依赖跨实例的 url(#id)。
  const glow = (x,y,w,h,tint) => `<g stroke="none" fill="${tint}" fill-opacity=".105" transform="translate(${x} ${y}) scale(${w} ${h})">${[1,.89,.78,.67,.56,.45].map(r=>`<circle r="${r}"/>`).join('')}</g>`
  const eye = (x,y) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="6.4" fill="#402014" stroke="none"/><circle cx="${x+1.2}" cy="${y-2.4}" r="1.65" fill="#fff" stroke="none"/>`
  const blush = (x,y) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4.35" fill="#ff997e" fill-opacity=".78" stroke="none"/>`
  const smile = `<path d="M44 72q1 5 6 1 5 4 6-1" stroke-width="2.9" fill="none"/>`
  window.portraits=[
    // 桥头兔阿婆
    face(`
      <path d="M20 52Q4 4 19 4q10-2 20 30M61 34Q71 1 81 4q14 3-1 48"/>
      <path d="M23 42Q11 10 20 11q6 0 13 26M67 36q8-28 14-25 6 2-5 31" fill="#ffa89e" stroke="none"/>
      <path d="M34 31C23-5 77-5 66 31" fill="#bec1c6"/>
      <path d="M38 18q3-10 15-9" fill="none" stroke="#fff9ed" stroke-width="4"/>
      <path d="M29 24l44-6" fill="none" stroke-width="3"/><circle cx="27" cy="24" r="5.2" fill="#83c5ab" stroke-width="2.8"/>
      <path d="M50 95C9 95 4 77 11 53Q18 22 50 24q33-1 39 29c7 24 2 42-39 42Z"/>
      <path d="M12 73Q21 88 51 88q29 0 37-15-5 19-38 20-32 0-38-20Z" fill="#edcfb9" stroke="none" opacity=".66"/>
      <path d="M10 56C7 32 24 20 48 23c27-5 45 10 42 34-18-2-33-12-40-22-3 12-25 21-40 21Z" fill="#dbdbda" stroke-width="3"/>
      ${glow(33,35,16,9,'#fff')}${glow(65,35,14,9,'#fff')}
      <path d="M18 45q9-18 29-17-7 14-29 17m39-17q18 1 24 16-16-3-24-16" fill="#fffaf1" stroke="none"/>
      ${blush(20,73)}${blush(80,73)}
      <g stroke-width="2.9" fill="#fffefb" fill-opacity=".44">
        <circle cx="31" cy="62" r="13.2"/><circle cx="69" cy="62" r="13.2"/>
        <path d="M44 61q6-5 12 0M11 58l6 2m66 0 6-2" fill="none"/>
      </g>
      <path d="M25 63q5-8 11 0m28 0q6-8 11 0" fill="none" stroke-width="3.5"/>
      <path d="M45 76q5 6 10 0" stroke-width="2.9" fill="none"/>
    `),
    // 三花猫小满
    face(`
      <path d="M12 45Q8 20 17 8q5-4 23 13 10-2 20 0Q81 1 85 10q6 12 3 35 21 46-38 47T12 45Z"/>
      <path d="M13.8 45q-4-23 4-35 4-3 21 13l10-1q-2 23-38 31Z" fill="#ffb24d" stroke="none"/>
      <path d="M52 22l9 1q18-17 22-12 5 11 3 34l3 7Q57 49 52 22" fill="#725048" stroke="none"/>
      ${glow(30,36,16,12,'#ffefab')}
      <path d="M18 35q-1-13 2-19l13 10m49 9q1-12-1-19L69 26" fill="#feac97" stroke-width="2.2"/>
      <path d="M11 70q8 14 39 14t39-14q-6 20-39 20T11 70" fill="#efd5c4" stroke="none" opacity=".65"/>
      <ellipse cx="26" cy="38" rx="5" ry="3" transform="rotate(-26 26 38)" stroke="none" fill="#ffdf8e"/>
      ${eye(34,61)}${eye(66,61)}${blush(24,72)}${blush(76,72)}${smile}
      <path d="M25 53l10 3m38-3-8 3M17 63l-13-1m13 8L6 74m77-11 13-1m-13 8 11 4" stroke-width="3"/>
      <circle cx="76" cy="63" r="1.7" stroke="none" fill="#512e1b"/>
      <path d="M84 31q9 4 7 15l-10-7" fill="#80b789" stroke-width="2.4"/>
      <path d="M71 25c1-12 16-11 15 1 11-1 12 12 2 12 3 11-9 14-12 4-7 9-17-1-9-8-10-5-3-16 4-9Z" fill="#ff958f" stroke-width="2.6"/>
      ${glow(78,29,12,9,'#ffe1c7')}
      <path d="M76 27v10m-5-7 11 5m-11 0 11-6" stroke="#ffe6c2" stroke-width="2.6"/>
      <circle cx="76.5" cy="32.7" r="3.3" fill="#ffd048" stroke="none"/>
    `),
    // 垂耳小狗阿笼
    face(`
      <path d="M19 54C20 13 79 13 82 54Q89 92 50 92 10 92 19 54Z" fill="#fbc079"/>
      <path d="M20 73Q49 45 80 73C78 95 22 95 20 73Z" fill="#fff1d9" stroke="none"/>
      <path d="M24 38C17 39-9 73 10 82q14 5 17-23l4-21M76 39c12 2 32 37 14 43-14 5-16-12-18-26l-3-16" fill="#aa5b34"/>
      <path d="M7 69q3-13 19-26-2 28-11 31-7 2-8-5M75 47q16 11 18 23-8 14-18-9Z" fill="#c87745" stroke="none"/>
      ${glow(50,49,20,12,'#ffe5a0')}
      ${eye(35,61)}${eye(65,61)}${blush(30,71)}${blush(70,71)}
      <path d="M32 49l4-1m29 0 4 2" stroke="#fff2d7" stroke-width="5.4"/>
      <path d="M44 73q0 11 6 11t6-11" fill="#ff8f78" stroke-width="2.6"/>
      <path d="M46 66q4-3 8 0l-4 4Z" fill="#52291a" stroke-width="2"/>
      <path d="M50 70v3m-9-2q2 6 9 2 7 4 9-2" fill="none" stroke-width="2.8"/>
      <g transform="rotate(7 50 31)">
        <rect x="39" y="6" width="22" height="15" rx="7" fill="#ffcf72"/>
        <path d="M38 15h24" stroke="#3c938c" stroke-width="5"/>
        <path d="M6 42Q16 23 40 16h20q26 7 34 26Q49 33 6 42Z" fill="#ffcf67"/>
        ${glow(48,27,25,9,'#ffed9c')}
        <path d="M19 36q31-12 62 0M29 27q17-7 42 0M31 35l12-16m5 15 1-15m19 16L56 19" fill="none" stroke="#d88936" stroke-width="2.2"/>
        <path d="M28 28l10-5" stroke="#fff0b2" stroke-width="3"/>
      </g>
    `),
    // 燕子阿翎
    face(`
      <path d="M65 79q20-7 30 6l-10 1 5 9q-17 0-25-16Z" fill="#df4137"/>
      <path d="M26 73Q47 79 75 73L74 87Q50 103 26 87Z" fill="#f5513e"/>
      <path d="M33 86q13 6 25 3" fill="none" stroke="#ff9875" stroke-width="3"/>
      <path d="M10 57Q6 24 35 18L26 7q12-3 23 8 7-11 22-10l-9 12q28 6 28 40Q90 81 50 82T10 57Z" fill="#253553"/>
      <path d="M15 49Q18 27 38 22l13-2q22 2 29 18-18-12-30 6-14-17-35 5Z" stroke="none" fill="#39567b"/>
      ${glow(43,29,19,9,'#789ec8')}
      <path d="M24 35q4-6 13-8" stroke="#769aba" stroke-width="4" fill="none"/>
      <path d="M12 60Q17 41 32 42q11 0 18 14 7-14 18-14 16-1 20 18-1 20-38 20T12 60" stroke="none" fill="#fff9ea"/>
      <path d="M17 69q33 14 66 0-7 11-33 11T17 69Z" fill="#efdcc9" stroke="none"/>
      ${eye(33,55)}${eye(67,55)}${blush(25,66)}${blush(75,66)}
      <path d="M40 62q10-10 20 0l-10 9Z" fill="#ffa82d" stroke-width="2.8"/>
      <path d="M43 62h14" stroke="#ffde76" stroke-width="2.1"/>
    `)
  ]
})()

// 桃花巷来客。保留肖像的原画笔触，头部和小衣裳共用一张画布。
;(() => {
  const guest=(id,coat,front,back='',scale=.83)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 123" width="100%" height="100%" aria-hidden="true" focusable="false" stroke="#542d20" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="#fff5e5">
    ${back}
    <ellipse cx="35" cy="113.5" rx="9" ry="6.3"/><ellipse cx="65" cy="113.5" rx="9" ry="6.3"/>
    ${coat}
    <g transform="translate(${50-50*scale} 0) scale(${scale})" stroke-width="3.7" fill="#fff6e9">${window.portraits[id].replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>
    ${front}
  </svg>`
  const bloom=(x,y)=>`<g transform="translate(${x} ${y})" stroke="none" fill="#ffeac9"><path d="M0-2C-6-9-9 2-3 1c-5 6 6 8 4 2 7 4 8-7 1-5 3-6-6-6-2 0"/><circle r="2" fill="#ffb03d"/></g>`
  window.visitorSprites=[
    // 阿婆的丁香绣袄、云肩和针线荷包
    guest(0,`
      <path d="M30 69Q16 79 10 101l13 6-3 3q30 13 60 0l-3-3 13-6Q84 79 70 69Z" fill="#ad85af"/>
      <path d="M34 85l-9 23q24 8 50 0l-9-23Z" fill="#e6b2cd" stroke-width="2.2"/>
      <path d="M30 70L45 88l-5 24q6 3 12 1l1-20 18-19-9-2-13 12-9-12Z" fill="#fff3ce" stroke-width="2.2"/>
      <path d="M16 89l16 6-6 12-15-6Z M84 89l-16 6 6 12 15-6Z" stroke-width="2.4"/>
      <path d="M23 81q10 17 27 5 17 12 27-5l-9-10H31Z" fill="#94c6b5"/>
      ${bloom(23,84)}${bloom(77,84)}
    `,`
      <ellipse cx="37" cy="88" rx="7.2" ry="8" transform="rotate(30 37 88)"/>
      <ellipse cx="63" cy="88" rx="7.2" ry="8" transform="rotate(-30 63 88)"/>
      <path d="M46 92q-15 17 4 17t4-17Z" fill="#518f82" stroke-width="2.4"/>
      <path d="M44 93h12" stroke="#ffcc76" stroke-width="3"/>${bloom(50,102)}
    `),
    // 小满的松绿短褂、红腰绳与金铃
    guest(1,`
      <path d="M31 67Q10 76 7 99l16 7-2 4q24 9 57 0l-2-5 13-6q-4-24-22-32Z" fill="#549880"/>
      <path d="M24 108l6-22 12 7-5 17m38-2L68 86 54 96l7 15" stroke-width="2.2" fill="#7eb9a0"/>
      <path d="M27 71l30 40h11L37 70Z" fill="#ffe7b9" stroke-width="2.2"/>
      <path d="M63 71l-28 40H25l32-44Z" stroke-width="2.3"/>
      <path d="M29 90l42-1 1 7-45 2Z" fill="#e95548" stroke-width="2.4"/>
      <path d="M73 88l14 6-2 6-13-5Z" stroke-width="2"/>
      ${bloom(20,97)}${bloom(76,102)}
    `,`
      <ellipse cx="31" cy="82" rx="8.4" ry="9"/>
      <path d="M25 82l7 3m-4 2 3-3" stroke-width="1.8"/>
      <ellipse cx="71" cy="86" rx="6.6" ry="8.5"/>
      <circle cx="50" cy="98" r="7.5" fill="#ffbd31" stroke-width="2.6"/>
      <path d="M47 98h6m-3 1v4" stroke-width="2.8"/>
    `,`
      <path d="M68 105q26-2 16-17c-11-14 12-23 13 2q1 23-25 23Z" fill="#fff0d7"/>
      <path d="M87 88q-10-13 0-13 8 1 8 12Z" stroke="none" fill="#ffad43"/>
      <path d="M84 96l11 4-8 8-8-7Z" fill="#6e4c42" stroke="none"/>
    `,.81),
    // 阿笼的麦黄小袍、蓝布腰带与热包子
    guest(2,`
      <path d="M30 67Q11 74 6 99l17 7-2 5q29 8 58 0l-2-5 17-7Q89 74 70 67Z" fill="#efae43"/>
      <path d="M24 108q27 8 52 0M15 91l11 6m59-6-11 6" stroke="#fff0be" stroke-width="5"/>
      <path d="M28 71l26 23 12-1-30-26Z M64 67L36 94h11l25-23Z" fill="#fff1cc" stroke-width="2.4"/>
      <path d="M27 90h46v8H27Z" fill="#629bb7" stroke-width="2.3"/>
      <path d="M49 96l-7 16 8-2 1-8 4 10 6-2-7-14" fill="#81bbd7" stroke-width="2.2"/>
    `,`
      <path d="M35 90q1-9 13-12 12 0 16 11 4 11-14 11T35 90Z" fill="#fff2d4" stroke-width="2.7"/>
      <path d="M44 87l4-5m2 0 2 5m1-5 4 3" fill="none" stroke="#dc9c58" stroke-width="2"/>
      <ellipse cx="31" cy="91" rx="7" ry="8"/><ellipse cx="69" cy="91" rx="7" ry="8"/>
    `,'',.85),
    // 送信燕阿翎的交领蓝衫、羽袖和信笺
    guest(3,`
      <path d="M34 66q-12 6-18 43 30 13 67 0-8-35-17-43Z" fill="#74aac1"/>
      <path d="M36 71l30 38 7-2-30-38ZM65 72L32 111l-7-2 31-40Z" stroke-width="2.5" fill="#ffe9be"/>
      <path d="M22 104q29 13 56 0" fill="none" stroke="#34496a" stroke-width="6"/>
      <path d="M21 79Q7 84 5 105l8-4q2 10 10 1l5-10 1 9q13-5 6-21Z M79 79q16 4 16 26l-8-4q-2 10-10 1l-5-10-1 9q-13-5-6-21Z" fill="#334568"/>
      <path d="M12 96l8-9m60 0 8 9" stroke="#7292b5"/>
    `,`
      <path d="M34 83h32v19H34Z" fill="#ffedc2" stroke-width="2.7"/>
      <path d="M35 84l15 10 15-10" fill="none" stroke-width="2"/>
      <circle cx="50" cy="94" r="3.4" fill="#ea4a36" stroke="none"/>
      <ellipse cx="32" cy="92" rx="5.7" ry="7"/><ellipse cx="68" cy="92" rx="5.7" ry="7"/>
    `,'',.86)
  ]
})()
