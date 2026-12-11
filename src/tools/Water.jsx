import { useState } from 'react'
import { Droplets } from 'lucide-react'
import Dropdown from '../components/Dropdown.jsx'
import { EmptyState } from '../components/StateViews.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { ACTIVITY, waterLiters } from '../utils/health.js'
import { fixed, num } from '../utils/units.js'
import { BodyFields, Notes, initialBody, validateBody, visibleErrors } from './kit.jsx'

export default function Water() {
  const { settings } = useSettings()
  const { active, entries } = useProfiles()
  const units = settings.units
  const [b, setB] = useState(() => initialBody(active, entries[0], units))
  const [act, setAct] = useState(settings.activity)
  const v = validateBody(units, b)
  const errs = visibleErrors(v.errors, b)
  const liters = v.kg != null ? waterLiters(v.kg, act) : null

  return (
    <div className="stack">
      <section className="card stack">
        <BodyFields units={units} b={b} set={(p) => setB((s) => ({ ...s, ...p }))} errs={errs} fields={['weight']} />
        <Dropdown label="Activity level" value={act} options={ACTIVITY} onChange={setAct} />
      </section>

      {liters != null ? (
        <section className="card stack">
          <h2 className="h-sm">Recommended daily water</h2>
          <div className="stats">
            <div className="stat"><small>Liters</small><strong>{fixed(liters, 2)} L</strong></div>
            <div className="stat"><small>Glasses (250 ml)</small><strong>{num((liters * 1000) / 250, 0)}</strong></div>
            <div className="stat wide"><small>Fluid ounces</small><strong>{num(liters * 33.814, 0)} fl oz</strong></div>
          </div>
          <Notes items={['Food and other drinks also contribute. Needs rise in hot weather and during illness. Ask a doctor if you have a condition that affects fluid intake.']} />
        </section>
      ) : (
        <section className="card">
          <EmptyState icon={Droplets} title="Your result appears here" text="Enter your weight to see a daily water target." />
        </section>
      )}
    </div>
  )
}
