import { useEffect, useRef, useState } from 'react'

export default function useCountUp(target, { duration = 800, enabled = true } = {}) {
  const start0 = enabled && Number.isFinite(target) ? 0 : target
  const [val, setVal] = useState(start0)
  const from = useRef(start0)

  useEffect(() => {
    if (!enabled || !Number.isFinite(target)) {
      from.current = target
      setVal(target)
      return undefined
    }
    const t0 = performance.now()
    const a = from.current
    let raf = 0
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / duration)
      const e = 1 - Math.pow(1 - p, 3)
      const v = a + (target - a) * e
      from.current = v
      setVal(v)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, enabled])

  return val
}
