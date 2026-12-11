import Skeleton from '../components/Skeleton.jsx'

export default function ToolsSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <div className="stack" style={{ gap: 'var(--sp-2)' }}>
        <Skeleton w="50%" h={34} />
        <Skeleton w="65%" h={14} />
      </div>
      {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} h={76} r="var(--r-3)" />)}
    </div>
  )
}
