const pad = (n) => String(n).padStart(2, '0')
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const todayISO = () => toISO(new Date())
export const parseISO = (s) => new Date(s + 'T00:00:00')

let df
export function formatDate(s) {
  if (!df) df = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
  const d = parseISO(s)
  return Number.isNaN(d.getTime()) ? s : df.format(d)
}

export function addDaysISO(s, n) {
  const d = parseISO(s)
  d.setDate(d.getDate() + n)
  return toISO(d)
}

export const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000)
