import { Minus, Plus } from 'lucide-react'
import { useSettings } from '../context/SettingsContext.jsx'

export function Toggle({ checked, onChange, label }) {
  const { haptic } = useSettings()
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="tg" onClick={() => { haptic(8); onChange(!checked) }} />
  )
}

export function SettingRow({ title, hint, children }) {
  return (
    <div className="setting-row">
      <div>
        <div style={{ fontWeight: 600 }}>{title}</div>
        {hint && <div className="muted" style={{ fontSize: '0.82rem' }}>{hint}</div>}
      </div>
      {children}
    </div>
  )
}

export function Segmented({ value, options, onChange, label }) {
  const { haptic } = useSettings()
  return (
    <div className="seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => { haptic(8); onChange(o.value) }}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Slider({ label, value, min, max, step = 1, onChange, format }) {
  const pct = ((value - min) / (max - min)) * 100
  return (
    <div className="field">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span className="field-label">{label}</span>
        <strong style={{ fontFamily: 'var(--font-head)' }}>{format ? format(value) : value}</strong>
      </div>
      <input className="slider" type="range" min={min} max={max} step={step} value={value} style={{ '--pct': pct + '%' }} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} />
    </div>
  )
}

export function Stepper({ value, min = 0, max = 999, step = 1, onChange, label }) {
  const clamp = (n) => Math.min(max, Math.max(min, Math.round(n * 100) / 100))
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" className="icon-btn btn-ghost" aria-label="Decrease" onClick={() => onChange(clamp(value - step))}><Minus size={18} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" className="icon-btn btn-ghost" aria-label="Increase" onClick={() => onChange(clamp(value + step))}><Plus size={18} /></button>
    </div>
  )
}
