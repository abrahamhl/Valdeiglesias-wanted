#!/usr/bin/env python3
"""El monte de verdad: cada árbol donde está y con su altura, y los cortafuegos.
  python3 -I scripts/next-monte.py carpeta_mdsn carpeta_osm [--monte]
carpeta_mdsn: mdsn_v025_{x}_{y}.tif, trozos de 2500 m del modelo de superficies normalizado de vegetación del IGN (WCS https://wcs-mds.idee.es/mds,
cobertura mdsn_v025, EPSG:25830; el nombre lleva la esquina inferior izquierda). carpeta_osm: osm_*.json de api.openstreetmap.org/api/0.6/map.json.
Deja en next/comarca/: arboles.bin (por celdas de 200 m: Uint16 con cuántos hay en cada una y detrás tríos x, z, altura en Uint8: decímetros*8, decímetros*8, metros)
y cortafuegos.json; y en data.json la altura de los árboles del pueblo (treesH, metros)."""
import glob, json, math, os, sys
import numpy as np
from PIL import Image
AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); SAL = os.path.join(AQUI, 'next', 'comarca'); mds, osm = sys.argv[1:3]
X0, Z0, X1, Z1, P, CE, TOPE = -5400, -6600, 9000, 3000, 2.5, 200, 330; rng = np.random.default_rng(7)

def utm(x, z):
    """del plano del juego a EPSG:25830"""
    lon, lat = -4.39865 + x / 84849, 40.3625 - z / 111030; a, f, k0 = 6378137., 1 / 298.257222101, .9996; e2 = f * (2 - f); ep = e2 / (1 - e2); la, lo = np.radians(lat), np.radians(lon + 3)
    N = a / np.sqrt(1 - e2 * np.sin(la) ** 2); T = np.tan(la) ** 2; C = ep * np.cos(la) ** 2; A = np.cos(la) * lo
    M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * la - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * np.sin(2 * la) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * np.sin(4 * la) - 35 * e2 ** 3 / 3072 * np.sin(6 * la))
    return k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T ** 2 + 72 * C - 58 * ep) * A ** 5 / 120) + 5e5, k0 * (M + N * np.tan(la) * (A ** 2 / 2 + (5 - T + 9 * C + 4 * C ** 2) * A ** 4 / 24 + (61 - 58 * T + T ** 2 + 600 * C - 330 * ep) * A ** 6 / 720))

gx, gz = np.meshgrid(np.arange(X0 + P / 2, X1, P), np.arange(Z0 + P / 2, Z1, P)); E, Nn = utm(gx, gz); a = np.zeros(E.shape, int)
for f in glob.glob(mds + '/mdsn_v025_*.tif'):
    i = Image.open(f); q = np.asarray(i).astype(int); s = i.tag_v2[33550][0]; tx, ty = i.tag_v2[33922][3:5]; u = np.floor((E - tx) / s).astype(int); v = np.floor((ty - Nn) / s).astype(int); m = (u >= 0) & (v >= 0) & (u < q.shape[1]) & (v < q.shape[0]); a[m] = q[v[m], u[m]]
a[a > 32] = 0

# un árbol por copa: del más alto al más bajo, y dentro de su copa no cabe otro
H, W = a.shape; v, u = np.nonzero(a >= 3); h = a[v, u]; orden = np.lexsort((rng.random(len(h)), -h)); ocupa = np.zeros((H + 12, W + 12), bool); R = []; M = {}
for q in range(3, 33): r = max(1.6, min(3.4, q * .17)); k = int(r); g = [(i, j) for i in range(-k, k + 1) for j in range(-k, k + 1) if i * i + j * j <= r * r]; M[q] = (np.array([i for i, _ in g]), np.array([j for _, j in g]))
for k in orden:
    y, x, q = v[k] + 6, u[k] + 6, h[k]
    if ocupa[y, x]: continue
    ocupa[y + M[q][0], x + M[q][1]] = True; R.append((u[k], v[k], q))
R = np.array(R); x = X0 + (R[:, 0] + rng.random(len(R))) * P; z = Z0 + (R[:, 1] + rng.random(len(R))) * P; h = R[:, 2]; print(len(R), 'copas medidas')

