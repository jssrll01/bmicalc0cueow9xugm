import Skeleton, { SkeletonCard } from '../components/Skeleton.jsx'

export default function GoalsSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <div className="stack" style={{ gap: 'var(--sp-2)' }}>
        <Skeleton w="35%" h={34} />
        <Skeleton w="60%" h={14} />
      </div>
      <div className="card stack" style={{ alignItems: 'center' }}>
        <Skeleton w={140} h={140} r="999px" />
        <Skeleton w="50%" h={20} />
        <div className="stats" style={{ width: '100%' }}><Skeleton h={64} /><Skeleton h={64} /><Skeleton h={64} /><Skeleton h={64} /></div>
      </div>
      <SkeletonCard h={110} />
    </div>
  )
}
