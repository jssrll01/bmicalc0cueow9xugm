import { Link } from 'react-router-dom'
import { Calculator, Settings as Cog, ShieldCheck, Target, TrendingUp, Users, Wrench } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import InstallCard from '../components/InstallCard.jsx'
import OfflineReady from '../components/OfflineReady.jsx'
import { Notes } from '../tools/kit.jsx'

const FEATURES = [
  [Calculator, 'BMI calculator', 'Metric and imperial units, healthy range, ideal weight and more.'],
  [TrendingUp, 'Progress tracking', 'History, charts, streaks and milestone badges.'],
  [Target, 'Goals and reminders', 'Target weight or BMI with a deadline and gentle reminders.'],
  [Wrench, 'Health tools', 'Body fat, calories, macros, water and body ratios.'],
  [Users, 'Profiles', 'Track family members separately on one device.']
]

const CATS = [
  ['Underweight', 'Below 18.5', 'under'],
  ['Normal', '18.5 to 24.9', 'normal'],
  ['Overweight', '25 to 29.9', 'over'],
  ['Obese class I', '30 to 34.9', 'obese'],
  ['Obese class II', '35 to 39.9', 'obese'],
  ['Obese class III', '40 and above', 'obese']
]

export default function About() {
  return (
    <div className="page">
      <PageHeader title="About" subtitle="BMI Calculator, version 1.0.0" />

      <div className="stack stagger">
        <div>
          <section className="card stack">
            <div className="row"><span className="qi"><ShieldCheck size={20} /></span><h2 className="h-sm">Private and offline</h2></div>
            <p className="muted">All your data is stored on this device only. Nothing is sent to a server, and the app keeps working without a connection.</p>
            <div className="row wrap"><OfflineReady /></div>
          </section>
        </div>

        <div>
          <section className="card stack">
            <h2 className="h-sm">What you can do</h2>
            {FEATURES.map(([I, t, d]) => (
              <div className="row" key={t}>
                <span className="qi"><I size={20} /></span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{t}</div>
                  <div className="muted small">{d}</div>
                </div>
              </div>
            ))}
          </section>
        </div>

        <div>
          <section className="card stack">
            <h2 className="h-sm">BMI categories (adults)</h2>
            <div>
              {CATS.map(([n, r, tone]) => (
                <div className="kv" key={n}>
                  <span className="chip" style={{ '--c': `var(--bmi-${tone})` }}><i />{n}</span>
                  <strong>{r}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div>
          <section className="card stack">
            <h2 className="h-sm">Good to know</h2>
            <Notes items={[
              'BMI is a screening tool. It does not measure body fat, muscle or overall health.',
              'This app gives general information and is not medical advice. Talk to a healthcare professional about your health.'
            ]} />
          </section>
        </div>

        <InstallCard />
        <Link to="/settings" className="btn btn-ghost btn-block"><Cog size={18} />Open settings</Link>
      </div>
    </div>
  )
}
