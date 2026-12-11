import { useState } from 'react'
import { Check, UserPlus } from 'lucide-react'
import Modal from './Modal.jsx'
import Button from './Button.jsx'
import Field from './Field.jsx'
import { Avatar, AvatarPicker, AVATAR_COLORS } from './Avatar.jsx'
import { useProfiles } from '../context/ProfileContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function ProfileSwitcher({ open, onClose }) {
  const { profiles, active, setActive, addProfile } = useProfiles()
  const toast = useToast()
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [pick, setPick] = useState({ icon: 'heart', color: AVATAR_COLORS[1] })
  const [err, setErr] = useState('')

  const create = () => {
    const n = name.trim()
    if (!n) { setErr('Enter a name'); return }
    if (profiles.length >= 8) { setErr('You can have up to 8 profiles'); return }
    addProfile({ name: n.slice(0, 20), icon: pick.icon, color: pick.color })
    toast.success('Profile created')
    setName('')
    setErr('')
    setAdding(false)
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Profiles">
      <div className="stack">
        <div className="list" role="radiogroup" aria-label="Choose profile">
          {profiles.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={p.id === active.id} className="profile-row" onClick={() => { setActive(p.id); onClose() }}>
              <Avatar icon={p.icon} color={p.color} />
              <span className="profile-name">{p.name}</span>
              {p.id === active.id && <Check size={20} />}
            </button>
          ))}
        </div>
        {adding ? (
          <div className="stack">
            <Field label="Name" value={name} maxLength={20} onChange={(e) => { setName(e.target.value); setErr('') }} error={err} placeholder="For example Sam" autoComplete="off" />
            <AvatarPicker icon={pick.icon} color={pick.color} onChange={setPick} />
            <div className="grid-2">
              <Button variant="ghost" onClick={() => { setAdding(false); setErr('') }}>Cancel</Button>
              <Button onClick={create}>Create</Button>
            </div>
          </div>
        ) : (
          <Button variant="soft" icon={UserPlus} block onClick={() => setAdding(true)}>Add profile</Button>
        )}
      </div>
    </Modal>
  )
}
