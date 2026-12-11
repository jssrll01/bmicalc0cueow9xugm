import Skeleton from '../components/Skeleton.jsx'

export default function HistorySkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading">
      <div className="stack" style={{ gap: 'var(--sp-2)' }}>
        <Skeleton w="45%" h={34} />
        <Skeleton w="30%" h={14} />
      </div>
      <Skeleton h={44} />
      <div className="grid-2"><Skeleton h={44} /><Skeleton h={44} /></div>
      {[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} h={84} r="var(--r-2)" />)}
    </div>
  )
}
