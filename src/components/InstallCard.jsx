import { Download, Smartphone } from 'lucide-react'
import Button from './Button.jsx'
import useInstallPrompt from '../hooks/useInstallPrompt.js'
import { useToast } from '../context/ToastContext.jsx'

export default function InstallCard() {
  const { canInstall, installed, install } = useInstallPrompt()
  const toast = useToast()
  const ios = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent)
  if (installed || (!canInstall && !ios)) return null

  const go = async () => {
    const ok = await install()
    if (ok) toast.success('App installed')
  }

  return (
    <section className="card row">
      <div className="qi"><Smartphone size={20} /></div>
      <div style={{ flex: 1 }}>
        <div className="h-sm">Install the app</div>
        <div className="muted small">{canInstall ? 'Add it to your home screen for quick access and offline use.' : 'Tap Share, then Add to Home Screen.'}</div>
      </div>
      {canInstall && <Button icon={Download} onClick={go}>Install</Button>}
    </section>
  )
}
