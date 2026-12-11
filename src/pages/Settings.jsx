import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Archive, ArchiveRestore, ArrowDown, ArrowUp, Check, ChevronRight, FileJson, FileSpreadsheet, Info, Keyboard, Play, RotateCcw, Target, Trash2, TrendingUp, Upload, Users } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Field from '../components/Field.jsx'
import Button from '../components/Button.jsx'
import Dropdown from '../components/Dropdown.jsx'
import Modal from '../components/Modal.jsx'
import InstallCard from '../components/InstallCard.jsx'
import OfflineReady from '../components/OfflineReady.jsx'
import ProfileSwitcher from '../components/ProfileSwitcher.jsx'
import { AvatarPicker } from '../components/Avatar.jsx'
import { Segmented, SettingRow, Toggle } from '../components/Controls.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { clearAll, read, usage, write } from '../utils/storage.js'
import { buildCsv, buildExport, cleanSettings, download, parseImport } from '../utils/export.js'
import { ACTIVITY } from '../utils/health.js'
import { todayISO } from '../utils/date.js'
import { num } from '../utils/units.js'

const ACCENTS = [['green', '#16a34a'], ['orange', '#ea580c'], ['teal', '#0d9488'], ['rose', '#e11d48'], ['amber', '#b45309']]
const WIDGET_LABELS = { bmi: 'BMI summary', goal: 'Goal', progress: 'Trend', tips: 'Tip of the day' }

