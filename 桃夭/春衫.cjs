// 新衣仍用原兔兔的头、耳与面部骨骼。身体和发饰分别交给衣摆与配饰弹簧。
module.exports=art=>{
 const uri=xml=>'data:image/svg+xml;base64,'+Buffer.from(xml).toString('base64')
 const fabric='<defs>'+[['jade','#ddf4ca','#49a59b','#26736c'],['cream','#fffdf3','#ffe9bd','#edbf8d'],['rose','#ffc9ac','#ed8184','#ab4746'],['gold','#fff9b1','#f4bc50','#cc702b']].map(([n,a,b,c])=>`<linearGradient id="${n}" x2=".2" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')+'</defs>'
 const both=inner=>inner+'<g transform="translate(370 0) scale(-1 1)">'+inner+'</g>'
 const plum=(x,y,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})" stroke="#a4433b" stroke-width="2.2" fill="url(#rose)">${[0,72,144,216,288].map(a=>'<path transform="rotate('+a+')" d="M0 1C-34-10-16-35 0-25C21-38 26-5 0 1Z"/>').join('')}<circle fill="#ffde78" r="8"/></g>`
 const body=fabric+`<g stroke="#833f28" stroke-linecap="round" stroke-linejoin="round" stroke-width="4.2">
 ${both('<ellipse cx="140" cy="286" rx="41" ry="26" fill="url(#cream)"/>')}
 <path d="M87 80Q173-13 282 76L352 239Q347 262 321 260Q307 285 281 274Q262 297 236 282Q210 302 185 283Q159 301 134 282Q105 295 87 274Q59 284 45 262Q17 264 13 239Z" fill="url(#cream)"/>
 <path d="M94 64Q171-15 274 59L356 232Q289 279 183 268T13 232Z" fill="url(#jade)"/>
 <path d="M26 223Q176 277 343 223" fill="none" stroke="#ffe498" stroke-width="7"/>
 ${both('<path d="M141 106L89 243M129 116L55 229" stroke="#246459" opacity=".54" fill="none"/><path fill="url(#gold)" d="M102 127Q17 131 37 182Q64 196 104 141L61 214 86 205 94 220 123 136Z"/>')}
 <path d="M92 17H275L260 184Q258 247 184 247Q110 247 107 185Z" fill="url(#cream)"/>
 <path d="M106 95Q184 128 267 94L267 121Q175 156 104 120Z" fill="url(#rose)"/>
 <circle cx="185" cy="184" r="43" fill="#fffae0" stroke="#ecb756"/>
 <path d="M143 184h84M185 142v84M158 153v63m53-64v62m-60-54h68m-68 48h68" fill="none" stroke="#b97c36" stroke-width="3"/>
 ${plum(186,182,.88)}
 ${both('<path d="M100 28Q22 41 35 147Q99 176 146 116L117 43Z" fill="url(#jade)"/><path d="M53 116Q55 162 128 114Q139 107 138 80Z" fill="url(#gold)"/><ellipse transform="rotate(30 140 80)" cx="140" cy="80" rx="24" ry="37" fill="url(#cream)"/>'+plum(57,93,.53))}
 ${plum(115,124,.53)}${plum(256,124,.53)}</g>`
 const pin=fabric+'<g stroke="#985725" stroke-width="3" stroke-linecap="round"><path d="M68 54Q45 15 20 13Q0 49 68 54Q68 6 94 6Q118 44 68 54" fill="url(#jade)"/><path d="M83 44L101 103M80 55L81 124" stroke="#eba448" stroke-width="6"/><ellipse cx="81" cy="128" rx="10" ry="15" fill="url(#jade)"/><circle cx="101" cy="104" r="9" fill="url(#gold)"/>'+plum(68,54,1.32)+plum(115,56,.72)+'</g>'
 const svg=(w,h,x)=>uri(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${x}</svg>`)
 art.part42=svg(370,316,body)
 art.part43=svg(142,150,pin)
 art.suit31=svg(680,680,'<image x="64" y="33" width="545" height="582" xlink:href="'+(art.part0||art.suit0)+'"/><g transform="translate(155 324)">'+body+'</g><g transform="translate(400 55)">'+pin+'</g>')
}
