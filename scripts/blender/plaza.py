"""Plaza de toros de San Martín. De la foto aérea del IGN (PNOA): ruedo, tendidos con vomitorios y grada cubierta de norte a suroeste.
De la web municipal y de Mirador Madrid: es de mediados del XIX, sobre un convento, y la puerta con arco de medio punto de granito es la del
convento. El resto de la fachada (color, faroles, carteles) es recreación. Origen: el centro del ruedo; y = 0, el suelo de la puerta."""
import math
from arq import *
R1, R0, T, PG, N = 31, 22.4, 7, 5, 64; PASO = (R1 - 1.6 - R0) / T; RB = R0 - 1.5; X, Z = V3(1, 0, 0), V3(0, 0, 1); TAU = math.tau
CAL, ALM, OCR, GRA, BLA, ROJ, MAD = '#f2ecdf', '#9a4028', '#c8974a', '#cfc8ba', '#f7f2e6', '#a5322a', '#7a4f2c'
P = lambda a, r, h: V3(math.cos(a) * r, h, math.sin(a) * r)
mPG = (PG + .5) / N * TAU; CUB = 3.48 # hacia dónde mira el centro de la grada cubierta (199°)
cub = lambda m: math.cos(m - CUB) > .25
def aro(o, a0, a1, r, h0, h1, col, capa='liso', dentro=False, k=1, rr=None, esc=None, **q):
    rr = r if rr is None else rr; m = esc or MIDE[capa]; Q, M, U, I = [], [], [], []; s = -1 if dentro else 1
    for i in range(k + 1): a = a0 + (a1 - a0) * i / k; n = V3(math.cos(a), 0, math.sin(a)) * s; Q += [P(a, r, h0), P(a, rr, h1)]; M += [n, n]; u = a * R0 / m * (-1 if not dentro else 1); U += [(u % 1 + (u - a0 * R0 / m * (-1 if not dentro else 1)) - (u % 1) + (a0 * R0 / m) % 1, h0 / m), ((u - a0 * R0 / m * (-1 if not dentro else 1)) + (a0 * R0 / m) % 1, h1 / m)]
    for i in range(k): a = i * 2; I += [a, a + 1, a + 3, a, a + 3, a + 2] if not dentro else [a, a + 3, a + 1, a, a + 2, a + 3]
    o.malla(Q, M, U, col, capa, I, **q)
def piso(o, a0, a1, ra, rb, h, col, capa='liso', k=1, abajo=False, hb=None, esc=None, **q):
    m = esc or MIDE[capa]; Q, U, I = [], [], []; hb = h if hb is None else hb
    for i in range(k + 1): a = a0 + (a1 - a0) * i / k; p, s = P(a, ra, h), P(a, rb, hb); Q += [p, s]; U += [(a * R0 / m % 8, ra / m % 8), (a * R0 / m % 8, ra / m % 8 + (rb - ra) / m)] if k == 1 else [((a - a0) * R0 / m, 0), ((a - a0) * R0 / m, (rb - ra) / m)]
    if k == 1: U[2] = (U[0][0] + (a1 - a0) * R0 / m, U[0][1]); U[3] = (U[2][0], U[1][1])
    for i in range(k): a = i * 2; I += [a, a + 3, a + 1, a, a + 2, a + 3] if not abajo else [a, a + 1, a + 3, a, a + 3, a + 2]
    t = (hb - h) / max(.01, rb - ra); M = []
    for i in range(k + 1): a = a0 + (a1 - a0) * i / k; n = V3(-math.cos(a) * t, 1, -math.sin(a) * t); n = n / np.linalg.norm(n) * (-1 if abajo else 1); M += [n, n]
    o.malla(Q, M, U, col, capa, I, **q)
