#!/usr/bin/env python3
"""El poniente de la comarca, a escala real: la N-403, los Toros de Guisando, el cerro y la M-501. Amplía por el oeste lo que deja next-comarca.py.
  python3 -I scripts/next-poniente.py carpeta
carpeta: osm_*.json (api.openstreetmap.org, ODbL), mdt.tif (MDT25 del IGN, WCS Elevacion4258_25, de x -9100..-2000 y z -6700..5900), orto/{i}_{j}.jpg
(PNOA del IGN, trozos de 1000 x 1600 m desde x -5400, z -6400) y gredos.tif (MDT25 de lon -5.325..-5.255, lat 40.235..40.275).
Cambia next/comarca/datos.json, alturas.bin y las dos fotos, y deja next/comarca/gredos.bin. Se puede repetir: lo que ya puso lo quita antes."""
import glob, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SAL = os.path.join(AQUI, 'next', 'comarca'); DIR = sys.argv[1]
d = json.load(open(SAL + '/datos.json')); d0 = json.load(open(os.path.join(AQUI, 'data.json'))); E = d0['elev']; VIEJO = 450; MAS = 256; NZ = 372; DX = 25
for k in ('calles', 'pistas', 'casas'):
    if 'antes' in d: d[k] = d[k][:d['antes'][k]]
antes = {k: len(d[k]) for k in ('calles', 'pistas', 'casas')}
oeste = lambda p: -5150 < p[0] < -1300 and -2380 < p[1] < 2600
N, W = {}, {}
for f in glob.glob(DIR + '/osm_*.json'):
    for e in json.load(open(f))['elements']:
        if e['type'] == 'node': N[e['id']] = (round((e['lon'] + 4.39865) * 84849, 1), round(-(e['lat'] - 40.3625) * 111030, 1))
        elif e['type'] == 'way': W[e['id']] = e
largo = lambda p: sum(math.dist(a, b) for a, b in zip(p, p[1:]))
def dseg(p, a, b):
    dx, dz = b[0] - a[0], b[1] - a[1]; L = dx * dx + dz * dz or 1; s = max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)); return math.hypot(p[0] - a[0] - dx * s, p[1] - a[1] - dz * s)
def simple(p, e):
    if len(p) < 3: return p
    k = max(range(1, len(p) - 1), key=lambda i: dseg(p[i], p[0], p[-1])); return simple(p[:k + 1], e)[:-1] + simple(p[k:], e) if dseg(p[k], p[0], p[-1]) > e else [p[0], p[-1]]

# ---- carreteras: solo las que se unen con las que ya hay ----
def des(p, e):
    q = list(p)
    for i in range(2, len(q)): q[i] += q[i - 2]
    return [(q[i] / e, q[i + 1] / e) for i in range(0, len(q), 2)]
viejas = [(a, b) for _, _, p in d0['roads'] for q in [list(zip(p[::2], p[1::2]))] for a, b in zip(q, q[1:])] + [(a, b) for _, _, p in d['calles'] for q in [des(p, 10)] for a, b in zip(q, q[1:])]
viejas = [s for s in viejas if min(s[0][0], s[1][0]) < -850]; esta = lambda p: any(dseg(p, a, b) < 4 for a, b in viejas)
TIPOS = {'motorway': 'primary', 'trunk': 'primary', 'primary': 'primary', 'secondary': 'secondary', 'tertiary': 'tertiary', 'unclassified': 'unclassified', 'residential': 'residential', 'living_street': 'living_street', 'service': 'service'}; C = []
for w in W.values():
    t = w.get('tags', {}); h = t.get('highway', ''); h = h if h == 'living_street' else h.replace('_link', '')
    if h not in TIPOS or t.get('access') in ('no', 'private') or t.get('service') in ('driveway', 'parking_aisle'): continue
    p = [N[i] for i in w['nodes'] if i in N]; nom = t.get('name') or (t.get('ref') and 'Carretera ' + t['ref']) or ''; tr = []
    if t.get('ref') == 'AV-904': nom = 'Carretera de los Toros de Guisando'
    for a, b in zip(p, p[1:]):
        if oeste(a) and oeste(b) and not esta(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)): tr = tr or [a]; tr.append(b)
        elif tr: C.append((TIPOS[h], nom, tr)); tr = []
    if tr: C.append((TIPOS[h], nom, tr))
