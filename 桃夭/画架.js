// 原画集中挂一次，早市同一角色在票签与柜台同时出现也不会反复解析图包。
;(()=>{
 const sheet=document.createElementNS('http://www.w3.org/2000/svg','svg')
 sheet.id='miSheets'
 sheet.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none'
 sheet.setAttribute('aria-hidden','true')
 sheet.innerHTML='<defs><image id="miGuestSheet" width="1254" height="1254"/><image id="miWindowSheet" width="1254" height="1254"/></defs>'
 sheet.querySelector('#miGuestSheet').setAttribute('href',ART.paintedGuest)
 sheet.querySelector('#miWindowSheet').setAttribute('href',ART.paintedWindow)
 document.body.append(sheet)
})()
