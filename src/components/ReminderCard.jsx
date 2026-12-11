import { useState } from 'react'
import { Bell } from 'lucide-react'
import Dropdown from './Dropdown.jsx'
import Field from './Field.jsx'
import { SettingRow, Toggle } from './Controls.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const DEFAULT = { enabled: false, freq: 'daily', day: 1, hour: 8, minute: 0, note: '', notify: false, lastShown: null }
const FREQ = [{ value: 'daily', label: 'Every day' }, { value: 'weekly', label: 'Once a week' }]
const HOURS = Array.from({ length: 24 }, (_, i) => ({ value: i, label: new Date(2023, 0, 1, i).toLocaleTimeString(undefined, { hour: 'numeric' }) }))
const MINS = [0, 15, 30, 45].map((m) => ({ value: m, label: ':' + String(m).padStart(2, '0') }))
const DAYS = Array.from({ length: 7 }, (_, i) => ({ value: i, label: new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(new Date(2023, 0, 1 + i)) }))

export default function ReminderCard() {
  const { active, setReminder } = useProfiles()
  const toast = useToast()
  const r = { ...DEFAULT, ...(active.reminder || {}) }
  const [note, setNote] = useState(r.note)
  const supported = typeof Notification !== 'undefined'
  const set = (patch) => setReminder({ ...r, ...patch, lastShown: null })

  const toggleNotify = async (on) => {
    if (!on) { set({ notify: false }); return }
    if (!supported) { toast.error('Notifications are not supported on this device'); return }
    let p = Notification.permission
    if (p === 'default') {
      try { p = await Notification.requestPermission() } catch { p = 'denied' }
    }
    if (p === 'granted') set({ notify: true })
    else toast.error('Notification permission was not granted')
  }

  return (
    <section className="card stack">
      <div className="row between">
        <div className="row">
          <span className="qi"><Bell size={20} /></span>
          <div>
            <div className="h-sm">Weigh-in reminder</div>
            <div className="muted small">Shown while the app is open</div>
          </div>
        </div>
        <Toggle checked={r.enabled} onChange={(on) => set({ enabled: on })} label="Enable reminder" />
      </div>

      {r.enabled && (
        <div className="stack">
          <Dropdown label="Repeat" value={r.freq} options={FREQ} onChange={(v) => set({ freq: v })} />
          {r.freq === 'weekly' && <Dropdown label="Day" value={r.day} options={DAYS} onChange={(v) => set({ day: v })} />}
          <div className="grid-2">
            <Dropdown label="Hour" value={r.hour} options={HOURS} onChange={(v) => set({ hour: v })} />
            <Dropdown label="Minute" value={r.minute} options={MINS} onChange={(v) => set({ minute: v })} />
          </div>
          <Field label="Reminder note (optional)" maxLength={60} autoComplete="off" placeholder="Time to log your weight"
            value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => { if (note !== r.note) set({ note: note.trim() }) }} />
          {supported && (
            <SettingRow title="Browser notification" hint="Also alerts you through the system when due">
              <Toggle checked={r.notify} onChange={toggleNotify} label="Browser notification" />
            </SettingRow>
          )}
          <p className="muted small">Reminders appear when the app is open or in the background. Alerts while the app is fully closed need a server and are not available in an offline-only app.</p>
        </div>
      )}
    </section>
  )
}
