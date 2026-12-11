import { useId } from 'react'

export default function Field({ label, error, suffix, lead: Lead, ...props }) {
  const id = useId()
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <div className={`input-wrap${Lead ? ' has-lead' : ''}`}>
        {Lead && <Lead className="input-lead" size={18} />}
        <input
          id={id}
          className={`input${error ? ' invalid' : ''}${suffix ? ' has-suffix' : ''}`}
          aria-invalid={!!error}
          aria-describedby={error ? id + '-e' : undefined}
          {...props}
        />
        {suffix && <span className="input-suffix">{suffix}</span>}
      </div>
      {error && <span className="field-error" id={id + '-e'} role="alert">{error}</span>}
    </div>
  )
}
