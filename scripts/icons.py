import math, struct, zlib

BG = (22, 163, 74)
CX, CY = 0.5, 0.62
R_OUT, R_IN = 0.30, 0.205
HUB = 0.055
NEEDLE = 0.165
ANG = math.radians(70)
UX, UY = math.cos(ANG), -math.sin(ANG)
SEG_A = (0.55, 1.0, 0.8)
GAP = 0.014
SEGS = [(0.0, 1/3 - GAP), (1/3 + GAP, 2/3 - GAP), (2/3 + GAP, 1.0)]


def alpha_at(x, y):
    dx, dy = x - CX, y - CY
    d = math.hypot(dx, dy)
    if d > R_OUT + 0.02:
        return 0.0
    a = 0.0
    if dy <= 0 and R_IN <= d <= R_OUT:
        f = 1.0 - math.atan2(-dy, dx) / math.pi
        if abs(f - 1/3) > GAP and abs(f - 2/3) > GAP:
            a = SEG_A[0] if f < 1/3 else (SEG_A[1] if f < 2/3 else SEG_A[2])
    if d <= HUB:
        return 1.0
    if d <= NEEDLE + 0.02:
        t = max(0.0, min(1.0, (dx * UX + dy * UY) / NEEDLE))
        qx, qy = UX * NEEDLE * t, UY * NEEDLE * t
        if math.hypot(dx - qx, dy - qy) <= 0.032 * (1 - t) + 0.01 * t:
            return 1.0
    return a


def render(size, ss=2):
    offs = [(i + 0.5) / ss for i in range(ss)]
    rows = []
    for py in range(size):
        row = bytearray()
        for px in range(size):
            tot = 0.0
            for oy in offs:
                for ox in offs:
                    tot += alpha_at((px + ox) / size, (py + oy) / size)
            a = tot / (ss * ss)
            row.extend((
                round(BG[0] + (255 - BG[0]) * a),
                round(BG[1] + (255 - BG[1]) * a),
                round(BG[2] + (255 - BG[2]) * a),
            ))
        rows.append(row)
    return rows


def write_png(path, size, rows):
    def chunk(t, d):
        c = struct.pack('>I', len(d)) + t + d
        return c + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    raw = b''.join(b'\x00' + bytes(r) for r in rows)
    data = (b'\x89PNG\r\n\x1a\n'
            + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(raw, 9))
            + chunk(b'IEND', b''))
    with open(path, 'wb') as fh:
        fh.write(data)
    print('[ok] ' + path)


def pt(r, f, s):
    a = math.pi * (1 - f)
    return (s * CX + s * r * math.cos(a), s * CY - s * r * math.sin(a))


def seg_path(f1, f2, s):
    o1, o2 = pt(R_OUT, f1, s), pt(R_OUT, f2, s)
    i1, i2 = pt(R_IN, f1, s), pt(R_IN, f2, s)
    ro, ri = R_OUT * s, R_IN * s
    return ('M %.2f %.2f A %.2f %.2f 0 0 1 %.2f %.2f L %.2f %.2f A %.2f %.2f 0 0 0 %.2f %.2f Z'
            % (o1[0], o1[1], ro, ro, o2[0], o2[1], i2[0], i2[1], ri, ri, i1[0], i1[1]))


def make_svg(rounded):
    s = 512
    rx = 112 if rounded else 0
    out = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
           '<rect width="512" height="512" rx="%d" fill="#16a34a"/>' % rx]
    for (f1, f2), op in zip(SEGS, SEG_A):
        out.append('<path d="%s" fill="#ffffff" fill-opacity="%s"/>' % (seg_path(f1, f2, s), op))
    cx, cy = s * CX, s * CY
    nx, ny = -UY, UX
    w0, w1 = 0.032 * s, 0.01 * s
    tx, ty = cx + UX * NEEDLE * s, cy + UY * NEEDLE * s
    pts = [(cx + nx * w0, cy + ny * w0), (tx + nx * w1, ty + ny * w1),
           (tx - nx * w1, ty - ny * w1), (cx - nx * w0, cy - ny * w0)]
    out.append('<polygon points="%s" fill="#ffffff"/>' % ' '.join('%.2f,%.2f' % p for p in pts))
    out.append('<circle cx="%.2f" cy="%.2f" r="%.2f" fill="#ffffff"/>' % (cx, cy, HUB * s))
    out.append('</svg>')
    return '\n'.join(out)


with open('public/favicon.svg', 'w') as fh:
    fh.write(make_svg(True))
print('[ok] public/favicon.svg')

big = render(512)
write_png('public/icon-512.png', 512, big)
write_png('public/icon-maskable-512.png', 512, big)
write_png('public/icon-192.png', 192, render(192))
write_png('public/apple-touch-icon.png', 180, render(180))
write_png('public/favicon-32.png', 32, render(32, 4))