# por celda, los más representativos primero: quien lea solo el principio también ve un monte con de todo
nx, nz = (X1 - X0) // CE, (Z1 - Z0) // CE; ci = np.minimum(nx - 1, ((x - X0) // CE).astype(int)); cj = np.minimum(nz - 1, ((z - Z0) // CE).astype(int)); fuera = ~((np.abs(x) < 1800) & (np.abs(z) < 1800)); clave = rng.random(len(R)) ** (1 / h ** 1.35)
n = np.zeros(nx * nz, '<u2'); cuerpo = []
sel = np.nonzero(fuera)[0]; sel = sel[np.lexsort((-clave[sel], cj[sel] * nx + ci[sel]))]; cel = (cj * nx + ci)[sel]; ini = np.searchsorted(cel, np.arange(nx * nz + 1))
for k in range(nx * nz):
    s = sel[ini[k]:min(ini[k + 1], ini[k] + TOPE)]; n[k] = len(s); ox, oz = X0 + k % nx * CE, Z0 + k // nx * CE; cuerpo.append(np.c_[np.minimum(255, (x[s] - ox) / .8), np.minimum(255, (z[s] - oz) / .8), h[s]].astype(np.uint8).tobytes())
open(SAL + '/arboles.bin', 'wb').write(n.tobytes() + b''.join(cuerpo)); print('en el juego', int(n.sum()), 'de', len(sel))

if '--monte' in sys.argv: sys.exit()  # sin tocar los árboles del pueblo ni los cortafuegos

# pueblo: altura de los que ya hay y los grandes que faltaban
D = os.path.join(AQUI, 'data.json'); d = json.load(open(D)); viejos = d.get('treesN', len(d['trees']) // 3); T = np.array(d['trees'][:viejos * 3], float).reshape(-1, 3); A = []
for (px, pz, r) in T / 10:
    i, j = int((pz - Z0) / P), int((px - X0) / P); k = max(1, round(r / P)); w = a[max(0, i - k):i + k + 1, max(0, j - k):j + k + 1]; A.append(int(w.max()) if w.size else 0)
G = {}
for k, (px, pz) in enumerate(T[:, :2] / 10): G.setdefault((int(px // 8), int(pz // 8)), []).append((px, pz))
nuevos = []
for k in np.nonzero((np.abs(x) < 1790) & (np.abs(z) < 1790) & (h >= 10))[0]:
    c = (int(x[k] // 8), int(z[k] // 8))
    if any(math.hypot(p - x[k], q - z[k]) < 7 for i in (-1, 0, 1) for j in (-1, 0, 1) for p, q in G.get((c[0] + i, c[1] + j), [])): continue
    if rng.random() < .55: nuevos.append((round(x[k] * 10), round(z[k] * 10), round(min(4.6, h[k] * .23) * 10), int(h[k])))
d['treesN'] = viejos; d['trees'] = [int(q) for t in T for q in t] + [q for t in nuevos for q in t[:3]]; d['treesH'] = A + [t[3] for t in nuevos]; print('pueblo', viejos, '+', len(nuevos))
json.dump(d, open(D, 'w'), ensure_ascii=False, separators=(',', ':'))

# cortafuegos (man_made=cutline)
N, Wy = {}, {}
for f in glob.glob(osm + '/osm_*.json'):
    for e in json.load(open(f))['elements']:
        if e['type'] == 'node': N[e['id']] = (round((e['lon'] + 4.39865) * 84849), round(-(e['lat'] - 40.3625) * 111030))
        elif e['type'] == 'way' and e.get('tags', {}).get('man_made') == 'cutline': Wy[e['id']] = e['nodes']
C = []
for w in Wy.values():
    p = [N[i] for i in w if i in N]; q = []
    for b in p + [None]:
        if b and X0 < b[0] < X1 and Z0 < b[1] < Z1 and not (b[0] < 1800 and abs(b[1]) < 1800): q.append(b)
        else:
            if len(q) > 1 and sum(math.dist(s, t) for s, t in zip(q, q[1:])) > 250: C.append([v for t in q for v in t])
            q = []
json.dump(dict(fuente='© colaboradores de OpenStreetMap (ODbL)', c=C), open(SAL + '/cortafuegos.json', 'w'), ensure_ascii=False, separators=(',', ':')); print('cortafuegos', len(C))
