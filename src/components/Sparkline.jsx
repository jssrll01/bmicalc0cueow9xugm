export default function Sparkline({ values, height = 56 }) {
  if (!values || values.length < 2) return null
  const W = 280
  const pad = 6
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const pts = values.map((v, i) => [
    pad + (i / (values.length - 1)) * (W - pad * 2),
    pad + (1 - (v - min) / span) * (height - pad * 2)
  ])
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const last = pts[pts.length - 1]
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${height}`} aria-hidden="true">
      <path className="spark-line" pathLength="1" d={d} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle className="spark-dot" cx={last[0]} cy={last[1]} r="4.5" />
    </svg>
  )
}
