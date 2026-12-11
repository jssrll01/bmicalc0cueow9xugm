import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'

let files = []
try { files = readdirSync('dist/assets') } catch { files = [] }
const keep = files.filter((f) => /\.(js|css)$/.test(f) || (/latin-wght/.test(f) && f.endsWith('.woff2')))
const list = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/apple-touch-icon.png',
  ...keep.map((f) => '/assets/' + f)
]
const p = 'dist/sw.js'
if (existsSync(p)) {
  const src = readFileSync(p, 'utf8')
  const out = src
    .replace('"__PRECACHE__"', JSON.stringify(list))
    .replace('__BUILD__', Date.now().toString(36))
  writeFileSync(p, out)
  console.log('[ok] service worker precache: ' + list.length + ' files')
} else {
  console.log('[warn] dist/sw.js not found')
}
