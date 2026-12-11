import Skeleton, { SkeletonCard } from '../components/Skeleton.jsx'

export default function SettingsSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <Skeleton w="40%" h={34} />
      <SkeletonCard h={190} />
      <SkeletonCard h={260} />
      <SkeletonCard h={160} />
      <SkeletonCard h={220} />
    </div>
  )
}
