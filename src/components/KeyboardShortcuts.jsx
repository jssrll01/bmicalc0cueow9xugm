import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Modal from './Modal.jsx'
import Button from './Button.jsx'
import { navRoutes } from '../routes.jsx'

const LIST = [
  ['Alt + 1 to 5', 'Switch between the main tabs'],
  ['Alt + N', 'Add a new measurement'],
  ['?', 'Show or hide this help'],
  ['Esc', 'Close dialogs and menus'],
  ['Arrow keys', 'Move through menus, charts and calendars']
]

export default function KeyboardShortcuts() {
  const [open, setOpen] = useState(false)
  const nav = useNavigate()

  useEffect(() => {
    const onKey = (e) => {
      const el = e.target
      const typing = el && el.closest && el.closest('input, textarea, [contenteditable="true"]')
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const m = /^Digit([1-5])$/.exec(e.code)
        if (m) {
          e.preventDefault()
          const r = navRoutes[Number(m[1]) - 1]
          if (r) nav(r.path)
          return
        }
        if (e.code === 'KeyN') { e.preventDefault(); nav('/calculate'); return }
      }
      if (!typing && e.key === '?') { e.preventDefault(); setOpen((o) => !o) }
    }
    const show = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener('bmi:shortcuts', show)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('bmi:shortcuts', show) }
  }, [nav])

  return (
    <Modal open={open} onClose={() => setOpen(false)} title="Keyboard shortcuts" footer={<Button onClick={() => setOpen(false)}>Done</Button>}>
      <div>
        {LIST.map(([k, d]) => (
          <div className="kv" key={k}><span>{d}</span><span className="kbd">{k}</span></div>
        ))}
      </div>
    </Modal>
  )
}
