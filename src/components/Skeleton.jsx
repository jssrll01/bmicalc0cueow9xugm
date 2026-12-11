export default function Skeleton({ w = '100%', h = 16, r }) {
  return <div className="sk" style={{ width: w, height: h, borderRadius: r }} aria-hidden="true" />
}

export function SkeletonCard({ h = 140 }) {
  return <Skeleton h={h} r="var(--r-3)" />
}
