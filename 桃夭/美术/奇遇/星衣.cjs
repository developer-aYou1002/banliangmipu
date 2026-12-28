// 在打包时绘制独立的衣摆与发簪，舞台和试衣镜复用。
const tones=[['night','#5f74b4','#283459'],['sea','#80ebda','#166580'],['gold','#fff7bb','#eb9b39'],['rose','#ffe3cb','#dc577e']]
const defs=tones.map(([id,a,b])=>'<linearGradient id="'+id+'" x2="0.25" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>').join('')
const path=(d,f='none',stroke='#7c4233',width=4)=>'<path d="'+d+'" fill="'+(tones.some(t=>t[0]===f)?'url(#'+f+')':f)+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
const gem=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r/20+')">'+path('M0 -21L6 -7L21 0L6 6L0 21L-6 6L-21 0L-6 -7Z','gold','#aa5a2a',2)+'<circle r="4" fill="white"/></g>'
const pair=f=>[-1,1].map(s=>'<g transform="scale('+s+' 1)">'+f+'</g>').join('')
function svg(w,h,body){
 return 'data:image/svg+xml;base64,'+Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="'+w*2+'" height="'+h*2+'" viewBox="'+(-w/2)+' 0 '+w+' '+h+'" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+body+'</svg>').toString('base64')
}
const brooch=path('M-36 34Q-14 -2 0 27Q20 -2 36 34L26 60L0 42L-26 60Z','rose')+gem(0,32,25)
const bodice=path('M-81 10Q0 27 81 10L118 112L0 176L-118 112Z','night')+pair(path('M-54 14L20 93','none','#ffe594',12))
const skirt=path('M-90 84L-178 244Q-150 277 -110 264Q-73 305 -34 276Q0 313 34 276Q80 300 110 264Q154 277 178 244L90 84Z','night')+
 pair(path('M0 107Q58 211 170 236Q88 289 0 238Z','sea','#fcd583',6)+path('M9 118Q57 214 149 236','none','#ffedbe',3)+gem(100,244,10)+gem(49,203,8))+
 path('M0 91Q-22 180 -65 231L0 279L65 231Q22 180 0 91Z','night','#ffcf74',5)+gem(0,226,27)
const cape=pair(path('M30 46Q78 -6 126 66Q144 140 178 175Q153 219 99 192Q59 170 46 112Z','sea')+path('M78 126Q117 204 171 171','none','#ffdf91',7)+gem(125,148,17)+gem(103,118,9))
const chain=path('M-100 98Q-51 179 0 105Q51 179 100 98','none','#ffdc85',5)+[-78,-45,0,45,78].map(x=>gem(x,x===0?106:Math.abs(x)<50?139:125,10)).join('')
const pin=svg(200,155,pair(path('M0 63Q43 -13 92 11Q81 49 38 62Q80 67 75 91Q21 98 0 63Z','sea')+path('M4 63Q42 53 82 20','none','#fff0a3',5)+path('M45 95V126','none','#e89747',4)+gem(45,133,15))+path('M-41 62Q0 -52 41 62L0 95Z','night')+gem(0,58,36))
module.exports={
 part41:pin,
 part40:svg(370,316,pair('<ellipse cx="51" cy="282" rx="36" ry="26" fill="#ffede1" stroke="#8c482d" stroke-width="5"/>')+skirt+bodice+cape+chain+pair('<ellipse cx="53" cy="94" rx="24" ry="20" fill="#fff3e4" stroke="#934635" stroke-width="4"/>')+'<g transform="translate(0 68)">'+brooch+'</g>'),
 cape:svg(370,300,skirt+bodice+cape+chain+'<g transform="translate(0 110)">'+brooch+'</g>')
}
