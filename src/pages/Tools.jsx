import { useState } from 'react'
import { ArrowLeft, CalendarClock, ChevronRight, Droplets, Flame, Percent, Ruler } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import BodyComp from '../tools/BodyComp.jsx'
import Energy from '../tools/Energy.jsx'
import Water from '../tools/Water.jsx'
import Ratios from '../tools/Ratios.jsx'
import TargetDate from '../tools/TargetDate.jsx'

const TOOLS = [
  { id: 'body', title: 'Body composition', text: 'Body fat (BMI and US Navy) and lean body mass', icon: Percent, C: BodyComp },
  { id: 'energy', title: 'Energy and macros', text: 'BMR, daily calories, goal calories and macro split', icon: Flame, C: Energy },
  { id: 'water', title: 'Daily water', text: 'Recommended daily water intake', icon: Droplets, C: Water },
  { id: 'ratios', title: 'Body ratios', text: 'Waist-to-hip and waist-to-height ratio', icon: Ruler, C: Ratios },
  { id: 'target', title: 'Target date', text: 'When you could reach your goal weight', icon: CalendarClock, C: TargetDate }
]

export default function Tools() {
  const [id, setId] = useState(null)
  const tool = TOOLS.find((t) => t.id === id)

  if (tool) {
    const C = tool.C
    return (
      <div className="page">
        <header className="page-header">
          <div className="row">
            <button className="icon-btn" aria-label="Back to tools" onClick={() => setId(null)}><ArrowLeft size={22} /></button>
            <h1>{tool.title}</h1>
          </div>
        </header>
        <div key={tool.id} className="page-wrap"><C /></div>
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader title="Health tools" subtitle="Calculators that start from your saved profile." />
      <div className="stack stagger">
        {TOOLS.map((t) => {
          const I = t.icon
          return (
            <div key={t.id}>
              <button className="tool-item" onClick={() => setId(t.id)}>
                <span className="qi"><I size={20} /></span>
                <div>
                  <div className="h-sm">{t.title}</div>
                  <div className="muted small">{t.text}</div>
                </div>
                <ChevronRight className="chev" size={20} />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
