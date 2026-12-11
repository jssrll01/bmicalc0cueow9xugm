import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Scale, Target, Trash2 } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Field from '../components/Field.jsx'
import Button from '../components/Button.jsx'
import Modal from '../components/Modal.jsx'
import Ring from '../components/Ring.jsx'
import DatePicker from '../components/DatePicker.jsx'
import ReminderCard from '../components/ReminderCard.jsx'
import { Segmented } from '../components/Controls.jsx'
import { EmptyState, SuccessState } from '../components/StateViews.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { calcBmi } from '../utils/bmi.js'
import { goalProgress } from '../utils/stats.js'
import { addDaysISO, daysBetween, formatDate, todayISO } from '../utils/date.js'
import { cleanNum, fixed, formatWeight, kgToLb, lbToKg, num, parseNum, round } from '../utils/units.js'

const pad = (n) => String(n).padStart(2, '0')
const isoOfMs = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }

function GoalForm({ goal, latest, heightCm, units, onDone, onCancel }) {
  const metric = units === 'metric'
  const toast = useToast()
  const { setGoal } = useProfiles()
  const [mode, setMode] = useState('weight')
  const [w, setW] = useState(goal ? String(round(metric ? goal.targetKg : kgToLb(goal.targetKg), 1)) : '')
  const [bm, setBm] = useState(goal && goal.targetBmi ? String(round(goal.targetBmi, 1)) : '')
  const [deadline, setDeadline] = useState(goal && goal.deadline ? goal.deadline : '')
  const [tried, setTried] = useState(false)
  const startKg = goal ? goal.startKg : latest.weightKg

  let targetKg = null
  let err = null
  if (mode === 'weight') {
    const n = parseNum(w)
    if (n == null) err = 'Enter a target weight'
    else {
      const k = metric ? n : lbToKg(n)
      if (k < 20 || k > 400) err = 'Enter a realistic target weight'
      else targetKg = k
    }
  } else {
    const n = parseNum(bm)
    if (n == null) err = 'Enter a target BMI'
    else if (n < 14 || n > 40) err = 'Target BMI must be between 14 and 40'
    else if (!heightCm) err = 'Height is needed. Save a measurement first.'
    else targetKg = n * (heightCm / 100) ** 2
  }
  if (!err && targetKg != null && Math.abs(targetKg - startKg) < 0.1) err = 'The target must differ from your starting weight'
  const dlErr = deadline && deadline <= todayISO() ? 'Pick a date after today' : null

  const save = () => {
    setTried(true)
    if (err || dlErr || targetKg == null) return
    setGoal({
      targetKg: round(targetKg, 2),
      startKg,
      deadline: deadline || null,
      targetBmi: heightCm ? round(calcBmi(targetKg, heightCm), 1) : null,
      createdAt: goal ? goal.createdAt : Date.now()
    })
    toast.success(goal ? 'Goal updated' : 'Goal saved')
    onDone()
  }

  return (
    <section className="card stack">
      <h2 className="h-sm">{goal ? 'Edit goal' : 'Set a goal'}</h2>
      <Segmented label="Target type" value={mode} onChange={(m) => { setMode(m); setTried(false) }}
        options={[{ value: 'weight', label: 'Target weight' }, { value: 'bmi', label: 'Target BMI' }]} />
      {mode === 'weight' ? (
        <Field label="Target weight" suffix={metric ? 'kg' : 'lb'} inputMode="decimal" autoComplete="off" value={w}
          onChange={(e) => setW(cleanNum(e.target.value))} error={tried ? err : undefined} />
      ) : (
        <Field label="Target BMI" inputMode="decimal" autoComplete="off" value={bm}
          onChange={(e) => setBm(cleanNum(e.target.value))} error={tried ? err : undefined} />
      )}
      {targetKg != null && !err && (
        <p className="muted small">
          {mode === 'bmi' ? `That is about ${formatWeight(targetKg, units)} at your height.` : heightCm ? `Target BMI: ${fixed(calcBmi(targetKg, heightCm), 1)}` : ''}
        </p>
      )}
      <DatePicker label="Deadline (optional)" value={deadline} onChange={setDeadline} min={addDaysISO(todayISO(), 1)} />
      {dlErr && tried && <span className="field-error">{dlErr}</span>}
      {deadline && <Button variant="ghost" onClick={() => setDeadline('')}>Clear deadline</Button>}
      <div className="grid-2">
        {onCancel ? <Button variant="ghost" onClick={onCancel}>Cancel</Button> : <span />}
        <Button icon={Target} onClick={save}>Save goal</Button>
      </div>
    </section>
  )
}

