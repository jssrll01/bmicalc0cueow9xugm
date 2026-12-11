import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'

export default function OfflineReady() {
  const has = typeof navigator !== 'undefined' && 'serviceWorker' in navigator
  const [ready, setReady] = useState(() => has && !!navigator.serviceWorker.controller)
  useEffect(() => {
    if (!has) return undefined
    const fn = () => setReady(!!navigator.serviceWorker.controller)
    navigator.serviceWorker.addEventListener('controllerchange', fn)
    return () => navigator.serviceWorker.removeEventListener('controllerchange', fn)
  }, [has])
  if (!ready) return null
  return <span className="chip"><CheckCircle2 size={14} />Ready for offline use</span>
}
