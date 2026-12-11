import { Check, Loader2 } from 'lucide-react'
import { useSettings } from '../context/SettingsContext.jsx'

export default function Button({ variant = 'primary', block, loading, success, icon: Icon, children, onClick, className = '', ...rest }) {
  const { haptic } = useSettings()

  const onDown = (e) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const s = Math.max(r.width, r.height) * 2
    const span = document.createElement('span')
    span.className = 'ripple'
    span.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`
    el.appendChild(span)
    setTimeout(() => span.remove(), 640)
  }

  return (
    <button
      type="button"
      className={`btn btn-${variant}${block ? ' btn-block' : ''} ${className}`}
      disabled={loading || rest.disabled}
      onPointerDown={onDown}
      onClick={(e) => { haptic(); if (onClick) onClick(e) }}
      {...rest}
    >
      {loading ? <Loader2 size={18} className="spin" /> : success ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path className="check-path" d="M4 12.5l5 5L20 6.5" /></svg>
      ) : Icon ? <Icon size={18} /> : null}
      {children}
    </button>
  )
}
