function rr(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// Draws a result card on a canvas, then shares it or downloads it.
export async function shareResult({ bmi, label, tone, weight, height, range }) {
  try { if (document.fonts && document.fonts.ready) await document.fonts.ready } catch { /* ignore */ }
  const cs = getComputedStyle(document.documentElement)
  const v = (n, f) => cs.getPropertyValue(n).trim() || f
  const bg = v('--bg', '#f6f7f5')
  const surface = v('--surface', '#ffffff')
  const line = v('--line', '#e1e4de')
  const text = v('--text', '#14201a')
  const muted = v('--muted', '#5d6a62')
  const accent = v('--accent', '#16a34a')
  const head = "'Outfit Variable', system-ui, sans-serif"
  const body = "'Inter Variable', system-ui, sans-serif"

  const W = 1080
  const c = document.createElement('canvas')
  c.width = W
  c.height = W
  const x = c.getContext('2d')
  x.fillStyle = bg
  x.fillRect(0, 0, W, W)
  rr(x, 60, 60, W - 120, W - 120, 56)
  x.fillStyle = surface
  x.fill()
  x.lineWidth = 3
  x.strokeStyle = line
  x.stroke()

  x.textAlign = 'left'
  x.fillStyle = accent
  x.font = `700 44px ${head}`
  x.fillText('BMI Calculator', 130, 170)
  x.fillStyle = muted
  x.font = `500 32px ${body}`
  x.fillText(new Date().toLocaleDateString(), 130, 222)

  x.textAlign = 'center'
  x.fillStyle = text
  x.font = `700 300px ${head}`
  x.fillText(bmi.toFixed(1), W / 2, 580)

  x.font = `700 46px ${head}`
  const tw = x.measureText(label).width + 90
  rr(x, W / 2 - tw / 2, 640, tw, 84, 42)
  x.fillStyle = v(`--bmi-${tone}`, accent)
  x.fill()
  x.fillStyle = '#ffffff'
  x.fillText(label, W / 2, 698)

  const rows = [['Weight', weight], ['Height', height], ['Healthy range', range]]
  rows.forEach(([k, val], i) => {
    const y = 826 + i * 62
    x.textAlign = 'left'
    x.fillStyle = muted
    x.font = `500 32px ${body}`
    x.fillText(k, 150, y)
    x.textAlign = 'right'
    x.fillStyle = text
    x.font = `600 34px ${body}`
    x.fillText(val, W - 150, y)
  })

  const blob = await new Promise((res) => c.toBlob(res, 'image/png'))
  if (!blob) throw new Error('image failed')
  const file = new File([blob], 'bmi-result.png', { type: 'image/png' })
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'My BMI result' })
      return 'shared'
    } catch (err) {
      if (err && err.name === 'AbortError') return 'cancelled'
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'bmi-result.png'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
  return 'downloaded'
}
