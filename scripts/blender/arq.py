"""Taller de edificios: arcos, muros con zócalo y friso, columnas, tejados y muebles, en ejes del juego (x derecha, y arriba, z al frente).
Al acabar, Cycles hornea dos imágenes en una (arriba la sombra propia, abajo la luz de los faroles) y sale un .bin con todo lo que
necesita next/obras.js: mallas en dos grupos (lo gordo y el detalle fino), colores, capa de capas.webp, choques y suelos.
Formato: uint32 largo de la cabecera + JSON + trozos a 4 bytes (posición int16/256, normal int8, color uint8, hueco/capa uint8, uv int16/1024, luz uint16, índices)."""
import json, math, os, random, struct
import numpy as np, shapely, shapely.geometry as G, shapely.affinity as A, mapbox_earcut as earcut
from capas import NOMBRES
CAPA = {n: i for i, n in enumerate(NOMBRES)}
# metros que mide cada capa
MIDE = dict(liso=1, revoco=4, yeseria=1.5, laceria=1.1, cuenca=.62, celosia=1.2, artesonado=2, porton=1, travertino=2.4, tablas=1.3, lamas=1, silleria=2.2, teja=1.25, barro=1.6, marmol=2.4, persiana=1, carteles=1, alfombra=1, tela=1, enchinado=3.4, ladrillo=1)
LUZ = 200
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def rect(x0, y0, x1, y1): return G.box(x0, y0, x1, y1)
def hueco(tipo, w, h, y0=0):
    """Hueco de puerta o ventana centrado en x = 0: w ancho, h arranque del arco."""
    r = w / 2
    if tipo == 'recto': return rect(-r, y0, r, h)
    if tipo == 'herradura': R = w * .565; cy = h + math.sqrt(R * R - r * r); return rect(-r, y0, r, h + .02).union(G.Point(0, cy).buffer(R, 9).intersection(rect(-R, h, R, cy + R)))
    if tipo == 'lobulado':
        n = 7; P = [rect(-r, y0, r, h), G.Point(0, h).buffer(r * .84, 6).intersection(rect(-r, h - .02, r, h + r * 2))]
        for i in range(n): a = math.pi * (i + .5) / n; P.append(G.Point(math.cos(a) * r * .8, h + math.sin(a) * r * .95).buffer(r * .215, 3))
        return shapely.unary_union(P).intersection(rect(-r, y0, r, h + r * 2))
    if tipo == 'carpanel': return rect(-r, y0, r, h).union(A.scale(G.Point(0, h).buffer(r, 7), 1, .5).intersection(rect(-r, h, r, h + r)))
    return rect(-r, y0, r, h).union(G.Point(0, h).buffer(r, 8).intersection(rect(-r, h, r, h + r)))
