const EDITABLE = 'input, textarea, [contenteditable="true"]'

function editable(t) {
  const el = t instanceof Element ? t : t && t.parentElement
  return !!(el && el.closest(EDITABLE))
}

// UX locks only. These deter casual access and are not real security.
export function installGuards() {
  if (typeof window === 'undefined' || window.__bmiGuards) return
  window.__bmiGuards = true
  const stop = (e) => e.preventDefault()

  document.addEventListener('contextmenu', stop)
  document.addEventListener('dragstart', stop)
  document.addEventListener('selectstart', (e) => { if (!editable(e.target)) e.preventDefault() })

  document.addEventListener('keydown', (e) => {
    const k = e.code
    const ctrl = e.ctrlKey || e.metaKey
    const devtools =
      k === 'F12' ||
      (ctrl && e.shiftKey && ['KeyI', 'KeyJ', 'KeyC', 'KeyK'].includes(k)) ||
      (e.metaKey && e.altKey && ['KeyI', 'KeyJ', 'KeyC', 'KeyU'].includes(k)) ||
      (ctrl && !e.shiftKey && !e.altKey && k === 'KeyU')
    if (devtools) { e.preventDefault(); e.stopPropagation(); return }
    if (ctrl && ['Equal', 'Minus', 'Digit0', 'NumpadAdd', 'NumpadSubtract', 'Numpad0'].includes(k)) e.preventDefault()
  }, true)

  document.addEventListener('wheel', (e) => { if (e.ctrlKey) e.preventDefault() }, { passive: false })
  ;['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, stop, { passive: false }))
  document.addEventListener('touchmove', (e) => { if (e.touches && e.touches.length > 1) e.preventDefault() }, { passive: false })
}
