import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Info, RotateCcw, Save, Scale, Share2 } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Field from '../components/Field.jsx'
import Button from '../components/Button.jsx'
import DatePicker from '../components/DatePicker.jsx'
import Gauge from '../components/Gauge.jsx'
import CountUp from '../components/CountUp.jsx'
import { Segmented } from '../components/Controls.jsx'
import { EmptyState } from '../components/StateViews.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { ageNotes, bmiPrime, calcBmi, categoryOf, healthyRange, idealWeights, ponderalIndex, validateInputs, weightDelta } from '../utils/bmi.js'
import { cleanNum, cmToFtIn, formatHeight, formatWeight, fixed, ftInToCm, kgToLb, lbToKg, parseNum, round } from '../utils/units.js'
import { todayISO } from '../utils/date.js'
import { shareResult } from '../utils/share.js'

const BLANK = { weight: '', cm: '', ft: '', inch: '', age: '', note: '' }

function initial(profile, last, units) {
  const o = { ...BLANK }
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

export default function Calculator() {
  const nav = useNavigate()
  const toast = useToast()
  const { settings, update } = useSettings()
  const { active, entries, addEntry, updateProfile } = useProfiles()
  const units = settings.units

  const [f, setF] = useState(() => initial(active, entries[0], units))
  const [sex, setSex] = useState(active.sex || 'male')
  const [date, setDate] = useState(todayISO())
  const [touched, setTouched] = useState({})
  const [attempted, setAttempted] = useState(false)
  const [saved, setSaved] = useState(false)
  const [sharing, setSharing] = useState(false)

  const v = useMemo(
    () => validateInputs({ units, weight: f.weight, cm: f.cm, ft: f.ft, inch: f.inch, age: f.age }),
    [units, f.weight, f.cm, f.ft, f.inch, f.age]
  )
  const { kg, cm } = v

  const res = useMemo(() => {
    if (kg == null || cm == null) return null
    const bmi = calcBmi(kg, cm)
    return {
      bmi,
      cat: categoryOf(bmi),
      range: healthyRange(cm),
      delta: weightDelta(kg, cm),
      prime: bmiPrime(bmi),
      ponderal: ponderalIndex(kg, cm),
      ideal: idealWeights(cm, sex)
    }
  }, [kg, cm, sex])

  const fmtW = (k) => formatWeight(k, units)
  const onNum = (key) => (e) => setF((s) => ({ ...s, [key]: cleanNum(e.target.value) }))
  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }))
  const show = (k) => (touched[k] || attempted ? v.errors[k] : undefined)

  const changeUnits = (u) => {
    if (u === units) return
    setF((s) => {
      const n = { ...s }
      const w = parseNum(s.weight)
      if (w != null) n.weight = String(round(u === 'imperial' ? kgToLb(w) : lbToKg(w), 1))
      if (u === 'imperial') {
        const c = parseNum(s.cm)
        if (c != null) { const { ft, inch } = cmToFtIn(c); n.ft = String(ft); n.inch = String(inch) }
      } else {
        const ft = parseNum(s.ft)
        const inch = parseNum(s.inch) || 0
        if (ft != null) n.cm = String(round(ftInToCm(ft, inch), 0))
      }
      return n
    })
    setTouched({})
    update({ units: u })
  }

  const reset = () => {
    setF({ ...BLANK })
    setTouched({})
    setAttempted(false)
    setDate(todayISO())
    setSaved(false)
  }

  const save = () => {
    setAttempted(true)
    if (kg == null || cm == null || v.errors.age) { toast.error('Please fix the highlighted fields'); return }
    if (date > todayISO()) { toast.error('Date cannot be in the future'); return }
    addEntry({ date, weightKg: round(kg, 2), heightCm: round(cm, 1), bmi: round(res.bmi, 2), note: f.note.trim().slice(0, 140) })
    updateProfile(active.id, { heightCm: round(cm, 1), sex, age: v.age })
    setSaved(true)
    setTimeout(() => setSaved(false), 1600)
    toast.success('Entry saved', { action: { label: 'View', onClick: () => nav('/history') } })
  }

  const share = async () => {
    if (!res) return
    setSharing(true)
    try {
      const r = await shareResult({
        bmi: res.bmi, label: res.cat.label, tone: res.cat.tone,
        weight: fmtW(kg), height: formatHeight(cm, units),
        range: `${fmtW(res.range.min)} to ${fmtW(res.range.max)}`
      })
      if (r === 'downloaded') toast.success('Image saved to your device')
    } catch {
      toast.error('Could not create the image')
    }
    setSharing(false)
  }

  const deltaText = !res ? '' : res.delta.type === 'none' ? 'None needed' : `${res.delta.type === 'gain' ? 'Gain' : 'Lose'} ${fmtW(res.delta.kg)}`

  return (
    <div className="page">
      <PageHeader title="Calculate" subtitle="Enter your measurements to see your BMI." />

      <section className="card stack">
        <Segmented label="Units" value={units} onChange={changeUnits} options={[{ value: 'metric', label: 'Metric' }, { value: 'imperial', label: 'Imperial' }]} />

        <Field label="Weight" suffix={units === 'metric' ? 'kg' : 'lb'} inputMode="decimal" autoComplete="off"
          placeholder={units === 'metric' ? '70' : '154'} value={f.weight} onChange={onNum('weight')} onBlur={() => touch('weight')} error={show('weight')} />

        {units === 'metric' ? (
          <Field label="Height" suffix="cm" inputMode="decimal" autoComplete="off" placeholder="170"
            value={f.cm} onChange={onNum('cm')} onBlur={() => touch('cm')} error={show('cm')} />
        ) : (
          <div className="grid-2">
            <Field label="Height (feet)" suffix="ft" inputMode="numeric" autoComplete="off" placeholder="5"
              value={f.ft} onChange={onNum('ft')} onBlur={() => touch('ft')} error={show('ft')} />
            <Field label="Inches" suffix="in" inputMode="decimal" autoComplete="off" placeholder="7"
              value={f.inch} onChange={onNum('inch')} onBlur={() => touch('inch')} error={show('inch')} />
          </div>
        )}

        <Field label="Age (optional)" suffix="yrs" inputMode="numeric" autoComplete="off" placeholder="30"
          value={f.age} onChange={onNum('age')} onBlur={() => touch('age')} error={show('age')} />

        <div className="field">
          <span className="field-label">Sex</span>
          <Segmented label="Sex" value={sex} onChange={setSex} options={[{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }]} />
        </div>

        <DatePicker label="Date" value={date} onChange={setDate} max={todayISO()} />

        <Field label="Note (optional)" maxLength={140} autoComplete="off" placeholder="For example after workout"
          value={f.note} onChange={(e) => setF((s) => ({ ...s, note: e.target.value }))} />

        <div className="grid-2">
          <Button variant="ghost" icon={RotateCcw} onClick={reset}>Reset</Button>
          <Button icon={Save} success={saved} onClick={save}>{saved ? 'Saved' : 'Save entry'}</Button>
        </div>
      </section>

      {res ? (
        <div className="stack stagger">
          <section className="card stack">
            <div className="row between">
              <h2 className="h-sm">Your result</h2>
              <button className="icon-btn" aria-label="Share result as image" disabled={sharing} onClick={share}><Share2 size={20} /></button>
            </div>
            <Gauge bmi={res.bmi} />
            <div className="gauge-read">
              <div className="big-num"><CountUp value={res.bmi} duration={500} /></div>
              <span className="chip" style={{ '--c': res.cat.color }}><i />{res.cat.label}</span>
            </div>
            <p className="muted" style={{ textAlign: 'center', fontSize: '0.92rem' }}>{res.cat.text}</p>
          </section>

          <section className="card stack">
            <h2 className="h-sm">Key numbers</h2>
            <div className="stats">
              <div className="stat wide"><small>Healthy weight range</small><strong>{fmtW(res.range.min)} to {fmtW(res.range.max)}</strong></div>
              <div className="stat wide"><small>To reach healthy range</small><strong>{deltaText}</strong></div>
              <div className="stat"><small>BMI Prime</small><strong>{fixed(res.prime, 2)}</strong></div>
              <div className="stat"><small>Ponderal Index</small><strong>{fixed(res.ponderal, 1)} kg/m³</strong></div>
            </div>
          </section>

          <section className="card stack">
            <h2 className="h-sm">Ideal weight estimates</h2>
            <div>
              {res.ideal.map((r) => (
                <div className="kv" key={r.name}><span>{r.name}</span><strong>{fmtW(r.kg)}</strong></div>
              ))}
            </div>
          </section>

          <section className="card stack">
            <h2 className="h-sm">Good to know</h2>
            {ageNotes({ age: v.age, sex }).map((t) => (
              <div className="note" key={t}><Info size={16} /><span>{t}</span></div>
            ))}
          </section>
        </div>
      ) : (
        <section className="card">
          <EmptyState icon={Scale} title="Your result appears here" text="Fill in weight and height to see your BMI, healthy range and more." />
        </section>
      )}
    </div>
  )
}
