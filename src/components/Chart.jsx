import { useMemo, useRef, useState } from 'react'
import { daysBetween, formatDate, parseISO } from '../utils/date.js'
import { num } from '../utils/units.js'

const W = 320
const H = 200
const PL = 40
const PR = 12
const PT = 12
const PB = 26
const shortFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' })
const longFmt = new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' })

function build(points) {
  const vals = points.map((p) => p.value)
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const span = max - min
  const pad = span === 0 ? Math.max(1, Math.abs(max) * 0.02) : span * 0.2
  const lo = min - pad
  const hi = max + pad
  const d0 = points[0].date
  const total = daysBetween(d0, points[points.length - 1].date)
  const X = (d) => PL + (total === 0 ? 0.5 : daysBetween(d0, d) / total) * (W - PL - PR)
  const Y = (v) => PT + (1 - (v - lo) / (hi - lo)) * (H - PT - PB)
  const xy = points.map((p) => [X(p.date), Y(p.value)])
  const line = xy.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const area = `${line} L ${xy[xy.length - 1][0].toFixed(1)} ${H - PB} L ${xy[0][0].toFixed(1)} ${H - PB} Z`
  const ticks = [0, 1, 2, 3].map((i) => { const v = lo + ((hi - lo) * i) / 3; return { v, y: Y(v) } })
  return { xy, line, area, ticks, total }
}

export default function Chart({ points, unit, label = 'Weight chart' }) {
  const [sel, setSel] = useState(null)
  const ref = useRef(null)
  const g = useMemo(() => build(points), [points])
  const si = sel != null && sel < points.length ? sel : points.length - 1
  const cur = points[si]
  const fmt = g.total > 300 ? longFmt : shortFmt

  const pick = (clientX) => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    const sx = ((clientX - r.left) / r.width) * W
    let best = 0
    let bd = Infinity
    g.xy.forEach((p, i) => { const d = Math.abs(p[0] - sx); if (d < bd) { bd = d; best = i } })
    setSel(best)
  }

  const onKey = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setSel(Math.max(0, si - 1)) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); setSel(Math.min(points.length - 1, si + 1)) }
    else if (e.key === 'Home') { e.preventDefault(); setSel(0) }
    else if (e.key === 'End') { e.preventDefault(); setSel(points.length - 1) }
  }

  const first = points[0]
  const last = points[points.length - 1]

  return (
    <div className="stack" style={{ gap: 'var(--sp-2)' }}>
      <div className="chart-read" aria-live="polite">
        <span className="muted small">{formatDate(cur.date)}</span>
        <strong>{num(cur.value, 1)} {unit}</strong>
      </div>
      <svg
        ref={ref}
        className="chart"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        tabIndex={0}
        aria-label={`${label}. ${points.length} entries from ${formatDate(first.date)} to ${formatDate(last.date)}. Use the arrow keys to inspect values.`}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerMove={(e) => { if (e.pointerType === 'mouse' || e.buttons) pick(e.clientX) }}
        onKeyDown={onKey}
      >
        {g.ticks.map((t, i) => (
          <g key={i}>
            <line className="chart-grid" x1={PL} x2={W - PR} y1={t.y} y2={t.y} />
            <text className="chart-tick" x={PL - 6} y={t.y + 3.5} textAnchor="end">{num(t.v, 1)}</text>
          </g>
        ))}
        {points.length > 1 && <path className="chart-area" d={g.area} />}
        {points.length > 1 && <path className="chart-line" pathLength="1" d={g.line} />}
        {points.length <= 40 && g.xy.map((p, i) => <circle key={i} className="chart-dot" cx={p[0]} cy={p[1]} r="3" />)}
        <line className="chart-cross" x1={g.xy[si][0]} x2={g.xy[si][0]} y1={PT} y2={H - PB} />
        <circle className="chart-dot" cx={g.xy[si][0]} cy={g.xy[si][1]} r="5.5" />
        {points.length > 1 && g.total > 0 ? (
          <>
            <text className="chart-tick" x={PL} y={H - 7} textAnchor="start">{fmt.format(parseISO(first.date))}</text>
            <text className="chart-tick" x={W - PR} y={H - 7} textAnchor="end">{fmt.format(parseISO(last.date))}</text>
          </>
        ) : (
          <text className="chart-tick" x={g.xy[0][0]} y={H - 7} textAnchor="middle">{fmt.format(parseISO(first.date))}</text>
        )}
      </svg>
    </div>
  )
}
