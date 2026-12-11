import Skeleton, { SkeletonCard } from '../components/Skeleton.jsx'

export default function ProgressSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <div className="stack" style={{ gap: 'var(--sp-2)' }}>
        <Skeleton w="45%" h={34} />
        <Skeleton w="55%" h={14} />
      </div>
      <div className="card stack">
        <Skeleton h={44} />
        <Skeleton h={210} r="var(--r-2)" />
      </div>
      <div className="stats"><Skeleton h={70} /><Skeleton h={70} /><Skeleton h={70} /><Skeleton h={70} /></div>
      <SkeletonCard h={200} />
      <SkeletonCard h={220} />
    </div>
  )
}
