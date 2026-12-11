const DATE = /^\d{4}-\d{2}-\d{2}$/
const isNum = (n) => typeof n === 'number' && Number.isFinite(n)

const ENUMS = {
  theme: ['light', 'dark', 'system'],
  accent: ['green', 'orange', 'teal', 'rose', 'amber'],
  fontScale: ['small', 'medium', 'large'],
  density: ['comfortable', 'compact'],
  radius: ['sharp', 'default', 'round'],
  reducedMotion: ['auto', 'on', 'off'],
  intensity: ['full', 'reduced'],
  units: ['metric', 'imperial'],
  activity: ['sedentary', 'light', 'moderate', 'active', 'very']
}
const BOOLS = ['haptics', 'navLabels']
const WIDGETS = ['bmi', 'goal', 'progress', 'tips']

// Keeps only known, valid settings from imported or restored data.
export function cleanSettings(s) {
  const out = {}
  if (!s || typeof s !== 'object') return out
  Object.keys(ENUMS).forEach((k) => { if (ENUMS[k].includes(s[k])) out[k] = s[k] })
  BOOLS.forEach((k) => { if (typeof s[k] === 'boolean') out[k] = s[k] })
  if (Array.isArray(s.widgets)) {
    const w = s.widgets.filter((x, i, a) => WIDGETS.includes(x) && a.indexOf(x) === i)
    WIDGETS.forEach((x) => { if (!w.includes(x)) w.push(x) })
    out.widgets = w
  }
  return out
}

function cleanReminder(r) {
  if (!r || typeof r !== 'object') return null
  return {
    enabled: r.enabled === true,
    freq: r.freq === 'weekly' ? 'weekly' : 'daily',
    day: Number.isInteger(r.day) && r.day >= 0 && r.day <= 6 ? r.day : 1,
    hour: Number.isInteger(r.hour) && r.hour >= 0 && r.hour <= 23 ? r.hour : 8,
    minute: [0, 15, 30, 45].includes(r.minute) ? r.minute : 0,
    note: typeof r.note === 'string' ? r.note.slice(0, 60) : '',
    notify: r.notify === true,
    lastShown: null
  }
}

export function download(name, text, type = 'text/plain') {
  const blob = new Blob([text], { type: type + ';charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export function buildExport(db, settings) {
  return JSON.stringify({ app: 'bmi-calculator', version: 1, exportedAt: new Date().toISOString(), settings, db }, null, 2)
}

function cell(v) {
  let s = String(v == null ? '' : v)
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

export function buildCsv(db) {
  const rows = [['Profile', 'Date', 'Weight (kg)', 'Height (cm)', 'BMI', 'Note']]
  db.profiles.forEach((p) => {
    [...p.entries]
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((e) => rows.push([p.name, e.date, e.weightKg, e.heightCm, Math.round(e.bmi * 10) / 10, e.note || '']))
  })
  return '\uFEFF' + rows.map((r) => r.map(cell).join(',')).join('\r\n')
}

export function parseImport(text) {
  if (typeof text !== 'string' || text.length > 5000000) return { ok: false, error: 'This file is too large or unreadable.' }
  let raw
  try { raw = JSON.parse(text) } catch { return { ok: false, error: 'This file is not valid JSON.' } }
  const db = raw && raw.db ? raw.db : raw
  if (!db || !Array.isArray(db.profiles) || db.profiles.length === 0) return { ok: false, error: 'No profiles were found in this file.' }

  let dropped = 0
  const profiles = db.profiles
    .filter((p) => p && typeof p === 'object')
    .slice(0, 20)
    .map((p) => {
      const entries = (Array.isArray(p.entries) ? p.entries : [])
        .filter((e) => {
          const good = e && typeof e.date === 'string' && DATE.test(e.date) &&
            isNum(e.weightKg) && e.weightKg >= 20 && e.weightKg <= 400 &&
            isNum(e.heightCm) && e.heightCm >= 90 && e.heightCm <= 250
          if (!good) dropped += 1
          return good
        })
        .map((e) => ({ ...e, note: typeof e.note === 'string' ? e.note.slice(0, 140) : '' }))
      const g = p.goal
      const goal = g && isNum(g.targetKg) && isNum(g.startKg)
        ? { targetKg: g.targetKg, startKg: g.startKg, deadline: typeof g.deadline === 'string' && DATE.test(g.deadline) ? g.deadline : null, targetBmi: isNum(g.targetBmi) ? g.targetBmi : null, createdAt: isNum(g.createdAt) ? g.createdAt : Date.now() }
        : null
      return {
        ...p,
        name: typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 20) : 'Profile',
        color: typeof p.color === 'string' && /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#16a34a',
        sex: p.sex === 'female' ? 'female' : 'male',
        entries,
        goal,
        reminder: cleanReminder(p.reminder)
      }
    })

  if (!profiles.length) return { ok: false, error: 'No valid profiles were found in this file.' }
  const count = profiles.reduce((n, p) => n + p.entries.length, 0)
  return {
    ok: true,
    db: { profiles, activeId: db.activeId },
    settings: raw.settings && typeof raw.settings === 'object' ? raw.settings : null,
    summary: { profiles: profiles.length, entries: count, dropped }
  }
}
