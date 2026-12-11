import { memo, useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { History as HistoryIcon, Pencil, Search, SearchX, Trash2 } from 'lucide-react'
import PageHeader from '../components/PageHeader.jsx'
import Field from '../components/Field.jsx'
import Button from '../components/Button.jsx'
import Dropdown from '../components/Dropdown.jsx'
import DatePicker from '../components/DatePicker.jsx'
import Modal from '../components/Modal.jsx'
import { EmptyState, ErrorState } from '../components/StateViews.jsx'
import { useSettings } from '../context/SettingsContext.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { calcBmi, categoryOf, validateInputs } from '../utils/bmi.js'
import { cleanNum, cmToFtIn, fixed, formatHeight, formatWeight, kgToLb, round } from '../utils/units.js'
import { formatDate, todayISO } from '../utils/date.js'

const FILTERS = [
  { value: 'all', label: 'All categories' },
  { value: 'under', label: 'Underweight' },
  { value: 'normal', label: 'Normal' },
  { value: 'over', label: 'Overweight' },
  { value: 'obese', label: 'Obese' }
]
const SORTS = [
  { value: 'new', label: 'Newest first' },
  { value: 'old', label: 'Oldest first' },
  { value: 'wh', label: 'Weight: high to low' },
  { value: 'wl', label: 'Weight: low to high' },
  { value: 'bh', label: 'BMI: high to low' },
  { value: 'bl', label: 'BMI: low to high' }
]

function applySort(list, sort) {
  const a = [...list]
  if (sort === 'old') return a.sort((x, y) => x.date.localeCompare(y.date) || (x.createdAt || 0) - (y.createdAt || 0))
  if (sort === 'wh') return a.sort((x, y) => y.weightKg - x.weightKg)
  if (sort === 'wl') return a.sort((x, y) => x.weightKg - y.weightKg)
  if (sort === 'bh') return a.sort((x, y) => y.bmi - x.bmi)
  if (sort === 'bl') return a.sort((x, y) => x.bmi - y.bmi)
  return a
}

const EntryItem = memo(function EntryItem({ e, units, removing, onEdit, onDelete }) {
  const cat = categoryOf(e.bmi)
  return (
    <li className={`entry${removing ? ' removing' : ''}`}>
      <div className="entry-main">
        <div className="entry-title">
          <span>{formatWeight(e.weightKg, units)}</span>
          <span className="chip" style={{ '--c': cat.color }}><i />{fixed(e.bmi, 1)}</span>
        </div>
        <div className="entry-sub"><span>{formatDate(e.date)}</span><span>{formatHeight(e.heightCm, units)}</span><span>{cat.label}</span></div>
        {e.note && <div className="entry-note">{e.note}</div>}
      </div>
      <div className="entry-actions">
        <button className="icon-btn" aria-label="Edit entry" onClick={() => onEdit(e)}><Pencil size={18} /></button>
        <button className="icon-btn" aria-label="Delete entry" onClick={() => onDelete(e)}><Trash2 size={18} /></button>
      </div>
    </li>
  )
})

function EditEntryModal({ entry, open, units, onClose, onSave }) {
  const ftin = cmToFtIn(entry.heightCm)
  const [f, setF] = useState({
    weight: String(round(units === 'metric' ? entry.weightKg : kgToLb(entry.weightKg), 1)),
    cm: String(round(entry.heightCm, 0)),
    ft: String(ftin.ft),
    inch: String(ftin.inch),
    note: entry.note || ''
  })
  const [date, setDate] = useState(entry.date)
  const [tried, setTried] = useState(false)
  const v = validateInputs({ units, weight: f.weight, cm: f.cm, ft: f.ft, inch: f.inch, age: '' })
  const err = (k) => (tried ? v.errors[k] : undefined)
  const on = (k) => (e) => setF((s) => ({ ...s, [k]: cleanNum(e.target.value) }))

  const save = () => {
    setTried(true)
    if (v.kg == null || v.cm == null || date > todayISO()) return
    onSave({ date, weightKg: round(v.kg, 2), heightCm: round(v.cm, 1), bmi: round(calcBmi(v.kg, v.cm), 2), note: f.note.trim().slice(0, 140) })
  }

  return (
    <Modal open={open} onClose={onClose} title="Edit entry"
      footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save}>Save changes</Button></>}>
      <div className="stack">
        <Field label="Weight" suffix={units === 'metric' ? 'kg' : 'lb'} inputMode="decimal" value={f.weight} onChange={on('weight')} error={err('weight')} />
        {units === 'metric' ? (
          <Field label="Height" suffix="cm" inputMode="decimal" value={f.cm} onChange={on('cm')} error={err('cm')} />
        ) : (
          <div className="grid-2">
            <Field label="Height (feet)" suffix="ft" inputMode="numeric" value={f.ft} onChange={on('ft')} error={err('ft')} />
            <Field label="Inches" suffix="in" inputMode="decimal" value={f.inch} onChange={on('inch')} error={err('inch')} />
          </div>
        )}
        <DatePicker label="Date" value={date} onChange={setDate} max={todayISO()} />
        <Field label="Note" maxLength={140} value={f.note} onChange={(e) => setF((s) => ({ ...s, note: e.target.value }))} />
      </div>
    </Modal>
  )
}

