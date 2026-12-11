export const ACTIVITY = [
  { value: 'sedentary', label: 'Sedentary (little exercise)', factor: 1.2, water: 0 },
  { value: 'light', label: 'Light (1 to 3 days a week)', factor: 1.375, water: 0.25 },
  { value: 'moderate', label: 'Moderate (3 to 5 days a week)', factor: 1.55, water: 0.5 },
  { value: 'active', label: 'Active (6 to 7 days a week)', factor: 1.725, water: 0.75 },
  { value: 'very', label: 'Very active (hard training)', factor: 1.9, water: 1 }
]
export const activityOf = (v) => ACTIVITY.find((a) => a.value === v) || ACTIVITY[2]

// Mifflin-St Jeor
export const bmr = (kg, cm, age, sex) => 10 * kg + 6.25 * cm - 5 * age + (sex === 'female' ? -161 : 5)
export const tdee = (base, activity) => base * activityOf(activity).factor

export const GOALS = [
  { value: 'cut', label: 'Cut', mult: 0.8 },
  { value: 'maintain', label: 'Maintain', mult: 1 },
  { value: 'bulk', label: 'Bulk', mult: 1.1 }
]
export const goalCalories = (t, goal) => t * (GOALS.find((g) => g.value === goal) || GOALS[1]).mult

export const MACROS = [
  { value: 'balanced', label: 'Balanced (30P / 40C / 30F)', p: 0.3, c: 0.4, f: 0.3 },
  { value: 'lowcarb', label: 'Lower carb (35P / 25C / 40F)', p: 0.35, c: 0.25, f: 0.4 },
  { value: 'highprotein', label: 'High protein (40P / 35C / 25F)', p: 0.4, c: 0.35, f: 0.25 },
  { value: 'endurance', label: 'Endurance (20P / 55C / 25F)', p: 0.2, c: 0.55, f: 0.25 }
]
export function macroGrams(kcal, preset) {
  const m = MACROS.find((x) => x.value === preset) || MACROS[0]
  return { protein: (kcal * m.p) / 4, carbs: (kcal * m.c) / 4, fat: (kcal * m.f) / 9 }
}

// Deurenberg formula, adults only
export const bodyFatBmi = (bmi, age, sex) => 1.2 * bmi + 0.23 * age - 10.8 * (sex === 'male' ? 1 : 0) - 5.4

// US Navy method, all measurements in cm
export function bodyFatNavy({ sex, heightCm, waistCm, neckCm, hipCm }) {
  let v
  if (sex === 'female') {
    const x = waistCm + hipCm - neckCm
    if (!(x > 0)) return null
    v = 495 / (1.29579 - 0.35004 * Math.log10(x) + 0.221 * Math.log10(heightCm)) - 450
  } else {
    const x = waistCm - neckCm
    if (!(x > 0)) return null
    v = 495 / (1.0324 - 0.19077 * Math.log10(x) + 0.15456 * Math.log10(heightCm)) - 450
  }
  return Number.isFinite(v) && v > 1 && v < 70 ? v : null
}

export function bodyFatLabel(bf, sex) {
  const f = sex === 'female'
  if (bf < (f ? 14 : 6)) return { label: 'Essential fat', tone: 'under' }
  if (bf < (f ? 21 : 14)) return { label: 'Athletic', tone: 'normal' }
  if (bf < (f ? 25 : 18)) return { label: 'Fit', tone: 'normal' }
  if (bf < (f ? 32 : 25)) return { label: 'Average', tone: 'over' }
  return { label: 'Higher', tone: 'obese' }
}

// Boer formula
export const leanBoer = (kg, cm, sex) =>
  sex === 'female' ? 0.252 * kg + 0.473 * cm - 48.3 : 0.407 * kg + 0.267 * cm - 19.2

export const waterLiters = (kg, activity) => kg * 0.035 + activityOf(activity).water

export function whrCategory(r, sex) {
  const male = sex !== 'female'
  const low = male ? 0.9 : 0.8
  const high = male ? 1.0 : 0.85
  if (r < low) return { label: 'Low risk', tone: 'normal' }
  if (r < high) return { label: 'Moderate risk', tone: 'over' }
  return { label: 'High risk', tone: 'obese' }
}

export function whtrCategory(r) {
  if (r < 0.4) return { label: 'Very slim', tone: 'under' }
  if (r < 0.5) return { label: 'Healthy', tone: 'normal' }
  if (r < 0.6) return { label: 'Increased risk', tone: 'over' }
  return { label: 'High risk', tone: 'obese' }
}

export function estimateTarget(currentKg, goalKg, rateKg) {
  if (!(rateKg > 0)) return null
  const diff = goalKg - currentKg
  if (Math.abs(diff) < 0.05) return { type: 'none' }
  const weeks = Math.abs(diff) / rateKg
  return { type: diff < 0 ? 'lose' : 'gain', kg: Math.abs(diff), weeks, days: Math.ceil(weeks * 7) }
}
