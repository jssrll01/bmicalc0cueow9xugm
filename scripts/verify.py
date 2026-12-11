import gzip, json, os, re

warns = []
def ok(m): print("[ok] " + m)
def warn(m):
    warns.append(m)
    print("[warn] " + m)

EMOJI = re.compile("[\U0001F300-\U0001FAFF\u2600-\u27BF\u2B50\u2705\u274C\uFE0F]")

required = [
    'index.html', 'vite.config.js', 'package.json', '.gitignore', 'README.md',
    'public/manifest.webmanifest', 'public/sw.js', 'public/_redirects', 'public/_headers',
    'src/main.jsx', 'src/App.jsx', 'src/routes.jsx'
]
for f in required:
    ok(f) if os.path.exists(f) else warn('missing ' + f)

# every page has a skeleton
if os.path.isdir('src/pages'):
    for n in sorted(os.listdir('src/pages')):
        if n.endswith('.jsx'):
            sk = 'src/skeletons/' + n[:-4] + 'Skeleton.jsx'
            if not os.path.exists(sk):
                warn('no skeleton for ' + n)
    ok('page and skeleton check done')

# source scan
files = []
for base in ('src', 'public'):
    for root, _, names in os.walk(base):
        for n in names:
            if n.endswith(('.js', '.jsx', '.css', '.html', '.webmanifest', '.md')):
                files.append(os.path.join(root, n))
files += ['index.html', 'README.md']
for f in files:
    if not os.path.exists(f):
        continue
    text = open(f, encoding='utf-8', errors='ignore').read()
    if EMOJI.search(text):
        warn('emoji found in ' + f)
    if re.search(r'\b(TODO|FIXME|lorem ipsum)\b', text, re.I):
        warn('placeholder text in ' + f)
    if f.startswith('src') and 'console.log' in text:
        warn('console.log in ' + f)
    if f.startswith('src') and 'localStorage' in text and not f.endswith(('storage.js', 'useLocalStorage.js')):
        warn('direct localStorage use in ' + f)
ok('source scan done')

# index.html basics
if os.path.exists('index.html'):
    h = open('index.html', encoding='utf-8').read()
    for needle, label in (('user-scalable=no', 'viewport zoom lock'), ('manifest', 'manifest link'), ('theme-color', 'theme-color meta'), ('preload', 'preload hint')):
        ok(label) if needle in h else warn('index.html is missing ' + label)

# manifest icons exist
try:
    m = json.load(open('public/manifest.webmanifest', encoding='utf-8'))
    for i in m.get('icons', []):
        src = i.get('src', '').lstrip('/')
        if not os.path.exists(os.path.join('public', src)):
            warn('manifest icon missing: ' + src)
    ok('manifest icons checked')
except Exception:
    warn('manifest could not be read')

# build output sizes
if os.path.isdir('dist'):
    total = 0
    for root, _, names in os.walk('dist'):
        for n in names:
            if n.endswith(('.js', '.css')):
                data = open(os.path.join(root, n), 'rb').read()
                g = len(gzip.compress(data, 6))
                total += g
                print('  %-40s %7.1f KB gzip' % (n[:40], g / 1024))
    ok('total JS and CSS: %.1f KB gzip' % (total / 1024))
    for f in ('dist/sw.js', 'dist/manifest.webmanifest', 'dist/_redirects', 'dist/_headers'):
        ok(f) if os.path.exists(f) else warn('missing ' + f)
else:
    warn('dist not found, run npm run build first')

print('[done] %d warning(s)' % len(warns))
