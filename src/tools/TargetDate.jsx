import { useState } from 'react'
import { CalendarClock } from 'lucide-react'
import Field from '../components/Field.jsx'
import { Slider } from '../components/Controls.jsx'
import { EmptyState } from '../components/StateViews.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { estimateTarget } from '../utils/health.js'
import { addDaysISO, formatDate, todayISO } from '../utils/date.js'
import { cleanNum, fixed, formatWeight, kgToLb, lbToKg, num, parseNum, round } from '../utils/units.js'
import { Notes, Rows } from './kit.jsx'

export default function TargetDate() {
  const { settings } = useSettings()
  const { active, entries } = useProfiles()
  const metric = settings.units === 'metric'
  const disp = (kg) => String(round(metric ? kg : kgToLb(kg), 1))
  const [cur, setCur] = useState(() => (entries[0] ? disp(entries[0].weightKg) : ''))
  const [goal, setGoal] = useState(() => (active.goal ? disp(active.goal.targetKg) : ''))
  const [rate, setRate] = useState(metric ? 0.5 : 1)

  const toKg = (s) => { const n = parseNum(s); return n == null ? null : metric ? n : lbToKg(n) }
  const curKg = toKg(cur)
  const goalKg = toKg(goal)
  const bad = (s, k) => s !== '' && !(k >= 20 && k <= 400)
  const errC = bad(cur, curKg) ? 'Enter a realistic weight' : undefined
  const errG = bad(goal, goalKg) ? 'Enter a realistic weight' : undefined
  const rateKg = metric ? rate : lbToKg(rate)
  const est = curKg != null && goalKg != null && !errC && !errG ? estimateTarget(curKg, goalKg, rateKg) : null
  const fast = est && est.type !== 'none' && rateKg > curKg * 0.01
  const sfx = metric ? 'kg' : 'lb'

  return (
    <div className="stack">
      <section className="card stack">
        <Field label="Current weight" suffix={sfx} inputMode="decimal" autoComplete="off" value={cur} onChange={(e) => setCur(cleanNum(e.target.value))} error={errC} />
        <Field label="Goal weight" suffix={sfx} inputMode="decimal" autoComplete="off" value={goal} onChange={(e) => setGoal(cleanNum(e.target.value))} error={errG} />
        <Slider label="Weekly pace" value={rate} min={metric ? 0.1 : 0.2} max={metric ? 1.5 : 3} step={metric ? 0.05 : 0.1}
          onChange={setRate} format={(x) => `${fixed(x, metric ? 2 : 1)} ${sfx} per week`} />
      </section>

      {est ? (
        <section className="card stack">
          <h2 className="h-sm">Estimate</h2>
          {est.type === 'none' ? (
            <p className="muted">You are already at your goal weight.</p>
          ) : (
            <>
              <Rows rows={[
                [est.type === 'lose' ? 'To lose' : 'To gain', formatWeight(est.kg, settings.units)],
                ['Time needed', `${num(est.weeks, 1)} weeks`],
                ['Estimated date', formatDate(addDaysISO(todayISO(), est.days))]
              ]} />
              <Notes items={[
                ...(fast ? ['This pace is faster than 1 percent of your body weight per week, which is hard to sustain. Consider a gentler pace.'] : []),
                'Progress is rarely linear. Treat the date as a rough guide.'
              ]} />
            </>
          )}
        </section>
      ) : (
        <section className="card">
          <EmptyState icon={CalendarClock} title="Your estimate appears here" text="Enter your current and goal weight to see a target date." />
        </section>
      )}
    </div>
  )
}