def hazlo():
    o = Obra('plaza'); D = TAU / N; W = R1 * math.sin(D / 2); AP = R1 * math.cos(D / 2)
    def seg(i): m = (i + .5) * D; n = V3(math.cos(m), 0, math.sin(m)); return m, n * AP, V3(n[2], 0, -n[0]), n
    # ---- ruedo, callejón y barreras
    piso(o, 0, TAU, 0, RB, 0, '#dcb06c', 'revoco', 48, esc=7); piso(o, 0, TAU, RB, R0, .0, '#cda465', 'revoco', 48, esc=6); [piso(o, 0, TAU, r, r + .16, .015, '#f4ead2', k=64) for r in (7.2, 10.4)]
    for i in range(N):
        a, b = i * D, (i + 1) * D; m = (a + b) / 2; pg = i == PG; tor = i == (PG + 32) % N or i in (28, 44)
        if not pg:
            aro(o, a, b, RB, 0, 1.52, '#c04334' if not tor else '#8c2a20', 'tablas', True); aro(o, a, b, RB + .12, 0, 1.52, '#c04334', 'tablas'); piso(o, a, b, RB - .03, RB + .15, 1.6, BLA); aro(o, a, b, RB - .03, 1.5, 1.6, BLA, dentro=True); aro(o, a, b, RB - .012, .9, .98, BLA, dentro=True)
            if not tor: aro(o, a, b, RB - .24, .3, .4, BLA, dentro=True); piso(o, a, b, RB - .24, RB, .4, BLA)
            else:
                with o.detalle(): [aro(o, a + D * q, a + D * (q + .04), RB - .03, .05, 1.5, BLA, dentro=True) for q in (0, .48, .96)]
            aro(o, a, b, R0, 0, .3, GRA, 'silleria', True); aro(o, a, b, R0, .3, 1.45, CAL, 'revoco', True); aro(o, a, b, R0 - .02, 1.05, 1.4, '#ffffff', 'cuenca', True, esc=.7)
        # ---- tendidos
        for k in range(3 if pg else 0, T):
            r = R0 + k * PASO; h = 1.7 + k * .62; aro(o, a, b, r, h - .62 if k else 1.42, h, '#d6cfc0', 'silleria', True); piso(o, a, b, r - .05, r + PASO, h, '#d9d3c6' if k % 2 else '#cbc4b5', 'travertino')
        al = 9.7 if cub(m) else 7.4; piso(o, a, b, R0 + T * PASO, R1 - .4, 1.7 + T * .62 - .3, '#c2b8a6', 'travertino'); aro(o, a, b, R1 - .5, 5.4, al, CAL, 'revoco', True); aro(o, a, b, R1 - .53, 5.6, 6.5, ALM, dentro=True)
        # ---- fachada: zócalo de sillería, planta de arcos ciegos, imposta, ventanas y cornisa
        _, O, u, n = seg(i); K = lambda x0, y0, x1, y1: rect(max(-W, x0), y0, min(W, x1), y1); w = lambda: None
        fr = (i % 2 == 0); pol = K(-9, -3, 9, al)
        if abs(i - PG) > 1:
            if fr and i % 16 not in (0,): h1 = hueco('medio', 1.7, 2.15, .9); o.cara(pol.difference(h1).intersection(rect(-9, .9, 9, 9.7)), O, u, UP, CAL, 'revoco'); o.canto(h1, O - n * .16, u, UP, .16, CAL, fuera=False); o.cara(h1, O - n * .16, u, UP, '#e4d2ae', 'revoco'); o.dovelas(O, u, 'medio', 1.7, 2.15, [ALM, '#b4553a'], .2, .05, 9)
            else: o.cara(pol.intersection(rect(-9, .9, 9, 4.2)), O, u, UP, CAL, 'revoco'); o.cara(pol.intersection(rect(-9, 4.2, 9, 9.7)), O, u, UP, CAL, 'revoco') if not (fr and i % 16 == 0) else o.cara(pol.intersection(rect(-9, 4.2, 9, 9.7)), O, u, UP, CAL, 'revoco')
        else: o.cara(pol.intersection(rect(-9, 3.4 if i == PG else .9, 9, 9.7)), O, u, UP, CAL, 'revoco')
        if i != PG: o.prisma(K(-9, -3.4, 9, .9), O, u, UP, .1, GRA, 'silleria')
        o.prisma(K(-9, 4.2, 9, 4.46), O, u, UP, .14, OCR); o.prisma(K(-9, al - .42, 9, al - .16), O, u, UP, .12, OCR); o.prisma(K(-9, al - .16, 9, al), O, u, UP, .28, BLA); o.cara(rect(-W, -.3, W, .55), O + UP * al, u, -n, BLA)
        with o.detalle(): [o.caja(*(O + u * ((q + .5) / 5 * 2 - 1) * W + n * .16 + UP * (al - .56)), .2, .15, .2, BLA, ry=math.pi / 2 - (i + .5) * D) for q in range(5)]
        if i % 2: # ventana geminada con persiana y pilastras a los lados
            for q in (-.42, .42): h2 = A.translate(hueco('medio', .66, 6.1, 5), q); o.cara(h2, O + n * .02, u, UP, '#6f8f7a' if i % 4 == 1 else '#6f8f7a', 'persiana', uv=(q - .36, 4.98, q + .36, 6.45)); o.dovelas(O + u * q, u, 'medio', .66, 6.1, [ALM, '#b4553a'], .13, .06, 7, fino=1)
            o.prisma(rect(-.95, 4.84, .95, 5), O, u, UP, .14, BLA)
        elif abs(i - PG) > 1: o.prisma(K(-.28, 4.46, .28, al - .42), O, u, UP, .1, '#ece2cb', 'revoco'); o.prisma(K(-.36, al - .8, .36, al - .56), O, u, UP, .16, BLA)
        if i % 4 == 2: q = O + n * -.1; o.caja(q[0], al, q[2], .5, .3, .5, GRA, ry=math.pi / 2 - (i + .5) * D); o.torno(q[0], al + .3, q[2], [(.1, 0), (.16, .06), (.24, .2), (.25, .32), (.18, .48), (0, .56)], GRA, 10)
        # ---- grada cubierta: tejado, viga, columnas de hierro con sus arquillos y barandilla
        if cub(m):
            ri = R0 + 3.55; piso(o, a, b, ri, R1 + .35, 8.6, '#666c74', 'lamas', hb=9.95, esc=1.4); piso(o, a, b, ri, R1 - .4, 8.42, MAD, 'tablas', abajo=True, hb=9.6); aro(o, a, b, ri, 8.2, 8.62, MAD, 'tablas', True); aro(o, a, b, ri + .12, 8.2, 8.5, MAD, 'tablas'); aro(o, a, b, R1 + .35, 9.7, 9.95, '#4f545b')
            rb = R0 + 4 * PASO - .06; yb = 1.7 + 3 * .62; aro(o, a, b, rb, yb + .95, yb + 1.03, '#2c4a3b', dentro=True); piso(o, a, b, rb - .04, rb + .05, yb + 1.03, '#2c4a3b')
            with o.detalle(): [o.barra(P(a + D * q / 7, rb, yb), P(a + D * q / 7, rb, yb + .96), .014, '#2c4a3b', 4) for q in range(7)]
            if i % 2 == 0:
                q = P(a, ri + .06, 0); y = 1.7 + 3 * .62; o.torno(q[0], y, q[2], [(.13, 0), (.13, .25), (.065, .32), (.055, 3.9), (.12, 4.02), (.14, 4.1)], '#2c4a3b', 8)
                with o.detalle(): [o.barra(P(a, ri + .06, y + 3.6), P(a + e * D * .28, ri + .06, 8.24), .025, '#2c4a3b', 4) or o.barra(P(a + e * D * .28, ri + .06, 8.0), P(a + e * D * .62, ri + .06, 8.24), .02, '#2c4a3b', 4) for e in (-1, 1)]
            if i % 6 == 0: q = P(m, ri + 1.4, 0); o.fanal(q[0], 7.35, q[2], 1, .75, f=90)
    # ---- escalerillas entre tendidos y vomitorios
    for i in range(16):
        a = (i + .5) / 16 * TAU
        if abs(math.sin((a - mPG) / 2)) < .09: continue
        for k in range(1, T): r = R0 + k * PASO; o.base(*P(a, r - .22, 0), -a); o.caja(0, 1.7 + (k - 1) * .62, 0, .46, .31, .95, '#eae3d4', 'travertino'); o.base()
    for a in (.0, 1.12, 1.85, 2.72, 4.35, 5.4):
        o.base(*P(a, R0 + 3 * PASO, 0), -a); y = 1.7 + 2 * .62; o.caja(0, y, 0, PASO * 2.1, 1.95, 1.9, CAL, 'revoco'); o.cara(rect(-.62, 0, .62, 1.6), (-PASO * 1.05 - .01, y + .02, 0), Z, UP, '#241c18'); o.caja(0, y + 1.95, 0, PASO * 2.1 + .14, .1, 2.04, ALM); o.prisma(rect(-.78, 0, .78, 1.75).difference(rect(-.62, 0, .62, 1.6)), (-PASO * 1.05, y + .02, 0), Z, UP, .05, OCR); o.base()
    # ---- palco de la presidencia con repostero, reloj y palco de la música
    o.base(*P(CUB, 0, 0), -CUB)
    r = R0 + 3.1; y = 4.7; o.caja(r + .9, y - 1.6, 0, 1.9, 1.6, 5.4, CAL, 'revoco'); o.caja(r - .06, y, 0, .16, 1, 5.5, MAD, 'tablas'); O = V3(r - .15, 0, 0)
    for e in (-1.8, 0, 1.8): o.prisma(rect(-.86, y - .5, .86, y + .92), O + Z * e, Z, UP, .05, '#7d1f2b', 'tela'); o.prisma(rect(-.86, y - .5, .86, y - .38).union(rect(-.86, y + .8, .86, y + .92)), O + Z * e, Z, UP, .07, '#d9b25a'); o.prisma(A.rotate(rect(-.24, -.24, .24, .24), 45).buffer(.02), O + Z * e + UP * (y + .2), Z, UP, .08, '#d9b25a')
    for e in (-2.7, -.9, .9, 2.7): o.columna(r + .05, e, y + 1, 2.3, .07, BLA, '#d9b25a', ch=False)
    for e in (-1.8, 0, 1.8): h = rect(-.9, y + 3, .9, y + 3.75).difference(hueco('medio', 1.5, y + 2.75, y + 2)); o.prisma(h, V3(r + .12, 0, e), Z, UP, .12, '#ffffff', 'yeseria')
    o.prisma(G.Point(0, 0).buffer(.62, 12), V3(r + .3, 9.15, 0), Z, UP, .12, MAD); o.prisma(G.Point(0, 0).buffer(.5, 12), V3(r + .3, 9.15, 0), Z, UP, .16, BLA); o.prisma(rect(-.03, 0, .03, .38).union(rect(0, -.03, .26, .03)), V3(r + .3, 9.15, 0), Z, UP, .18, '#241c18'); o.prisma(G.Polygon([(-1.1, 0), (1.1, 0), (.8, .5), (.4, .62), (0, 1), (-.4, .62), (-.8, .5)]), V3(r + .35, 9.7, 0), Z, UP, .1, BLA)
    o.base()
    # ---- la puerta grande: portada de granito del convento, de medio punto, con frontón, escudo y bolas
    _, O, u, n = seg(PG); F = O + n * .55; w = 2.62; ha = 2.0; H = hueco('medio', w, ha); cu = rect(-2.75, -3, 2.75, 5.5); o.prisma(cu.difference(H.union(rect(-w / 2, -4, w / 2, 0))), O - n * .1, u, UP, .65, '#d8d0c0', 'silleria'); o.canto(H, O - n * .1, u, UP, .65, '#cfc6b4', 'silleria', fuera=False)
    o.dovelas(F, u, 'medio', w, ha, ['#d3cab8', '#c2b8a4', '#dcd4c4'], .62, .1, 11); o.prisma(A.translate(rect(-.24, 0, .24, .86), 0, ha + w / 2 - .06), F, u, UP, .2, '#c9bfac')
    for s in (-1, 1):
        o.prisma(rect(-.3, ha - .2, .3, ha), F + u * s * (w / 2 + .3), u, UP, .16, '#dcd4c4'); q = u * s * 2.35; o.prisma(rect(-.3, -3, .3, 5.05), F + q, u, UP, .16, '#c9c0ae', 'silleria'); o.prisma(rect(-.4, -3, .4, .35), F + q, u, UP, .26, '#bfb5a2'); o.prisma(rect(-.4, 4.75, .4, 5.05), F + q, u, UP, .26, '#dcd4c4'); c = F + q + n * .05; o.caja(c[0], 5.62, c[2], .5, .42, .5, '#c9c0ae', ry=math.pi / 2 - mPG); o.torno(c[0], 6.04, c[2], [(.12, 0), (.1, .1), (.26, .28), (.3, .46), (.22, .68), (0, .8)], '#c9c0ae', 12)
        o.prisma(rect(0, 0, 1.22, 3.05), O - n * .15 + u * s * w / 2, u * -s * .2 - n * .98, UP, .1 * s, '#ffffff', 'porton', uv=(0, 0, 1.22, 3.05), detras=True); o.fanal(*(F + u * s * 1.95 + n * .42 + UP * 3.2), 1.25, 0, f=70); c = F + u * s * 3.5 + n * .3; o.maceta(c[0], c[2], .02, 1.5)
        with o.detalle(): o.barra(F + u * s * 1.95 + UP * 4.05, F + u * s * 1.95 + n * .42 + UP * 4.05, .03, '#2a211b')
    o.prisma(rect(-2.95, 5.05, 2.95, 5.3), O, u, UP, .85, '#dcd4c4'); o.prisma(rect(-3.05, 5.3, 3.05, 5.5), O, u, UP, 1, '#cfc6b4'); fr = G.Polygon([(-2.1, 5.5), (2.1, 5.5), (0, 7.2)]); o.prisma(fr, O, u, UP, .72, '#d8d0c0', 'silleria'); o.prisma(fr.difference(A.translate(A.scale(fr, .78, .7, origin=(0, 5.5)), 0, .16)), O, u, UP, .9, '#cfc6b4'); c = O + n * .5; o.torno(c[0], 7.1, c[2], [(.12, 0), (.1, .1), (.24, .26), (.27, .42), (.2, .62), (0, .72)], '#c9c0ae', 12)
    es = G.Polygon([(-.42, .5), (.42, .5), (.42, 0), (.3, -.32), (0, -.52), (-.3, -.32), (-.42, 0)]); o.prisma(es, F + UP * 6.1 + n * .17, u, UP, .1, '#e2dac9'); o.prisma(A.scale(es, .78, .78), F + UP * 6.1 + n * .17, u, UP, .14, '#b9ae99'); o.prisma(rect(-.05, -.34, .05, .34).union(rect(-.26, .04, .26, .14)), F + UP * 6.1 + n * .17, u, UP, .18, '#e2dac9')
    # túnel de entrada bajo el tendido
    for s in (-1, 1): a = mPG + s * D * .455; f = lambda r, h: P(a, r, h); q = [f(R1 - .5, 0), f(R0, 0), f(R0, 1.7), f(R0 + 3 * PASO, 3.42), f(R1 - .5, 3.42)]; q = q if s < 0 else q[::-1]; nn = np.cross(q[1] - q[0], q[2] - q[0]); nn /= np.linalg.norm(nn); hac = P(mPG, 26, 1) - q[0]; q, nn = (q, nn) if np.dot(nn, hac) > 0 else (q[::-1], -nn); o.malla(q, [nn] * 5, [(np.dot(p, P(a, 1, 0)) / 2.2 % 99, p[1] / 2.2) for p in q], '#e8d2a4', 'revoco', [0, 1, 2, 0, 2, 3, 0, 3, 4])
    piso(o, PG * D, (PG + 1) * D, R0 + 3 * PASO, R1 - .3, 3.42, '#b9a888', 'tablas', abajo=True); piso(o, PG * D, (PG + 1) * D, R0 - 1.5, R1 + 1.3, .02, '#ffffff', 'enchinado'); aro(o, PG * D, (PG + 1) * D, R0 + 3 * PASO, 3.42, 3.56, GRA, dentro=True)
    # ---- escalera de madera del callejón a la grada (la que se sube)
    mE = mPG + .3; rE = R0 - .72; t = V3(-math.sin(mE), 0, math.cos(mE)); e = P(mE, rE, 0); ry = math.atan2(-t[2], t[0])
    for i in range(8): q = e + t * (-1.75 + i * .5); o.caja(q[0], 0, q[2], .52, (i + 1) * .215, 1.2, MAD, 'tablas', ry=ry)
    q = e + t * 2.5; o.caja(q[0], 0, q[2], 1, 1.72, 1.2, MAD, 'tablas', ry=ry)
    # ---- taquilla, carteles, faroles de pared, bancos y banderas
    for i in range(N):
        _, O, u, n = seg(i); rel = (i - PG + 96) % 64 - 32; ry = math.pi / 2 - (i + .5) * D
        if rel in (-4, 4): # taquilla con tejadillo y mostrador
            o.prisma(rect(-.8, 1.1, .8, 2.5), O, u, UP, .12, OCR); o.prisma(rect(-.6, 1.25, .6, 2.3), O, u, UP, .14, '#2a211b'); [o.prisma(rect(x - .02, 1.25, x + .02, 2.3), O, u, UP, .18, '#3a3a3a', fino=1) for x in (-.4, -.2, 0, .2, .4)]; q = O + n * .2; o.caja(q[0], 1.02, q[2], 1.7, .1, .4, GRA, ry=ry); L, H2 = O + n * .75 + UP * 2.65, O + UP * 3.05; o.tejado([L - u * 1.1, L + u * 1.1, H2 + u * 1.1, H2 - u * 1.1], gr=.06)
        elif rel in (-6, -3, 3, 6, 14, 22, -14, -22):
            c = (rel + 40) % 4; [o.prisma(rect(-.62, 1.15, .62, 2.95), O + u * e * .0, u, UP, .06, '#5a3a22') for e in (0,)]; o.cara(rect(-.55, 1.22, .55, 2.88), O + n * .065, u, UP, '#ffffff', 'carteles', uv=(-.55 - 1.1 * (c % 2), 1.22 - 1.66 * (1 - c // 2), -.55 - 1.1 * (c % 2) + 2.2, 1.22 - 1.66 * (1 - c // 2) + 3.32))
        elif i % 8 == 1: q = O + n * .5; o.fanal(q[0], 3.05, q[2], 1.1, 0, f=60); o.barra(O + UP * 3.82, q + UP * 3.82, .03, '#2a211b', 4, fino=1)
        if i % 4 == 0: q = P((i + .5) * D, R1 - .2, 0); al = 9.9 if cub((i + .5) * D) else 7.4; o.barra(q + UP * al, q + UP * (al + 2.6), .035, '#e8e2d3', 5); [o.quad([q + UP * (al + 2.55 - f * .27), q + UP * (al + 2.28 - f * .27), q + UP * (al + 2.2 - f * .22) + u * 1.05, q + UP * (al + 2.42 - f * .22) + u * 1.05], c, dos=True) for f, c in enumerate(('#c5302a', '#e8b52e', '#c5302a'))]
        if cub((i + .5) * D): # guirnalda de banderines en el borde del tejado
            with o.detalle():
                for q in range(6): a = (i + (q + .5) / 6) * D; b = a + D / 6 * .42; y = 8.12 - .22 * math.sin((q + .5) / 6 * math.pi); r = R0 + 3.45; o.malla([P(a, r, y), P(a * 2 - b, r, y), P(a, r, y - .3)], [-V3(math.cos(a), 0, math.sin(a))] * 3, [(0, 0)] * 3, ['#c5302a', '#e8b52e', '#2f6fb0', '#f4ead2', '#3b7a4b', '#e8b52e'][q], I=[0, 2, 1])
    return o
if __name__ == '__main__': import sys; hazlo().saca(sys.argv[1], 1024, 4)
