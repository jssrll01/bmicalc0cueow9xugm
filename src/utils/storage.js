// Safe localStorage helper: versioned envelope, try/catch everywhere, legacy fallback.
const NS = 'bmi:'
export const VERSION = 1
const k = (key) => NS + key

export function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(k(key))
    if (raw === null) return fallback
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && 'v' in parsed && 'd' in parsed) return parsed.d
    return parsed // legacy unwrapped value
  } catch {
    return fallback
  }
}

export function write(key, data) {
  try {
    localStorage.setItem(k(key), JSON.stringify({ v: VERSION, d: data }))
    return true
  } catch {
    return false
  }
}

export function remove(key) {
  try { localStorage.removeItem(k(key)) } catch { /* ignore */ }
}

export function listKeys() {
  try {
    const out = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(NS)) out.push(key.slice(NS.length))
    }
    return out
  } catch {
    return []
  }
}

export function clearAll() {
  listKeys().forEach(remove)
}

export function usage() {
  let bytes = 0
  try {
    listKeys().forEach((key) => {
      const v = localStorage.getItem(k(key)) || ''
      bytes += (k(key).length + v.length) * 2
    })
  } catch { /* ignore */ }
  const quota = 5 * 1024 * 1024
  return { bytes, quota, percent: Math.min(100, (bytes / quota) * 100) }
}

// Rewrites legacy values into the versioned envelope and stamps meta.
export function migrate() {
  try {
    listKeys().forEach((key) => {
      if (key === 'meta') return
      const raw = localStorage.getItem(k(key))
      if (raw === null) return
      let parsed
      try { parsed = JSON.parse(raw) } catch { return }
      const wrapped = parsed && typeof parsed === 'object' && 'v' in parsed && 'd' in parsed
      if (!wrapped) write(key, parsed)
    })
    write('meta', { version: VERSION, migratedAt: Date.now() })
  } catch { /* ignore */ }
}
