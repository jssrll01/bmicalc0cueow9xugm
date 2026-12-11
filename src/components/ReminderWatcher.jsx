import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfiles } from '../context/ProfileContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { todayISO } from '../utils/date.js'

async function notify(msg) {
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration()
      if (reg) {
        await reg.showNotification('BMI Calculator', { body: msg, icon: '/icon-192.png', badge: '/favicon-32.png' })
        return
      }
    }
    new Notification('BMI Calculator', { body: msg, icon: '/icon-192.png' })
  } catch { /* ignore */ }
}

export default function ReminderWatcher() {
  const { active, entries, setReminder } = useProfiles()
  const nav = useNavigate()
  const toast = useToast()
  const ref = useRef({})
  ref.current = { active, entries, setReminder, nav, toast }

  useEffect(() => {
    const check = () => {
      const c = ref.current
      const r = c.active.reminder
      if (!r || !r.enabled) return
      const now = new Date()
      const today = todayISO()
      if (r.lastShown === today) return
      if (r.freq === 'weekly' && now.getDay() !== r.day) return
      if (now.getHours() * 60 + now.getMinutes() < r.hour * 60 + r.minute) return
      if (c.entries.some((e) => e.date === today)) return
      c.setReminder({ ...r, lastShown: today })
      const msg = r.note || 'Time to log your weight'
      c.toast.info(msg, { duration: 9000, action: { label: 'Add', onClick: () => c.nav('/calculate') } })
      if (r.notify && typeof Notification !== 'undefined' && Notification.permission === 'granted') notify(msg)
    }
    check()
    const id = setInterval(check, 30000)
    const vis = () => { if (document.visibilityState === 'visible') check() }
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis) }
  }, [])

  return null
}
