import Skeleton, { SkeletonCard } from '../components/Skeleton.jsx'

export default function HomeSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <div className="page-header">
        <div className="stack" style={{ gap: 'var(--sp-2)', flex: 1 }}>
          <Skeleton w="35%" h={14} />
          <Skeleton w="60%" h={32} />
          <Skeleton w="50%" h={14} />
        </div>
        <Skeleton w={44} h={44} r="999px" />
      </div>
      <SkeletonCard h={330} />
      <SkeletonCard h={120} />
      <SkeletonCard h={120} />
    </div>
  )
}
