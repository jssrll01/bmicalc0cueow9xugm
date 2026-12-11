import Skeleton from '../components/Skeleton.jsx'

export default function NotFoundSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading" style={{ alignItems: 'center', paddingTop: 96 }}>
      <Skeleton w={64} h={64} r="999px" />
      <Skeleton w="50%" h={24} />
      <Skeleton w="70%" h={14} />
      <Skeleton w={160} h={44} />
    </div>
  )
}
