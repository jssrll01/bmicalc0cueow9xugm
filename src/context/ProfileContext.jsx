import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { read, write } from '../utils/storage.js'
import { calcBmi } from '../utils/bmi.js'

const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)

const makeProfile = (over = {}) => ({
  id: uid(), name: 'Me', icon: 'user', color: '#16a34a', sex: 'male', age: null, heightCm: null,
  entries: [], goal: null, reminder: null, createdAt: Date.now(), ...over
})

const validEntry = (e) => e && typeof e.date === 'string' && Number.isFinite(e.weightKg) && Number.isFinite(e.heightCm)

export function sanitize(raw) {
  if (!raw || !Array.isArray(raw.profiles) || raw.profiles.length === 0) {
    const p = makeProfile()
    return { profiles: [p], activeId: p.id }
  }
  const profiles = raw.profiles.map((p) => {
    const base = { ...makeProfile(), ...p }
    base.entries = (Array.isArray(p.entries) ? p.entries : []).filter(validEntry).map((e) => ({
      ...e,
      id: e.id || uid(),
      note: e.note || '',
      bmi: Number.isFinite(e.bmi) ? e.bmi : calcBmi(e.weightKg, e.heightCm)
    }))
    return base
  })
  const activeId = profiles.some((p) => p.id === raw.activeId) ? raw.activeId : profiles[0].id
  return { profiles, activeId }
}

const Ctx = createContext(null)

export function ProfileProvider({ children }) {
  const [db, setDb] = useState(() => sanitize(read('db', null)))
  const [storageOk, setStorageOk] = useState(true)

  useEffect(() => { setStorageOk(write('db', db)) }, [db])

  const active = db.profiles.find((p) => p.id === db.activeId) || db.profiles[0]

  const entries = useMemo(
    () => [...active.entries].sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0)),
    [active.entries]
  )

  const patchActive = useCallback((fn) => {
    setDb((d) => ({ ...d, profiles: d.profiles.map((p) => (p.id === d.activeId ? fn(p) : p)) }))
  }, [])

  const setActive = useCallback((id) => setDb((d) => (d.profiles.some((p) => p.id === id) ? { ...d, activeId: id } : d)), [])

  const addProfile = useCallback((data) => {
    const p = makeProfile(data)
    setDb((d) => ({ profiles: [...d.profiles, p], activeId: p.id }))
    return p.id
  }, [])

  const updateProfile = useCallback((id, patch) => {
    setDb((d) => ({ ...d, profiles: d.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
  }, [])

  const removeProfile = useCallback((id) => {
    let ok = false
    setDb((d) => {
      if (d.profiles.length < 2) return d
      ok = true
      const profiles = d.profiles.filter((p) => p.id !== id)
      return { profiles, activeId: d.activeId === id ? profiles[0].id : d.activeId }
    })
    return ok
  }, [])

  const addEntry = useCallback((data) => {
    const entry = { id: uid(), note: '', createdAt: Date.now(), ...data }
    patchActive((p) => ({ ...p, entries: [...p.entries, entry] }))
    return entry
  }, [patchActive])

  const updateEntry = useCallback((id, patch) => {
    patchActive((p) => ({ ...p, entries: p.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)) }))
  }, [patchActive])

  const removeEntry = useCallback((id) => {
    patchActive((p) => ({ ...p, entries: p.entries.filter((e) => e.id !== id) }))
  }, [patchActive])

  const restoreEntry = useCallback((entry) => {
    patchActive((p) => (p.entries.some((e) => e.id === entry.id) ? p : { ...p, entries: [...p.entries, entry] }))
  }, [patchActive])

  const setGoal = useCallback((goal) => patchActive((p) => ({ ...p, goal })), [patchActive])
  const setReminder = useCallback((reminder) => patchActive((p) => ({ ...p, reminder })), [patchActive])

  const replaceAll = useCallback((raw) => setDb(sanitize(raw)), [])
  const resetAll = useCallback(() => setDb(sanitize(null)), [])
  const retryStorage = useCallback(() => setStorageOk(write('db', db)), [db])

  const value = useMemo(() => ({
    db, profiles: db.profiles, active, entries, storageOk, retryStorage,
    setActive, addProfile, updateProfile, removeProfile,
    addEntry, updateEntry, removeEntry, restoreEntry, setGoal, setReminder, replaceAll, resetAll
  }), [db, active, entries, storageOk, retryStorage, setActive, addProfile, updateProfile, removeProfile,
    addEntry, updateEntry, removeEntry, restoreEntry, setGoal, setReminder, replaceAll, resetAll])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useProfiles() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useProfiles must be used inside ProfileProvider')
  return v
}