export default function Settings() {
  const { settings, update, reset } = useSettings()
  const { db, active, profiles, updateProfile, removeProfile, replaceAll, resetAll } = useProfiles()
  const toast = useToast()
  const fileRef = useRef(null)

  const [switcher, setSwitcher] = useState(false)
  const [name, setName] = useState(active.name)
  const [pending, setPending] = useState(null)
  const [impOpen, setImpOpen] = useState(false)
  const [backup, setBackup] = useState(() => read('backup', null))
  const [resOpen, setResOpen] = useState(false)
  const [rstOpen, setRstOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [delProf, setDelProf] = useState(false)

  useEffect(() => { setName(active.name) }, [active.id, active.name])

  const commitName = () => {
    const n = name.trim().slice(0, 20)
    if (n) updateProfile(active.id, { name: n })
    else setName(active.name)
  }

  const exportJson = () => { download(`bmi-data-${todayISO()}.json`, buildExport(db, settings), 'application/json'); toast.success('Data file saved') }
  const exportCsv = () => { download(`bmi-entries-${todayISO()}.csv`, buildCsv(db), 'text/csv'); toast.success('CSV file saved') }

  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 5000000) { toast.error('That file is too large'); return }
    try {
      const text = await file.text()
      const r = parseImport(text)
      if (!r.ok) { toast.error(r.error); return }
      setPending(r)
      setImpOpen(true)
    } catch {
      toast.error('Could not read that file')
    }
  }

  const applyImport = () => {
    replaceAll(pending.db)
    if (pending.settings) update({ ...cleanSettings(pending.settings), onboarded: true })
    setImpOpen(false)
    toast.success('Data imported')
  }

  const doBackup = () => {
    const ok = write('backup', { at: Date.now(), db, settings })
    if (ok) { setBackup(read('backup', null)); toast.success('Backup saved on this device') }
    else toast.error('Not enough storage space for a backup')
  }

  const doRestore = () => {
    if (!backup || !backup.db) return
    replaceAll(backup.db)
    if (backup.settings) update({ ...cleanSettings(backup.settings), onboarded: true })
    setResOpen(false)
    toast.success('Backup restored')
  }

  const doReset = () => {
    clearAll()
    resetAll()
    reset()
    setRstOpen(false)
    setTyped('')
    setBackup(null)
    toast.success('All data was reset')
  }

  const doDeleteProfile = () => {
    removeProfile(active.id)
    setDelProf(false)
    toast.info('Profile deleted')
  }

  const move = (i, d) => {
    const a = [...settings.widgets]
    const j = i + d
    if (j < 0 || j >= a.length) return
    const t = a[i]
    a[i] = a[j]
    a[j] = t
    update({ widgets: a })
  }

  const u = usage()
  const backupDate = backup && backup.at ? new Date(backup.at).toLocaleString() : ''

  return (
    <div className="page">
      <PageHeader title="Settings" subtitle="Make the app yours." />

      <section className="card stack">
        <h2 className="h-sm">Profile</h2>
        <Field label="Name" value={name} maxLength={20} autoComplete="off" onChange={(e) => setName(e.target.value)} onBlur={commitName} />
        <div className="field">
          <span className="field-label">Avatar</span>
          <AvatarPicker icon={active.icon} color={active.color} onChange={(p) => updateProfile(active.id, p)} />
        </div>
        <div className="grid-2">
          <Button variant="soft" icon={Users} onClick={() => setSwitcher(true)}>Switch or add</Button>
          <Button variant="ghost" icon={Trash2} disabled={profiles.length < 2} onClick={() => setDelProf(true)}>Delete</Button>
        </div>
      </section>

      <section className="card stack">
        <h2 className="h-sm">Appearance</h2>
        <div className="field">
          <span className="field-label">Theme</span>
          <Segmented label="Theme" value={settings.theme} onChange={(v) => update({ theme: v })}
            options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }]} />
        </div>
        <div className="field">
          <span className="field-label">Accent color</span>
          <div className="pick-grid" role="radiogroup" aria-label="Accent color">
            {ACCENTS.map(([k, c]) => (
              <button key={k} type="button" className="pick swatch" role="radio" aria-checked={settings.accent === k} aria-label={k} style={{ '--sw': c }} onClick={() => update({ accent: k })}>
                {settings.accent === k && <Check size={18} color="#ffffff" />}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="field-label">Text size</span>
          <Segmented label="Text size" value={settings.fontScale} onChange={(v) => update({ fontScale: v })}
            options={[{ value: 'small', label: 'Small' }, { value: 'medium', label: 'Medium' }, { value: 'large', label: 'Large' }]} />
        </div>
        <div className="field">
          <span className="field-label">Density</span>
          <Segmented label="Density" value={settings.density} onChange={(v) => update({ density: v })}
            options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} />
        </div>
        <div className="field">
          <span className="field-label">Corner roundness</span>
          <Segmented label="Corner roundness" value={settings.radius} onChange={(v) => update({ radius: v })}
            options={[{ value: 'sharp', label: 'Sharp' }, { value: 'default', label: 'Default' }, { value: 'round', label: 'Round' }]} />
        </div>
      </section>

      <section className="card stack">
        <h2 className="h-sm">Motion and feedback</h2>
        <div className="field">
          <span className="field-label">Reduced motion</span>
          <Segmented label="Reduced motion" value={settings.reducedMotion} onChange={(v) => update({ reducedMotion: v })}
            options={[{ value: 'auto', label: 'Auto' }, { value: 'on', label: 'On' }, { value: 'off', label: 'Off' }]} />
          <span className="muted small">Auto follows your device. On removes all non-essential motion.</span>
        </div>
        <div className="field">
          <span className="field-label">Animation intensity</span>
          <Segmented label="Animation intensity" value={settings.intensity} onChange={(v) => update({ intensity: v })}
            options={[{ value: 'full', label: 'Full' }, { value: 'reduced', label: 'Reduced' }]} />
        </div>
        <SettingRow title="Haptic feedback" hint="Light vibration on taps, where supported">
          <Toggle checked={settings.haptics} onChange={(v) => update({ haptics: v })} label="Haptic feedback" />
        </SettingRow>
      </section>

      <section className="card stack">
        <h2 className="h-sm">Preferences</h2>
        <div className="field">
          <span className="field-label">Default units</span>
          <Segmented label="Default units" value={settings.units} onChange={(v) => update({ units: v })}
            options={[{ value: 'metric', label: 'Metric' }, { value: 'imperial', label: 'Imperial' }]} />
        </div>
        <Dropdown label="Default activity level" value={settings.activity} options={ACTIVITY} onChange={(v) => update({ activity: v })} />
        <SettingRow title="Bottom navigation labels" hint="Show text under the icons">
          <Toggle checked={settings.navLabels} onChange={(v) => update({ navLabels: v })} label="Bottom navigation labels" />
        </SettingRow>
      </section>

      <section className="card stack">
        <h2 className="h-sm">Home layout</h2>
        <p className="muted small">Choose the order of the cards on your home screen.</p>
        <div className="list" style={{ gap: 'var(--sp-2)' }}>
          {settings.widgets.map((k, i) => (
            <div className="order-row" key={k}>
              <span>{WIDGET_LABELS[k] || k}</span>
              <button className="icon-btn" aria-label={`Move ${WIDGET_LABELS[k] || k} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
              <button className="icon-btn" aria-label={`Move ${WIDGET_LABELS[k] || k} down`} disabled={i === settings.widgets.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
            </div>
          ))}
        </div>
      </section>

      <section className="card stack">
        <h2 className="h-sm">Your data</h2>
        <div className="stack" style={{ gap: 'var(--sp-2)' }}>
          <div className="row between small">
            <span className="muted">Storage used</span>
            <strong>{num(u.bytes / 1024, 1)} KB of about 5 MB</strong>
          </div>
          <div className="bar lg" style={{ '--p': Math.max(0.01, u.percent / 100) }}><i /></div>
        </div>
        <div className="grid-2">
          <Button variant="ghost" icon={FileJson} onClick={exportJson}>Export JSON</Button>
          <Button variant="ghost" icon={FileSpreadsheet} onClick={exportCsv}>Export CSV</Button>
        </div>
        <Button variant="ghost" icon={Upload} block onClick={() => fileRef.current && fileRef.current.click()}>Import from JSON</Button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
        <div className="grid-2">
          <Button variant="soft" icon={Archive} onClick={doBackup}>Back up now</Button>
          <Button variant="soft" icon={ArchiveRestore} disabled={!backup} onClick={() => setResOpen(true)}>Restore</Button>
        </div>
        <p className="muted small">{backup ? `Last backup: ${backupDate}` : 'No backup saved yet. Backups stay on this device.'}</p>
        <Button variant="danger" icon={Trash2} block onClick={() => { setTyped(''); setRstOpen(true) }}>Reset all data</Button>
      </section>

      <section className="card stack">
        <h2 className="h-sm">App</h2>
        <div className="row wrap"><OfflineReady /></div>
        <InstallCard />
        <SettingRow title="Keyboard shortcuts" hint="For desktop and keyboard users">
          <Button variant="ghost" icon={Keyboard} onClick={() => window.dispatchEvent(new Event('bmi:shortcuts'))}>View</Button>
        </SettingRow>
        <SettingRow title="Welcome tour" hint="Replay the introduction">
          <Button variant="ghost" icon={Play} onClick={() => update({ onboarded: false })}>Replay</Button>
        </SettingRow>
        <Button variant="ghost" icon={RotateCcw} block onClick={() => { reset(); toast.success('Settings restored to defaults') }}>Restore default settings</Button>
      </section>

      <div className="stack" style={{ gap: 'var(--sp-3)' }}>
        <Link to="/progress" className="tool-item"><span className="qi"><TrendingUp size={20} /></span><div className="h-sm">Progress</div><ChevronRight className="chev" size={20} /></Link>
        <Link to="/goals" className="tool-item"><span className="qi"><Target size={20} /></span><div className="h-sm">Goals and reminders</div><ChevronRight className="chev" size={20} /></Link>
        <Link to="/about" className="tool-item"><span className="qi"><Info size={20} /></span><div className="h-sm">About</div><ChevronRight className="chev" size={20} /></Link>
      </div>

      <ProfileSwitcher open={switcher} onClose={() => setSwitcher(false)} />

      <Modal open={impOpen} onClose={() => setImpOpen(false)} title="Import data"
        footer={<><Button variant="ghost" onClick={() => setImpOpen(false)}>Cancel</Button><Button variant="danger" onClick={applyImport}>Replace data</Button></>}>
        {pending && (
          <div className="stack">
            <p className="muted">
              This file has {pending.summary.profiles} {pending.summary.profiles === 1 ? 'profile' : 'profiles'} and {pending.summary.entries} {pending.summary.entries === 1 ? 'entry' : 'entries'}.
              {pending.summary.dropped > 0 ? ` ${pending.summary.dropped} invalid ${pending.summary.dropped === 1 ? 'entry was' : 'entries were'} skipped.` : ''}
            </p>
            <p className="muted">Importing replaces all current profiles and entries on this device.</p>
          </div>
        )}
      </Modal>

      <Modal open={resOpen} onClose={() => setResOpen(false)} title="Restore backup"
        footer={<><Button variant="ghost" onClick={() => setResOpen(false)}>Cancel</Button><Button variant="danger" onClick={doRestore}>Restore</Button></>}>
        <p className="muted">Restore the backup from {backupDate}? Your current data will be replaced.</p>
      </Modal>

      <Modal open={rstOpen} onClose={() => setRstOpen(false)} title="Reset all data"
        footer={<><Button variant="ghost" onClick={() => setRstOpen(false)}>Cancel</Button><Button variant="danger" disabled={typed.trim().toUpperCase() !== 'RESET'} onClick={doReset}>Reset everything</Button></>}>
        <div className="stack">
          <p className="muted">This permanently deletes all profiles, entries, goals, settings and backups on this device.</p>
          <Field label="Type RESET to confirm" value={typed} autoComplete="off" autoCapitalize="characters" onChange={(e) => setTyped(e.target.value)} />
        </div>
      </Modal>

      <Modal open={delProf} onClose={() => setDelProf(false)} title="Delete profile"
        footer={<><Button variant="ghost" onClick={() => setDelProf(false)}>Cancel</Button><Button variant="danger" icon={Trash2} onClick={doDeleteProfile}>Delete</Button></>}>
        <p className="muted">Delete {active.name} and all of its entries? This cannot be undone.</p>
      </Modal>
    </div>
  )
}
