import { AlertTriangle, RotateCw } from 'lucide-react'
import Button from './Button.jsx'

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="state">
      <div className="state-icon">{Icon && <Icon size={28} />}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', text = 'Please try again.', onRetry }) {
  return (
    <div className="state" role="alert">
      <div className="state-icon err"><AlertTriangle size={28} /></div>
      <h3>{title}</h3>
      <p>{text}</p>
      {onRetry && <Button variant="soft" icon={RotateCw} onClick={onRetry}>Try again</Button>}
    </div>
  )
}

export function SuccessState({ title, text, action }) {
  return (
    <div className="state" role="status">
      <div className="state-icon">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path className="check-path" d="M4 12.5l5 5L20 6.5" /></svg>
      </div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  )
}
