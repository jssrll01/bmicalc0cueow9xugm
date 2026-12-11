import { NavLink, useLocation } from 'react-router-dom'
import { navRoutes } from '../routes.jsx'
import { useSettings } from '../context/SettingsContext.jsx'

export default function BottomNav() {
  const { pathname } = useLocation()
  const { settings, haptic } = useSettings()
  const idx = navRoutes.findIndex((r) => (r.path === '/' ? pathname === '/' : pathname.startsWith(r.path)))

  return (
    <nav className="bnav" aria-label="Main navigation">
      <div className="bnav-inner">
        <div className="bnav-ind" style={{ transform: `translate3d(${Math.max(idx, 0) * 100}%,0,0)`, opacity: idx < 0 ? 0 : 1 }} />
        {navRoutes.map((r) => {
          const Icon = r.icon
          return (
            <NavLink key={r.path} to={r.path} end={r.path === '/'} onClick={() => haptic(6)} aria-label={r.label}>
              <Icon size={22} strokeWidth={2.2} />
              {settings.navLabels && <span>{r.label}</span>}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
