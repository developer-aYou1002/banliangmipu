// Only the bundled game receives the platform bridge.
;(() => {
  'use strict'
  window.mipuShare = (name, data) => {
    if (typeof data !== 'string' || !data.startsWith('data:')) return false
    if (window.MipuNative?.share) return window.MipuNative.share(name, data)
    const handler = window.webkit?.messageHandlers?.mipu
    if (!handler) return false
    handler.postMessage({action:'share', name, data})
    return true
  }
  // 网页统一处理棋盘触摸。原生层只接收下载链接。
  document.addEventListener('click', ev => {
    if (ev.defaultPrevented) return
    const link = ev.target.closest?.('a[download]')
    if (!link) return
    ev.preventDefault()
    if (!window.mipuShare(link.download, link.href))
      window.dispatchEvent(new Event('mipusaveerror'))
  })
})()

window.mipuPicture=(name,data,share)=>{
 if(window.MipuNative?.picture)return window.MipuNative.picture(name,data,share)
 const native=window.webkit?.messageHandlers?.mipu
 if(!native)return false
 native.postMessage({action:share?'share':'savePicture',name,data})
 return true
}