V3 = lambda *a: np.array(a, float); UP = V3(0, 1, 0)
class Obra:
    def __init__(s, nombre): s.n = nombre; s.g = [dict(P=[], N=[], U=[], C=[], S=[], I=[], k=0) for _ in range(2)]; s.muros = []; s.plantas = []; s.subes = []; s.lamp = []; s.tapa = []; s.b = [np.eye(3), V3(0, 0, 0)]; s.fino = 0; random.seed(5)
    # ---- base: todo lo que se ponga después va girado y movido
    def base(s, x=0, y=0, z=0, ry=0): c, n = math.cos(ry), math.sin(ry); s.b = [np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]]), V3(x, y, z)]; s.ry = ry; return s
    ry = 0
    def _p(s, p): return s.b[0] @ np.asarray(p, float) + s.b[1]
    def malla(s, P, N, U, col, capa='liso', I=None, slot=0, ruido=0, fino=None):
        g = s.g[s.fino if fino is None else fino]; n = len(P); c = np.array([rgb(q) for q in col] if isinstance(col, list) else [rgb(col)] * n, float)
        U = np.asarray(U, float) * (capa != 'liso'); U = U - np.round((U.min(0) + U.max(0)) / 2)
        if ruido: c = c * (1 + (random.random() - .5) * ruido)
        g['P'] += [s._p(p) for p in P]; g['N'] += [s.b[0] @ np.asarray(q, float) for q in N]; g['U'] += list(U); g['C'] += list(np.clip(c, 0, 255)); g['S'] += [(slot, CAPA[capa])] * n; k = g['k']; g['I'] += [k + i for i in (I if I is not None else range(n))]; g['k'] += n; return s
    def cara(s, pol, O, u, v, col, capa='liso', esc=None, uv=None, **o):
        """Polígono de shapely en el plano O + u·x + v·y. Mira hacia u × v. uv: (ancho, alto) para que la capa entre justa."""
        u, v, O = map(lambda q: np.asarray(q, float), (u, v, O)); n = np.cross(u, v); m = esc or MIDE[capa]
        for q in (pol.geoms if hasattr(pol, 'geoms') else [pol]):
            if q.geom_type != 'Polygon' or q.area < 1e-5: continue
            q = G.polygon.orient(q); R = [np.array(q.exterior.coords[:-1])] + [np.array(h.coords[:-1]) for h in q.interiors]; X = np.concatenate(R); I = earcut.triangulate_float64(X, np.cumsum([len(r) for r in R]).astype('u4')); T = X[I].reshape(-1, 3, 2); e, f = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]; a = e[:, 0] * f[:, 1] - e[:, 1] * f[:, 0]; I = I.reshape(-1, 3); I[a < 0] = I[a < 0][:, ::-1]
            if uv: U = [((x - uv[0]) / (uv[2] - uv[0]), (y - uv[1]) / (uv[3] - uv[1])) for x, y in X]
            else: U = [(x / m, y / m) for x, y in X]
            s.malla([O + u * x + v * y for x, y in X], [n] * len(X), U, col, capa, I.ravel(), **o)
        return s
    def canto(s, pol, O, u, v, d, col, capa='liso', fuera=True, esc=None, **o):
        """Las caras de canto de un polígono extruido d hacia u × v (hacia fuera, o hacia dentro de un hueco)."""
        u, v, O = map(lambda q: np.asarray(q, float), (u, v, O)); n = np.cross(u, v); m = esc or MIDE[capa]
        for q in (pol.geoms if hasattr(pol, 'geoms') else [pol]):
            if q.geom_type != 'Polygon': continue
            for r in [G.polygon.orient(q).exterior] + list(G.polygon.orient(q).interiors):
                c = np.array(r.coords); L = 0; k = len(c) - 1; T = [(c[i + 1] - c[i]) / max(1e-9, np.hypot(*(c[i + 1] - c[i]))) for i in range(k)]
                for i in range(k):
                    a, b = c[i], c[i + 1]; l = np.hypot(*(b - a))
                    if l < 1e-4: continue
                    t = T[i]; f = 1 if fuera else -1; no = (u * t[1] - v * t[0]) * f
                    def sm(w): q = T[w]; return (u * q[1] - v * q[0]) * f if np.dot(q, t) > .8 else no
                    na, nb = no + sm(i - 1), no + sm((i + 1) % k); na /= np.linalg.norm(na); nb /= np.linalg.norm(nb); A_, B_ = O + u * a[0] + v * a[1], O + u * b[0] + v * b[1]
                    s.malla([A_, B_, B_ + n * d, A_ + n * d], [na, nb, nb, na], [(L / m, 0), ((L + l) / m, 0), ((L + l) / m, d / m), (L / m, d / m)], col, capa, [0, 1, 2, 0, 2, 3] if fuera else [0, 2, 1, 0, 3, 2], **o); L += l
        return s
    def prisma(s, pol, O, u, v, d, col, capa='liso', lat=None, detras=False, **o):
        n = np.cross(np.asarray(u, float), np.asarray(v, float)); O = np.asarray(O, float); s.cara(pol, O + n * d, u, v, col, capa, **o); o.pop('uv', None); s.canto(pol, O, u, v, d, lat or col, 'liso', **o)
        if detras: s.cara(A.scale(pol, -1, 1, origin=(0, 0)), O, -np.asarray(u, float), v, col, capa, **o)
        return s
    def caja(s, x, y, z, w, h, d, col, capa='liso', ry=0, esc=None, bis=0, abajo=False, ch=0, uv=False, **o):
        """Caja con el centro abajo. bis: canto matado. ch: choca. uv: la capa entra entera en la cara de delante."""
        c, q = math.cos(ry), math.sin(ry); X = V3(c, 0, -q); Z = V3(q, 0, c); O = V3(x, y, z); a, b = w / 2 - bis, d / 2 - bis; H = h - bis
        for u, l, f in ((X, a, b + bis), (-Z, b, a + bis), (-X, a, b + bis), (Z, b, a + bis)): n = np.cross(u, UP); s.cara(rect(-l, 0, l, H), O + n * f, u, UP, col, capa, esc, uv=(-l, 0, l, H) if uv and f == b + bis else None, **o)
        s.cara(rect(-a, -b, a, b), O + UP * h, X, -Z, col, capa, esc, **o)
        if abajo: s.cara(rect(-a, -b, a, b), O, X, Z, col, capa, esc, **o)
        if bis:
            k = [(a, b), (-a, b), (-a, -b), (a, -b)]; t = bis
            for i in range(4):
                (x0, z0), (x1, z1) = k[i], k[(i + 1) % 4]; e = V3(x1 - x0, 0, z1 - z0); e /= max(1e-9, np.linalg.norm(e)); no = V3(-e[2], 0, e[0]) * -1; no = no if np.dot(no, V3(x0 + x1, 0, z0 + z1)) > 0 else -no; W = lambda p: O + X * p[0] + UP * p[1] + Z * p[2]; R = lambda p: X * p[0] + UP * p[1] + Z * p[2]
                A0, B0 = V3(x0, h, z0), V3(x1, h, z1); A1, B1 = A0 + no * t - UP * t, B0 + no * t - UP * t; m = (no + UP) / 1.414; s._quad([W(A0), W(B0), W(B1), W(A1)], R(m), col, **o)
                p2 = V3(-(e[2]) * -1, 0, e[0] * -1); nx = k[(i + 1) % 4]; f2 = V3(k[(i + 2) % 4][0] - nx[0], 0, k[(i + 2) % 4][1] - nx[1]); f2 /= max(1e-9, np.linalg.norm(f2)); n2 = V3(f2[2], 0, -f2[0]); n2 = n2 if np.dot(n2, V3(nx[0] + k[(i + 2) % 4][0], 0, nx[1] + k[(i + 2) % 4][1])) > 0 else -n2; P0, P1 = B0 + no * t - UP * t, B0 + n2 * t - UP * t; m = (no + n2) / 1.414; s._quad([W(P0), W(P1), W(V3(P1[0], 0, P1[2])), W(V3(P0[0], 0, P0[2]))], R(m), col, **o); s._tri([W(B0), W(P0), W(P1)], R((no + n2 + UP) / 1.732), col, **o)
        if ch: s.choca(x, z, w, d, y + h, ry, y)
        return s
    def _quad(s, P, n, col, **o): f = np.dot(np.cross(P[1] - P[0], P[2] - P[0]), n) > 0; return s.malla(P, [n] * 4, [(0, 0), (1, 0), (1, 1), (0, 1)], col, 'liso', [0, 1, 2, 0, 2, 3] if f else [0, 2, 1, 0, 3, 2], **o)
    def _tri(s, P, n, col, **o): f = np.dot(np.cross(P[1] - P[0], P[2] - P[0]), n) > 0; return s.malla(P, [n] * 3, [(0, 0), (1, 0), (1, 1)], col, 'liso', [0, 1, 2] if f else [0, 2, 1], **o)
    def quad(s, P, col, capa='liso', esc=None, uv=None, dos=False, **o):
        """Cuatro puntos sueltos en orden contrario a las agujas mirándolos de frente."""
        P = [np.asarray(p, float) for p in P]; n = np.cross(P[1] - P[0], P[3] - P[0]); n /= np.linalg.norm(n); m = esc or MIDE[capa]; a, b = np.linalg.norm(P[1] - P[0]) / m, np.linalg.norm(P[3] - P[0]) / m; U = uv or [(0, 0), (a, 0), (a, b), (0, b)]; s.malla(P, [n] * 4, U, col, capa, [0, 1, 2, 0, 2, 3], **o)
        if dos: s.malla(P, [-n] * 4, U, col, capa, [0, 2, 1, 0, 3, 2], **o)
        return s
    def torno(s, x, y, z, perfil, col, n=12, capa='liso', gajos=0, suave=True, vu=1, ch=0, eje=None, **o):
        """Pieza de revolución: perfil [(radio, altura), …] de abajo arriba. gajos: cúpula gallonada."""
        P, N, U, I, C = [], [], [], [], []; k = len(perfil); O = V3(x, y, z)
        M = np.eye(3)
        if eje is not None: e = np.asarray(eje, float); e /= np.linalg.norm(e); t = np.cross(e, V3(0, 0, 1) if abs(e[2]) < .9 else V3(1, 0, 0)); t /= np.linalg.norm(t); M = np.stack([t, e, np.cross(t, e)], 1)
        for i, (r, h) in enumerate(perfil):
            a, b = perfil[max(0, i - 1)], perfil[min(k - 1, i + 1)]; dr, dh = b[0] - a[0], b[1] - a[1]; l = math.hypot(dr, dh) or 1
            for j in range(n + 1):
                t = j / n * math.tau; g = 1 + .05 * abs(math.sin(t * gajos / 2)) if gajos else 1; q = V3(math.cos(t), 0, math.sin(t)); P.append(O + M @ (q * r * g + UP * h)); N.append(M @ (q * dh / l - UP * dr / l)); U.append((j / n * vu, h)); C.append(col if not isinstance(col, list) else col[min(i, len(col) - 1)])
        for i in range(k - 1):
            for j in range(n):
                a, b = i * (n + 1) + j, i * (n + 1) + j + 1; c, d = a + n + 1, b + n + 1
                if perfil[i + 1][0] > 1e-6: I += [a, c, d]
                if perfil[i][0] > 1e-6: I += [a, d, b]
        s.malla(P, N, U, C, capa, I, **o)
        if ch: s.choca(x, z, ch * 2, ch * 2, y + perfil[-1][1], 0, y)
        return s
    def barra(s, a, b, r, col, n=6, r2=None, **o): d = np.asarray(b, float) - np.asarray(a, float); return s.torno(*a, [(r, 0), (r if r2 is None else r2, np.linalg.norm(d))], col, n, eje=d, **o)
    # ---- arquitectura
    def choca(s, x, z, w, d, top, ry=0, bot=0): p = s._p((x, 0, z)); s.muros.append([round(float(v), 3) for v in (p[0], p[2], w, d, top + s.b[1][1], ry + s.ry, bot + s.b[1][1])]); return s
    def pisa(s, x, y, z, w, d): p = s._p((x, y, z)); s.plantas.append([round(float(v), 3) for v in (p[0], p[1], p[2], w, d, s.ry)]); return s
    def farol(s, x, y, z, f=30, r=.12): p = s._p((x, y, z)); s.lamp.append((*p, f, r)); return s
    def muro(s, x0, z0, x1, z1, h, gr=.4, H=(), fuera=(('revoco', '#f0e6d2'),), dentro=None, y0=0, jamba=('liso', '#efe6d4'), remate='#e2d2b2', ch=True):
        """De (x0,z0) a (x1,z1): la cara de fuera queda a la derecha según se anda (de -x a +x, mira a +z).
        H: [(u, ancho, arranque, tipo, desde)]. fuera/dentro: franjas [(capa, color, hasta qué altura)], la última hasta arriba."""
        L = math.hypot(x1 - x0, z1 - z0); u = V3(x1 - x0, 0, z1 - z0) / L; n = np.cross(u, UP); O = V3(x0, 0, z0); hs = [(A.translate(hueco(t, w, a, y), q), q, w, y) for q, w, a, t, y in [(*e, *(('medio', 0)[len(e) - 3:])) for e in H]]; P = rect(0, y0, L, h)
        for q, *_ in hs: P = P.difference(q if q.bounds[1] > y0 + .01 else q.union(rect(q.bounds[0], y0 - 1, q.bounds[2], q.bounds[1] + .01)) if q.bounds[1] <= .01 else q)
        for lado, fr in ((1, fuera), (-1, dentro or fuera)):
            a = y0
            for e in fr: b = min(h, e[2]) if len(e) > 2 else h; z = P.intersection(rect(0, a, L, b)); z = z if lado > 0 else A.scale(z, -1, 1, origin=(0, 0)); s.cara(z, O + n * gr / 2 * lado, u * lado, UP, e[1], e[0], ruido=0); a = b
        for q, *_ in hs: s.canto(q.intersection(rect(0, y0, L, h)), O - n * gr / 2, u, UP, gr, jamba[1], jamba[0], fuera=False)
        s.cara(rect(0, -gr / 2, L, gr / 2), O + UP * h, u, -n, remate); s.cara(rect(-gr / 2, y0, gr / 2, h), O, -n, UP, fuera[-1][1], fuera[-1][0]); s.cara(rect(-gr / 2, y0, gr / 2, h), O + u * L, n, UP, fuera[-1][1], fuera[-1][0])
        if ch:
            ry = math.atan2(-(z1 - z0), x1 - x0); a = 0
            def bl(p, q, bo, to):
                if q - p > .04 and to - bo > .05: m = O + u * (p + q) / 2; s.choca(m[0], m[2], q - p, gr, to, ry, bo)
            for q, c, w, y in sorted(hs, key=lambda e: e[1]): bl(a, c - w / 2, y0, h); bl(c - w / 2, c + w / 2, q.bounds[3] - .1, h); (y > .3) and bl(c - w / 2, c + w / 2, y0, y); a = c + w / 2
            bl(a, L, y0, h)
        return s
    def dovelas(s, O, u, tipo, w, h, cols, gr=.34, d=.07, n=15, **o):
        """Rosca de dovelas alrededor de un arco, en relieve sobre el muro."""
        O, u = np.asarray(O, float), np.asarray(u, float); n_ = np.cross(u, UP); he = tipo == 'herradura'; r = w * .565 if he else w / 2; cy = h + (math.sqrt(r * r - w * w / 4) if he else 0); a0, a1 = (-.42, math.pi + .42) if he else (0, math.pi); K = lambda a, q, e: O + u * math.cos(a) * q + UP * (cy + math.sin(a) * q) + n_ * e
        for i in range(n):
            a, b = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n; c = cols[i % len(cols)]; R = r + gr; s.quad([K(a, r, d), K(a, R, d), K(b, R, d), K(b, r, d)], c, **o); s.quad([K(a, R, d), K(a, R, 0), K(b, R, 0), K(b, R, d)], c, **o); s.quad([K(a, r, 0), K(a, r, d), K(b, r, d), K(b, r, 0)], c, **o)
        return s
    def columna(s, x, z, y, h, r=.11, col='#efe9dd', cap='#f3ead8', n=9, ch=True):
        s.torno(x, y, z, [(r * 1.7, 0), (r * 1.7, .06), (r * 1.25, .1), (r * 1.35, .15), (r, .19), (r * .92, h - .42), (r * 1.15, h - .4), (r * .95, h - .37)], col, n, 'marmol'); s.torno(x, y, z, [(r * .95, h - .37), (r * 1.2, h - .26), (r * 1.25, h - .2), (r * 1.7, h - .12)], cap, n); s.caja(x, y + h - .13, z, r * 3.5, .13, r * 3.5, cap)
        with s.detalle():
            for i in range(6): a = i / 6 * math.tau; s.torno(x + math.cos(a) * r * 1.25, y + h - .31, z + math.sin(a) * r * 1.25, [(0, 0), (r * .4, .1), (0, .17)], '#dcc79c', 4)
        if ch: s.choca(x, z, r * 2.6, r * 2.6, y + h)
        return s
    def detalle(s):
        class D:
            def __enter__(d): d.a = s.fino; s.fino = 1
            def __exit__(d, *_): s.fino = d.a
        return D()
    def almenas(s, x0, z0, x1, z1, y, col='#e8d8ba', paso=1.05, gr=.36):
        L = math.hypot(x1 - x0, z1 - z0); u = V3(x1 - x0, 0, z1 - z0) / L; n = np.cross(u, UP); k = int(L / paso); P = G.Polygon([(-.36, 0), (.36, 0), (.36, .26), (.24, .26), (.24, .48), (.12, .48), (.12, .7), (-.12, .7), (-.12, .48), (-.24, .48), (-.24, .26), (-.36, .26)])
        for i in range(k): s.prisma(P, V3(x0, y, z0) + u * (L * (i + .5) / k) - n * gr / 2, u, UP, gr, col, detras=True)
        return s
    def tejado(s, P, col='#ffffff', alero='#8a5730', gr=.12):
        """Faldón de teja: cuatro puntos, primero el alero de izquierda a derecha."""
        P = [np.asarray(p, float) for p in P]; s.quad(P, col, 'teja'); n = np.cross(P[1] - P[0], P[3] - P[0]); n /= np.linalg.norm(n); Q = [p - n * gr for p in P]; s.quad([Q[1], Q[0], Q[3], Q[2]], alero, 'tablas')
        for a, b in ((0, 1), (1, 2), (3, 0)): s.quad([Q[a], Q[b], P[b], P[a]], '#a9613f')
        return s
    def hojas(s, x, y, z, r, n, cols, t=.09, sy=1., **o):
        R = random
        for i in range(n): v = V3(R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)); v /= np.linalg.norm(v); p = V3(x, y, z) + v * V3(1, sy, 1) * r * (.55 + .5 * R.random()); a = np.cross(v, V3(R.random(), R.random(), R.random())); a /= np.linalg.norm(a); b = np.cross(v, a); w = t * (.7 + .6 * R.random()); s.malla([p - b * w, p + a * w * .55, p + b * w + v * w * .3, p - a * w * .55], [v] * 4, [(0, 0)] * 4, cols[R.randrange(len(cols))], 'liso', [0, 1, 2, 0, 2, 3] if np.dot(np.cross(a * .55 + b, b * 2), v) > 0 else [0, 2, 1, 0, 3, 2], ruido=.35, **o)
        return s
    def maceta(s, x, z, y=0, e=1., flor=('#d1263a', '#e8506a'), col='#b8643c'):
        s.torno(x, y, z, [(.15 * e, 0), (.23 * e, .36 * e), (.27 * e, .36 * e), (.27 * e, .44 * e), (.21 * e, .44 * e), (.2 * e, .4 * e), (0, .4 * e)], col, 10); s.hojas(x, y + .62 * e, z, .27 * e, 46, ['#4a7034', '#5d8440', '#3f642f'], .1 * e, .8)
        with s.detalle(): s.hojas(x, y + .7 * e, z, .29 * e, 16, list(flor), .06 * e, .75)
        return s
    def fanal(s, x, y, z, e=1., cadena=0, col='#5a4326', f=26):
        """Farol de latón calado con su luz."""
        s.torno(x, y, z, [(0, 0), (.09 * e, .05 * e), (.17 * e, .1 * e)], col, 8, suave=False); s.torno(x, y, z, [(.15 * e, .1 * e), (.17 * e, .28 * e), (.12 * e, .42 * e)], '#ffd890', 8, slot=LUZ); s.torno(x, y, z, [(.19 * e, .4 * e), (.1 * e, .52 * e), (.03 * e, .6 * e), (0, .66 * e)], col, 8)
        with s.detalle():
            for i in range(8): a = i / 8 * math.tau; c, q = math.cos(a), math.sin(a); s.barra((x + c * .165 * e, y + .1 * e, z + q * .165 * e), (x + c * .185 * e, y + .3 * e, z + q * .185 * e), .009 * e, col, 4); s.barra((x + c * .185 * e, y + .3 * e, z + q * .185 * e), (x + c * .13 * e, y + .43 * e, z + q * .13 * e), .009 * e, col, 4)
            if cadena: s.barra((x, y + .6 * e, z), (x, y + .6 * e + cadena, z), .012, col, 4)
        return s.farol(x, y + .25 * e, z, f, .1)
    # ---- hornear y sacar
    def saca(s, carpeta, px=1024, dist=5, muestras=48):
        if os.environ.get('RAPIDO'): px, muestras = 512, 12
        import bpy, xatlas
        from PIL import Image, ImageFilter
        a, b = s.g; nb = len(a['I']); P = np.array(a['P'] + b['P']); N = np.array(a['N'] + b['N']); U = np.array(a['U'] + b['U']); C = np.array(a['C'] + b['C']); S = np.array(a['S'] + b['S']); I = np.array(a['I'] + [i + a['k'] for i in b['I']]).reshape(-1, 3)
        at = xatlas.Atlas(); at.add_mesh(P.astype('f4'), I.astype('u4'), N.astype('f4')); po = xatlas.PackOptions(); po.padding = 2; po.resolution = px; po.bruteForce = False; po.create_image = False; co = xatlas.ChartOptions(); co.max_iterations = 1; co.normal_deviation_weight = 4
        at.generate(co, po); m, J, L = at[0]; L = np.asarray(L); esc = 1
        P, N, U, C, S = P[m], N[m], U[m], C[m], S[m]; I = np.asarray(J).reshape(-1, 3)
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = muestras; sc.cycles.max_bounces = 2; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = dist; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
        me = bpy.data.meshes.new('o'); B = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); me.from_pydata(B.tolist(), [], I.tolist()); uv = me.uv_layers.new(name='l'); uv.data.foreach_set('uv', L[I.ravel()].astype('f4').ravel()); me.normals_split_custom_set_from_vertices(np.stack([N[:, 0], -N[:, 2], N[:, 1]], 1).tolist()); o = bpy.data.objects.new('o', me); sc.collection.objects.link(o)
        im = bpy.data.images.new('i', px, px, float_buffer=True); mt = bpy.data.materials.new('m'); mt.use_nodes = True; nt = mt.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; nt.nodes.active = t; nt.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.7, .66, .6, 1); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = 1; me.materials.append(mt)
        bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 0, -.02)); bpy.context.object.data.materials.append(bpy.data.materials.new('s'))
        for x, y, z, W, h, d in s.tapa: bpy.ops.mesh.primitive_cube_add(size=1, location=(x, -z, y + h / 2)); bpy.context.object.scale = (W, d, h)
        for x, y, z, f, r in s.lamp: l = bpy.data.lights.new('l', 'POINT'); l.energy = f; l.shadow_soft_size = r; q = bpy.data.objects.new('l', l); q.location = (x, -z, y); q.visible_camera = False; sc.collection.objects.link(q)
        lz = (S[:, 0] == LUZ)
        if lz.any(): # las bombillas no se tapan a sí mismas
            pass
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; sc.render.bake.margin = 6; out = []
        for tipo in ('AO', 'DIFFUSE'):
            if tipo == 'DIFFUSE' and not s.lamp: out.append(np.zeros((px, px))); continue
            if tipo == 'DIFFUSE': sc.render.bake.use_pass_color = False
            bpy.ops.object.bake(type=tipo, margin=6, use_clear=True); q = np.empty(px * px * 4, 'f4'); im.pixels.foreach_get(q); out.append(q.reshape(px, px, 4)[::-1, :, 0])
        ao = np.clip(out[0], 0, 1); lu = 1 - np.exp(-np.clip(out[1], 0, 50) * 1.6); I2 = np.concatenate([ao, lu]); Image.fromarray((I2 * 255).astype('u1')).filter(ImageFilter.GaussianBlur(.7)).save(f'{carpeta}/{s.n}.webp', quality=76, method=6)
        nv = len(P); assert abs(P).max() < 127 and abs(U).max() < 31.9, (abs(P).max(), abs(U).max())
        cab = dict(v=nv, i=int(I.size), base=int(nb), muros=s.muros, plantas=s.plantas, subes=s.subes, luces=[[round(float(v), 2) for v in l[:4]] for l in s.lamp]); D = [np.concatenate([np.round(P * 256), np.zeros((nv, 1))], 1).astype('<i2'), np.concatenate([np.round(N / np.maximum(1e-9, np.linalg.norm(N, axis=1))[:, None] * 127), np.zeros((nv, 1))], 1).astype('i1'), np.concatenate([np.round(C), S[:, :1]], 1).astype('u1'), np.round(U * 1024).astype('<i2'), np.round(np.clip(L, 0, 1) * 65535).astype('<u2'), S[:, 1].astype('u1'), I.astype('<u4' if nv > 65535 else '<u2').ravel()]
        j = json.dumps(cab, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); f = struct.pack('<I', len(j)) + j
        for d in D: q = d.tobytes(); f += q + b'\0' * (-len(q) % 4)
        open(f'{carpeta}/{s.n}.bin', 'wb').write(f); print(s.n, 'vértices', nv, 'triángulos', I.shape[0], 'base', nb // 3, 'KB', len(f) // 1024, 'luces', len(s.lamp), 'choques', len(s.muros), flush=True)
