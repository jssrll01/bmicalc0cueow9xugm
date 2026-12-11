import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, CalendarCheck, Flame, Footprints, Heart, Lock, Medal, Minus, Sprout, TrendingDown, TrendingUp, Trophy } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Chart from '../components/Chart.jsx'
import CountUp from '../components/CountUp.jsx'
import { Segmented } from '../components/Controls.jsx'
import { EmptyState } from '../components/StateViews.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { ascending, streakOf } from '../utils/stats.js'
import { bestStreak, buildBadges } from '../utils/achievements.js'
import { addDaysISO, parseISO, todayISO } from '../utils/date.js'
import { formatDelta, formatWeight, kgToLb, round } from '../utils/units.js'

const ICONS = { Sprout, Footprints, Flame, CalendarCheck, Medal, Heart, TrendingDown, Award, Trophy }
const RANGES = [{ value: 'week', label: '7 days' }, { value: 'month', label: '30 days' }, { value: 'all', label: 'All time' }]
const DOWS = (() => {
  const f = new Intl.DateTimeFormat(undefined, { weekday: 'narrow' })
  return [0, 1, 2, 3, 4, 5, 6].map((i) => f.format(new Date(2023, 0, 1 + i)))
})()

export default function Progress() {
  const { settings } = useSettings()
  const { entries, active } = useProfiles()
  const units = settings.units
  const [range, setRange] = useState('month')
  const today = todayISO()

  const asc = useMemo(() => ascending(entries), [entries])
  const ranged = useMemo(() => {
    if (range === 'all') return asc
    const from = addDaysISO(today, range === 'week' ? -6 : -29)
    return asc.filter((e) => e.date >= from)
  }, [asc, range, today])

  const points = useMemo(
    () => ranged.map((e) => ({ date: e.date, value: round(units === 'metric' ? e.weightKg : kgToLb(e.weightKg), 1) })),
    [ranged, units]
  )

  const sum = useMemo(() => {
    if (!ranged.length) return null
    const ws = ranged.map((e) => e.weightKg)
    return {
      n: ranged.length,
      avg: ws.reduce((a, b) => a + b, 0) / ws.length,
      min: Math.min(...ws),
      max: Math.max(...ws),
      delta: ranged.length > 1 ? ranged[ranged.length - 1].weightKg - ranged[0].weightKg : null
    }
  }, [ranged])

  const streak = useMemo(() => streakOf(entries), [entries])
  const best = useMemo(() => bestStreak(entries), [entries])
  const badges = useMemo(() => buildBadges({ entries, goal: active.goal }), [entries, active.goal])
  const earned = badges.filter((b) => b.earned).length

  const cal = useMemo(() => {
    const dow = parseISO(today).getDay()
    const start = addDaysISO(today, -(dow + 28))
    const days = new Set(entries.map((e) => e.date))
    return Array.from({ length: 35 }, (_, i) => {
      const d = addDaysISO(start, i)
      return { d, n: parseISO(d).getDate(), on: days.has(d), future: d > today, today: d === today }
    })
  }, [entries, today])

  const dir = sum && sum.delta != null ? (Math.abs(sum.delta) < 0.05 ? 'flat' : sum.delta > 0 ? 'up' : 'down') : null
  const TrendIcon = dir === 'up' ? TrendingUp : dir === 'down' ? TrendingDown : Minus

  return (
    <div className="page">
      <PageHeader title="Progress" subtitle={`Weight trend for ${active.name}`} action={<Link to="/goals" className="btn btn-ghost">Goals</Link>} />

      {entries.length === 0 ? (
        <section className="card">
          <EmptyState icon={TrendingUp} title="Nothing to chart yet" text="Save a few measurements and your trend will appear here."
            action={<Link to="/calculate" className="btn btn-primary">Add measurement</Link>} />
        </section>
      ) : (
        <div className="stack stagger">
          <div>
            <section className="card stack">
              <Segmented label="Range" value={range} onChange={setRange} options={RANGES} />
              {points.length >= 2 ? (
                <Chart key={range + units} points={points} unit={units === 'metric' ? 'kg' : 'lb'} />
              ) : (
                <EmptyState icon={TrendingUp} title="Not enough entries" text="Add at least two entries in this range to draw a line." />
              )}
            </section>
          </div>

          {sum && (
            <div>
              <section className="card stack">
                <div className="row between">
                  <h2 className="h-sm">Summary</h2>
                  {dir && <span className="chip"><TrendIcon size={14} />{dir === 'flat' ? 'Steady' : dir === 'up' ? 'Trending up' : 'Trending down'}</span>}
                </div>
                <div className="stats">
                  <div className="stat"><small>Total change</small><strong>{sum.delta == null ? '--' : formatDelta(sum.delta, units)}</strong></div>
                  <div className="stat"><small>Average</small><strong>{formatWeight(sum.avg, units)}</strong></div>
                  <div className="stat"><small>Lowest</small><strong>{formatWeight(sum.min, units)}</strong></div>
                  <div className="stat"><small>Highest</small><strong>{formatWeight(sum.max, units)}</strong></div>
                </div>
                <p className="muted small">{sum.n === 1 ? '1 entry' : `${sum.n} entries`} in this range</p>
              </section>
            </div>
          )}

          <div>
            <section className="card stack">
              <div className="row">
                <span className="qi"><Flame size={20} /></span>
                <div style={{ flex: 1 }}>
                  <div className="h-sm"><CountUp value={streak} decimals={0} /> day streak</div>
                  <div className="muted small">Best streak: {best} {best === 1 ? 'day' : 'days'}</div>
                </div>
              </div>
              <div className="cal" role="grid" aria-label="Consistency calendar, last five weeks">
                {DOWS.map((d, i) => <span key={i} className="cal-dow">{d}</span>)}
                {cal.map((c) => (
                  <span key={c.d} role="gridcell" aria-label={`${c.d}${c.on ? ', logged' : ''}`}
                    className={`cal-day${c.on ? ' on' : ''}${c.today ? ' today' : ''}${c.future ? ' future' : ''}`}>{c.n}</span>
                ))}
              </div>
            </section>
          </div>

          <div>
            <section className="card stack">
              <div className="row between">
                <h2 className="h-sm">Milestones and badges</h2>
                <span className="muted small">{earned} of {badges.length}</span>
              </div>
              <div className="badges">
                {badges.map((b) => {
                  const I = ICONS[b.icon]
                  return (
                    <div key={b.id} className={`badge${b.earned ? ' earned' : ''}`}>
                      <span className="b-ico">{b.earned ? <I size={22} /> : <Lock size={18} />}</span>
                      <b>{b.title}</b>
                      <small>{b.text}</small>
                      {!b.earned && <div className="bar" style={{ '--p': b.pct }}><i /></div>}
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
