import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'

const Ctx = createContext(null)
const ICONS = { success: CheckCircle2, error: AlertCircle, info: Info }

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const id = useRef(0)

  const dismiss = useCallback((tid) => {
    setItems((list) => list.map((t) => (t.id === tid ? { ...t, out: true } : t)))
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== tid)), 260)
  }, [])

  const push = useCallback((message, opts = {}) => {
    const tid = ++id.current
    const toast = { id: tid, message, type: opts.type || 'info', action: opts.action || null }
    setItems((list) => [...list.slice(-2), toast])
    setTimeout(() => dismiss(tid), opts.duration || 3800)
    return tid
  }, [dismiss])

  const api = useMemo(() => ({
    push,
    dismiss,
    success: (m, o) => push(m, { ...o, type: 'success' }),
    error: (m, o) => push(m, { ...o, type: 'error' }),
    info: (m, o) => push(m, { ...o, type: 'info' })
  }), [push, dismiss])

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => {
          const Icon = ICONS[t.type]
          return (
            <div key={t.id} className={`toast ${t.type}${t.out ? ' out' : ''}`}>
              <Icon className="t-icon" size={20} />
              <span className="t-msg">{t.message}</span>
              {t.action && (
                <button className="t-act" onClick={() => { t.action.onClick(); dismiss(t.id) }}>{t.action.label}</button>
              )}
              <button className="icon-btn" style={{ width: 32, height: 32 }} aria-label="Dismiss" onClick={() => dismiss(t.id)}>
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>
    </Ctx.Provider>
  )
}

export function useToast() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useToast must be used inside ToastProvider')
  return v
}
