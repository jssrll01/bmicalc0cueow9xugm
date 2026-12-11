import { useSettings } from '../context/SettingsContext.jsx'
import useTyped from '../hooks/useTyped.js'

export default function Typed({ text }) {
  const { motion } = useSettings()
  const out = useTyped(text, { enabled: motion !== 'none' })
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={out.length < text.length ? 'caret' : ''}>{out}</span>
    </>
  )
}