padre = {}; K = lambda q: (round(q[0] * 2), round(q[1] * 2))
def r(k):
    while padre.setdefault(k, k) != k: padre[k] = padre[padre[k]]; k = padre[k]
    return k
puntas = [q for s in viejas for q in s]
for q in puntas: padre[r(K(q))] = r('pueblo')
def pega(q): # si la punta cae a menos de 6 m de una calle del juego, se une a su nudo
    m = min(puntas, key=lambda o: math.dist(o, q)); return m if math.dist(m, q) < 6 else q
C = [(t, n, [pega(p[0])] + p[1:-1] + [pega(p[-1])]) for t, n, p in C]
for _, _, p in C:
    for a, b in zip(p, p[1:]): padre[r(K(a))] = r(K(b))
uni = [c for c in C if r(K(c[2][0])) == r('pueblo')]; print('tramos', len(C), 'unidos', len(uni), 'km', round(sum(largo(c[2]) for c in uni) / 1000, 1)); cr = {}
for _, _, p in uni:
    for q in p: cr[K(q)] = cr.get(K(q), 0) + 1
def recorta(p):
    out, ini = [p[0]], 0
    for i in range(1, len(p)):
        if i == len(p) - 1 or cr[K(p[i])] > 1: out += simple(p[ini:i + 1], .5)[1:]; ini = i
    return out
C = [(t, n, recorta(p)) for t, n, p in uni]; ejes = [(a, b) for t, n, p in C for a, b in zip(p, p[1:])]
dif = lambda p, e=10: [v for i, q in enumerate(p) for v in ([round(q[0] * e), round(q[1] * e)] if not i else [round(q[0] * e) - round(p[i - 1][0] * e), round(q[1] * e) - round(p[i - 1][1] * e)])]
pistas = []
for w in W.values():
    t = w.get('tags', {})
    if t.get('highway') not in ('track', 'path'): continue
    tr = []
    for q in [N[i] for i in w['nodes'] if i in N] + [None]:
        if q and oeste(q) and q[0] < -1780: tr.append(q)
        else:
            if len(tr) > 1: pistas.append([0 if t['highway'] == 'track' else 1, t.get('name', ''), simple(tr, 2.5)])
            tr = []
casas = []
for w in W.values():
    t = w.get('tags', {}); p = [N[i] for i in w['nodes'] if i in N]
    if 'building' in t and len(p) > 3 and t['building'] not in ('ruins', 'roof') and oeste(p[0]) and p[0][0] < -1560 and math.dist(p[0], (-4742, -108)) > 160 and math.dist(p[0], (-3647, 202)) > 90: casas.append([int(float(t.get('building:levels', 0) or 0)) or 1] + [round(v * 10) for q in p[:-1] for v in q])
print('pistas', len(pistas), round(sum(largo(p[2]) for p in pistas) / 1000), 'km · casas', len(casas))

# ---- relieve: 256 columnas más por el oeste. Hasta donde llega el del pueblo (x -5231) manda ese, para que no haya escalón ----
b = open(SAL + '/alturas.bin', 'rb').read(); nx = d['elev']['nx']; h = np.frombuffer(b, '<i2', nx * NZ).reshape(NZ, nx)[:, nx - VIEJO:].astype(float) / 10; copa = np.frombuffer(b, np.uint8, nx * NZ, nx * NZ * 2).reshape(NZ, nx)[:, nx - VIEJO:]
x1 = E['x0'] + DX * 104; Z0 = E['z0'] - DX * 60; X0 = x1 - DX * MAS; NX = VIEJO + MAS; gx, gz = np.meshgrid(X0 + DX * np.arange(NX), Z0 + DX * np.arange(NZ))
a = np.asarray(Image.open(DIR + '/mdt.tif')).astype(float); H, WW = a.shape
def bili(a, f, c): f = np.clip(f, 0, a.shape[0] - 1.01); c = np.clip(c, 0, a.shape[1] - 1.01); i, j = f.astype(int), c.astype(int); u, v = f - i, c - j; return (a[i, j] * (1 - v) + a[i, j + 1] * v) * (1 - u) + (a[i + 1, j] * (1 - v) + a[i + 1, j + 1] * v) * u
def suave(m, n=1):
    for _ in range(n): q = np.pad(m, 1, 'edge'); m = (q[1:-1, 1:-1] * 4 + (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:]) * 2 + q[:-2, :-2] + q[:-2, 2:] + q[2:, :-2] + q[2:, 2:]) / 16
    return m
