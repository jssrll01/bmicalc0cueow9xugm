import { useEffect } from 'react'
import { registerSW } from '../pwa.js'
import { useToast } from '../context/ToastContext.jsx'

export default function PwaBootstrap() {
  const toast = useToast()
  useEffect(() => {
    registerSW((apply) => {
      toast.info('New version ready - Refresh', { duration: 600000, action: { label: 'Refresh', onClick: apply } })
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}
