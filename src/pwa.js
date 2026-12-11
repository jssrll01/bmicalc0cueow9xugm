let started = false

// Registers the service worker. onUpdate(apply) is called when a new version is waiting.
export function registerSW(onUpdate) {
  if (started || !('serviceWorker' in navigator) || !import.meta.env.PROD) return
  started = true
  const hadController = !!navigator.serviceWorker.controller
  let applying = false

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && applying) window.location.reload()
  })

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      const notify = (worker) => {
        if (worker && navigator.serviceWorker.controller) {
          onUpdate(() => { applying = true; worker.postMessage('SKIP_WAITING') })
        }
      }
      if (reg.waiting) notify(reg.waiting)
      reg.addEventListener('updatefound', () => {
        const w = reg.installing
        if (!w) return
        w.addEventListener('statechange', () => { if (w.state === 'installed') notify(reg.waiting || w) })
      })
      setInterval(() => { reg.update().catch(() => {}) }, 60 * 60 * 1000)
    }).catch(() => {})
  })
}
