const LB = 2.2046226218
const IN = 2.54

export const round = (n, d = 1) => { const p = 10 ** d; return Math.round(n * p) / p }
export const kgToLb = (kg) => kg * LB
export const lbToKg = (lb) => lb / LB
export const ftInToCm = (ft, inch = 0) => (ft * 12 + inch) * IN

export function cmToFtIn(cm) {
  const total = cm / IN
  let ft = Math.floor(total / 12)
  let inch = round(total - ft * 12, 1)
  if (inch >= 12) { ft += 1; inch = 0 }
  return { ft, inch }
}

export function parseNum(s) {
  if (s === '' || s == null) return null
  const n = Number(String(s).replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

export function cleanNum(s) {
  let v = String(s).replace(',', '.').replace(/[^0-9.]/g, '')
  const i = v.indexOf('.')
  if (i !== -1) v = v.slice(0, i + 1) + v.slice(i + 1).replace(/\./g, '')
  return v.slice(0, 6)
}

const nf = {}
export function num(n, d = 1) {
  if (!Number.isFinite(n)) return '--'
  if (!nf[d]) nf[d] = new Intl.NumberFormat(undefined, { maximumFractionDigits: d, minimumFractionDigits: 0 })
  return nf[d].format(n)
}

const ff = {}
export function fixed(n, d = 1) {
  if (!Number.isFinite(n)) return '--'
  if (!ff[d]) ff[d] = new Intl.NumberFormat(undefined, { maximumFractionDigits: d, minimumFractionDigits: d })
  return ff[d].format(n)
}

export function formatWeight(kg, units) {
  return units === 'metric' ? `${num(kg, 1)} kg` : `${num(kgToLb(kg), 1)} lb`
}

export function formatHeight(cm, units) {
  if (units === 'metric') return `${num(cm, 1)} cm`
  const { ft, inch } = cmToFtIn(cm)
  return `${ft} ft ${num(inch, 1)} in`
}

export function formatDelta(kg, units) {
  const v = units === 'metric' ? kg : kgToLb(kg)
  const s = v > 0.049 ? '+' : v < -0.049 ? '-' : ''
  return `${s}${num(Math.abs(v), 1)} ${units === 'metric' ? 'kg' : 'lb'}`
}
