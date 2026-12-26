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
  // With reduced motion, a match may open its reward during pointerup.
  // Consume only the synthetic follow-up click that lands on that new dialog.
  let fromBoard = false
  document.addEventListener('pointerdown', ev => {
    fromBoard = !!ev.target.closest?.('.mb-grid')
  },true)
  document.addEventListener('pointercancel', () => { fromBoard = false },true)
  document.addEventListener('click', ev => {
    const stray = fromBoard && ev.detail && ev.target.closest?.('dialog[open]')
    fromBoard = false
    if (stray) {
      ev.preventDefault()
      ev.stopImmediatePropagation()
      return
    }
    const link = ev.target.closest?.('a[download]')
    if (!link) return
    ev.preventDefault()
    if (!window.mipuShare(link.download, link.href))
      window.dispatchEvent(new Event('mipusaveerror'))
  },true)
})()
