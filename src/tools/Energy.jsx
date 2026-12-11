import { useMemo, useState } from 'react'
import { Flame } from 'lucide-react'
import Dropdown from '../components/Dropdown.jsx'
import { Segmented } from '../components/Controls.jsx'
import { EmptyState } from '../components/StateViews.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { ACTIVITY, GOALS, MACROS, bmr, goalCalories, macroGrams, tdee } from '../utils/health.js'
import { num } from '../utils/units.js'
import { BodyFields, Notes, Rows, initialBody, validateBody, visibleErrors } from './kit.jsx'

export default function Energy() {
  const { settings } = useSettings()
  const { active, entries } = useProfiles()
  const units = settings.units
  const [b, setB] = useState(() => initialBody(active, entries[0], units))
  const [act, setAct] = useState(settings.activity)
  const [goal, setGoal] = useState('maintain')
  const [mac, setMac] = useState('balanced')
  const set = (p) => setB((s) => ({ ...s, ...p }))

  const v = validateBody(units, b)
  const errs = visibleErrors(v.errors, b)
  const ready = v.kg != null && v.cm != null && v.age != null

  const r = useMemo(() => {
    if (!ready) return null
    const base = bmr(v.kg, v.cm, v.age, b.sex)
    const t = tdee(base, act)
    const target = goalCalories(t, goal)
    return { base, t, target, m: macroGrams(target, mac) }
  }, [ready, v.kg, v.cm, v.age, b.sex, act, goal, mac])

  const notes = ['Estimates use the Mifflin-St Jeor equation. Real needs vary from person to person.']
  if (v.age != null && v.age < 18) notes.unshift('These formulas are designed for adults. Please ask a pediatrician about needs for teens and children.')
  if (r && r.target < r.base) notes.unshift('A target below your BMR is not recommended without guidance from a healthcare professional.')

  return (
    <div className="stack">
      <section className="card stack">
        <BodyFields units={units} b={b} set={set} errs={errs} fields={['weight', 'height', 'age', 'sex']} />
        <Dropdown label="Activity level" value={act} options={ACTIVITY} onChange={setAct} />
        <div className="field">
          <span className="field-label">Goal</span>
          <Segmented label="Goal" value={goal} onChange={setGoal} options={GOALS.map((g) => ({ value: g.value, label: g.label }))} />
        </div>
        <Dropdown label="Macro split" value={mac} options={MACROS} onChange={setMac} />
      </section>

      {r ? (
        <section className="card stack">
          <h2 className="h-sm">Your daily energy</h2>
          <Rows rows={[
            ['BMR (at rest)', `${num(r.base, 0)} kcal`],
            ['Maintenance (TDEE)', `${num(r.t, 0)} kcal`],
            [`Target for ${goal === 'cut' ? 'cutting' : goal === 'bulk' ? 'bulking' : 'maintaining'}`, `${num(r.target, 0)} kcal`]
          ]} />
          <div className="stats">
            <div className="stat"><small>Protein</small><strong>{num(r.m.protein, 0)} g</strong></div>
            <div className="stat"><small>Carbs</small><strong>{num(r.m.carbs, 0)} g</strong></div>
            <div className="stat wide"><small>Fat</small><strong>{num(r.m.fat, 0)} g</strong></div>
          </div>
          <Notes items={notes} />
        </section>
      ) : (
        <section className="card">
          <EmptyState icon={Flame} title="Your results appear here" text="Fill in weight, height and age to see calories and macros." />
        </section>
      )}
    </div>
  )
}
