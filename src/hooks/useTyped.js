import { useEffect, useState } from 'react'

export default function useTyped(text, { speed = 38, enabled = true } = {}) {
  const [n, setN] = useState(enabled ? 0 : text.length)
  useEffect(() => {
    if (!enabled) { setN(text.length); return undefined }
    setN(0)
    const id = setInterval(() => {
      setN((v) => {
        if (v >= text.length) { clearInterval(id); return v }
        return v + 1
      })
    }, speed)
    return () => clearInterval(id)
  }, [text, speed, enabled])
  return text.slice(0, n)
}
