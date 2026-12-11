import { ftInToCm, lbToKg, parseNum } from './units.js'

export const calcBmi = (kg, cm) => { const m = cm / 100; return kg / (m * m) }
export const bmiPrime = (bmi) => bmi / 25
export const ponderalIndex = (kg, cm) => { const m = cm / 100; return kg / (m * m * m) }
export const gaugeFraction = (bmi) => Math.min(1, Math.max(0, (bmi - 12) / 30))

const CATS = {
  under: { key: 'under', tone: 'under', label: 'Underweight', text: 'Below the healthy range. A healthcare professional can help with nutrition and goals that suit you.' },
  normal: { key: 'normal', tone: 'normal', label: 'Normal', text: 'Within the healthy range for adults. Keep up balanced eating, regular activity and good sleep.' },
  over: { key: 'over', tone: 'over', label: 'Overweight', text: 'Above the healthy range. Small, steady changes in food and activity can make a difference.' },
  obese1: { key: 'obese1', tone: 'obese', label: 'Obese class I', text: 'Well above the healthy range. A healthcare professional can help you build a plan that fits you.' },
  obese2: { key: 'obese2', tone: 'obese', label: 'Obese class II', text: 'Well above the healthy range. Support from a healthcare professional is recommended.' },
  obese3: { key: 'obese3', tone: 'obese', label: 'Obese class III', text: 'Far above the healthy range. Please speak with a healthcare professional about next steps.' }
}

export function categoryOf(bmi) {
  const b = Math.round(bmi * 10) / 10
  const c = b < 18.5 ? CATS.under : b < 25 ? CATS.normal : b < 30 ? CATS.over : b < 35 ? CATS.obese1 : b < 40 ? CATS.obese2 : CATS.obese3
  return { ...c, color: `var(--bmi-${c.tone})` }
}

export function healthyRange(cm) {
  const m = cm / 100
  return { min: 18.5 * m * m, max: 24.9 * m * m }
}

export function weightDelta(kg, cm) {
  const r = healthyRange(cm)
  if (kg < r.min - 0.05) return { type: 'gain', kg: r.min - kg }
  if (kg > r.max + 0.05) return { type: 'lose', kg: kg - r.max }
  return { type: 'none', kg: 0 }
}

export function idealWeights(cm, sex) {
  const over = Math.max(0, cm / 2.54 - 60)
  const male = sex !== 'female'
  return [
    { name: 'Devine', kg: (male ? 50 : 45.5) + 2.3 * over },
    { name: 'Robinson', kg: (male ? 52 : 49) + (male ? 1.9 : 1.7) * over },
    { name: 'Miller', kg: (male ? 56.2 : 53.1) + (male ? 1.41 : 1.36) * over },
    { name: 'Hamwi', kg: (male ? 48 : 45.5) + (male ? 2.7 : 2.2) * over }
  ]
}

export function ageNotes({ age, sex }) {
  const out = []
  if (age != null && age < 18) {
    out.push('For children and teens, BMI is compared with growth percentiles for age and sex. The adult categories shown here do not apply, so please check with a pediatrician.')
  } else if (age != null && age >= 65) {
    out.push('For adults over 65, a slightly higher BMI can be acceptable. Discuss your numbers with your doctor.')
  } else if (age != null) {
    out.push('Adult BMI categories apply at your age.')
  }
  out.push('BMI does not measure body fat directly. Muscle mass, bone density and body shape are not considered.')
  out.push(sex === 'female'
    ? 'On average, women carry more body fat than men at the same BMI.'
    : 'On average, men carry more muscle mass than women at the same BMI.')
  out.push('This tool gives general information and is not medical advice.')
  return out
}

// Validates form input in display units. Returns metric values when valid.
export function validateInputs({ units, weight, cm, ft, inch, age }) {
  const errors = {}
  let kg = null
  let height = null
  let ageN = null

  const w = parseNum(weight)
  if (w == null) {
    errors.weight = 'Enter your weight'
  } else {
    const k = units === 'metric' ? w : lbToKg(w)
    if (k < 20 || k > 400) {
      errors.weight = units === 'metric' ? 'Weight must be between 20 and 400 kg' : 'Weight must be between 44 and 880 lb'
    } else {
      kg = k
    }
  }

  if (units === 'metric') {
    const c = parseNum(cm)
    if (c == null) errors.cm = 'Enter your height'
    else if (c < 90 || c > 250) errors.cm = 'Height must be between 90 and 250 cm'
    else height = c
  } else {
    const f = parseNum(ft)
    const i = parseNum(inch) == null ? 0 : parseNum(inch)
    if (f == null) errors.ft = 'Enter feet'
    else if (f < 3 || f > 8) errors.ft = 'Feet must be 3 to 8'
    if (i < 0 || i >= 12) errors.inch = 'Inches must be 0 to 11.9'
    if (!errors.ft && !errors.inch) height = ftInToCm(f, i)
  }

  if (String(age == null ? '' : age).trim() !== '') {
    const a = parseNum(age)
    if (a == null || a < 2 || a > 120) errors.age = 'Age must be between 2 and 120'
    else ageN = Math.round(a)
  }

  return { errors, kg, cm: height, age: ageN }
}
