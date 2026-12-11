import { useState } from 'react'
import { Percent } from 'lucide-react'
import { EmptyState } from '../components/StateViews.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { calcBmi } from '../utils/bmi.js'
import { bodyFatBmi, bodyFatLabel, bodyFatNavy, leanBoer } from '../utils/health.js'
import { fixed, formatWeight } from '../utils/units.js'
import { BodyFields, Measure, Notes, Rows, initialBody, toCm, validateBody, visibleErrors } from './kit.jsx'

export default function BodyComp() {
  const { settings } = useSettings()
  const { active, entries } = useProfiles()
  const units = settings.units
  const [b, setB] = useState(() => initialBody(active, entries[0], units))
  const [m, setM] = useState({ waist: '', neck: '', hip: '' })
  const set = (p) => setB((s) => ({ ...s, ...p }))
  const setMeasure = (k) => (val) => setM((s) => ({ ...s, [k]: val }))

  const v = validateBody(units, b)
  const errs = visibleErrors(v.errors, b)
  const { kg, cm } = v
  const female = b.sex === 'female'
  const fmtW = (x) => formatWeight(x, units)

  const bmi = kg != null && cm != null ? calcBmi(kg, cm) : null
  const adult = v.age != null && v.age >= 18
  const bfBmi = bmi != null && adult ? bodyFatBmi(bmi, v.age, b.sex) : null

  const waist = toCm(m.waist, units)
  const neck = toCm(m.neck, units)
  const hip = toCm(m.hip, units)
  const merr = {}
  if (m.waist !== '' && !(waist >= 40 && waist <= 250)) merr.waist = 'Enter a realistic waist measurement'
  if (m.neck !== '' && !(neck >= 20 && neck <= 80)) merr.neck = 'Enter a realistic neck measurement'
  if (female && m.hip !== '' && !(hip >= 50 && hip <= 250)) merr.hip = 'Enter a realistic hip measurement'

  const navyReady = cm != null && waist != null && neck != null && !merr.waist && !merr.neck && (!female || (hip != null && !merr.hip))
  const navy = navyReady && kg != null ? bodyFatNavy({ sex: b.sex, heightCm: cm, waistCm: waist, neckCm: neck, hipCm: hip || 0 }) : null
  const boer = kg != null && cm != null ? leanBoer(kg, cm, b.sex) : null

  const rows = []
  if (bfBmi != null) rows.push(['Body fat (BMI based)', `${fixed(bfBmi, 1)}%`])
  if (navy != null) {
    rows.push(['Body fat (US Navy)', `${fixed(navy, 1)}%`])
    rows.push(['Fat mass (US Navy)', fmtW((kg * navy) / 100)])
    rows.push(['Lean mass (US Navy)', fmtW(kg * (1 - navy / 100))])
  }
  if (boer != null) rows.push(['Lean body mass (Boer)', fmtW(boer)])
  const label = navy != null ? bodyFatLabel(navy, b.sex) : bfBmi != null ? bodyFatLabel(bfBmi, b.sex) : null

  const notes = ['These are estimates. A body scan or a healthcare professional gives more accurate results.']
  if (v.age != null && v.age < 18) notes.unshift('The BMI based body fat estimate is for adults aged 18 and over.')
  if (navyReady && navy == null) notes.unshift('Those measurements did not produce a valid result. Please check them.')

  return (
    <div className="stack">
      <section className="card stack">
        <BodyFields units={units} b={b} set={set} errs={errs} fields={['weight', 'height', 'age', 'sex']} />
        <h2 className="h-sm">US Navy measurements</h2>
        <p className="muted small">Optional. Waist at the navel, neck below the larynx{female ? ', hips at the widest point' : ''}.</p>
        <Measure units={units} label="Waist" value={m.waist} onChange={setMeasure('waist')} error={merr.waist} />
        <Measure units={units} label="Neck" value={m.neck} onChange={setMeasure('neck')} error={merr.neck} />
        {female && <Measure units={units} label="Hip" value={m.hip} onChange={setMeasure('hip')} error={merr.hip} />}
      </section>

      {rows.length > 0 ? (
        <section className="card stack">
          <div className="row between">
            <h2 className="h-sm">Results</h2>
            {label && <span className="chip" style={{ '--c': `var(--bmi-${label.tone})` }}><i />{label.label}</span>}
          </div>
          <Rows rows={rows} />
          <Notes items={notes} />
        </section>
      ) : (
        <section className="card">
          <EmptyState icon={Percent} title="Your results appear here" text="Enter weight, height, age and sex. Add waist and neck for the US Navy method." />
        </section>
      )}
    </div>
  )
}
