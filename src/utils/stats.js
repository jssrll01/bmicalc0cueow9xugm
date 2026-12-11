import { addDaysISO, todayISO } from './date.js'

export function ascending(entries) {
  return [...entries].sort((a, b) => a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0))
}

export function streakOf(entries) {
  const days = new Set(entries.map((e) => e.date))
  let cur = todayISO()
  if (!days.has(cur)) cur = addDaysISO(cur, -1)
  let n = 0
  while (days.has(cur) && n < 4000) { n += 1; cur = addDaysISO(cur, -1) }
  return n
}

export function changeInfo(entries) {
  if (entries.length < 2) return null
  const a = ascending(entries)
  const first = a[0]
  const last = a[a.length - 1]
  const delta = last.weightKg - first.weightKg
  const avg = a.reduce((s, e) => s + e.weightKg, 0) / a.length
  return { first, last, delta, avg, direction: Math.abs(delta) < 0.05 ? 'flat' : delta > 0 ? 'up' : 'down' }
}

// goal shape: { targetKg, startKg, deadline, targetBmi }
export function goalProgress(goal, currentKg) {
  if (!goal || currentKg == null || !Number.isFinite(goal.startKg) || !Number.isFinite(goal.targetKg)) return 0
  const total = goal.startKg - goal.targetKg
  if (Math.abs(total) < 0.05) return 1
  return Math.min(1, Math.max(0, (goal.startKg - currentKg) / total))
}
