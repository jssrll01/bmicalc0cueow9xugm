import { memo, useEffect, useState } from 'react'
import { gaugeFraction } from '../utils/bmi.js'

const CX = 120
const CY = 110
const R = 90
const SEGS = [
  { from: 12, to: 18.5, c: 'var(--bmi-under)' },
  { from: 18.5, to: 25, c: 'var(--bmi-normal)' },
  { from: 25, to: 30, c: 'var(--bmi-over)' },
  { from: 30, to: 42, c: 'var(--bmi-obese)' }
]
const frac = (b) => (b - 12) / 30
const pt = (f) => { const a = Math.PI * (1 - f); return [CX + R * Math.cos(a), CY - R * Math.sin(a)] }
const arc = (f1, f2) => {
  const [x1, y1] = pt(f1)
  const [x2, y2] = pt(f2)
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${R} ${R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}
const PATHS = SEGS.map((s) => ({ d: arc(frac(s.from) + 0.008, frac(s.to) - 0.008), c: s.c }))

function Gauge({ bmi }) {
  const target = bmi == null ? 0 : gaugeFraction(bmi)
  const [f, setF] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setF(target), 60)
    return () => clearTimeout(t)
  }, [target])

  return (
    <div className="gauge" role="img" aria-label={bmi == null ? 'BMI gauge, no value' : `BMI gauge, value ${bmi.toFixed(1)}`}>
      <svg viewBox="0 0 240 124" aria-hidden="true">
        {PATHS.map((p) => <path key={p.c} d={p.d} fill="none" strokeWidth="16" style={{ stroke: p.c }} />)}
        <g className="gauge-needle" style={{ transform: `rotate(${f * 180}deg)` }}>
          <path d="M 44 110 L 118 105 L 118 115 Z" style={{ fill: 'var(--text)' }} />
        </g>
        <circle cx={CX} cy={CY} r="9" style={{ fill: 'var(--text)' }} />
        <circle cx={CX} cy={CY} r="3.5" style={{ fill: 'var(--surface)' }} />
      </svg>
    </div>
  )
}

export default memo(Gauge)
