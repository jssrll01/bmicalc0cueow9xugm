import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { read, write } from '../utils/storage.js'
import useMedia from '../hooks/useMedia.js'

export const DEFAULT_SETTINGS = {
  theme: 'system',
  accent: 'green',
  fontScale: 'medium',
  density: 'comfortable',
  radius: 'default',
  reducedMotion: 'auto',
  intensity: 'full',
  haptics: true,
  navLabels: true,
  units: 'metric',
  activity: 'moderate',
  onboarded: false,
  widgets: ['bmi', 'goal', 'progress', 'tips']
}

const Ctx = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...(read('settings', {}) || {}) }))
  const sysDark = useMedia('(prefers-color-scheme: dark)')
  const sysReduced = useMedia('(prefers-reduced-motion: reduce)')

  const theme = settings.theme === 'system' ? (sysDark ? 'dark' : 'light') : settings.theme
  const motion =
    settings.reducedMotion === 'on' || (settings.reducedMotion === 'auto' && sysReduced)
      ? 'none'
      : settings.intensity === 'reduced' ? 'reduced' : 'full'

  useEffect(() => {
    const r = document.documentElement
    r.dataset.theme = theme
    r.dataset.accent = settings.accent
    r.dataset.font = settings.fontScale
    r.dataset.density = settings.density
    r.dataset.radius = settings.radius
    r.dataset.motion = motion
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', getComputedStyle(r).getPropertyValue('--bg').trim() || '#f6f7f5')
  }, [theme, motion, settings.accent, settings.fontScale, settings.density, settings.radius])

  useEffect(() => { write('settings', settings) }, [settings])

  const update = useCallback((patch) => setSettings((s) => ({ ...s, ...patch })), [])
  const reset = useCallback(() => setSettings({ ...DEFAULT_SETTINGS }), [])
  const haptic = useCallback((ms = 10) => {
    if (settings.haptics && typeof navigator !== 'undefined' && navigator.vibrate) {
      try { navigator.vibrate(ms) } catch { /* ignore */ }
    }
  }, [settings.haptics])

  const value = useMemo(() => ({ settings, update, reset, haptic, theme, motion }), [settings, update, reset, haptic, theme, motion])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSettings() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useSettings must be used inside SettingsProvider')
  return v
}
