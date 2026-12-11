import { Bike, Dumbbell, Flame, Footprints, Heart, Leaf, Trophy, User } from 'lucide-react'

export const AVATAR_ICONS = { user: User, heart: Heart, dumbbell: Dumbbell, bike: Bike, footprints: Footprints, trophy: Trophy, flame: Flame, leaf: Leaf }
export const AVATAR_COLORS = ['#16a34a', '#ea580c', '#0d9488', '#e11d48', '#b45309', '#475569']

export function Avatar({ icon = 'user', color, size = 44 }) {
  const I = AVATAR_ICONS[icon] || User
  return (
    <span className="avatar" style={{ '--av': color || undefined, width: size, height: size }}>
      <I size={Math.round(size * 0.5)} />
    </span>
  )
}

export function AvatarPicker({ icon, color, onChange }) {
  return (
    <div className="stack" style={{ gap: 'var(--sp-3)' }}>
      <div className="pick-grid" role="radiogroup" aria-label="Avatar icon">
        {Object.keys(AVATAR_ICONS).map((k) => {
          const I = AVATAR_ICONS[k]
          return (
            <button key={k} type="button" className="pick" role="radio" aria-checked={icon === k} aria-label={k} onClick={() => onChange({ icon: k, color })}>
              <I size={20} />
            </button>
          )
        })}
      </div>
      <div className="pick-grid" role="radiogroup" aria-label="Avatar color">
        {AVATAR_COLORS.map((c) => (
          <button key={c} type="button" className="pick swatch" role="radio" aria-checked={color === c} aria-label={c} style={{ '--sw': c }} onClick={() => onChange({ icon, color: c })} />
        ))}
      </div>
    </div>
  )
}
