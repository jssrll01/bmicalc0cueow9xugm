import { useCallback, useEffect, useState } from 'react'

let deferred = null
const subs = new Set()
const emit = () => subs.forEach((fn) => fn())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; emit() })
  window.addEventListener('appinstalled', () => { deferred = null; emit() })
}

const isStandalone = () =>
  (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true

export default function useInstallPrompt() {
  const [, tick] = useState(0)
  useEffect(() => {
    const fn = () => tick((n) => n + 1)
    subs.add(fn)
    return () => subs.delete(fn)
  }, [])

  const install = useCallback(async () => {
    if (!deferred) return false
    deferred.prompt()
    let outcome = 'dismissed'
    try { outcome = (await deferred.userChoice).outcome } catch { /* ignore */ }
    deferred = null
    emit()
    return outcome === 'accepted'
  }, [])

  return { canInstall: !!deferred, installed: isStandalone(), install }
}
