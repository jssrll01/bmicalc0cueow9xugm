import { Info } from 'lucide-react'
import Field from '../components/Field.jsx'
import { Segmented } from '../components/Controls.jsx'
import { validateInputs } from '../utils/bmi.js'
import { cleanNum, cmToFtIn, kgToLb, parseNum, round } from '../utils/units.js'

export function initialBody(profile, last, units) {
  const o = { weight: '', cm: '', ft: '', inch: '', age: '', sex: profile.sex || 'male' }
  const kg = last ? last.weightKg : null
  const cm = profile.heightCm || (last ? last.heightCm : null)
  if (kg) o.weight = String(units === 'metric' ? round(kg, 1) : round(kgToLb(kg), 1))
  if (cm) {
    if (units === 'metric') o.cm = String(round(cm, 0))
    else { const { ft, inch } = cmToFtIn(cm); o.ft = String(ft); o.inch = String(inch) }
  }
  if (profile.age) o.age = String(profile.age)
  return o
}

export const validateBody = (units, b) =>
  validateInputs({ units, weight: b.weight, cm: b.cm, ft: b.ft, inch: b.inch, age: b.age })

// Only show an error for fields the person has already typed in.
export function visibleErrors(errors, b) {
  const out = {}
  Object.keys(errors).forEach((k) => { if (String(b[k] == null ? '' : b[k]).trim() !== '') out[k] = errors[k] })
  return out
}

export const toCm = (s, units) => {
  const n = parseNum(s)
  if (n == null) return null
  return units === 'metric' ? n : n * 2.54
}

export function BodyFields({ units, b, set, errs, fields }) {
  const has = (k) => fields.includes(k)
  const on = (k) => (e) => set({ [k]: cleanNum(e.target.value) })
  return (
    <>
      {has('weight') && (
        <Field label="Weight" suffix={units === 'metric' ? 'kg' : 'lb'} inputMode="decimal" autoComplete="off"
          value={b.weight} onChange={on('weight')} error={errs.weight} />
      )}
      {has('height') && (units === 'metric' ? (
        <Field label="Height" suffix="cm" inputMode="decimal" autoComplete="off" value={b.cm} onChange={on('cm')} error={errs.cm} />
      ) : (
        <div className="grid-2">
          <Field label="Height (feet)" suffix="ft" inputMode="numeric" autoComplete="off" value={b.ft} onChange={on('ft')} error={errs.ft} />
          <Field label="Inches" suffix="in" inputMode="decimal" autoComplete="off" value={b.inch} onChange={on('inch')} error={errs.inch} />
        </div>
      ))}
      {has('age') && (
        <Field label="Age" suffix="yrs" inputMode="numeric" autoComplete="off" value={b.age} onChange={on('age')} error={errs.age} />
      )}
      {has('sex') && (
        <div className="field">
          <span className="field-label">Sex</span>
          <Segmented label="Sex" value={b.sex} onChange={(v) => set({ sex: v })}
            options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
        </div>
      )}
    </>
  )
}

export function Measure({ units, label, value, onChange, error }) {
  return (
    <Field label={label} suffix={units === 'metric' ? 'cm' : 'in'} inputMode="decimal" autoComplete="off"
      value={value} onChange={(e) => onChange(cleanNum(e.target.value))} error={error} />
  )
}

export function Rows({ rows }) {
  return (
    <div>
      {rows.map(([k, val]) => <div className="kv" key={k}><span>{k}</span><strong>{val}</strong></div>)}
    </div>
  )
}

export function Notes({ items }) {
  return (
    <>
      {items.map((t) => <div className="note" key={t}><Info size={16} /><span>{t}</span></div>)}
    </>
  )
}
