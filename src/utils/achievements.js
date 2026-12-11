import { ascending, goalProgress } from './stats.js'
import { addDaysISO } from './date.js'
import { categoryOf } from './bmi.js'

export function bestStreak(entries) {
  const days = [...new Set(entries.map((e) => e.date))].sort()
  let best = 0
  let run = 0
  let prev = null
  for (const d of days) {
    run = prev && addDaysISO(prev, 1) === d ? run + 1 : 1
    if (run > best) best = run
    prev = d
  }
  return best
}

export function buildBadges({ entries, goal }) {
  const asc = ascending(entries)
  const n = entries.length
  const best = bestStreak(entries)
  const first = asc[0]
  const last = asc[asc.length - 1]
  const lost = first && last ? Math.max(0, first.weightKg - last.weightKg) : 0
  const healthy = entries.some((e) => categoryOf(e.bmi).key === 'normal') ? 1 : 0
  const gp = goal && last ? goalProgress(goal, last.weightKg) : 0

  const list = [
    { id: 'first', icon: 'Sprout', title: 'First step', text: 'Save your first entry', cur: n, max: 1 },
    { id: 'ten', icon: 'Footprints', title: 'Getting started', text: 'Save 10 entries', cur: n, max: 10 },
    { id: 's3', icon: 'Flame', title: 'On a roll', text: 'Log 3 days in a row', cur: best, max: 3 },
    { id: 's7', icon: 'CalendarCheck', title: 'Full week', text: 'Log 7 days in a row', cur: best, max: 7 },
    { id: 's30', icon: 'Medal', title: 'Habit builder', text: 'Log 30 days in a row', cur: best, max: 30 },
    { id: 'healthy', icon: 'Heart', title: 'Healthy range', text: 'Log a normal BMI', cur: healthy, max: 1 },
    { id: 'd1', icon: 'TrendingDown', title: 'Down 1 kg', text: 'Lose 1 kg from your first entry', cur: lost, max: 1 },
    { id: 'd5', icon: 'Award', title: 'Down 5 kg', text: 'Lose 5 kg from your first entry', cur: lost, max: 5 },
    { id: 'goal', icon: 'Trophy', title: 'Goal reached', text: 'Reach your goal weight', cur: goal ? gp : 0, max: 1 }
  ]
  return list.map((b) => ({ ...b, earned: b.cur >= b.max - 0.0001, pct: Math.min(1, b.cur / b.max) }))
}