z = suave(bili(a, (gz + 6700) / 12600 * H - .5, (gx + 9100) / 7100 * WW - .5) - E['base']); z[:, MAS:] = np.where(gx[:, MAS:] > -2100, h, z[:, MAS:])
viejo = np.asarray(E['h'], float).reshape(E['nz'], E['nx']) - E['base']; ped = bili(viejo, (gz - E['z0']) / DX, (gx - E['x0']) / DX); ramp = lambda v, p, q: np.clip((v - p) / (q - p), 0, 1)
k = ramp(gz, -2000, -1750) * ramp(gx, -3300, -2800) * (gx < -1690); k[:, MAS:] = np.where((gx[:, MAS:] < -1690), k[:, MAS:], 0); z = z * (1 - k) + ped * k
cam = Image.new('L', (NX, NZ), 0); dr = ImageDraw.Draw(cam)
for (ax, az), (bx, bz) in ejes: dr.line([(ax - X0) / DX, (az - Z0) / DX, (bx - X0) / DX, (bz - Z0) / DX], fill=255, width=3)
m = np.asarray(cam.filter(ImageFilter.GaussianBlur(1.2))) / 255. * (gx < -2750); z = z * (1 - m) + suave(z, 6) * m
print('salto con lo de antes', np.abs(z[:, MAS + 40:] - h[:, 40:]).max().round(2), 'cota', z.min().round(), z.max().round())

# ---- foto: la misma escala, 1024 puntos más por el oeste ----
F = Image.new('RGB', (2000, 4800))
for f in glob.glob(DIR + '/orto/*.jpg'): i, j = map(int, os.path.basename(f)[:-4].split('_')); F.paste(Image.open(f).convert('RGB'), (i * 500, j * 800))
for nom, w, alto in (('orto', 1024, 3511), ('orto-m', 512, 1756)):
    v = Image.open(f'{SAL}/{nom}.webp').convert('RGB'); v = v.crop((v.width - w * 4, 0, v.width, alto)); n = Image.new('RGB', (w * 5, alto)); q = F.resize((round(w * 4000 / 2800), alto), Image.LANCZOS); n.paste(q, (0, 0)); n.paste(v, (w, 0)); n.save(f'{SAL}/{nom}.webp', quality=76, method=6)
A = np.asarray(F.filter(ImageFilter.GaussianBlur(1))).astype(int); lum = A.sum(2) / 3; verde = (A[..., 1] >= A[..., 0] - 4) & (lum < 92); co = np.zeros((NZ, NX), np.uint8); co[:, MAS:] = copa
for J in range(NZ):
    for I in range(MAS):
        px, py = int((X0 + DX * (I - .5) + 5400) / 2), int((Z0 + DX * (J - .5) + 6400) / 2)
        if px >= 0: q = verde[max(0, py):max(0, py + 12), px:px + 12]; co[J, I] = int(q.mean() * 255) if q.size else 0
open(SAL + '/alturas.bin', 'wb').write(np.round(z * 10).astype('<i2').tobytes() + co.tobytes())
d['antes'] = antes; d['elev'].update(x0=X0, nx=NX); d['foto'] = [-5400, -6400, 14000, 9600]; d['calles'] += [[t, n, dif(p)] for t, n, p in C]; d['pistas'] += [[t, n, dif(p, 1)] for t, n, p in pistas]; d['casas'] += casas
json.dump(d, open(SAL + '/datos.json', 'w'))

# ---- Gredos: el circo de la Laguna Grande, 6 x 4,5 km a 25 m (Int16, decímetros sobre la laguna) ----
g = np.asarray(Image.open(DIR + '/gredos.tif')).astype(float); mx = 111320 * math.cos(math.radians(40.255)); w, a2 = (.07 * mx), .04 * 111030; nx, nz = int(w // 25), int(a2 // 25); X, Y = np.meshgrid(np.arange(nx) * 25., np.arange(nz) * 25.)
q = suave(bili(g, Y / a2 * g.shape[0] - .5, X / w * g.shape[1] - .5)); print('gredos', nx, nz, q.min(), q.max(), g.shape)
open(SAL + '/gredos.bin', 'wb').write(np.array([nx, nz], '<i2').tobytes() + np.round((q - 1935) * 10).astype('<i2').tobytes()); np.save(DIR + '/gredos.npy', q)
