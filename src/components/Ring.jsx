import { useEffect, useState } from 'react'

export default function Ring({ value = 0, size = 96, stroke = 10, children }) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const t = setTimeout(() => setP(Math.max(0, Math.min(1, value))), 60)
    return () => clearTimeout(t)
  }, [value])
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="ring-bg" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} />
        <circle className="ring-fg" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - p)} />
      </svg>
      <div className="ring-in">{children}</div>
    </div>
  )
}
