"""Interiores y terrazas de la mansión de Ismajaki: lujo mediterráneo actual (curvas, travertino, madera, latón, lino y barro).
Va encima de la casa de next/mansion.js, que pone paredes, escaleras y suelos. Zonas pintables: 1 tela, 2 madera, 3 metal, 4 piedra, 5 parquet y techos."""
import math
from arq import *
Y0, Y1, Y2 = 1.41, 1.49, 4.93
TE, MA, ME, PI, SU = [dict(slot=i) for i in (1, 2, 3, 4, 5)]
W, LINO, CRU, NEG, BAR = '#ffffff', '#efe6d6', '#e2d5bd', '#23201d', '#b8683f'
def hazlo():
    o = Obra('mansion'); X, Y, Z = V3(1, 0, 0), UP, V3(0, 0, 1); R = random; pi = math.pi
    for y, x, z, w, d in ((Y0 - .3, -1.5, 1.5, 37, 33), (Y1 - .2, 0, -8, 32, 11.8), (Y2 - .3, 0, -8, 32, 11.8)): o.tapa.append((x, y, z, w, .16, d))
    for x, z, w, d in ((0, -14.1, 32, .2), (-16.1, -8, .2, 12)): o.tapa.append((x, Y1, z, w, 6, d))
    def redondo(w, d, r): return rect(-w / 2 + r, -d / 2 + r, w / 2 - r, d / 2 - r).buffer(r, 5)
    def losa(x, y, z, pol, h, col, capa='liso', **k): return o.prisma(pol, (x, y, z), X, -Z, h, col, capa, **k)
    def cojin(x, y, z, w, h, d, col, ry=0, rx=.22, **k):
        a = o.b; c, n = math.cos(ry), math.sin(ry); f = math.cos(rx), math.sin(rx); M = np.array([[c, 0, n], [0, 1, 0], [-n, 0, c]]) @ np.array([[1, 0, 0], [0, f[0], f[1]], [0, -f[1], f[0]]]); o.b = [a[0] @ M, o._p((x, y, z))]
        P, N, U, I = [], [], [], []; q = 6
        for s in (1, -1):
            b = len(P)
            for i in range(q + 1):
                for j in range(q + 1): u, v = i / q * 2 - 1, j / q * 2 - 1; e = max(0, (1 - u ** 4) * (1 - v ** 4)) ** .5; P.append((u * w / 2 * (1 - .06 * (1 - v * v)), h / 2 + v * h / 2 * (1 - .06 * (1 - u * u)), s * d / 2 * e)); m = V3(u ** 3 * .8, v ** 3 * .8, s * (.25 + e)); N.append(m / np.linalg.norm(m)); U.append((i / q * w * .3, j / q * h * .3))
            for i in range(q):
                for j in range(q): k0 = b + i * (q + 1) + j; T = [k0, k0 + q + 1, k0 + q + 2, k0, k0 + q + 2, k0 + 1]; I += T if s > 0 else [T[t] for t in (0, 2, 1, 3, 5, 4)]
        o.malla(P, N, U, col, 'tela', I, **k); o.b = a
    def sofa(x, y, z, w, ry, col=LINO, d=1.02, cj=3):
        o.base(x, y, z, ry); losa(0, .06, 0, redondo(w, d, .22), .2, W, 'liso', **MA); losa(0, .25, .02, redondo(w - .02, d, .26), .21, col, 'tela')
        n = max(1, round(w / 1.15))
        for i in range(n): u = -w / 2 + (i + .5) * w / n; o.caja(u, .45, .1, w / n - .03, .13, d - .26, col, 'tela', bis=.05); cojin(u, .5, -d / 2 + .26, w / n - .06, .52, .34, col, rx=.12)
        for s in (-1, 1): losa(s * (w / 2 - .11), .25, .04, redondo(.24, d - .06, .11), .4, col, 'tela')
        P = redondo(w, .26, .12); losa(0, .25, -d / 2 + .13, P, .56, col, 'tela')
        with o.detalle():
            for i in range(cj): cojin((i / max(1, cj - 1) - .5) * (w - .8), .57, -.02 + .05 * (i % 2), .44, .42, .18, [W, CRU, W][i % 3], ry=(i - 1) * .25, rx=.3, **(TE if i % 3 != 1 else {}))
        o.choca(0, 0, w, d, .8); o.base()
    def butaca(x, y, z, ry, col=CRU, **k):
        """Butaca envolvente de borreguillo sobre peana de madera."""
        o.base(x, y, z, ry); o.torno(0, 0, 0, [(.24, 0), (.26, .1)], W, 14, **MA); o.torno(0, .1, 0, [(.34, 0), (.42, .06), (.42, .28), (.36, .34), (0, .35)], col, 18, 'tela', **k); q = G.Point(0, 0).buffer(.5, 9).difference(G.Point(0, 0).buffer(.36, 9)).intersection(G.Polygon([(-.6, .7), (.6, .7), (.6, -.12), (-.6, -.12)])).buffer(-.02).buffer(.02, 3); losa(0, .22, 0, q, .56, col, 'tela', **k); o.choca(0, 0, .8, .8, .7); o.base()
    def silla(x, y, z, ry):
        o.base(x, y, z, ry)
        for a in (-1, 1):
            for b in (-1, 1): o.barra((a * .19, 0, b * .19), (a * .2, .44, b * .2), .02, W, 6, **MA)
            o.barra((a * .2, .44, -.2), (a * .21, .82, -.26), .02, W, 6, fino=1, **MA)
        losa(0, .42, 0, redondo(.48, .48, .12), .07, LINO, 'tela'); q = G.Point(0, 0).buffer(.29, 8).difference(G.Point(0, .06).buffer(.27, 8)).intersection(rect(-.4, .02, .4, .5)); losa(0, .62, 0, q, .2, W, 'tela', **TE); o.base()
    def mesa(x, y, z, w, d, h, capa='travertino', col=W, pie=None, **k):
        losa(x, y + h - .07, z, redondo(w, d, min(w, d) / 2 - .01), .07, col, capa, detras=True, **k)
        for p in (pie or (0,)): o.torno(x + p, y, z, [(.3 * min(1, d), 0), (.17 * min(1, d), h * .3), (.17 * min(1, d), h * .6), (.32 * min(1, d), h - .07)], col, 16, capa, **k)
        o.choca(x, z, w * .85, d * .85, y + h)
    def jarron(x, y, z, e=1., col=BAR, t=0):
        P = [[(.08, 0), (.17, .12), (.2, .28), (.13, .44), (.07, .52), (.1, .58)], [(.12, 0), (.14, .2), (.19, .34), (.1, .42), (.09, .5)], [(.06, 0), (.2, .1), (.21, .16), (.06, .3), (.04, .5), (.06, .54)]][t]; o.torno(x, y, z, [(r * e, h * e) for r, h in P], col, 14)
    def rama(x, y, z, h, col=('#b98a55', '#d6b27a'), n=9):
        with o.detalle():
            for i in range(n): a = R.random() * math.tau; r = R.uniform(.08, .24) * h; p = (x + math.cos(a) * r, y + h * R.uniform(.7, 1), z + math.sin(a) * r); o.barra((x, y, z), p, .006, '#6d5238', 3); o.hojas(*p, .07 * h + .04, 8, list(col), .05 + .02 * h)
    def olivo(x, y, z, h=2.4, pot=1., col=BAR, **k):
        """Olivo en tinaja: tronco retorcido y copa abierta."""
        o.torno(x, y, z, [(.24 * pot, 0), (.4 * pot, .22 * pot), (.46 * pot, .5 * pot), (.38 * pot, .74 * pot), (.42 * pot, .8 * pot), (.34 * pot, .8 * pot), (0, .74 * pot)], col, 16, **k); p = V3(x, y + .7 * pot, z); o.choca(x, z, .8 * pot, .8 * pot, y + h)
        for i in range(4): q = p + V3(R.uniform(-.12, .12), h * .12, R.uniform(-.12, .12)); o.barra(p, q, .075 - i * .012, '#7c6a52', 7, r2=.065 - i * .012); p = q
        for i in range(6): a = i / 6 * math.tau + R.random(); q = p + V3(math.cos(a) * h * .2, h * R.uniform(.1, .26), math.sin(a) * h * .2); o.barra(p, q, .03, '#7c6a52', 4); o.hojas(*q, h * .17, 62, ['#7d8a5c', '#93a070', '#66754a', '#a9b38a'], .062, .8)
        o.hojas(*(p + V3(0, h * .3, 0)), h * .18, 62, ['#7d8a5c', '#93a070', '#a9b38a'], .062, .8)
    def cuadro(x, y, z, w, h, n, dib): # lienzo abstracto con marco de latón
        n = V3(*n); u = np.cross(UP, n); O = V3(x, y, z); o.prisma(rect(-w / 2 - .04, -.04, w / 2 + .04, h + .04), O, u, UP, .05, W, **ME); o.cara(rect(-w / 2, 0, w / 2, h), O + n * .055, u, UP, '#f3ead8', 'tela'); P = rect(-w / 2, 0, w / 2, h)
        for i, (px, py, r, c) in enumerate(dib): o.cara(G.Point(px * w, py * h).buffer(r * h, 9).intersection(P), O + n * (.06 + i * .004), u, UP, c, 'liso')
    def alfombra(x, y, z, P, col=W, **k): o.cara(P, (x, y + .035, z), X, -Z, col, 'tela', **k); o.cara(P.buffer(-.12).difference(P.buffer(-.17)), (x, y + .04, z), X, -Z, CRU, 'tela')
    def aro(x, y, z, r, alto, f=40): # lámpara de aro de latón con luz por dentro
        n = 30
        for i in range(n):
            a, b = i / n * math.tau, (i + 1) / n * math.tau; K = lambda t, q, h: V3(x + math.cos(t) * q, y + h, z + math.sin(t) * q); o.quad([K(b, r, 0), K(a, r, 0), K(a, r, .07), K(b, r, .07)], W, **ME); o.quad([K(a, r - .03, 0), K(b, r - .03, 0), K(b, r - .03, .07), K(a, r - .03, .07)], '#ffe2ac', slot=LUZ); o.quad([K(a, r, 0), K(b, r, 0), K(b, r - .03, 0), K(a, r - .03, 0)], '#ffe2ac', slot=LUZ)
        for i in range(3): a = i / 3 * math.tau; o.barra((x + math.cos(a) * r, y + .07, z + math.sin(a) * r), (x, y + alto, z), .006, NEG, 3, fino=1)
        o.farol(x, y - .1, z, f, .25)
    def pantalla(x, y, z, e=1., f=26): o.torno(x, y, z, [(.14 * e, 0), (.03 * e, .03 * e), (.02 * e, .26 * e)], W, 10, **ME); o.torno(x, y + .26 * e, z, [(.17 * e, 0), (.11 * e, .24 * e)], '#ffe9c6', 14, slot=LUZ); o.farol(x, y + .4 * e, z, f, .14)
    def lamas(x0, x1, y, z, h, n=Z, **k): # panel de listones con relieve
        L = x1 - x0; c = max(2, round(L / .115)); o.caja((x0 + x1) / 2, y, z, L, h, .05, '#3a2a1e')
        for i in range(c): o.caja(x0 + (i + .5) * L / c, y, z + .045, .062, h, .05, W, **MA)

    # ---- parquet y techos de tabla clara ----
    for y, x0, x1, z0, z1 in ((Y1 - .008, -15.8, 7.85, -13.8, -2.15), (Y2 - .008, -7.8, 7.85, -13.8, -2.2)): o.cara(rect(x0, -z1, x1, -z0), (0, y, 0), X, -Z, W, 'tablas', **SU)
    for y, x0, x1, z0, z1 in ((4.9 - .355, -15.8, 7.85, -13.8, -2.15), (4.9 - .355, 8.2, 13.2, -13.7, -2.3), (4.9 - .355, -16.3, 7.9, -1.8, 2.9), (7.82, -7.8, 7.85, -13.8, -2.2)): o.cara(rect(x0, z0, x1, z1), (0, y, 0), X, Z, *((W, 'tablas') if z1 > 0 else ('#fbf5ea', 'revoco')), **(SU if z1 > 0 else {}))
    # ---- salón: chimenea de travertino, panel de lamas y sofás en ele alrededor de dos mesas de piedra ----
    zf = -13.75; lamas(-15.6, -13.55, Y1, zf, 3.05); lamas(-9.35, -5.4, Y1, zf, 3.05); o.caja(-11.45, Y1, -13.5, 4.1, 3.05, .7, W, 'travertino', ch=1, bis=.06)
    o.caja(-11.45, Y1 + .34, -13.14, 2.7, .5, .04, '#120d0a'); o.caja(-11.45, Y1, -12.95, 4.3, .24, .62, W, 'travertino', bis=.05)
    for i in range(13): x = -12.55 + i * .183; o.torno(x, Y1 + .36, -13.08, [(.05, 0), (.06, .08), (.02, .2 + .09 * (i * 7 % 3)), (0, .3 + .09 * (i * 7 % 3))], '#ffa23e' if i % 2 else '#ffd070', 5, slot=LUZ)
    o.farol(-11.45, Y1 + .55, -12.8, 40, .3); o.caja(-11.45, Y1 + 1.12, -13.12, 2.9, 1.62, .05, '#0d0f12', bis=.02); o.caja(-11.45, Y1 + 1.15, -13.085, 2.82, 1.55, .012, '#1c2c3c')
    for i, x in enumerate((-13.1, -9.85)): jarron(x, Y1 + .24, -12.95, .9 - i * .2, ('#e9dcc4', BAR)[i], i); rama(x, Y1 + .68, -12.95, .8)
    alfombra(-11.4, Y1, -7.8, redondo(6.2, 4.8, 1.7), W, **TE); sofa(-11.6, Y1, -5, 4.4, pi, cj=4); sofa(-14.4, Y1, -8.2, 3, pi / 2); butaca(-8.7, Y1, -9.1, -.9); butaca(-8.7, Y1, -6.9, -2.1)
    mesa(-11.7, Y1, -7.9, 1.7, 1.15, .36, **PI); mesa(-10.5, Y1, -7.3, .95, .95, .46, 'liso', W, **MA)
    with o.detalle():
        for i, c in enumerate(('#d9c8a6', '#8f3d2c', '#efe6d6')): o.caja(-11.95, Y1 + .36 + i * .045, -7.85, .42, .04, .3, c, ry=.2 * i)
        o.torno(-11.3, Y1 + .36, -8.05, [(.06, 0), (.2, .06), (.23, .1), (.17, .07), (0, .04)], W, 14, **ME); jarron(-10.5, Y1 + .46, -7.3, .5, '#efe6d6', 2)
    aro(-11.4, Y1 + 2.45, -7.8, .95, .9, 70); aro(-11.2, Y1 + 2.2, -7.6, .55, 1.15, 30)
    o.barra((-15.4, Y1, -10.6), (-15.4, Y1 + 1.9, -10.6), .02, W, 6, **ME); o.torno(-15.4, Y1, -10.6, [(.2, 0), (.2, .03), (0, .04)], W, 14, **ME); o.torno(-15.4, Y1 + 1.6, -10.6, [(.3, 0), (.2, .34)], '#ffe9c6', 16, slot=LUZ); o.farol(-15.4, Y1 + 1.75, -10.6, 34, .2)
    olivo(-6.4, Y1, -12.8, 2.1, .72, CRU); cuadro(-7.6, Y1 + .9, -13.66, 1.5, 1.5, (0, 0, 1), [(-.12, .5, .34, '#c8703f'), (.2, .7, .16, '#23465a'), (.16, .22, .2, '#d9b36a')])
    # armario de las armas: vitrina de latón con fondo de luz
    o.caja(-15.55, Y1, -5.2, .5, 2.5, 1.9, W, bis=.03, ch=1, **MA); o.caja(-15.27, Y1 + .28, -5.2, .03, 1.95, 1.6, '#ffe9c0', slot=LUZ); o.farol(-14.9, Y1 + 1.4, -5.2, 16, .4)
    for i in range(4): y = Y1 + .5 + i * .42; o.barra((-15.2, y, -5.8), (-15.2, y + .05, -4.75), .035, '#23262b', 6); o.caja(-15.2, y - .15, -5.72, .05, .17, .12, '#4a3020')
    for a in (-6.02, -4.38): o.caja(-15.25, Y1 + .2, a, .05, 2.1, .04, W, **ME)

    # ---- comedor: mesa ovalada de mármol, ocho sillas y lámpara de esferas ----
    alfombra(-3, Y1, -8.6, redondo(3.7, 5.4, 1.2), '#d9cbb0'); mesa(-3, Y1, -8.6, 1.35, 4, .76, 'marmol', pie=()); [o.torno(-3, Y1, -8.6 + s * 1.15, [(.42, 0), (.3, .12), (.2, .36), (.3, .6), (.44, .69)], W, 18, 'marmol') for s in (-1, 1)]
    for s in (-1, 1): [silla(-3 + s * 1.02, Y1, -10 + i * .93, -s * pi / 2) for i in range(4)]
    o.caja(-3, Y1 + 3.02, -8.6, .16, .06, 2.6, W, **ME)
    for i in range(7): z = -9.75 + i * .38; h = (.95, 1.3, .8, 1.15, .9, 1.35, 1)[i]; o.barra((-3, Y1 + 3.02 - h, z), (-3, Y1 + 3.02, z), .006, W, 3, **ME); o.torno(-3 + (.1 if i % 2 else -.1) * 0, Y1 + 2.82 - h, z, [(0, 0), (.1, .03), (.13, .12), (.1, .2), (.02, .24)], '#fff0cf', 12, slot=LUZ)
    o.farol(-3, Y1 + 1.7, -9.2, 34, .3); o.farol(-3, Y1 + 1.7, -8, 34, .3); jarron(-3, Y1 + .76, -8.6, .72, '#efe6d6', 0); rama(-3, Y1 + 1.15, -8.6, .9, ('#7d8a5c', '#93a070', '#a9b38a'), 12)
    with o.detalle():
        for s in (-1, 1):
            for i in range(4): z = -10 + i * .93; o.torno(-3 + s * .45, Y1 + .765, z, [(0, 0), (.13, .005), (.15, .02), (.12, .012), (0, .01)], W, 14); o.torno(-3 + s * .28, Y1 + .765, z + .2, [(.035, 0), (.005, .01), (.005, .09), (.04, .13), (.035, .2)], '#cfe0e4', 8)
    # ---- cocina: columnas de lamas, frente de mármol, campana de estuco e isla de cantos redondos ----
    lamas(.35, 1.95, Y1, -13.62, 3.05); o.choca(1.15, -13.5, 1.7, .8, Y1 + 3); lamas(6.25, 7.8, Y1, -13.62, 3.05); o.choca(7, -13.5, 1.6, .8, Y1 + 3); o.caja(4.1, Y1, -13.5, 4.3, .9, .72, W, bis=.02, ch=1, **MA); o.caja(4.1, Y1 + .9, -13.48, 4.3, .06, .78, W, 'marmol'); o.cara(rect(1.95, .96, 6.25, 2.75), (0, Y1, -13.79), X, UP, W, 'marmol')
    P = G.Polygon([(-.95, 0), (.95, 0), (.95, .16), (.5, .9), (.42, 1.5), (-.42, 1.5), (-.5, .9), (-.95, .16)]); o.prisma(P, (4.1, Y1 + 1.6, -13.8), X, UP, .56, '#f2e8d6', 'revoco'); o.caja(4.1, Y1 + 1.58, -13.24, 1.94, .1, .06, W, **MA); o.caja(4.1, Y1 + .96, -13.5, .9, .02, .52, '#17181a')
    for i in range(4): o.torno(3.85 + i % 2 * .5, Y1 + .975, -13.62 + i // 2 * .24, [(.09, 0), (.09, .012), (.05, .014)], '#3c3f44', 10, fino=1)
    for s in (-1, 1): o.caja(4.1 + s * 1.6, Y1 + 1.95, -13.66, .95, .05, .28, W, **MA); o.farol(4.1 + s * 1.6, Y1 + 1.8, -13.4, 9, .1)
    with o.detalle():
        for i in range(12): s = -1 if i < 6 else 1; j = i % 6; o.torno(4.1 + s * 1.6 - .36 + j * .145, Y1 + 2, -13.66, [(.05, 0), (.06, .1 + .05 * (j % 3)), (.03, .16 + .05 * (j % 3)), (.035, .2 + .05 * (j % 3))], [BAR, '#efe6d6', '#6f8a7a', '#d9b36a'][j % 4], 8)
        o.barra((2.7, Y1 + .96, -13.55), (2.7, Y1 + 1.3, -13.55), .016, W, 6, **ME); o.barra((2.7, Y1 + 1.3, -13.55), (2.7, Y1 + 1.3, -13.3), .016, W, 6, **ME); jarron(5.6, Y1 + .96, -13.5, .55, BAR, 1); rama(5.6, Y1 + 1.2, -13.5, .5, ('#5d8440', '#7ea25a'))
    losa(3.6, Y1, -10, redondo(3.4, 1.05, .5), .9, W, 'liso', **MA); losa(3.6, Y1 + .9, -10, redondo(3.75, 1.4, .66), .08, W, 'marmol', detras=True); losa(3.6, Y1, -10, redondo(3.44, 1.09, .52), .09, W, **ME); o.choca(3.6, -10, 3.4, 1.1, Y1 + .98); Q = redondo(3.4, 1.05, .5)
    with o.detalle():
        for i in range(64): p = Q.exterior.interpolate(i / 64, normalized=True); o.torno(3.6 + p.x, Y1 + .09, -10 - p.y, [(.028, 0), (.028, .81)], W, 5, **MA)
        o.torno(3, Y1 + .98, -10.1, [(.08, 0), (.24, .07), (.27, .12), (.2, .09), (0, .05)], '#efe6d6', 14); [o.torno(3 + math.cos(i * 2.1) * .1, Y1 + 1.05, -10.1 + math.sin(i * 2.1) * .1, [(0, 0), (.06, .05), (.05, .1), (0, .115)], ['#e08a2c', '#d9a62e', '#c8521f'][i], 8) for i in range(3)]
    for i in range(3): x = 2.5 + i * 1.1; o.torno(x, Y1, -8.75, [(.2, 0), (.2, .02), (.03, .04), (.03, .62)], W, 12, **ME); o.torno(x, Y1 + .62, -8.75, [(.18, 0), (.21, .04), (.2, .1), (0, .12)], LINO, 14, 'tela'); o.choca(x, -8.75, .3, .3, Y1 + .7); o.barra((x, Y1 + 2.1, -10), (x, Y1 + 3.08, -10), .006, NEG, 3); o.torno(x, Y1 + 1.86, -10, [(.2, 0), (.19, .06), (.06, .2), (.03, .26)], W, 16, **ME); o.torno(x, Y1 + 1.86, -10, [(.17, .01), (0, .03)], '#ffe9c0', 12, slot=LUZ); o.farol(x, Y1 + 1.75, -10, 18, .1)

    # ---- entrada de doble altura: consola curva, nichos con arco, lámpara de vidrio en cascada ----
    for z in (-11.9, -9.9): # nichos iluminados
        a = hueco('medio', .95, 1.35, 0); O = V3(8.2, Y1 + .55, z); o.prisma(a.buffer(.1).difference(a), O, -Z, UP, .09, W, 'travertino'); o.cara(a, O + X * .012, -Z, UP, '#d8b98d', 'revoco'); o.caja(8.38, Y1 + .5, z, .34, .06, 1.1, W, 'travertino'); jarron(8.38, Y1 + .56, z, 1.15, (BAR, '#efe6d6')[z > -11], z > -11); o.farol(8.5, Y1 + 1.9, z, 8, .08)
    losa(9.2, Y1, -6.2, redondo(.42, 1.8, .2), .78, W, 'travertino'); o.choca(9.2, -6.2, .42, 1.8, Y1 + .8); jarron(9.2, Y1 + .78, -6.7, .7, '#23465a', 0); rama(9.2, Y1 + 1.12, -6.7, 1, ('#e7dcc6', '#d6b27a')); pantalla(9.2, Y1 + .78, -5.6, .8, 20); alfombra(11.2, Y1, -6, redondo(2.6, 5, 1.2), W, **TE)
    for i in range(15): a = i * 2.4; r = .14 + .055 * i; h = 6.2 - i * .19 + (i % 3) * .12; x, z = 11.2 + math.cos(a) * r, -6.6 + math.sin(a) * r; o.barra((x, Y1 + h - .9, z), (x, Y1 + 7.6, z), .005, W, 3, fino=1, **ME); o.torno(x, Y1 + h - 1.2, z, [(0, 0), (.09, .05), (.12, .16), (.07, .28), (.015, .33)], '#ffe6b8', 10, slot=LUZ)
    o.farol(11.2, Y1 + 4, -6.6, 90, .5); olivo(9.1, Y1, -3, 2.3, .72, CRU); cuadro(12.2, Y1 + 1, -13.72, 1.8, 2.3, (0, 0, 1), [(-.1, .32, .3, '#23465a'), (.14, .62, .22, '#c8703f'), (-.16, .8, .1, '#d9b36a')])

    # ---- dormitorio: cabecero de arcos tapizado, cama baja, tocador y vestidor de lamas ----
    y = Y2; alfombra(-3, y, -11.2, redondo(6, 4.6, 1.3), W, **TE); lamas(-6.6, .6, y, -13.74, 2.7); losa(-3, y, -11.95, redondo(4, 3.7, .35), .22, W, **MA); losa(-3, y + .2, -11.9, redondo(3.4, 3.3, .22), .3, '#f6f0e4', 'tela'); losa(-3, y + .5, -11.35, redondo(3.52, 2.2, .24), .1, LINO, 'tela'); losa(-3, y + .59, -10.75, redondo(3.56, .9, .12), .04, W, 'tela', **TE); o.choca(-3, -11.95, 4, 3.7, y + .5)
    for i in range(5): a = hueco('medio', .74, 1.05, 0); o.prisma(a, (-4.6 + i * .8, y + .2, -13.66), X, UP, .16, LINO, 'tela')
    for i in range(4): cojin(-4.2 + i * .8, y + .52, -13.15 + .1 * (i % 2), .72, .5, .26, ('#fbf7ee', CRU)[i % 2], rx=.35)
    with o.detalle(): cojin(-3.35, y + .55, -12.75, .5, .4, .2, W, rx=.45, **TE); cojin(-2.6, y + .55, -12.72, .5, .4, .2, W, rx=.45, **TE)
    for s in (-1, 1): x = -3 + s * 2.55; o.torno(x, y, -13.25, [(.3, 0), (.3, .5), (.33, .52), (.33, .56), (0, .56)], W, 18, 'travertino'); o.choca(x, -13.25, .6, .6, y + .55); pantalla(x, y + .56, -13.25, .9, 26)
    losa(-3, y, -9.6, redondo(2.6, .6, .28), .42, CRU, 'tela'); o.choca(-3, -9.6, 2.6, .6, y + .42); sofa(-5.7, y, -4, 2.5, pi, cj=3); mesa(-5.6, y, -5.6, .9, .9, .4, **PI); aro(-3, y + 2.1, -8, .8, .8, 60); butaca(-7.1, y, -6, 1.9, W, **TE); olivo(-7.2, y, -12.9, 1.9, .6, CRU)
    o.caja(7.6, y, -6.6, .62, 2.62, 7.2, '#2d2119'); o.choca(7.5, -6.6, .85, 7.4, y + 2.6)
    for i in range(6): o.caja(7.25, y, -10.2 + i * 1.44, .7, 2.62, .05, W, **MA)
    for h in (.02, 1.95, 2.58): o.caja(7.25, y + h, -6.6, .7, .05, 7.2, W, **MA)
    o.caja(7.0, y + 1.93, -6.6, .04, .02, 7.1, '#ffe9c0', slot=LUZ); [o.farol(6.9, y + 1.8, -9.4 + i * 1.9, 14, .15) for i in range(4)]
    for j in range(5):
        z0 = -9.48 + j * 1.44; o.barra((7.25, y + 1.8, z0 - .66), (7.25, y + 1.8, z0 + .66), .014, W, 5, **ME)
        for i in range(7): c = ['#c0392b', '#f4f1e8', '#1b1b1d', '#c9a227', '#23465a', '#5c6b4c', '#c8703f'][(i + j * 3) % 7]; h = 1.05 + .12 * ((i * 5 + j) % 3); o.caja(7.25, y + 1.74 - h, z0 - .54 + i * .18, .46, h, .07, c, 'tela', bis=.02)
        with o.detalle(): [o.caja(7.1, y + .08, z0 - .4 + i * .27, .28, .1, .1, ['#e9e4d8', '#7a1f1f', '#1b1b1d', '#c98a1e'][(i + j) % 4], bis=.03) for i in range(4)]
    losa(5, y, -5, redondo(1.3, .8, .36), .46, W, 'tela', **TE); o.choca(5, -5, 1.2, .8, y + .46); o.prisma(hueco('medio', 1, 1.5, 0).buffer(.05), (2.85, y + .1, -6), -Z, UP, .05, W, **ME); o.cara(hueco('medio', 1, 1.5, 0), (2.91, y + .1, -6), -Z, UP, '#c3d3d8')

    # ---- terraza de arriba: salón de fuera con mesa de fuego y tinajas ----
    sofa(-12.4, y, 1.7, 3.8, pi, CRU, cj=4); sofa(-9.4, y, -.7, 2.6, -pi / 2, CRU); butaca(-14.9, y, -.4, 1.3); losa(-12.2, y, -.5, redondo(1.7, 1.1, .5), .36, W, 'travertino'); o.choca(-12.2, -.5, 1.5, 1, y + .36); [o.torno(-12.7 + i * .2, y + .36, -.5, [(.05, 0), (.06, .06), (0, .2 + .06 * (i % 2))], '#ffb04a', 5, slot=LUZ) for i in range(6)]; o.farol(-12.2, y + .6, -.5, 40, .3)
    olivo(-15.5, y, 2.1, 2, .7); olivo(7.1, y, 2.1, 2, .7); olivo(-8.9, y, -13.1, 2, .7); alfombra(-12.1, y, -.2, redondo(5.6, 3.8, .3), '#d8c9ac')

    # ---- porche: comedor de verano, faroles, buganvilla en los pilares y tinajas ----
    y = Y0
    for x in (-15.6, -7.8, -.2, 7.6):
        o.fanal(x, y + 1.75, 2.98, 1.05, 0, col='#2b2723', f=34); o.caja(x, y + 2.42, 2.86, .06, .06, .3, NEG)
    for x, c in ((-15.6, ('#c2256e', '#e0528f', '#a81d5c')), (7.6, ('#c2256e', '#e0528f', '#d63a80'))): # buganvilla que trepa
        p = V3(x + .36, y, 2.86)
        for i in range(7): q = V3(x + .36 * math.cos(i * 1.3), y + (i + 1) * .42, 2.6 + .4 * math.sin(i * 1.3 + 1)); o.barra(p, q, .035, '#6b5038', 5); o.hojas(*q, .34, 30, ['#4a7034', '#5d8440'], .1); o.hojas(*q, .38, 26, list(c), .09); p = q
        for i in range(7): o.hojas(x + (i - 3) * .38, y + 3.05 - abs(i - 3) * .07, 2.95, .3, 26, list(c) + ['#4a7034'], .1, .6)
        o.torno(x + .1, y, 3.3, [(.3, 0), (.36, .3), (.33, .4), (0, .36)], BAR, 14)
    for x, z, e in ((-19.3, 16.4, 1.1), (11.3, 16.6, 1.1), (16.5, 2.6, 1), (-19.2, 3.8, 1)): olivo(x, y, z, 2.5, e)
    for x, z, e in ((-18.2, 3.4, .9), (-18.7, 2.6, .6), (15.6, 2.9, .75), (12.2, 16.9, .8)): o.torno(x, y, z, [(r * e, h * e) for r, h in ((.2, 0), (.42, .32), (.5, .7), (.42, 1.05), (.24, 1.24), (.3, 1.32), (.22, 1.3))], BAR, 16, ch=.4 * e)
    mesa(-3.9, y, .6, 3.2, 1.15, .76, 'liso', W, pie=(-1, 1), **MA); [silla(-5.1 + i * .8, y, .6 + s * .95, 0 if s < 0 else pi) for i in range(4) for s in (-1, 1)]; o.torno(-3.9, y + .76, .6, [(.1, 0), (.22, .06), (.25, .11), (0, .06)], BAR, 12)
    # celosías de madera a los lados del porche
    for z in (-1.2, 1.2): o.caja(-16.05, y, z, .05, 2.9, 1.9, W, 'lamas', **MA)

    # ---- piscina: camas balinesas, tumbonas curvas, ducha y la barra de azulejo ----
    for z in (7.2, 12.6):
        o.base(-18.1, y, z, pi / 2); losa(0, .04, 0, redondo(2.1, 2.1, .1), .22, W, **MA); losa(0, .26, 0, redondo(2, 2, .2), .2, '#fbf7ee', 'tela'); o.choca(0, 0, 2.1, 2.1, .46)
        for a in (-1, 1):
            for b in (-1, 1): o.caja(a * 1.05, 0, b * 1.05, .1, 2.45, .1, W, **MA)
            o.caja(a * 1.05, 2.4, 0, .1, .1, 2.2, W, **MA); o.caja(0, 2.4, a * 1.05, 2.2, .1, .1, W, **MA)
            for i in range(5): o.quad([(a * 1.07, .1, -1 + i * .09), (a * (1.02 + .06 * (i % 2)), .1, -.91 + i * .09), (a * (1.02 + .06 * (i % 2)), 2.4, -.96 + i * .06), (a * 1.07, 2.4, -1 + i * .05)], '#fbf5e8', 'tela', dos=True, fino=1)
        o.quad([(-1.1, 2.47, 1.1), (1.1, 2.47, 1.1), (1.1, 2.47, -1.1), (-1.1, 2.47, -1.1)], '#f6eedd', 'tela', dos=True); [cojin(-.6 + i * .6, .48, -.72, .56, .42, .22, [W, CRU, W][i], rx=.35, **(TE if i != 1 else {})) for i in range(3)]; o.base()
    for x in (-10.4, -8.2, -1.8, .4): # tumbonas de lamas mirando al agua
        o.base(x, y, 15.2, pi); losa(0, 0, .3, redondo(.6, 1.2, .1), .12, W, 'travertino'); P = G.Polygon([(-1, .2), (.3, .2), (.95, .62), (.98, .55), (.34, .1), (-1, .1)]); [o.prisma(P, (s * .34 + (.03 if s > 0 else -.03), 0, .0), -Z, UP, .05, W, detras=True, **MA) for s in (-1, 1)]; o.quad([(-.33, .22, 1), (.33, .22, 1), (.33, .22, -.3), (-.33, .22, -.3)], '#fbf7ee', 'tela'); o.quad([(-.33, .22, -.3), (.33, .22, -.3), (.33, .64, -.95), (-.33, .64, -.95)], '#fbf7ee', 'tela'); cojin(0, .5, -.72, .46, .14, .22, W, rx=0, **TE); o.base()
    o.caja(9.6, y, 5.4, 4, 1.02, .8, W, 'cuenca', ch=1); o.caja(9.6, y + 1.02, 5.4, 4.3, .08, 1.1, W, 'marmol', abajo=True); [(o.torno(8.3 + i * 1.3, y, 6.45, [(.2, 0), (.03, .04), (.03, .66)], W, 12, **ME), o.torno(8.3 + i * 1.3, y + .66, 6.45, [(.18, 0), (.21, .05), (0, .1)], W, 14, 'tela', **TE), o.choca(8.3 + i * 1.3, 6.45, .3, .3, y + .7)) for i in range(3)]
    for a in (7.7, 11.6):
        for b in (4.5, 7.3): o.caja(a, y, b, .14, 2.6, .14, W, ch=1, **MA)
    for b in (4.5, 7.3): o.caja(9.65, y + 2.6, b, 4.5, .16, .12, W, **MA)
    for i in range(17): o.caja(7.6 + i * .256, y + 2.76, 5.9, .06, .12, 3.4, W, **MA)
    for i in range(3): x = 8.5 + i * 1.15; o.torno(x, y + 1.95, 5.6, [(.26, 0), (.22, .16), (.08, .3), (.02, .34)], '#c9a064', 14, 'tela'); o.torno(x, y + 1.97, 5.6, [(.12, 0), (0, .1)], '#ffe6b0', 8, slot=LUZ); o.barra((x, y + 2.28, 5.6), (x, y + 2.8, 5.6), .01, NEG, 3); o.farol(x, y + 1.85, 5.6, 18, .12)
    with o.detalle():
        for i in range(9): o.torno(7.95 + i * .2, y + 1.1, 5.2 + .06 * (i % 2), [(.045, 0), (.045, .18), (.016, .24), (.018, .33)], ['#1f7a3d', '#c98a1e', '#e9e4d8', '#7a1f1f', '#23465a'][i % 5], 8)
        for i in range(5): o.torno(10.1 + i * .16, y + 1.1, 5.3, [(.035, 0), (.005, .01), (.005, .08), (.045, .14), (.04, .2)], '#cfe0e4', 8)
    # hoguera del jardín: aro de travertino y asientos de obra curvos
    o.torno(-17, .1, 23.4, [(1.05, 0), (1.05, .42), (.72, .42), (.72, .2), (0, .2)], W, 24, 'travertino', suave=False, ch=.9); [o.torno(-17 + math.cos(i * 2.4) * .3, .3, 23.4 + math.sin(i * 2.4) * .3, [(.09, 0), (.12, .12), (0, .5 + .12 * (i % 3))], ['#ff9a34', '#ffc552'][i % 2], 6, slot=LUZ) for i in range(7)]; o.farol(-17, .9, 23.4, 90, .4)
    q = G.Point(0, 0).buffer(3.4, 14).difference(G.Point(0, 0).buffer(2.45, 14)).difference(rect(-.9, 0, .9, 5)).difference(rect(1, -.9, 5, .9)); losa(-17, .1, 23.4, q, .42, '#efe3cd', 'revoco'); losa(-17, .52, 23.4, q.buffer(-.06), .12, LINO, 'tela'); [o.choca(-17 + math.cos(a) * 2.95, 23.4 - math.sin(a) * 2.95, 1, 1, .6) for a in (.95, 1.25 + .6 * 1.4, 2.6, 3.3, 3.9, 4.5, 5.1, 5.6)]
    with o.detalle(): [cojin(-17 + math.cos(a) * 3.02, .62, 23.4 - math.sin(a) * 3.02, .5, .42, .2, [W, BAR, CRU][i % 3], ry=a + pi / 2 + pi, rx=.3, **(TE if i % 3 == 0 else {})) for i, a in enumerate((1.1, 2.1, 2.7, 3.4, 4.1, 4.7, 5.4))]
    # paso de losas, agaves y lavanda por el jardín
    for i in range(11): o.base(-5 + math.sin(i * .5) * 1.1 - i * .75, .1, 21.2 + i * .28, R.random()); losa(0, 0, 0, redondo(1, .72, .2), .05, W, 'travertino'); o.base()
    for x, z in ((6, 20.4), (8.2, 21.6), (-24.5, 22), (-25.5, 9.5), (14.6, 21.4), (21.5, 9.8)):
        for i in range(16): a = i * 2.4; e = .5 + .03 * i; u = V3(math.cos(a), 0, math.sin(a)); w = np.cross(u, UP) * .07; b = V3(x, .1, z); m, t = b + u * e * .5 + UP * .35, b + u * e * .85 + UP * (.75 - .02 * i); o.quad([b - w, b + w, m + w * 1.1, m - w * 1.1], '#7d9a86', dos=True); o.malla([m - w * 1.1, m + w * 1.1, t], [UP] * 3, [(0, 0)] * 3, '#8fae97', 'liso', [0, 2, 1])
        for i in range(5): o.torno(x + math.cos(i * 1.26) * 1.05, .06, z + math.sin(i * 1.26) * 1.05, [(.2, 0), (.24, .1), (.12, .2), (0, .22)], ['#cbb997', '#b7a78d', '#d8cbb0'][i % 3], 7)
    for i in range(22): x, z = -8.5 + (i % 11) * .75, 18.9 + (i // 11) * .55; x += 9 if i % 11 > 5 else 0; o.hojas(x, .34, z, .26, 16, ['#8d7bb5', '#a893cc', '#6f8a5a', '#7a68a3'], .11, 1.1)
    return o
if __name__ == '__main__': import sys; hazlo().saca(sys.argv[1], 1024, 3)
