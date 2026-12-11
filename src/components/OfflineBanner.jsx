import { WifiOff } from 'lucide-react'
import useOnline from '../hooks/useOnline.js'

export default function OfflineBanner() {
  const online = useOnline()
  if (online) return null
  return (
    <div className="offline" role="status">
      <WifiOff size={16} />
      <span>You are offline. Saved data is still available.</span>
    </div>
  )
}
