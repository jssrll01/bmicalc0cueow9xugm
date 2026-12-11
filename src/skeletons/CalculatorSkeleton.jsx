import Skeleton, { SkeletonCard } from '../components/Skeleton.jsx'

export default function CalculatorSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <div className="stack" style={{ gap: 'var(--sp-2)' }}>
        <Skeleton w="50%" h={34} />
        <Skeleton w="70%" h={14} />
      </div>
      <div className="card stack">
        <Skeleton h={48} />
        <Skeleton h={44} />
        <Skeleton h={44} />
        <div className="grid-2"><Skeleton h={44} /><Skeleton h={44} /></div>
        <Skeleton h={44} />
      </div>
      <SkeletonCard h={260} />
    </div>
  )
}
