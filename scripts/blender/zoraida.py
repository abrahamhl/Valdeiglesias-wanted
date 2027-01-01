"""Villa Zoraida: palacete andalusí inventado (nadie vivió aquí). Portada con alfiz, patio con alberca y galerías, sala de la cúpula y dos torres."""
import math
from arq import *
CAL, ARE, ROJ, BLA, OSC = '#f1e6d0', '#dcc49a', '#b5552f', '#f7f0e0', '#2a211b'
ZOC = (('laceria', '#ffffff', 1.1), ('liso', ROJ, 1.18), ('revoco', CAL, 3.35), ('yeseria', '#ffffff', 4.1), ('liso', '#d9a84a', 4.16), ('revoco', CAL))
EXT = (('silleria', '#e6d6b8', .8), ('revoco', '#ecdcbc', 4.1), ('yeseria', '#fff4e0', 4.85), ('revoco', '#ecdcbc'))
def hazlo():
    o = Obra('zoraida'); X, Y, Z = V3(1, 0, 0), UP, V3(0, 0, 1)
    # suelos
    o.cara(rect(-13, -11, 13, 11), (0, .03, 0), X, -Z, '#ffffff', 'enchinado'); o.caja(0, -2.4, 0, 27.4, 2.42, 23.4, '#cdbb98', 'silleria'); o.caja(0, -2.4, 13.2, 9, 2.41, 4, '#cdbb98', 'silleria'); o.cara(rect(-4.4, -15.1, 4.4, -11.8), (0, .03, 0), X, -Z, '#ffffff', 'barro')
    for a, b in ((-12.8, -5.2), (5.2, 12.8)): o.cara(rect(a, -1.3, b, 10.8), (0, .05, 0), X, -Z, '#ffffff', 'barro')
    o.cara(rect(-4.8, -1.4, 4.8, 10.8), (0, .05, 0), X, -Z, '#f6efe2', 'marmol')
    # cerca: celosías en las ventanas
    vent = lambda *u: [(q, 1.2, 2.5, 'herradura', 1.25) for q in u]
    o.muro(-13, 11, -4, 11, 5.2, .5, vent(4.6), EXT, ZOC); o.muro(4, 11, 13, 11, 5.2, .5, vent(4.4), EXT, ZOC); o.muro(13, 11, 13, -11, 5.2, .5, vent(5, 14.4), EXT, ZOC); o.muro(13, -11, -13, -11, 5.2, .5, vent(8.6, 17.4), EXT, ZOC); o.muro(-13, -11, -13, 11, 5.2, .5, vent(7.6, 17), EXT, ZOC)
    for x, z, u in ((-8.4, 11, X), (8.4, 11, X), (13, 6, -Z), (13, -3.4, -Z), (4.4, -11, -X), (-4.4, -11, -X), (-13, -3.4, Z), (-13, 6, Z)):
        O = V3(x, 0, z); n = np.cross(u, UP); w = A.scale(hueco('herradura', 1.2, 2.5, 1.25), 1.02, 1.02); o.cara(w, O, u, UP, '#ffffff', 'celosia', uv=(-.72, 1.2, .72, 3.7)); o.cara(A.scale(w, -1, 1, origin=(0, 0)), O, -u, UP, '#ffffff', 'celosia', uv=(-.72, 1.2, .72, 3.7)); o.choca(x, z, 1.3 if abs(u[0]) else .2, .2 if abs(u[0]) else 1.3, 3.8, 0, 1.2)
        o.dovelas(O + n * .25, u, 'herradura', 1.2, 2.5, [ROJ, BLA], .2, .05, 11, fino=1)
        with o.detalle(): o.caja(x + n[0] * .32, 1.12, z + n[2] * .32, 1.6 if abs(u[0]) else .24, .12, .24 if abs(u[0]) else 1.6, BLA)
    for a in ((-12.9, 11, -4.2, 11), (4.2, 11, 12.9, 11), (13, 10.9, 13, -6.8), (8.6, -11, -8.6, -11), (-13, -6.8, -13, 10.9)): o.almenas(*a, 5.2)
    # portada: cuerpo adelantado, gran arco, alfiz de azulejo, paño de sebka y tejaroz
    o.muro(-4, 11.6, 4, 11.6, 8.1, 1.5, [(4, 3.1, 2.7, 'herradura')], (('laceria', '#ffffff', 1.25), ('liso', ROJ, 1.33), ('silleria', '#eedfc2', 5.5), ('revoco', '#f0e2c4')), ZOC[:2] + (('revoco', CAL),), jamba=('laceria', '#ffffff'))
    F = V3(0, 0, 12.35); o.dovelas(F, X, 'herradura', 3.1, 2.7, [ROJ, BLA], .55, .1, 19); al = rect(-2.75, 2.2, 2.75, 5.75).difference(hueco('herradura', 3.1, 2.7).buffer(.55, 6)); o.prisma(al.difference(rect(-2.75, 0, 2.75, 2.6)), F, X, UP, .06, '#ffffff', 'cuenca'); mar = rect(-3, 2.6, 3, 6).difference(rect(-2.75, 2, 2.75, 5.75)); o.prisma(mar, F, X, UP, .12, BLA)
    o.prisma(rect(-3, 6.12, 3, 7.5), F, X, UP, .07, '#ffffff', 'yeseria'); o.prisma(rect(-3.1, 7.5, 3.1, 7.62), F, X, UP, .16, '#d9a84a')
    for s in (-1, 1):
        o.columna(s * 3.45, 12.65, .03, 5.9, .16); o.caja(s * 3.45, 5.93, 12.6, .6, 1.75, .6, BLA, 'yeseria'); o.fanal(s * 2.35, 3.3, 12.75, 1.3, 0, f=60)
        with o.detalle(): o.barra((s * 2.35, 4.15, 12.4), (s * 2.35, 4.15, 12.75), .025, OSC)
        o.maceta(s * 3.45, 13.7, .03, 1.5); o.prisma(rect(0, 0, 1.45, 3.6), (s * 1.5, .05, 10.9), V3(s * .25, 0, -.968), UP, .09 * s, '#ffffff', 'porton', uv=(0, 0, 1.45, 3.6), detras=True)
    for i in range(15): x = -3.9 + i * 7.8 / 14; o.caja(x, 7.72, 12.75, .13, .16, 1.1, '#7a4a28', fino=1)
    o.tejado([(-4.5, 7.8, 13.5), (4.5, 7.8, 13.5), (4.5, 8.7, 11.6), (-4.5, 8.7, 11.6)]); o.tejado([(4.5, 7.8, 9.9), (-4.5, 7.8, 9.9), (-4.5, 8.7, 11.6), (4.5, 8.7, 11.6)])
    # estancias de los lados y sala de la cúpula
    IN = (('laceria', '#ffffff', 1.1), ('liso', ROJ, 1.18), ('revoco', CAL, 2.9), ('yeseria', '#ffffff', 3.75), ('revoco', CAL))
    o.muro(-13, 1.5, -5, 1.5, 4.3, .4, [(5.6, 1.7, 2.1, 'herradura'), (2.4, 1.1, 2.2, 'herradura', 1.1)], ZOC, IN); o.muro(5, 1.5, 13, 1.5, 4.3, .4, [(2.4, 1.7, 2.1, 'herradura'), (5.6, 1.1, 2.2, 'herradura', 1.1)], ZOC, IN)
    o.muro(-5, 1.5, -5, -11, 7, .4, [(8.5, 1.7, 2.1, 'herradura')], IN, IN); o.muro(5, -11, 5, 1.5, 7, .4, [(8, 1.7, 2.1, 'herradura')], IN, IN); o.muro(-5, -10.8, 5, -10.8, 7, .3, [], IN, EXT, y0=0)
    o.muro(-5, 1.5, 5, 1.5, 7, .4, [(1.75, 2.3, 2.45, 'lobulado'), (5, 2.9, 2.75, 'lobulado'), (8.25, 2.3, 2.45, 'lobulado')], ZOC, IN, ch=False, jamba=('yeseria', '#ffffff')); o.choca(0, 1.5, 10, .4, 7, 0, 3.6)
    for x in (-4.75, -3.2 + .12, -1.82, 1.82, 3.2 - .12, 4.75): o.columna(x, 1.75, .05, 2.5, .1, ch=False)
    for x in (-3, 3): pass
    for x in (-2.45, 2.45): o.choca(x, 1.5, .55 + .5, .5, 3)
    for y, h in ((4.75, .95),): # friso de sebka y ventanitas de celosía sobre los arcos
        for i in range(5): x = -4 + i * 2; o.prisma(hueco('medio', .8, 5.3 + .3, 4.9), (x, 0, 1.7), X, UP, .05, '#ffffff', 'celosia', uv=(-.4, 4.9, .4, 6)); o.dovelas((x, 0, 1.7), X, 'medio', .8, 5.6, [ROJ, BLA], .14, .07, 9, fino=1)
    for (a, b), w in (((-9, -4.65), 7.6), ((9, -4.65), 7.6)): o.cara(rect(-4, -6.4, 4, 6.4), (a, 4.02, b), X, Z, '#ffffff', 'artesonado'); o.cara(rect(-4, -6.2, 4, 6.2), (a, 4.3, b), X, -Z, '#ffffff', 'barro'); o.pisa(a, 4.3, b, 8, 12.4)
    o.cara(rect(-5, -6.2, 5, 6.2), (0, 6.5, -4.7), X, Z, '#ffffff', 'artesonado')
    # cúpula de madera con estrella y tejado a cuatro aguas
    o.torno(0, 6.42, -4.7, [(2.9, 0), (2.9, .1), (2.6, .12)], '#c99a3a', 16)
    for i in range(16): # gajos pintados por dentro
        a, b = i / 16 * math.tau, (i + 1) / 16 * math.tau
        for (r, h), (q, k), c in (((2.7, 6.44), (2.1, 6.3), '#7c2f24'), ((2.1, 6.3), (1.2, 6.2), '#1f4a5c'), ((1.2, 6.2), (0.01, 6.16), '#c99a3a')): o.quad([(math.cos(a) * r, h, -4.7 + math.sin(a) * r), (math.cos(b) * r, h, -4.7 + math.sin(b) * r), (math.cos(b) * q, k, -4.7 + math.sin(b) * q), (math.cos(a) * q, k, -4.7 + math.sin(a) * q)], c if i % 2 else '#e6d3a4', 'artesonado' if i % 2 else 'liso', fino=1)
    a, b, c, d, h, H = -5.7, 5.7, 2.2, -11.7, 7, 9.3; o.tejado([(a, h, c), (b, h, c), (.8, H, -4), (-.8, H, -4)]); o.tejado([(b, h, d), (a, h, d), (-.8, H, -5.4), (.8, H, -5.4)]); o.tejado([(b, h, c), (b, h, d), (.8, H, -5.4), (.8, H, -4)]); o.tejado([(a, h, d), (a, h, c), (-.8, H, -4), (-.8, H, -5.4)]); o.torno(0, 9.2, -4.7, [(.5, 0), (.4, .3), (.62, .5), (.5, .95), (.1, 1.25), (.05, 1.5), (.14, 1.7), (.03, 1.9), (0, 2.4)], '#d9a84a', 12)
    for i in range(19): o.caja(-5.4 + i * .6, 6.86, 2, .1, .14, .7, '#7a4a28', fino=1)
    # galerías del patio
    for s in (-1, 1):
        for i in range(4): x = s * (5.1 + i * 2.5); o.columna(x, 4.1, .05, 2.5, .1); (i in (1, 2)) and o.columna(x + s * .28, 4.1, .05, 2.5, .1, ch=False)
        a, b = sorted((s * 4.9, s * 12.95)); o.muro(a, 4.1, b, 4.1, 3.95, .3, [((q - .05 if s > 0 else 8.05 - q + .05), 2.1, 2.5, 'lobulado') for q in (1.45, 4.1, 6.65)], (('yeseria', '#ffffff', 3.85), ('liso', '#d9a84a')), None, y0=0 + 2.5, ch=False, jamba=('liso', BLA)); o.choca(s * 8.95, 4.1, 8, .3, 3.9, 0, 3.4)
        o.tejado([(a, 3.92, 4.75), (b, 3.92, 4.75), (b, 4.75, 1.65), (a, 4.75, 1.65)]); o.fanal(s * 8.9, 2.55, 2.8, 1.1, .9, f=45); o.cara(rect(a, 1.7, b, 4), (0, 3.86, 0), X, Z, '#ffffff', 'tablas')
        # parterre con mirto, naranjo y flores
        xa, za = s * 9.4, 7.9
        for dx, dz, w, d in ((0, -2, 5.6, .4), (0, 2, 5.6, .4), (-2.6, 0, .4, 4.4), (2.6, 0, .4, 4.4)): o.caja(xa + dx, .03, za + dz, w, .42, d, '#4a6a36', bis=.06, ch=1); o.fino = 1; [o.hojas(xa + dx + (random.random() - .5) * w, .4, za + dz + (random.random() - .5) * d, .14, 5, ['#3f5f2e', '#5d7f42', '#6f8f4a'], .09, .5) for _ in range(int((w + d) * 3))]; o.fino = 0
        o.cara(rect(-2.4, -1.8, 2.4, 1.8), (xa, .12, za), X, -Z, '#6d5136'); [o.hojas(xa + random.uniform(-2.1, 2.1), .32, za + random.uniform(-1.5, 1.5), .22, 12, ['#4f7b3c', '#6d8f48', '#c23a52', '#f0c23a', '#f2ece0'], .1, .8) for _ in range(12)]
        # banco de azulejo contra la cerca
        o.caja(s * 12.35, .03, 7.9 - 0, .55, .46, 0.01, BLA); o.caja(s * 5.2, .03, 10.35, 1.7, .46, .55, '#ffffff', 'cuenca', ch=1); o.caja(s * 5.2, .49, 10.35, 1.76, .06, .6, BLA); o.caja(s * 5.2, .49, 10.66, 1.7, .75, .14, '#ffffff', 'cuenca')
        for z in (2.2, 5.3): o.maceta(s * 4.45, z, .05, 1.15)
    # alberca con surtidor en estrella
    for a in ((0, 2.55, 4.6, .4), (0, 9.05, 4.6, .4), (-2.1, 5.8, .4, 6.9), (2.1, 5.8, .4, 6.9)): x, z, w, d = a; o.caja(x, .03, z, w, .42, d, '#ffffff', 'laceria', ch=1); o.caja(x, .45, z, w + .08, .06, d + .08, '#f3ecdf', 'marmol')
    o.cara(rect(-2, -9, 2, -2.6), (0, .33, 0), X, -Z, '#2f8f94', 'cuenca'); o.cara(rect(-2, -9, 2, -2.6), (0, .36, 0), X, -Z, '#58b6b4'); P = shapely.unary_union([rect(-.75, -.75, .75, .75), A.rotate(rect(-.75, -.75, .75, .75), 45)]); o.prisma(P, (0, .3, 5.8), X, -Z, .32, '#ffffff', 'laceria'); o.choca(0, 5.8, 1.5, 1.5, 1.9)
    o.torno(0, .6, 5.8, [(.2, 0), (.14, .1), (.1, .4), (.14, .66), (.5, .78), (.82, .92), (.84, .98), (.76, .98), (.5, .88), (.1, .84), (.07, 1.1), (.12, 1.2), (0, 1.26)], '#f3ecdf', 16, 'marmol')
    with o.detalle(): [o.barra((math.cos(a) * .1, 1.78, 5.8 + math.sin(a) * .1), (math.cos(a) * .5, 1.55, 5.8 + math.sin(a) * .5), .012, '#d8f2f4', 4) for a in [i / 8 * math.tau for i in range(8)]]
    # torres: cuerpo, paños de sebka, ventanas geminadas, almenas, linterna y cúpula gallonada
    for s, H in ((-1, 11), (1, 8.4)):
        x, z = s * 11, -9; h = 2.45
        for n, u in (((0, 0, 1), X), ((1, 0, 0), -Z), ((0, 0, -1), -X), ((-1, 0, 0), Z)):
            n = V3(*n); O = V3(x, 0, z) + n * h; o.cara(rect(-h, -1.5, h, H), O, u, UP, '#ecdcbc', 'revoco'); o.prisma(rect(-h + .5, H - 3.9, h - .5, H - 2.3), O, u, UP, .06, '#ffffff', 'yeseria'); o.prisma(rect(-h + .4, H - 4.05, h - .4, H - 3.9), O, u, UP, .12, ROJ)
            for q in (-.62, .62): w = A.translate(hueco('herradura', .85, H - 1.35, H - 2.15), q); o.cara(w, O + n * .02, u, UP, '#ffffff', 'celosia', uv=(q - .5, H - 2.2, q + .5, H - .6)); o.dovelas(O + n * .01 + u * q, u, 'herradura', .85, H - 1.35, [ROJ, BLA], .16, .07, 11, fino=1)
            o.columna(*(O + n * .08)[[0, 2]], H - 2.2, .95, .06, ch=False, n=8); o.prisma(rect(-h - .15, H - .3, h + .15, H), O - n * .01, u, UP, .2, BLA); e = V3(x, 0, z) + n * h; a, b = e - u * h, e + u * h; o.almenas(a[0], a[2], b[0], b[2], H, gr=.3, paso=.95)
        o.cara(rect(-h, -h, h, h), (x, H, z), X, -Z, '#ffffff', 'barro'); o.choca(x, z, 4.9, 4.9, H)
        o.caja(x, H, z, 2.6, 2.3, 2.6, '#f0e2c4', 'revoco'); o.torno(x, H + 2.3, z, [(1.62, 0), (1.62, .14), (1.4, .16), (1.4, .5), (1.52, .62), (1.5, 1.1), (1.28, 1.6), (.86, 2.05), (.35, 2.32), (.1, 2.42), (.06, 2.7), (.2, 2.9), (.06, 3.1), (.13, 3.25), (.02, 3.4), (0, 3.95)], [BLA] * 4 + ['#2f7a5f', '#2f7a5f', '#37896b', '#2f7a5f', '#2a6d55'] + ['#d9a84a'] * 7, 24, gajos=16)
        for n, u in (((0, 0, 1), X), ((1, 0, 0), -Z), ((0, 0, -1), -X), ((-1, 0, 0), Z)): n = V3(*n); O = V3(x, H, z) + n * 1.3; o.cara(hueco('lobulado', 1.1, 1.05, .1), O + n * .02, u, UP, OSC); o.dovelas(O, u, 'medio', 1.1, 1.05, [ROJ, BLA], .18, .08, 11, fino=1); o.prisma(rect(-1.3, 1.85, 1.3, 2.05), O, u, UP, .06, '#ffffff', 'cuenca')
    # dentro: divanes, alfombras, mesas de latón, lámparas y el abandono
    def divan(x, z, w, ry, c): o.base(x, .05, z, ry); o.caja(0, 0, 0, w, .28, .95, '#ffffff', 'cuenca', ch=1); o.caja(0, .28, .02, w - .06, .2, .9, c, 'tela', bis=.06); [o.caja(-w / 2 + .4 + i * (w - .8) / max(1, int(w / .8) - 1), .46, -.3, .55, .42, .2, ['#c98a2b', '#1d5f8a', '#8c2a26'][i % 3], 'tela', bis=.06) for i in range(int(w / .8))]; o.base()
    def bandeja(x, z): o.torno(x, .05, z, [(.28, 0), (.05, .1), (.05, .36), (.5, .44), (.54, .47), (0, .46)], '#c7a35a', 16, ch=.4); o.torno(x + .1, .51, z, [(.07, 0), (.1, .08), (.05, .17), (.06, .2), (0, .24)], '#b98a3a', 10, fino=1); [o.torno(x + math.cos(a) * .28, .51, z + math.sin(a) * .28, [(.025, 0), (.035, .07), (.03, .07), (0, .02)], '#3f8f7a', 8, fino=1) for a in (1, 2.6, 4.4)]
    def alfombra(x, z, w, d, ry=0): o.base(x, 0, z, ry); o.cara(rect(-w / 2, -d / 2, w / 2, d / 2), (0, .075, 0), X, -Z, '#ffffff', 'alfombra', uv=(-w / 2, -d / 2, w / 2, d / 2)); o.base()
    divan(-9.2, -10, 3, 0, '#7d3742'); divan(-12.2, -3.4, 4, math.pi / 2, '#7d3742'); bandeja(-10.2, -5.6); alfombra(-9.6, -5.4, 4.2, 5.4); alfombra(9.2, -3.6, 3.4, 4.6, .1); divan(7, -10, 2.6, 0, '#2f5a6b'); alfombra(0, -5, 4.4, 6); bandeja(-7.3, -7.6); divan(3.7, -4, 3, -math.pi / 2, '#a8623a')
    o.caja(9.4, .05, -4.6, 1.7, .08, .9, '#6d4527', 'tablas'); o.caja(9.4, .7, -4.6, 1.8, .08, 1, '#6d4527', 'tablas', ch=1); [o.barra((9.4 + a * .75, .05, -4.6 + b * .38), (9.4 + a * .75, .7, -4.6 + b * .38), .05, '#5a3820') for a in (-1, 1) for b in (-1, 1)]
    for x, z in ((-9, -5), (9, -5)): o.fanal(x, 2.7, z, 1.25, .7, f=55)
    o.fanal(0, 3.5, -4.7, 2.2, 1.6, f=150); [o.fanal(math.cos(a) * 1.5, 4.3, -4.7 + math.sin(a) * 1.5, .9, 1.4, f=10) for a in [i / 6 * math.tau for i in range(6)]]
    # estantería con libros y vasijas; escombro y yeso caído
    for x, z, ry in ((-5.42, -8.8, -math.pi / 2), (5.42, -8, math.pi / 2)):
        o.base(x, .05, z, ry); o.caja(0, 0, 0, 2.2, 2.3, .06, '#5a3820', 'tablas'); [o.caja(0, h, .2, 2.2, .06, .42, '#6d4527') for h in (0, .55, 1.1, 1.65, 2.24)]; [o.caja(s * 1.08, 0, .2, .07, 2.3, .42, '#6d4527') for s in (-1, 1)]; o.choca(0, .2, 2.2, .45, 2.3)
        o.fino = 1; [o.caja(-1 + i * .085 + (.3 if i > 9 else 0), .06 + .55 * f, .2, .06, random.uniform(.26, .42), .24, random.choice(['#7c2f24', '#1f4a5c', '#c98a2b', '#2f5a3b', '#d8c9a6'])) for f in range(3) for i in range(19) if random.random() > .25]; [o.torno(-.7 + i * .7, 1.71, .2, [(.07, 0), (.13, .12), (.12, .22), (.05, .3), (.07, .36)], ['#1d5f8a', '#2f7f5b', '#c98a2b'][i], 10) for i in range(3)]; o.fino = 0; o.base()
    with o.detalle():
        for i in range(60): a, r = random.random() * math.tau, random.uniform(5, 12); x, z = math.cos(a) * r, math.sin(a) * r * .85; o.caja(x, .05, z, random.uniform(.08, .3), random.uniform(.04, .14), random.uniform(.08, .26), random.choice([ARE, ROJ, BLA, '#1f6f8b']), ry=random.random() * 3)
    # cascote grande en una esquina (la villa lleva años sola)
    for i in range(9): o.caja(11.9 - random.random() * 1.5, .03, 9.9 - random.random() * 1, random.uniform(.3, .7), random.uniform(.2, .45), random.uniform(.3, .6), random.choice(['#e8d8ba', ARE]), 'revoco', ry=random.random() * 3)
    return o
if __name__ == '__main__': import sys; hazlo().saca(sys.argv[1], 1024, 4)
