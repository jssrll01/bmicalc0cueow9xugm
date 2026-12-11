import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { EmptyState } from '../components/StateViews.jsx'

export default function NotFound() {
  return (
    <div className="page" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 72px)' }}>
      <EmptyState icon={Compass} title="Page not found" text="The page you are looking for does not exist or was moved."
        action={<Link to="/" className="btn btn-primary">Back to home</Link>} />
    </div>
  )
}