function GoalView({ goal, latest, units, onEdit, onDelete, onNew }) {
  const p = goalProgress(goal, latest.weightKg)
  const reached = p >= 0.999
  const left = goal.deadline ? daysBetween(todayISO(), goal.deadline) : null
  const remKg = Math.abs(latest.weightKg - goal.targetKg)
  const perWeek = !reached && left != null && left > 0 ? remKg / (left / 7) : null

  let status = { label: 'In progress', c: 'var(--accent)' }
  if (reached) status = { label: 'Goal reached', c: 'var(--success)' }
  else if (left != null && left < 0) status = { label: 'Deadline passed', c: 'var(--warn)' }
  else if (goal.deadline) {
    const total = daysBetween(isoOfMs(goal.createdAt || Date.now()), goal.deadline)
    const done = daysBetween(isoOfMs(goal.createdAt || Date.now()), todayISO())
    const expected = total <= 0 ? 1 : Math.min(1, Math.max(0, done / total))
    status = p + 0.1 >= expected ? { label: 'On track', c: 'var(--accent)' } : { label: 'Behind schedule', c: 'var(--warn)' }
  }

  return (
    <section className="card stack">
      {reached ? (
        <SuccessState title="Goal reached" text="Great work. You hit your target weight."
          action={<Button variant="soft" onClick={onNew}>Set a new goal</Button>} />
      ) : (
        <div className="row" style={{ justifyContent: 'center', flexDirection: 'column', gap: 'var(--sp-3)' }}>
          <Ring value={p} size={148} stroke={12}><span style={{ fontSize: '2rem' }}>{Math.round(p * 100)}%</span></Ring>
          <span className="chip" style={{ '--c': status.c }}><i />{status.label}</span>
        </div>
      )}
      <div className="stats">
        <div className="stat"><small>Start</small><strong>{formatWeight(goal.startKg, units)}</strong></div>
        <div className="stat"><small>Current</small><strong>{formatWeight(latest.weightKg, units)}</strong></div>
        <div className="stat"><small>Target</small><strong>{formatWeight(goal.targetKg, units)}</strong></div>
        <div className="stat"><small>Remaining</small><strong>{reached ? 'None' : formatWeight(remKg, units)}</strong></div>
        <div className="stat"><small>Deadline</small><strong>{goal.deadline ? formatDate(goal.deadline) : 'None'}</strong></div>
        <div className="stat"><small>{left == null ? 'Days left' : left >= 0 ? 'Days left' : 'Days overdue'}</small><strong>{left == null ? '--' : Math.abs(left)}</strong></div>
        {perWeek != null && (
          <div className="stat wide"><small>Pace needed</small><strong>{formatWeight(perWeek, units)} per week</strong></div>
        )}
        {goal.targetBmi && <div className="stat wide"><small>Target BMI</small><strong>{num(goal.targetBmi, 1)}</strong></div>}
      </div>
      <div className="grid-2">
        <Button variant="ghost" icon={Pencil} onClick={onEdit}>Edit</Button>
        <Button variant="ghost" icon={Trash2} onClick={onDelete}>Delete</Button>
      </div>
    </section>
  )
}

export default function Goals() {
  const { settings } = useSettings()
  const { active, entries, setGoal } = useProfiles()
  const toast = useToast()
  const units = settings.units
  const latest = entries[0] || null
  const goal = active.goal
  const heightCm = active.heightCm || (latest ? latest.heightCm : null)
  const [editing, setEditing] = useState(false)
  const [delOpen, setDelOpen] = useState(false)

  const confirmDelete = () => {
    const old = goal
    setGoal(null)
    setDelOpen(false)
    setEditing(false)
    toast.info('Goal deleted', { action: { label: 'Undo', onClick: () => setGoal(old) } })
  }

  return (
    <div className="page">
      <PageHeader title="Goals" subtitle="Set a target and watch your progress." />

      {!latest ? (
        <section className="card">
          <EmptyState icon={Scale} title="Add a measurement first" text="Your goal starts from your current weight."
            action={<Link to="/calculate" className="btn btn-primary">Add measurement</Link>} />
        </section>
      ) : goal && !editing ? (
        <GoalView goal={goal} latest={latest} units={units} onEdit={() => setEditing(true)} onDelete={() => setDelOpen(true)} onNew={() => setGoal(null)} />
      ) : (
        <GoalForm key={goal ? 'edit' : 'new'} goal={goal} latest={latest} heightCm={heightCm} units={units}
          onDone={() => setEditing(false)} onCancel={goal ? () => setEditing(false) : null} />
      )}

      <ReminderCard key={active.id} />

      <Modal open={delOpen} onClose={() => setDelOpen(false)} title="Delete goal"
        footer={<><Button variant="ghost" onClick={() => setDelOpen(false)}>Cancel</Button><Button variant="danger" icon={Trash2} onClick={confirmDelete}>Delete</Button></>}>
        <p className="muted">Delete your current goal? You can undo this right after.</p>
      </Modal>
    </div>
  )
}
