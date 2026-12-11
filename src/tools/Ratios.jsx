import { useState } from 'react'
import { Ruler } from 'lucide-react'
import { EmptyState } from '../components/StateViews.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { whrCategory, whtrCategory } from '../utils/health.js'
import { fixed } from '../utils/units.js'
import { BodyFields, Measure, Notes, initialBody, toCm, validateBody, visibleErrors } from './kit.jsx'

export default function Ratios() {
  const { settings } = useSettings()
  const { active, entries } = useProfiles()
  const units = settings.units
  const [b, setB] = useState(() => initialBody(active, entries[0], units))
  const [m, setM] = useState({ waist: '', hip: '' })
  const set = (p) => setB((s) => ({ ...s, ...p }))
  const v = validateBody(units, b)
  const errs = visibleErrors(v.errors, b)

  const waist = toCm(m.waist, units)
  const hip = toCm(m.hip, units)
  const merr = {}
  if (m.waist !== '' && !(waist >= 40 && waist <= 250)) merr.waist = 'Enter a realistic waist measurement'
  if (m.hip !== '' && !(hip >= 50 && hip <= 250)) merr.hip = 'Enter a realistic hip measurement'

  const whr = waist != null && hip != null && !merr.waist && !merr.hip ? waist / hip : null
  const whtr = waist != null && v.cm != null && !merr.waist ? waist / v.cm : null
  const whrCat = whr != null ? whrCategory(whr, b.sex) : null
  const whtrCat = whtr != null ? whtrCategory(whtr) : null

  return (
    <div className="stack">
      <section className="card stack">
        <BodyFields units={units} b={b} set={set} errs={errs} fields={['height', 'sex']} />
        <Measure units={units} label="Waist (at the navel)" value={m.waist} onChange={(x) => setM((s) => ({ ...s, waist: x }))} error={merr.waist} />
        <Measure units={units} label="Hip (widest point)" value={m.hip} onChange={(x) => setM((s) => ({ ...s, hip: x }))} error={merr.hip} />
      </section>

      {whr != null || whtr != null ? (
        <section className="card stack">
          <h2 className="h-sm">Your ratios</h2>
          {whtr != null && (
            <div className="kv"><span>Waist-to-height</span>
              <span className="row"><strong>{fixed(whtr, 2)}</strong><span className="chip" style={{ '--c': `var(--bmi-${whtrCat.tone})` }}><i />{whtrCat.label}</span></span>
            </div>
          )}
          {whr != null && (
            <div className="kv"><span>Waist-to-hip</span>
              <span className="row"><strong>{fixed(whr, 2)}</strong><span className="chip" style={{ '--c': `var(--bmi-${whrCat.tone})` }}><i />{whrCat.label}</span></span>
            </div>
          )}
          <Notes items={['A waist-to-height ratio under 0.5 is generally considered healthy. Ratios describe general risk and are not a diagnosis.']} />
        </section>
      ) : (
        <section className="card">
          <EmptyState icon={Ruler} title="Your ratios appear here" text="Enter your height and waist. Add hip for the waist-to-hip ratio." />
        </section>
      )}
    </div>
  )
}
