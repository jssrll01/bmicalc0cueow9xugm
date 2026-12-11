import { useMemo, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import Modal from './Modal.jsx'
import Button from './Button.jsx'

const pad = (n) => String(n).padStart(2, '0')
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`
export const todayISO = () => { const t = new Date(); return iso(t.getFullYear(), t.getMonth(), t.getDate()) }

export default function DatePicker({ label, value, onChange, min, max }) {
  const [open, setOpen] = useState(false)
  const base = value ? new Date(value + 'T00:00:00') : new Date()
  const [view, setView] = useState({ y: base.getFullYear(), m: base.getMonth() })
  const today = todayISO()

  const fmt = useMemo(() => new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' }), [])
  const monthFmt = useMemo(() => new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }), [])
  const dows = useMemo(() => {
    const f = new Intl.DateTimeFormat(undefined, { weekday: 'narrow' })
    return [0, 1, 2, 3, 4, 5, 6].map((i) => f.format(new Date(2023, 0, 1 + i)))
  }, [])

  const openPicker = () => {
    const b = value ? new Date(value + 'T00:00:00') : new Date()
    setView({ y: b.getFullYear(), m: b.getMonth() })
    setOpen(true)
  }
  const shift = (n) => setView(({ y, m }) => { const d = new Date(y, m + n, 1); return { y: d.getFullYear(), m: d.getMonth() } })

  const first = new Date(view.y, view.m, 1).getDay()
  const days = new Date(view.y, view.m + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]

  return (
    <div className="field">
      {label && <span className="field-label">{label}</span>}
      <button type="button" className="dd-btn" onClick={openPicker} aria-haspopup="dialog">
        <span style={{ color: value ? 'inherit' : 'var(--muted)' }}>{value ? fmt.format(new Date(value + 'T00:00:00')) : 'Pick a date'}</span>
        <CalendarDays size={18} />
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Select date"
        footer={<>
          <Button variant="ghost" onClick={() => { onChange(today); setOpen(false) }}>Today</Button>
          <Button onClick={() => setOpen(false)}>Done</Button>
        </>}
      >
        <div className="dp-head">
          <button className="icon-btn" aria-label="Previous month" onClick={() => shift(-1)}><ChevronLeft size={20} /></button>
          <span className="dp-title" aria-live="polite">{monthFmt.format(new Date(view.y, view.m, 1))}</span>
          <button className="icon-btn" aria-label="Next month" onClick={() => shift(1)}><ChevronRight size={20} /></button>
        </div>
        <div className="dp-grid">
          {dows.map((d, i) => <span key={i} className="dp-dow">{d}</span>)}
          {cells.map((d, i) => {
            if (!d) return <span key={'b' + i} />
            const v = iso(view.y, view.m, d)
            const dis = (min && v < min) || (max && v > max)
            return (
              <button
                key={v}
                type="button"
                disabled={dis}
                className={`dp-day${v === value ? ' sel' : ''}${v === today ? ' today' : ''}`}
                onClick={() => { onChange(v); setOpen(false) }}
                aria-label={v}
                aria-pressed={v === value}
              >{d}</button>
            )
          })}
        </div>
      </Modal>
    </div>
  )
}
