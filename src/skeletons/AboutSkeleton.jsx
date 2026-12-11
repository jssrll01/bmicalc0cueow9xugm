import Skeleton, { SkeletonCard } from '../components/Skeleton.jsx'

export default function AboutSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <Skeleton w="35%" h={34} />
      <SkeletonCard h={150} />
      <SkeletonCard h={200} />
      <SkeletonCard h={150} />
    </div>
  )
}
