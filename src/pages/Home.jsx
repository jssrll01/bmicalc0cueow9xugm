import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calculator as CalcIcon, Flame, Lightbulb, Minus, Scale, Target, TrendingDown, TrendingUp, Wrench } from 'lucide-react'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { EmptyState } from '../components/StateViews.jsx'
import Gauge from '../components/Gauge.jsx'
import Ring from '../components/Ring.jsx'
import Sparkline from '../components/Sparkline.jsx'
import CountUp from '../components/CountUp.jsx'
import Typed from '../components/Typed.jsx'
import { Avatar } from '../components/Avatar.jsx'
import ProfileSwitcher from '../components/ProfileSwitcher.jsx'
import InstallCard from '../components/InstallCard.jsx'
import OfflineReady from '../components/OfflineReady.jsx'
import { categoryOf } from '../utils/bmi.js'
import { ascending, changeInfo, goalProgress, streakOf } from '../utils/stats.js'
import { daysBetween, formatDate, todayISO } from '../utils/date.js'
import { formatDelta, formatHeight, formatWeight } from '../utils/units.js'

const TIPS = [
  'Weigh yourself at the same time of day for consistent readings.',
  'A short walk after meals adds up over a week.',
  'Muscle weighs more than fat, so track how you feel as well as the scale.',
  'Log your weight weekly rather than reacting to daily swings.',
  'A regular sleep schedule helps keep appetite steady.',
  'Drink a glass of water before meals.',
  'Small, steady changes last longer than strict plans.',
  'Protein at each meal helps you feel full for longer.',
  'Pick an activity you enjoy so it is easy to repeat.',
  'Measure your waist as well as your weight for a fuller picture.'
]

function BmiWidget({ latest, units }) {
  if (!latest) {
    return (
      <section className="card">
        <EmptyState
          icon={Scale}
          title="No measurements yet"
          text="Add your weight and height to see your BMI."
          action={<Link to="/calculate" className="btn btn-primary">Add measurement</Link>}
        />
      </section>
    )
  }
  const cat = categoryOf(latest.bmi)
  return (
    <section className="card stack">
      <div className="row between">
        <h2 className="h-sm">Latest BMI</h2>
        <span className="muted small">{formatDate(latest.date)}</span>
      </div>
      <Gauge bmi={latest.bmi} />
      <div className="gauge-read">
        <div className="big-num"><CountUp value={latest.bmi} /></div>
        <span className="chip" style={{ '--c': cat.color }}><i />{cat.label}</span>
      </div>
      <div className="stats">
        <div className="stat"><small>Weight</small><strong>{formatWeight(latest.weightKg, units)}</strong></div>
        <div className="stat"><small>Height</small><strong>{formatHeight(latest.heightCm, units)}</strong></div>
      </div>
    </section>
  )
}

function GoalWidget({ goal, latest, units }) {
  if (!goal) {
    return (
      <section className="card row">
        <div className="qi"><Target size={20} /></div>
        <div style={{ flex: 1 }}>
          <div className="h-sm">Set a goal</div>
          <div className="muted small">Pick a target weight and a deadline.</div>
        </div>
        <Link to="/goals" className="btn btn-soft">Start</Link>
      </section>
    )
  }
  const p = goalProgress(goal, latest ? latest.weightKg : null)
  const left = goal.deadline ? daysBetween(todayISO(), goal.deadline) : null
  return (
    <section className="card row">
      <Ring value={p} size={88} stroke={9}><span>{Math.round(p * 100)}%</span></Ring>
      <div style={{ flex: 1 }}>
        <div className="h-sm">Goal: {formatWeight(goal.targetKg, units)}</div>
        <div className="muted small">
          {left == null ? 'No deadline set' : left >= 0 ? `${left} days left` : 'Deadline passed'}
        </div>
      </div>
      <Link to="/goals" className="btn btn-ghost">Open</Link>
    </section>
  )
}

function ProgressWidget({ entries, units }) {
  const info = useMemo(() => changeInfo(entries), [entries])
  const values = useMemo(() => ascending(entries).slice(-12).map((e) => e.weightKg), [entries])
  if (!info) {
    return (
      <section className="card row">
        <div className="qi"><TrendingDown size={20} /></div>
        <div style={{ flex: 1 }}>
          <div className="h-sm">Your trend</div>
          <div className="muted small">Add two measurements to see your progress.</div>
        </div>
      </section>
    )
  }
  const Icon = info.direction === 'up' ? TrendingUp : info.direction === 'down' ? TrendingDown : Minus
  return (
    <section className="card stack">
      <div className="row between">
        <h2 className="h-sm">Your trend</h2>
        <span className="chip"><Icon size={14} />{formatDelta(info.delta, units)}</span>
      </div>
      <Sparkline values={values} />
      <Link to="/progress" className="btn btn-ghost btn-block">See progress</Link>
    </section>
  )
}

function TipWidget() {
  const tip = TIPS[Math.floor(Date.now() / 86400000) % TIPS.length]
  return (
    <section className="card row">
      <div className="qi"><Lightbulb size={20} /></div>
      <div style={{ flex: 1 }}>
        <div className="h-sm">Tip of the day</div>
        <div className="muted small">{tip}</div>
      </div>
    </section>
  )
}

export default function Home() {
  const { settings } = useSettings()
  const { active, entries } = useProfiles()
  const [switcher, setSwitcher] = useState(false)
  const units = settings.units
  const latest = entries[0] || null
  const streak = useMemo(() => streakOf(entries), [entries])
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const widgets = {
    bmi: <BmiWidget latest={latest} units={units} />,
    goal: <GoalWidget goal={active.goal} latest={latest} units={units} />,
    progress: <ProgressWidget entries={entries} units={units} />,
    tips: <TipWidget />
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <div className="muted small">{greet}</div>
          <h1>{active.name}</h1>
          <p className="tagline"><Typed text="Measure, track and improve." /></p>
        </div>
        <button className="icon-btn" aria-label="Switch profile" onClick={() => setSwitcher(true)}>
          <Avatar icon={active.icon} color={active.color} size={40} />
        </button>
      </header>

      {(streak > 0 || true) && (
        <div className="row wrap">
          {streak > 0 && <span className="chip"><Flame size={14} />{streak} day streak</span>}
          <OfflineReady />
        </div>
      )}

      <div className="stack stagger">
        {settings.widgets.map((k) => (widgets[k] ? <div key={k}>{widgets[k]}</div> : null))}
        <div className="quick">
          <Link to="/calculate"><span className="qi"><CalcIcon size={20} /></span>Calculate</Link>
          <Link to="/tools"><span className="qi"><Wrench size={20} /></span>Tools</Link>
        </div>
        <InstallCard />
      </div>

      <ProfileSwitcher open={switcher} onClose={() => setSwitcher(false)} />
    </div>
  )
}
