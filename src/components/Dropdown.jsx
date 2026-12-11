import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'

export default function Dropdown({ label, value, options, onChange, placeholder = 'Select' }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [up, setUp] = useState(false)
  const root = useRef(null)
  const uid = useId()
  const idx = options.findIndex((o) => o.value === value)
  const current = options[idx]

  useEffect(() => {
    if (!open) return undefined
    const h = (e) => { if (root.current && !root.current.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', h)
    return () => document.removeEventListener('pointerdown', h)
  }, [open])

  const toggle = () => {
    if (!open) {
      const r = root.current.getBoundingClientRect()
      setUp(window.innerHeight - r.bottom < 260 && r.top > 260)
      setActive(Math.max(idx, 0))
    }
    setOpen((o) => !o)
  }
  const pick = (i) => { onChange(options[i].value); setOpen(false) }

  const onKey = (e) => {
    if (!open) {
      if (['Enter', ' ', 'ArrowDown'].includes(e.key)) { e.preventDefault(); toggle() }
      return
    }
    if (e.key === 'Escape') setOpen(false)
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, options.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(options.length - 1)
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(active) }
    else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <div className="field" ref={root}>
      {label && <span className="field-label" id={uid + '-l'}>{label}</span>}
      <div className="dd">
        <button
          type="button"
          className="dd-btn"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={label ? uid + '-l' : undefined}
          onClick={toggle}
          onKeyDown={onKey}
        >
          <span style={{ color: current ? 'inherit' : 'var(--muted)' }}>{current ? current.label : placeholder}</span>
          <ChevronDown size={18} />
        </button>
        {open && (
          <ul className={`dd-menu${up ? ' up' : ''}`} role="listbox" aria-labelledby={uid + '-l'}>
            {options.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                className={`dd-opt${i === active ? ' active' : ''}`}
                onPointerEnter={() => setActive(i)}
                onClick={() => pick(i)}
              >
                <span>{o.label}</span>
                {o.value === value && <Check size={16} />}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
