import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

let locks = 0
function lock() { locks += 1; document.body.style.overflow = 'hidden' }
function unlock() { locks = Math.max(0, locks - 1); if (!locks) document.body.style.overflow = '' }

export default function Modal({ open, onClose, title, children, footer }) {
  const [mounted, setMounted] = useState(open)
  const [closing, setClosing] = useState(false)
  const panel = useRef(null)
  const prev = useRef(null)

  useEffect(() => {
    if (open) {
      prev.current = document.activeElement
      setMounted(true)
      setClosing(false)
      return undefined
    }
    if (mounted) {
      setClosing(true)
      const t = setTimeout(() => {
        setMounted(false)
        setClosing(false)
        if (prev.current && prev.current.focus) prev.current.focus()
      }, 230)
      return () => clearTimeout(t)
    }
    return undefined
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mounted) return undefined
    lock()
    if (panel.current) panel.current.focus()
    return unlock
  }, [mounted])

  if (!mounted) return null

  const onKey = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose(); return }
    if (e.key !== 'Tab' || !panel.current) return
    const f = panel.current.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea, [tabindex="0"]')
    if (!f.length) return
    const first = f[0]
    const last = f[f.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  return createPortal(
    <div className={`overlay${closing ? ' closing' : ''}`} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={panel} onKeyDown={onKey}>
        <div className="sheet-grab" />
        <div className="sheet-head">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>,
    document.body
  )
}
