import { useEffect, useState } from 'react'
import { ArrowRight, Calculator, ShieldCheck, TrendingUp } from 'lucide-react'
import Button from './Button.jsx'
import { Segmented } from './Controls.jsx'
import { useSettings } from '../context/SettingsContext.jsx'

const STEPS = [
  { icon: Calculator, title: 'Know your BMI', text: 'Enter your height and weight to see your BMI, healthy range and key numbers in seconds.' },
  { icon: TrendingUp, title: 'Track your progress', text: 'Save entries, follow your trend, set goals and earn milestones along the way.' },
  { icon: ShieldCheck, title: 'Private and offline', text: 'Everything stays on your device and works without a connection. Choose your units to begin.' }
]

export default function Onboarding() {
  const { settings, update } = useSettings()
  const [i, setI] = useState(0)

  useEffect(() => { if (!settings.onboarded) setI(0) }, [settings.onboarded])

  if (settings.onboarded) return null
  const s = STEPS[i]
  const Icon = s.icon
  const last = i === STEPS.length - 1
  const finish = () => update({ onboarded: true })

  return (
    <div className="onb" role="dialog" aria-modal="true" aria-label="Welcome">
      <div className="onb-top">
        <Button variant="ghost" onClick={finish}>Skip</Button>
      </div>
      <div className="onb-body" key={i}>
        <div className="onb-art"><Icon size={52} strokeWidth={1.8} /></div>
        <h1>{s.title}</h1>
        <p>{s.text}</p>
        {last && (
          <div style={{ width: '100%' }}>
            <Segmented label="Units" value={settings.units} onChange={(u) => update({ units: u })}
              options={[{ value: 'metric', label: 'Metric (kg, cm)' }, { value: 'imperial', label: 'Imperial (lb, ft)' }]} />
          </div>
        )}
      </div>
      <div className="onb-foot">
        <div className="dots" aria-hidden="true">
          {STEPS.map((_, n) => <i key={n} className={n === i ? 'on' : ''} />)}
        </div>
        <Button icon={last ? undefined : ArrowRight} autoFocus onClick={() => (last ? finish() : setI(i + 1))}>
          {last ? 'Get started' : 'Next'}
        </Button>
      </div>
    </div>
  )
}