export default function History() {
  const { settings } = useSettings()
  const { entries, updateEntry, removeEntry, restoreEntry, storageOk, retryStorage } = useProfiles()
  const toast = useToast()
  const units = settings.units

  const [q, setQ] = useState('')
  const dq = useDeferredValue(q)
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('new')
  const [limit, setLimit] = useState(30)
  const [removing, setRemoving] = useState(null)

  const [editing, setEditing] = useState(null)
  const [editOpen, setEditOpen] = useState(false)
  const [nonce, setNonce] = useState(0)
  const [delEntry, setDelEntry] = useState(null)
  const [delOpen, setDelOpen] = useState(false)

  useEffect(() => { setLimit(30) }, [dq, filter, sort])

  const filtered = useMemo(() => {
    const t = dq.trim().toLowerCase()
    const list = entries.filter((e) => {
      if (filter !== 'all' && categoryOf(e.bmi).tone !== filter) return false
      if (!t) return true
      return (e.note || '').toLowerCase().includes(t) || e.date.includes(t) ||
        formatDate(e.date).toLowerCase().includes(t) || fixed(e.bmi, 1).includes(t)
    })
    return applySort(list, sort)
  }, [entries, dq, filter, sort])

  const openEdit = (e) => { setEditing(e); setNonce((n) => n + 1); setEditOpen(true) }
  const openDelete = (e) => { setDelEntry(e); setDelOpen(true) }

  const saveEdit = (patch) => {
    updateEntry(editing.id, patch)
    setEditOpen(false)
    toast.success('Entry updated')
  }

  const confirmDelete = () => {
    const t = delEntry
    setDelOpen(false)
    setRemoving(t.id)
    setTimeout(() => {
      removeEntry(t.id)
      setRemoving(null)
      toast.info('Entry deleted', { action: { label: 'Undo', onClick: () => restoreEntry(t) } })
    }, 230)
  }

  const clear = () => { setQ(''); setFilter('all'); setSort('new') }

  if (!storageOk) {
    return (
      <div className="page">
        <PageHeader title="History" />
        <ErrorState title="Storage is unavailable" text="Your browser blocked saving data. Check privacy settings and try again." onRetry={retryStorage} />
      </div>
    )
  }

  return (
    <div className="page">
      <PageHeader title="History" subtitle={entries.length === 1 ? '1 entry' : `${entries.length} entries`} />

      {entries.length === 0 ? (
        <section className="card">
          <EmptyState icon={HistoryIcon} title="No entries yet" text="Saved measurements will show up here."
            action={<Link to="/calculate" className="btn btn-primary">Add first measurement</Link>} />
        </section>
      ) : (
        <>
          <Field lead={Search} aria-label="Search entries" placeholder="Search notes or dates" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="grid-2">
            <Dropdown label="Filter" value={filter} options={FILTERS} onChange={setFilter} />
            <Dropdown label="Sort" value={sort} options={SORTS} onChange={setSort} />
          </div>

          {filtered.length === 0 ? (
            <section className="card">
              <EmptyState icon={SearchX} title="No matches" text="Try a different search or clear the filters."
                action={<Button variant="soft" onClick={clear}>Clear filters</Button>} />
            </section>
          ) : (
            <>
              <ul className="entries">
                {filtered.slice(0, limit).map((e) => (
                  <EntryItem key={e.id} e={e} units={units} removing={removing === e.id} onEdit={openEdit} onDelete={openDelete} />
                ))}
              </ul>
              {filtered.length > limit && (
                <Button variant="ghost" block onClick={() => setLimit((n) => n + 30)}>Show more ({filtered.length - limit} left)</Button>
              )}
            </>
          )}
        </>
      )}

      {editing && <EditEntryModal key={nonce} entry={editing} open={editOpen} units={units} onClose={() => setEditOpen(false)} onSave={saveEdit} />}

      <Modal open={delOpen} onClose={() => setDelOpen(false)} title="Delete entry"
        footer={<><Button variant="ghost" onClick={() => setDelOpen(false)}>Cancel</Button><Button variant="danger" icon={Trash2} onClick={confirmDelete}>Delete</Button></>}>
        {delEntry && (
          <p className="muted">
            Delete the entry from {formatDate(delEntry.date)} ({formatWeight(delEntry.weightKg, units)})? You can undo this right after.
          </p>
        )}
      </Modal>
    </div>
  )
}
