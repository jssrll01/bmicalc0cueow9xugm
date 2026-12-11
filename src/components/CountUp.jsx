import { useSettings } from '../context/SettingsContext.jsx'
import useCountUp from '../hooks/useCountUp.js'
import { fixed } from '../utils/units.js'

export default function CountUp({ value, decimals = 1, duration = 800 }) {
  const { motion } = useSettings()
  const v = useCountUp(value == null ? 0 : value, { enabled: motion !== 'none' && value != null, duration })
  return <>{value == null ? '--' : fixed(v, decimals)}</>
}
