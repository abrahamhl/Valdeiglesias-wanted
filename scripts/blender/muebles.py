"""Muebles de calle hechos en Blender (5.x): se modelan aquí, con cantos matados, y Cycles les hornea la sombra de contacto en los vértices.
Uso: pip install bpy && python scripts/blender/muebles.py next/muebles-datos.js
Cada pieza sale con el frente mirando a +Z del juego y el pie en y = 0."""
import base64, math, random, sys
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c]

class Pieza:
    """Ejes del juego: x a la derecha, y arriba, z al frente. Dentro se guarda en los de Blender."""
    def __init__(s): s.o = []
    def _mete(s, bm, col, m=None, bisel=0, suave=False, ruido=0):
        me = bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('p', me); bpy.context.collection.objects.link(o)
        if m: o.matrix_world = m
        bpy.context.view_layer.update()
        if bisel:
            b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 1; b.limit_method = 'ANGLE'; b.angle_limit = .7
            dg = bpy.context.evaluated_depsgraph_get(); me2 = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = me2; me = me2
        me.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)
        a = me.color_attributes.new('base', 'FLOAT_COLOR', 'CORNER'); c = lin(col)
        for p in me.polygons:
            k = 1 + (random.random() - .5) * ruido
            p.use_smooth = suave
            for i in p.loop_indices: a.data[i].color = (c[0] * k, c[1] * k, c[2] * k, 1)
        s.o.append(o); return s
    @staticmethod
    def _m(x, y, z, ry=0, rx=0, rz=0):
        J = Matrix(((1, 0, 0, 0), (0, 0, -1, 0), (0, 1, 0, 0), (0, 0, 0, 1)))  # juego -> Blender
        return J @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z')
    def caja(s, x, y, z, w, h, d, col, ry=0, rx=0, rz=0, bisel=.012, ruido=.12):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(w, h, d), verts=bm.verts); bmesh.ops.translate(bm, vec=(0, h / 2, 0), verts=bm.verts)
        return s._mete(bm, col, s._m(x, y, z, ry, rx, rz), min(bisel, min(w, h, d) * .3), ruido=ruido)
    def torno(s, x, y, z, P, col, n=14, suave=True, ry=0, rx=0, rz=0, ruido=.05):
        bm = bmesh.new(); F = [[bm.verts.new((r * math.cos(i / n * math.tau), h, r * math.sin(i / n * math.tau))) for i in range(n)] if r > .001 else [bm.verts.new((0, h, 0))] for r, h in P]
        for A, B in zip(F, F[1:]):
            for i in range(n):
                j = (i + 1) % n
                if len(A) > 1 and len(B) > 1: bm.faces.new((A[i], B[i], B[j], A[j]))
                elif len(A) > 1: bm.faces.new((A[i], B[0], A[j]))
                elif len(B) > 1: bm.faces.new((A[0], B[i], B[j]))
        return s._mete(bm, col, s._m(x, y, z, ry, rx, rz), suave=suave, ruido=ruido)
    def barra(s, a, b, r, col, n=6):
        d = Vector(b) - Vector(a); q = Vector((0, 1, 0)).rotation_difference(d).to_matrix().to_4x4()
        bm = bmesh.new(); L = d.length; A = [bm.verts.new((r * math.cos(i / n * math.tau), 0, r * math.sin(i / n * math.tau))) for i in range(n)]; B = [bm.verts.new((v.co.x, L, v.co.z)) for v in A]
        for i in range(n): bm.faces.new((A[i], B[i], B[(i + 1) % n], A[(i + 1) % n]))
        return s._mete(bm, col, s._m(0, 0, 0) @ Matrix.Translation(a) @ q, suave=True)
    def hojas(s, x, y, z, r, n, cols, t=.09, sy=1.0):
        """Copa de hojas sueltas, orientadas hacia fuera."""
        for col in cols:
            bm = bmesh.new()
            for _ in range(n // len(cols)):
                v = Vector((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized(); p = v * r * (.55 + .5 * random.random()); p.y *= sy
                q = v.to_track_quat('Z', 'Y').to_matrix() @ Matrix.Rotation(random.random() * 6.28, 3, 'Z') @ Matrix.Rotation((random.random() - .5) * 1.4, 3, 'X'); w = t * (.7 + random.random() * .6)
                V = [bm.verts.new(p + q @ Vector(c)) for c in ((-w * .5, -w, 0), (w * .5, -w, 0), (w * .62, w * .2, w * .15), (0, w, 0), (-w * .62, w * .2, w * .15))]
                bm.faces.new(V)
            s._mete(bm, col, s._m(x, y, z), ruido=.45)
        return s
    def malla(s):
        for o in bpy.context.selected_objects: o.select_set(False)
        for o in s.o: o.select_set(True)
        bpy.context.view_layer.objects.active = s.o[0]; bpy.ops.object.join(); return bpy.context.view_layer.objects.active

def maceton():
    p = Pieza(); p.torno(0, 0, 0, [(0, 0), (.2, 0), (.24, .08), (.31, .36), (.33, .42), (.37, .43), (.37, .5), (.32, .5), (.31, .45), (0, .45)], '#a9582f', 14)
    p.torno(0, 0, 0, [(.288, .24), (.305, .26), (.297, .29)], '#8f4523', 14); p.barra((0, .42, 0), (.04, .95, .02), .035, '#6b543d'); p.barra((.04, .9, .02), (-.1, 1.2, .05), .02, '#6b543d'); p.barra((.04, .9, .02), (.16, 1.22, -.06), .02, '#6b543d')
    p.hojas(0, 1.36, 0, .42, 150, ['#5f7440', '#7c8d56', '#49602f'], .085, .9); return p
def jardinera():
    p = Pieza(); p.caja(0, .04, 0, 1.1, .34, .34, '#b4aa98', bisel=.025); p.caja(0, .34, 0, 1.18, .07, .42, '#c6bdab', bisel=.02)
    for x in (-.4, .4): p.caja(x, 0, 0, .16, .06, .3, '#9a907f')
    p.caja(0, .4, 0, 1.0, .02, .26, '#3b2c20', bisel=0); p.hojas(0, .5, 0, .2, 60, ['#4a7034', '#5d8442'], .07, .7); p.hojas(-.34, .5, 0, .2, 50, ['#4a7034', '#5d8442'], .07, .7); p.hojas(.34, .5, 0, .2, 50, ['#4a7034', '#5d8442'], .07, .7)
    for x, c in ((-.4, '#c9203a'), (-.12, '#e04a5a'), (.14, '#c9203a'), (.42, '#e8799a')): p.hojas(x, .62, .02, .13, 16, [c], .055, .6)
    return p
def poyete():
    p = Pieza()
    for x in (-.62, .62): p.caja(x, 0, 0, .3, .4, .4, '#a49b8b', bisel=.03)
    p.caja(0, .4, 0, 1.75, .13, .48, '#bdb4a3', bisel=.028); return p
def enea():
    p = Pieza(); M = '#7a4f2b'; E = '#c9a765'
    for x in (-.19, .19):
        p.barra((x, 0, .18), (x, .46, .18), .02, M, 7); p.barra((x, 0, -.18), (x * .96, .98, -.25), .02, M, 7); p.barra((x, .2, -.19), (x, .2, .18), .012, M, 5); p.torno(x * .96, .98, -.25, [(0, .05), (.022, .03), (.024, 0)][::-1], M, 7)
    for y in (.16, .3): p.barra((-.19, y, .18), (.19, y, .18), .012, M, 5)
    for i, y in enumerate((.62, .75, .88)): p.caja(0, y, -.2 - i * .018, .36, .055, .016, M, rx=-.12, bisel=.006)
    for i in range(4):
        r = .21 - i * .052; p.caja(0, .435, r - .026, r * 2, .045, .05, E, bisel=.01, ruido=.3); p.caja(0, .435, -r + .026, r * 2, .045, .05, E, bisel=.01, ruido=.3); p.caja(r - .026, .435, 0, .05, .045, r * 2, '#b8944f', bisel=.01, ruido=.3); p.caja(-r + .026, .435, 0, .05, .045, r * 2, '#b8944f', bisel=.01, ruido=.3)
    return p
def barril():
    p = Pieza(); p.torno(0, 0, 0, [(0, 0), (.25, 0), (.3, .2), (.325, .45), (.3, .7), (.25, .9), (.24, .9), (.24, .87), (0, .87)], '#80532e', 16, False, ruido=.35)
    for h, r in ((.09, .275), (.28, .315), (.62, .315), (.8, .275)): p.torno(0, h, 0, [(r, 0), (r + .012, 0), (r + .012, .045), (r, .045)], '#3b3f42', 16)
    p.torno(0, .87, 0, [(0, .03), (.36, .03), (.37, .045), (.36, .065), (0, .065)], '#6b4526', 16, False); p.torno(.08, .93, .05, [(0, 0), (.035, 0), (.036, .15), (.013, .2), (.013, .25), (0, .25)], '#24502f', 8); p.torno(-.1, .93, .08, [(0, 0), (.028, 0), (.006, .012), (.006, .08), (.035, .12), (.03, .17)], '#d8d8d2', 8); return p
def fuente():
    p = Pieza(); F = '#24443a'; p.torno(0, 0, 0, [(0, 0), (.24, 0), (.24, .06), (.17, .1), (.15, .22), (.11, .28), (.1, .8), (.14, .86), (.14, .92), (.11, .96), (.12, 1.02), (.06, 1.12), (.03, 1.2), (0, 1.22)], F, 12)
    p.barra((0, .72, .08), (0, .74, .27), .022, '#b08a3a', 8); p.barra((0, .74, .27), (0, .68, .29), .02, '#b08a3a', 8); p.torno(0, .8, .1, [(0, 0), (.045, 0), (.045, .03), (0, .04)], '#b08a3a', 8, rx=1.57)
    p.torno(0, 0, .34, [(0, .02), (.2, .02), (.24, .16), (.27, .16), (.27, 0)], '#a59c8b', 14); p.torno(0, .1, .34, [(0, .0), (.22, .0)], '#6fa3ad', 14); return p
def lena():
    p = Pieza(); random.seed(4)
    for f in range(5):
        for i in range(8 - f % 2):
            r = .075 + random.random() * .02; x = -.62 + i * .17 + (f % 2) * .085; y = .09 + f * .148; p.torno(x, y, -.2, [(r, 0), (r, .42)], random.choice(['#6d4c2e', '#7d5a38', '#5f4128']), 7, False, rx=1.5708, ruido=.2); p.torno(x, y, .222, [(0, 0), (r * .82, 0)], '#d1a469', 7, False, rx=1.5708)
    for x in (-.76, .74): p.caja(x, 0, 0, .05, .95, .3, '#5a3d24')
    p.caja(0, .95, 0, 1.66, .035, .5, '#8b8f90', rx=.12); return p
def farolillo():
    p = Pieza(); H = '#1a1d1e'; p.caja(0, -.02, .01, .1, .3, .02, H, bisel=.004); p.barra((0, .18, .02), (0, .26, .3), .012, H, 6); p.barra((0, .0, .02), (0, .22, .22), .009, H, 6); p.barra((0, .26, .3), (0, .16, .3), .008, H, 5)
    p.torno(0, -.16, .3, [(0, 0), (.055, 0), (.06, .02)], H, 6, False); p.torno(0, .08, .3, [(.115, 0), (.1, .03), (.03, .09), (0, .11)], H, 6, False); p.torno(0, -.14, .3, [(.056, 0), (.098, .22)], '#ffd48a', 6, False)
    for i in range(6): a = i / 6 * math.tau; p.barra((.058 * math.cos(a), -.14, .3 + .058 * math.sin(a)), (.1 * math.cos(a), .08, .3 + .1 * math.sin(a)), .006, H, 4)
    return p
def tejadillo():
    p = Pieza(); M = '#5d3c22'
    for x in (-.72, .72): p.caja(x, -.42, .04, .08, .46, .07, M); p.caja(x, -.06, .36, .08, .08, .7, M); p.barra((x, -.36, .08), (x, -.05, .58), .03, M, 6)
    p.caja(0, .0, .38, 1.66, .035, .84, '#7a5230', rx=.32)
    for i in range(9):
        x = -.76 + i * .19
        for j in range(3):
            z = .1 + j * .27; bm_r = random.choice(['#b0593a', '#a34d32', '#bd6a47', '#96492f']); p.torno(x, .24 - z * .335, z, [(.088, -.02), (.104, .3)], bm_r, 8, True, rx=math.pi / 2 + .32)
    return p
def macetas():
    p = Pieza(); random.seed(9)
    for x, z, e, c in ((-.26, 0, 1, '#a9582f'), (.02, .1, .8, '#b8673c'), (.27, -.02, 1.15, '#8f4a2a')):
        p.torno(x, 0, z, [(0, 0), (.075 * e, 0), (.115 * e, .19 * e), (.13 * e, .19 * e), (.13 * e, .23 * e), (.11 * e, .23 * e), (.1 * e, .2 * e), (0, .2 * e)], c, 10)
    p.hojas(-.26, .36, 0, .16, 44, ['#4a7034', '#6d8f48'], .06); p.hojas(-.26, .42, .02, .15, 14, ['#d1263a'], .045); p.hojas(.02, .27, .1, .12, 30, ['#4f7b3c'], .05); p.hojas(.02, .32, .11, .11, 10, ['#f0c23a'], .04); p.hojas(.27, .44, -.02, .2, 50, ['#3f642f', '#5b7f3f'], .075, 1.2); p.hojas(.27, .52, 0, .18, 12, ['#d868a8'], .05); return p

def balcon():
    """Balcón de forja: losa, barrotes con panza y macetas colgadas."""
    p = Pieza(); random.seed(12); H = '#1c2020'; p.caja(0, -.1, .27, 1.7, .1, .54, '#d8cdb8', bisel=.02); p.caja(0, -.17, .22, 1.5, .07, .4, '#c5b89f', bisel=.02)
    for y in (.06, .94): p.caja(0, y, .5, 1.62, .025, .03, H, bisel=0); [p.caja(x, y, .26, .025, .025, .5, H, bisel=0) for x in (-.8, .8)]
    for i in range(13): x = -.8 + i * 1.6 / 12; p.barra((x, .06, .5), (x, .34, .56), .009, H, 4); p.barra((x, .34, .56), (x, .95, .5), .009, H, 4)
    for x in (-.8, .8): [p.barra((x, .06, z), (x, .95, z), .009, H, 4) for z in (.1, .22, .34)]; p.torno(x, .95, .5, [(0, 0), (.03, .02), (.03, .05), (0, .08)], '#b08a3a', 6)
    for x, c in ((-.56, '#d1263a'), (-.18, '#e8638a'), (.2, '#d1263a'), (.58, '#f0eee6')):
        p.torno(x, .58, .63, [(0, 0), (.06, 0), (.09, .15), (.1, .15), (.1, .18), (0, .17)], '#a9582f', 8); p.hojas(x, .8, .65, .13, 14, ['#4a7034', '#5d8442'], .06, .7); p.hojas(x, .84, .68, .13, 10, [c], .045, .7); p.hojas(x, .58, .72, .1, 7, ['#5d8442', c], .05, 1.6)
    return p
def patio():
    """Pared de patio: macetas azules colgadas, como en Córdoba."""
    p = Pieza(); random.seed(21); C = ['#d1263a', '#e86a9a', '#f3efe4', '#e8862a', '#c81e7a']
    for f in range(3):
        for i in range(4 - f % 2):
            x = -.72 + i * .48 + (f % 2) * .24; y = .95 + f * .5; p.torno(x, y, .1, [(0, 0), (.05, 0), (.085, .14), (.095, .14), (.095, .17), (0, .165)], '#1f5fa8', 8); p.barra((x, y + .15, 0), (x, y + .15, .1), .012, '#1c2020', 4); p.hojas(x, y + .24, .12, .13, 13, ['#3f6b2f', '#5b8a3f'], .065, .8); p.hojas(x, y + .27, .15, .13, 9, [C[(i + f * 2) % 5]], .05, .8); p.hojas(x, y + .05, .18, .1, 5, ['#5b8a3f'], .06, 1.5)
    return p
def retablo():
    """Cuadro de azulejo con su tejadillo y su farol."""
    p = Pieza(); p.caja(0, 0, .015, .92, 1.16, .03, '#e9e2d0', bisel=.01); A = ['#1f5fa8', '#e3b23c']
    for i in range(8): [p.caja(-.4 + i * .1143, y, .035, .1, .1, .012, A[i % 2], bisel=0) for y in (.03, 1.03)]
    for i in range(8): [p.caja(x, .145 + i * .11, .035, .1, .1, .012, A[(i + 1) % 2], bisel=0) for x in (-.4, .4)]
    p.caja(0, .15, .032, .66, .86, .012, '#f4efdf', bisel=0); p.caja(0, .15, .04, .66, .24, .012, '#5f7f41', bisel=0); p.caja(0, .39, .04, .66, .2, .012, '#7f9fb8', bisel=0); p.torno(.2, .82, .042, [(0, .006), (.075, .004), (.08, 0)], '#e3b23c', 12, rx=math.pi / 2)
    for x, h in ((-.16, .46), (-.06, .56), (.05, .43)): p.caja(x, .34, .048, .1, h - .1, .014, '#c08a55', bisel=0); [p.caja(x - .035 + j * .035, .24 + h, .048, .02, .03, .014, '#c08a55', bisel=0) for j in range(3)]
    for x, z in ((-.24, .19), (0, .21), (.23, .18)): p.torno(x, z, .05, [(0, .008), (.05, .004), (.055, 0)], '#7c2f55', 7, rx=math.pi / 2)
    for i in range(7): p.torno(-.45 + i * .15, 1.2, .02, [(.07, 0), (.082, .26)], random.choice(['#b0593a', '#a34d32', '#bd6a47']), 7, rx=math.pi / 2 + .4)
    p.caja(0, 1.15, .1, 1.04, .03, .22, '#7a5230', rx=.3); p.torno(0, -.1, .2, [(0, 0), (.05, 0), (.07, .12), (.09, .13), (.03, .19), (0, .2)], '#1c2020', 6, False); p.torno(0, -.08, .2, [(.052, 0), (.072, .1)], '#ffd48a', 6, False); p.barra((0, .05, .03), (0, .1, .2), .009, '#1c2020', 4); return p
def bancal():
    """Banco de obra con azulejo, de plaza andaluza."""
    p = Pieza(); C = ['#1f5fa8', '#f2ecdb', '#e3b23c', '#2f7f5b']; p.caja(0, 0, 0, 2.0, .42, .5, '#efe6d2', bisel=.03); p.caja(0, .42, .01, 2.06, .06, .56, '#b8683f', bisel=.02); p.caja(0, .42, -.25, 2.0, .52, .14, '#efe6d2', bisel=.03); p.caja(0, .94, -.25, 2.06, .05, .2, '#b8683f', bisel=.015)
    for i in range(12):
        x = -.88 + i * .16; p.caja(x, .06, .251, .15, .15, .012, C[i % 4], bisel=0); p.caja(x, .22, .251, .15, .15, .012, C[(i + 2) % 4], bisel=0); p.caja(x, .54, -.18, .15, .15, .012, C[(i + 1) % 4], bisel=0); p.caja(x, .7, -.18, .15, .15, .012, C[(i + 3) % 4], bisel=0); p.torno(x, .295, .262, [(0, .006), (.045, 0)], C[(i + 1) % 4], 6, rx=math.pi / 2); p.torno(x, .775, -.17, [(0, .006), (.045, 0)], C[i % 4], 6, rx=math.pi / 2)
    for x in (-1.02, 1.02): p.caja(x, 0, -.02, .16, .7, .56, '#e6dbc4', bisel=.03); p.torno(x, .7, .1, [(.09, 0), (.12, .06), (.1, .16), (0, .2)], '#1f5fa8', 9)
    return p
def tinajas():
    p = Pieza(); random.seed(31)
    for x, z, e, c in ((-.24, 0, 1, '#b8683f'), (.42, .1, .66, '#a9582f')): p.torno(x, 0, z, [(r * e, h * e) for r, h in ((0, 0), (.17, 0), (.34, .28), (.41, .6), (.36, .9), (.22, 1.08), (.27, 1.15), (.24, 1.17), (.18, 1.08), (0, 1.0))], c, 14); p.torno(x, 0, z, [(r * e, h * e) for r, h in ((.395, .66), (.418, .69), (.392, .72))], '#8f4523', 14)
    p.hojas(-.24, 1.28, 0, .3, 46, ['#4a7034', '#6d8f48'], .085, .8); p.hojas(-.24, 1.36, 0, .32, 16, ['#e8862a', '#f0c23a'], .06, .7); p.hojas(.42, .84, .1, .18, 26, ['#5d7f42'], .06, .8); p.hojas(.42, .88, .1, .19, 10, ['#c81e7a'], .05, .8); return p
def pozo():
    p = Pieza(); C = ['#1f5fa8', '#f2ecdb', '#e3b23c']; H = '#1c2020'; p.torno(0, 0, 0, [(0, 0), (.82, 0), (.82, .1), (.68, .12), (.66, .8), (.74, .82), (.74, .92), (.54, .92), (.54, .3), (0, .3)], '#efe6d2', 16, False)
    for i in range(16): a = (i + .5) / 16 * math.tau; x, z = math.cos(a) * .662, math.sin(a) * .662; [p.caja(x, y, z, .2, .2, .03, C[(i + j) % 3], ry=math.pi / 2 - a, bisel=0) for j, y in enumerate((.2, .42))]
    for s in (-1, 1): p.barra((s * .62, .9, 0), (s * .58, 1.75, 0), .022, H, 6); p.barra((s * .58, 1.75, 0), (0, 2.12, 0), .02, H, 6); p.barra((s * .6, 1.3, 0), (s * .3, 1.95, 0), .012, H, 5)
    p.torno(-.03, 1.86, 0, [(0, 0), (.12, 0), (.09, .03), (.12, .06), (0, .06)], '#6b4526', 10, rz=math.pi / 2); p.barra((.0, 1.8, .1), (0, 1.12, .1), .012, '#c9a765', 5); p.torno(0, .94, .1, [(0, 0), (.1, 0), (.13, .2), (.11, .2), (0, .04)], '#8d9296', 10); p.torno(0, 2.1, 0, [(.04, 0), (.05, .05), (0, .16)], '#b08a3a', 6)
    for a in (.7, 2.4, 4.3, 5.4): x, z = math.cos(a) * .92, math.sin(a) * .92; p.torno(x, 0, z, [(0, 0), (.09, 0), (.13, .2), (.14, .22), (0, .21)], '#a9582f', 8); p.hojas(x, .33, z, .16, 16, ['#4a7034', '#d1263a'], .065, .8)
    return p
def farolillos():
    """Tramo de 2 m de cadeneta de feria."""
    p = Pieza(); p.caja(0, -.006, 0, 2, .012, .012, '#e9e6dc', bisel=0)
    for x, c, d in ((-.72, '#d0202e', '#f4efe2'), (-.24, '#f4efe2', '#2f8a52'), (.24, '#2f8a52', '#f0c23a'), (.72, '#f0c23a', '#d0202e')): p.torno(x, -.36, 0, [(.06, 0), (.14, .06), (.17, .15), (.17, .19)], c, 9, False); p.torno(x, -.17, 0, [(.17, 0), (.14, .09), (.06, .15)], d, 9, False); p.caja(x, -.03, 0, .012, .04, .012, '#4a4a4a', bisel=0); p.caja(x, -.46, 0, .05, .1, .004, d, bisel=0)
    return p
def carro():
    """Carro de vendimia con toneles y flores."""
    p = Pieza(); random.seed(44); M = '#7a5230'; O = '#5d3c22'; p.caja(0, .72, 0, 1.15, .07, 2.0, M)
    for i in range(5): p.caja(-.46 + i * .23, .79, 0, .2, .02, 1.96, random.choice(['#8a6239', '#7a5230', '#6d4828']), bisel=.004)
    for s in (-1, 1):
        for i in range(6): p.barra((s * .55, .78, -.9 + i * .36), (s * .66, 1.2, -.9 + i * .36), .02, O, 5)
        p.barra((s * .66, 1.2, -.98), (s * .66, 1.2, .98), .025, O, 5); p.barra((s * .4, .75, .9), (s * .32, .42, 2.3), .035, O, 6)
        for i in range(14): a, b = i / 14 * math.tau, (i + 1) / 14 * math.tau; p.barra((s * .74, .62 + math.sin(a) * .58, math.cos(a) * .58 - .1), (s * .74, .62 + math.sin(b) * .58, math.cos(b) * .58 - .1), .04, '#4d3a2a', 5)
        for i in range(10): a = i / 10 * math.tau; p.barra((s * .74, .62, -.1), (s * .74, .62 + math.sin(a) * .56, math.cos(a) * .56 - .1), .018, '#a83a2a', 4)
        p.torno(s * .66, .62, -.1, [(0, 0), (.1, 0), (.1, .16), (0, .18)], '#4d3a2a', 9, rz=-s * math.pi / 2)
    for z in (-.55, .1): p.torno(-.36, 1.08, z, [(0, 0), (.2, 0), (.26, .2), (.27, .36), (.26, .52), (.2, .72), (0, .72)], '#80532e', 12, False, rz=-math.pi / 2, ruido=.3)
    p.hojas(0, 1.0, .72, .34, 60, ['#4a7034', '#6d8f48'], .09, .6); p.hojas(0, 1.12, .74, .36, 26, ['#7c2f7a', '#d1263a', '#f0c23a'], .065, .5); return p
def manton():
    """Mantón bordado colgado de la baranda, con su fleco."""
    p = Pieza(); random.seed(6); n = 9
    for i in range(n):
        u = (i + .5) / n * 2 - 1; h = .78 * (1 - abs(u) * .62); z = .6 + .035 * math.sin(i * 1.9); p.caja(u * .56, .96 - h, z, .13, h, .012, '#14161c', bisel=0, ry=.25 * math.cos(i * 1.9)); [p.caja(u * .56 + (j - 1) * .042, .96 - h - .2, z, .012, .2, .006, '#d8c9a0', bisel=0) for j in range(3)]
    for i in range(13): u = random.uniform(-.8, .8); y = .9 - random.random() * .56 * (1 - abs(u) * .7); p.torno(u * .56, y, .63, [(0, .012), (.05, .006), (.055, 0)], random.choice(['#d1263a', '#e8638a', '#f3efe4', '#e8862a']), 6, rx=math.pi / 2); p.caja(u * .56 + .06, y - .02, .632, .06, .03, .006, '#4f8a4a', bisel=0, rz=random.random() * 3)
    return p

PIEZAS = [maceton, jardinera, poyete, enea, barril, fuente, lena, farolillo, tejadillo, macetas, balcon, patio, retablo, bancal, tinajas, pozo, farolillos, carro, manton]
# ---- Atrezo de misiones, botín y guerrilla: python muebles.py next/atrezo-datos.js ----
def _saco(p, x, y, z, ry=0, w=.54): p.caja(x, y, z, w, .19, .3, random.choice(['#a08a62', '#93805a', '#ab966c', '#8a7752']), ry=ry, rx=random.uniform(-.05, .05), bisel=.07); p.caja(x + math.cos(ry) * (w / 2 + .01), y + .06, z - math.sin(ry) * (w / 2 + .01), .07, .09, .16, '#7d6b48', ry=ry, bisel=.02)
def _cajon(p, x, y, z, w=1.0, h=.46, d=.56, c='#5d6a3f', abierto=False):
    O = '#4a5532'; M = '#2a2e25'
    if abierto: p.caja(x, y, z, w, .05, d, O); [p.caja(x, y, z + s * (d / 2 - .02), w, h, .04, c, bisel=.008) for s in (-1, 1)]; [p.caja(x + s * (w / 2 - .02), y, z, .04, h, d - .08, c, bisel=.008) for s in (-1, 1)]; p.caja(x, y + .05, z, w - .1, h * .5, d - .1, '#c9a765', ruido=.4); [p.hojas(x + (i - 1.5) * .22, y + h * .58, z, .1, 14, ['#d8bb7a', '#b8944f'], .06, .4) for i in range(4)]; [p.torno(x - .3 + i * .11, y + h * .6, z - .08 + (i % 2) * .16, [(0, 0), (.032, 0), (.032, .13), (.018, .17), (0, .2)], '#b9862f', 7) for i in range(6)]; p.caja(x, y + h - .03, z - d / 2 - .16, w + .04, .06, d, c, rx=1.25)
    else: p.caja(x, y, z, w, h, d, c, bisel=.015); p.caja(x, y + h, z, w + .05, .07, d + .05, O, bisel=.015)
    for s in (-.34, .34): p.caja(x + s * w, y - .005, z, .07, h + (0 if abierto else .085), d + .06, M, bisel=.006) if not abierto else [p.caja(x + s * w, y, z + t * (d / 2 + .01), .07, h, .02, M, bisel=0) for t in (-1, 1)]
    p.caja(x, y + h * .52, z + d / 2 + .02, .2, .12, .04, M, bisel=.01); p.caja(x, y + .1, z + d / 2 + .004, .34, .1, .01, '#e8dfbf', bisel=0); [p.barra((x + s * (w / 2 + .03), y + h * .6, z - .12), (x + s * (w / 2 + .03), y + h * .6, z + .12), .018, '#b59a6a', 5) for s in (-1, 1)]
def sacos():
    """Parapeto de sacos terreros, en arco, con su hueco para asomarse."""
    p = Pieza(); random.seed(3)
    for f in range(4):
        n = 7 - (f > 2) * 3
        for i in range(n): a = (i - (n - 1) / 2 + (f % 2) * .5) * .235; a = a if f < 3 else a + (.5 if a > 0 else -.35); _saco(p, math.sin(a) * 2.2, f * .175, math.cos(a) * 2.2 - 1.9, a + random.uniform(-.06, .06))
    p.caja(.55, .7, .06, .5, .03, .34, '#7a5b38', ry=.2); p.torno(.62, .73, .02, [(0, 0), (.04, 0), (.045, .1), (.05, .1), (0, .09)], '#c9ced2', 8); return p
def bidon():
    """Bidón con lumbre dentro (la llama la pone el juego)."""
    p = Pieza(); random.seed(5); p.torno(0, 0, 0, [(0, .04), (.29, 0), (.3, .02), (.29, .04), (.29, .27), (.31, .29), (.29, .31), (.29, .57), (.31, .59), (.29, .61), (.29, .84), (.3, .86), (.27, .85), (.26, .6), (0, .58)], '#7a4526', 16, False, ruido=.35)
    for i in range(9): a = i / 9 * math.tau; p.caja(math.cos(a) * .285, .12 + (i % 2) * .22, math.sin(a) * .285, .05, .06, .03, '#ff9a3a' if i % 3 else '#ffcf6a', ry=math.pi / 2 - a, bisel=0)
    for i in range(6): a = i * 1.1; p.barra((math.cos(a) * .16, .6, math.sin(a) * .16), (math.cos(a) * -.1 + .1 * (i % 2), 1.0 + random.random() * .12, math.sin(a) * -.16), .032, random.choice(['#3a271a', '#6b4a2c', '#241812']), 6)
    for i in range(5): a = i * 1.25; p.torno(math.cos(a) * .5, 0, math.sin(a) * .5, [(0, 0), (.06, .01), (.05, .05), (0, .06)], '#5b5048', 6)
    return p
def cajon(): p = Pieza(); _cajon(p, 0, .05, 0); [p.caja(0, 0, z, 1.04, .05, .09, '#6b4a2c') for z in (-.2, .2)]; return p
def cajonab(): p = Pieza(); random.seed(8); _cajon(p, 0, .05, 0, abierto=True); [p.caja(0, 0, z, 1.04, .05, .09, '#6b4a2c') for z in (-.2, .2)]; return p
def palet():
    """Palé con suministros: cajas, sacos, garrafas y una red."""
    p = Pieza(); random.seed(9); M = ['#a9835a', '#97734c', '#b48e63']
    for z in (-.5, 0, .5): p.caja(0, 0, z, 1.5, .1, .1, M[1])
    for i in range(7): p.caja(-.66 + i * .22, .1, 0, .17, .035, 1.15, M[i % 3], bisel=.005)
    _cajon(p, -.22, .14, -.2, .9, .4, .52); _cajon(p, -.3, .62, -.22, .7, .3, .44, '#7a6a42'); [_saco(p, .5, .14 + i * .17, -.2 + (i % 2) * .05, 1.5) for i in range(4)]
    for x, c in ((-.5, '#b8301c'), (-.12, '#3f5b48'), (.24, '#b8301c')): p.caja(x, .14, .36, .3, .4, .2, c, bisel=.04); p.torno(x + .08, .54, .36, [(.035, 0), (.035, .05), (0, .055)], '#e3b23c', 7); p.barra((x - .1, .53, .36), (x + .02, .58, .36), .015, c, 5)
    return p
def mapa():
    """Mesa de mando: plano del pueblo con chinchetas, radio, linterna, tazas y dos banquetas."""
    p = Pieza(); random.seed(10); p.caja(0, .74, 0, 1.9, .05, 1.0, '#7a5b38')
    for s in (-1, 1): [p.barra((s * .8, .74, t * .4), (s * .8, 0, -t * .4), .025, '#4c5650', 6) for t in (-1, 1)]; p.barra((s * .8, .37, -.02), (s * .4, .74, 0), .018, '#4c5650', 5)
    p.caja(-.15, .792, .05, 1.25, .006, .78, '#e6dbb9', bisel=0, ry=.05)
    for i in range(9): p.caja(-.7 + random.random() * 1.0, .799, -.25 + random.random() * .55, .05 + random.random() * .22, .004, .02 + random.random() * .1, random.choice(['#b7a578', '#8fa06a', '#c9b98f', '#7f9fb8']), ry=random.random() * 3, bisel=0)
    for a, b in (((-.6, -.2), (-.2, .1)), ((-.2, .1), (.1, -.05)), ((.1, -.05), (.32, .25))): p.barra((a[0], .806, a[1]), (b[0], .806, b[1]), .008, '#c42a22', 4)
    for x, z, c in ((-.6, -.2, '#d1263a'), (-.2, .1, '#2a6fb0'), (.1, -.05, '#d1263a'), (.32, .25, '#e3b23c')): p.torno(x, .8, z, [(.004, 0), (.005, .05), (.022, .055), (.02, .09), (0, .095)], c, 7)
    p.caja(.72, .79, -.2, .36, .3, .24, '#4a5540', bisel=.02); p.caja(.72, .84, -.075, .28, .2, .01, '#23281f', bisel=0); [p.torno(.62 + i * .1, .9, -.07, [(0, .03), (.025, .028), (.028, 0)], '#c9c2ae', 7, rx=math.pi / 2) for i in range(3)]; p.barra((.86, 1.08, -.28), (.98, 1.95, -.34), .008, '#22262a', 4); p.caja(.72, .79, .16, .07, .06, .24, '#22262a', ry=.6)
    p.torno(-.78, .79, -.34, [(0, 0), (.09, 0), (.09, .04), (.06, .06), (.06, .22), (.09, .24), (.05, .3), (0, .31)], '#3b4038', 9); p.torno(-.78, .855, -.34, [(.062, 0), (.066, .15)], '#ffd48a', 9, False)
    for x, z in ((.4, -.36), (-.86, .3)): p.torno(x, .79, z, [(0, 0), (.04, 0), (.045, .09), (.036, .09), (0, .07)], '#e9e4d6', 9)
    for x, z in ((-.5, .85), (.45, -.9)): p.torno(x, 0, z, [(0, .42), (.19, .42), (.19, .47), (0, .48)], '#6d5a34', 12); [p.barra((x + math.cos(a) * .14, .42, z + math.sin(a) * .14), (x + math.cos(a) * .2, 0, z + math.sin(a) * .2), .016, '#4c5650', 5) for a in (.5, 2.1, 3.7, 5.3)]
    return p
def foco():
    """Torre de focos de obra con su cable."""
    p = Pieza(); H = '#d9a21f'
    for a in (.3, 2.4, 4.5): p.barra((0, .75, 0), (math.cos(a) * .7, 0, math.sin(a) * .7), .022, H, 6); p.barra((0, .4, 0), (math.cos(a) * .36, .38, math.sin(a) * .36), .014, H, 5)
    p.barra((0, .3, 0), (0, 2.55, 0), .03, '#8d9296', 8); p.barra((-.55, 2.5, 0), (.55, 2.5, 0), .025, H, 6)
    for x in (-.4, .4): p.caja(x, 2.5, .02, .5, .36, .14, '#25282b', rx=.35, bisel=.02); p.caja(x, 2.535, .1, .42, .28, .02, '#fff3cf', rx=.35, bisel=0); [p.barra((x - .2 + i * .1, 2.53, .15), (x - .2 + i * .1, 2.8, .25), .006, '#25282b', 4) for i in range(5)]
    for i in range(7): a = i * .8; p.barra((.1 + math.cos(a) * .22, .02 + i * .004, .55 + math.sin(a) * .22), (.1 + math.cos(a + .8) * .22, .02 + i * .004, .55 + math.sin(a + .8) * .22), .012, '#d1541d', 4)
    return p
def camuflaje():
    """Red de camuflaje sobre postes, con sus vientos."""
    p = Pieza(); random.seed(12); C = ['#5b6540', '#6f7549', '#47532f', '#857a50']; alto = lambda x, z: 2.55 - .035 * (x * x) - .05 * z * z + .12 * math.sin(x * 2.1) * math.cos(z * 1.7)
    for x in (-2.4, 0, 2.4):
        for z in (-1.8, 1.8): p.barra((x, 0, z), (x * .97, alto(x, z), z * .97), .035, '#6b5337', 6); p.barra((x, alto(x, z), z), (x * 1.25, 0, z * 1.6), .008, '#cbbf9a', 4)
    for i in range(13):
        for j in range(9):
            x, z = -2.75 + i * .458 + random.uniform(-.1, .1), -2.05 + j * .51 + random.uniform(-.1, .1); p.caja(x, alto(x, z) - .02, z, random.uniform(.42, .66), .015, random.uniform(.34, .52), random.choice(C), ry=random.random() * 3, rx=random.uniform(-.2, .2), rz=random.uniform(-.2, .2), bisel=0, ruido=.3)
    for i in range(16): x = random.uniform(-2.7, 2.7); z = random.choice((-2.15, 2.15)); p.caja(x, alto(x, z) - .5 - random.random() * .3, z, .16, .6, .012, random.choice(C), bisel=0, rz=random.uniform(-.15, .15))
    return p
def alambrada():
    """Alambre de espino en espiral sobre aspas de madera: 3 m."""
    p = Pieza()
    for x in (-1.35, 0, 1.35): p.barra((x, 0, -.42), (x, 1.0, .3), .045, '#6b4a2c', 6); p.barra((x, 0, .42), (x, 1.0, -.3), .045, '#7a5632', 6); p.barra((x, .62, -.06), (x, .74, .06), .06, '#b5a37a', 6)
    p.barra((-1.5, .7, 0), (1.5, .7, 0), .04, '#6b4a2c', 6); n = 88; q = lambda i: (-1.5 + i / n * 3, .58 + math.sin(i * .62) * .4, math.cos(i * .62) * .4)
    for i in range(n): p.barra(q(i), q(i + 1), .009, '#a3a9ad', 3)
    for i in range(0, n, 3): x, y, z = q(i); p.barra((x - .04, y - .03, z), (x + .04, y + .03, z), .006, '#c5cace', 3); p.barra((x, y + .04, z - .03), (x, y - .04, z + .03), .006, '#c5cace', 3)
    return p
def erizo():
    """Erizo de viga soldada, para cortar el paso."""
    p = Pieza(); R = '#7d4a30'
    for a, b in (((-.62, 0, -.45), (.62, 1.15, .45)), ((.62, 0, -.45), (-.62, 1.15, .45)), ((0, 0, .72), (0, 1.15, -.72))): d = Vector(b) - Vector(a); L = d.length; ry = math.atan2(d.x, d.z); rx = -math.asin(d.y / L); c = (Vector(a) + Vector(b)) / 2; [p.caja(c.x + dx * math.cos(ry), c.y - .02, c.z - dx * math.sin(ry), w, h, L, R, ry=ry, rx=rx, bisel=.008, ruido=.35) for dx, w, h in ((-.07, .022, .15), (.07, .022, .15), (0, .13, .022))]
    p.caja(0, .5, 0, .3, .16, .3, '#5c3422', ry=.5, bisel=.03); return p
def generador():
    p = Pieza(); A = '#c9a01f'; H = '#23272a'; p.caja(0, .12, 0, 1.0, .06, .62, H)
    for z in (-.34, .34): p.barra((-.52, .12, z), (-.52, .78, z), .022, A, 6); p.barra((.52, .12, z), (.52, .78, z), .022, A, 6); p.barra((-.52, .78, z), (.52, .78, z), .022, A, 6); p.barra((-.52, .12, z), (.52, .12, z), .022, A, 6)
    for x in (-.52, .52): p.barra((x, .78, -.34), (x, .78, .34), .022, A, 6)
    p.caja(-.16, .18, 0, .5, .34, .44, '#3b4145', bisel=.03); p.torno(.16, .35, 0, [(0, 0), (.17, 0), (.17, .24), (.1, .26), (0, .26)], '#6d757b', 14, False, rz=-math.pi / 2); p.caja(-.02, .56, 0, .8, .17, .46, '#b8301c', bisel=.05); p.torno(-.1, .73, 0, [(.05, 0), (.05, .03), (0, .035)], H, 9); p.caja(.1, .22, .235, .3, .24, .03, '#8d9296'); [p.torno(.02 + i * .1, .34, .25, [(0, .02), (.03, .018), (.032, 0)], c, 8, rx=math.pi / 2) for i, c in enumerate(('#e9e4d6', '#e9e4d6', '#d1263a'))]
    for s in (-.4, .4): p.torno(-.44, .12, s, [(0, 0), (.12, 0), (.12, .06), (0, .06)], H, 12, rx=math.pi / 2)
    [p.caja(-.36 + i * .06, .24, .225, .03, .2, .02, '#14171a', bisel=0) for i in range(5)]; return p
def tienda():
    """Tienda de lona a dos aguas, con el saco de dormir asomando."""
    p = Pieza(); random.seed(14); L = ['#7d7448', '#746b42']; h, w, l = 1.75, 1.35, 1.6
    for s in (-1, 1):
        for i in range(6): p._mete(_plano([(s * w, 0, -l + i * l / 3), (0, h - .05 * math.sin((i) / 6 * math.pi), -l + i * l / 3), (0, h - .05 * math.sin((i + 1) / 6 * math.pi), -l + (i + 1) * l / 3), (s * w, 0, -l + (i + 1) * l / 3)], .02), L[i % 2], p._m(0, 0, 0), ruido=.1)
        p._mete(_plano([(s * w, 0, l), (0, h, l), (s * .62, .45, l + .3), (s * .8, 0, l + .22)], .015), '#8a8052', p._m(0, 0, 0)); [p.barra((s * w, .02, z), (s * (w + .5), 0, z), .008, '#cbbf9a', 4) for z in (-l, 0, l)]
    p._mete(_plano([(-w, 0, -l), (0, h, -l), (w, 0, -l)], .015), '#6b623c', p._m(0, 0, 0)); p.barra((0, 0, l), (0, h + .1, l), .025, '#6b5337', 6); p.barra((0, h + .05, l), (0, 0, l + 1.1), .008, '#cbbf9a', 4); p.caja(0, 0, 0, 2 * w - .2, .02, 2 * l, '#4a4630', bisel=0)
    p.caja(-.45, .02, .7, .62, .14, 1.7, '#3d5a6b', bisel=.06); p.caja(-.45, .1, 1.35, .5, .12, .3, '#d9d2bf', bisel=.05); p.caja(.55, .02, 1.2, .4, .45, .3, '#5a4a30', bisel=.06); p.caja(.55, .3, 1.36, .28, .16, .08, '#6b5a3c', bisel=.03); return p
def _plano(V, g):
    bm = bmesh.new(); A = [Vector(v) for v in V]; n = (A[1] - A[0]).cross(A[2] - A[0]).normalized() * g / 2; F = [bm.verts.new(v + n) for v in A]; B = [bm.verts.new(v - n) for v in A]; bm.faces.new(F); bm.faces.new(B[::-1]); k = len(A)
    for i in range(k): bm.faces.new((F[i], B[i], B[(i + 1) % k], F[(i + 1) % k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return bm
def sofa():
    """Sofá viejo de solar, con un muelle fuera."""
    p = Pieza(); random.seed(15); C = '#7a3b32'; p.caja(0, .12, 0, 1.9, .28, .8, C, bisel=.05); p.caja(0, .3, -.34, 1.9, .55, .22, C, rx=-.12, bisel=.07)
    for x in (-.96, .96): p.caja(x, .1, .02, .22, .56, .84, '#6b322b', bisel=.07)
    for x in (-.44, .44): p.caja(x, .4, .06, .84, .16, .64, '#8a463a', bisel=.06, rz=.04 * x, ruido=.3)
    for x in (-.85, .85): [p.caja(x, 0, z, .08, .12, .08, '#3a271a') for z in (-.3, .3)]
    for i in range(14): a = i * .9; p.barra((.5 + math.cos(a) * .05, .55 + i * .012, .1 + math.sin(a) * .05), (.5 + math.cos(a + .9) * .05, .562 + i * .012, .1 + math.sin(a + .9) * .05), .006, '#c5cace', 3)
    p.caja(-.5, .56, .1, .4, .03, .3, '#d9c23a', ry=.4, bisel=.01); return p
def banquete():
    """Mesa larga de verbena: mantel de cuadros, paella, jamón, porrón y sillas de enea."""
    p = Pieza(); random.seed(16); p.caja(0, .74, 0, 3.0, .04, .95, '#f2ecdf'); [p.barra((x, 0, z), (x * .96, .74, z * .7), .03, '#6b4a2c', 6) for x in (-1.3, 1.3) for z in (-.36, .36)]
    for i in range(15):
        for s in (-1, 1): p.caja(-1.4 + i * .2, .5, s * .485, .2, .26, .012, '#c8202f' if i % 2 else '#f2ecdf', bisel=0, rx=s * .06)
        for j in range(4): (i + j) % 2 and p.caja(-1.4 + i * .2, .781, -.36 + j * .24, .2, .004, .24, '#c8202f', bisel=0)
    p.torno(0, .79, 0, [(0, 0), (.3, 0), (.36, .06), (.38, .06), (.34, .02), (0, .025)], '#2b2d2f', 18); p.torno(0, .81, 0, [(.33, .0), (.2, .03), (0, .04)], '#e0a62a', 16, ruido=.4)
    for i in range(12): a = i * 2.4; r = .06 + .022 * i; p.torno(math.cos(a) * r, .845, math.sin(a) * r, [(0, .02), (.035, .012), (.03, 0)], ['#d1541d', '#1c1d20', '#6f9a2e'][i % 3], 6)
    p.caja(-.95, .79, .05, .7, .05, .22, '#7a5632'); p.barra((-1.1, .84, .05), (-1.1, 1.02, .05), .012, '#8d9296', 5); p.torno(-1.24, .93, .05, [(0, 0), (.05, .02), (.09, .16), (.12, .34), (.09, .48), (0, .52)], '#8a3b26', 10, rz=-1.35)
    p.torno(.72, .79, -.12, [(0, 0), (.09, 0), (.1, .08), (.04, .16), (.03, .26), (0, .26)], '#a9c4a0', 10); p.torno(.72, .8, -.12, [(.086, 0), (.09, .07), (0, .08)], '#7c1a2c', 10); p.torno(1.1, .79, .1, [(0, 0), (.13, 0), (.17, .1), (.16, .1), (0, .06)], '#b8683f', 12); p.hojas(1.1, .9, .1, .11, 24, ['#d9681d', '#c22f27', '#6f9a2e'], .05, .5)
    for i in range(6): x = -1.2 + i * .48; z = .33 * (1 if i % 2 else -1); p.torno(x, .79, z, [(0, 0), (.1, .006), (.12, .02), (0, .012)], '#fbf8f0', 12); p.torno(x + .17, .79, z, [(0, 0), (.03, 0), (.036, .1), (.03, .1), (0, .05)], '#dfe8ea', 7)
    for x in (-1.0, 0, 1.0):
        for s in (-1, 1): p.caja(x, .42, s * .82, .42, .04, .4, '#c9a765', ry=.05 * x); [p.caja(x + a * .18, 0, s * (.82 + b * .17), .04, .42 if b < 0 else 1.0, .04, '#7a4a2a') for a in (-1, 1) for b in (-1, 1)]; [p.caja(x, y, s * .99, .36, .07, .025, '#7a4a2a') for y in (.62, .84)]
    return p
def cofrec():
    """Cofre: el cajón de tablas."""
    p = Pieza(); random.seed(17)
    for i in range(3): p.caja(0, .02 + i * .148, .29, .98, .14, .04, random.choice(['#6b4526', '#5f3c20', '#74502e']), bisel=.012); p.caja(0, .02 + i * .148, -.29, .98, .14, .04, '#5f3c20', bisel=.012); [p.caja(s * .48, .02 + i * .148, 0, .04, .14, .56, random.choice(['#6b4526', '#5f3c20']), bisel=.012) for s in (-1, 1)]
    p.caja(0, 0, 0, .96, .04, .58, '#4a2f19'); p.caja(0, .36, 0, .92, .05, .54, '#1d120a', bisel=0, ruido=0); [p.torno(random.uniform(-.38, .38), .4, random.uniform(-.2, .2), [(0, .02), (.035, .018), (.035, 0)], '#e3b23c', 7) for _ in range(16)]; return p
def cofret():
    """La tapa, abombada; gira por el canto de atrás (z = 0)."""
    p = Pieza(); random.seed(18)
    q = [(.31 - math.cos(math.pi * i / 7) * .315, math.sin(math.pi * i / 7) * .21) for i in range(8)]
    for (z0, y0), (z1, y1) in zip(q, q[1:]):  # duelas de canto a canto
        d = math.hypot(z1 - z0, y1 - y0); rx = -math.atan2(y1 - y0, z1 - z0); p.caja(0, (y0 + y1) / 2 - .03 * math.cos(rx), (z0 + z1) / 2 - .03 * math.sin(rx), 1.0, .035, d + .012, random.choice(['#7a5130', '#6b4526', '#84592f']), rx=rx, bisel=.006)
    for s in (-1, 1): p._mete(_plano([(s * .47, 0, .02)] + [(s * .47, .92 * math.sin(math.pi * i / 7) * .21, .31 - .92 * math.cos(math.pi * i / 7) * .315) for i in range(8)] + [(s * .47, 0, .6)], .03), '#5f3c20', p._m(0, 0, 0))
    p.caja(0, 0, .31, .94, .02, .58, '#2a190e', bisel=0); return p
def cofref():
    """Los herrajes, en blanco: el juego los tiñe del color de la rareza."""
    p = Pieza(); W = '#ffffff'
    for s in (-1, 1):
        p.caja(0, .4, s * .305, 1.04, .06, .05, W, bisel=.01); p.caja(s * .5, .4, 0, .05, .06, .62, W, bisel=.01); [p.caja(s * .49, 0, t * .3, .07, .44, .07, W, bisel=.012) for t in (-1, 1)]; p.caja(s * .28, .0, .317, .07, .44, .018, W, bisel=.005); [p.torno(s * .28, y, .325, [(0, .016), (.018, .01), (.02, 0)], W, 6, rx=math.pi / 2) for y in (.08, .2, .32)]
        p.barra((s * .53, .2, -.12), (s * .56, .14, 0), .014, W, 5); p.barra((s * .56, .14, 0), (s * .53, .2, .12), .014, W, 5)
    p.caja(0, .22, .33, .2, .22, .045, W, bisel=.02); p.torno(0, .34, .352, [(0, .012), (.03, .01), (.032, 0)], W, 8, rx=math.pi / 2); return p
def taller():
    """Banco de trabajo de la base: tornillo, herramientas colgadas, plano y cajones."""
    p = Pieza(); random.seed(19); [p.caja(0, .84, -.36 + i * .24, 2.2, .07, .225, ['#a9793f', '#b98a4c', '#9a6d38'][i % 3], bisel=.012) for i in range(4)]
    for x in (-.98, .98): [p.caja(x, 0, z, .12, .84, .12, '#6b4a2a') for z in (-.36, .36)]
    p.caja(0, .22, 0, 2.0, .05, .8, '#8f6434'); p.caja(.55, .5, .06, .8, .3, .74, '#7a5632', bisel=.015); [p.caja(.36 + i * .39, .54, .44, .34, .22, .03, '#94693a') for i in range(2)]; [p.torno(.36 + i * .39, .65, .455, [(0, .03), (.02, .025), (.018, 0)], '#2a2d31', 7, rx=math.pi / 2) for i in range(2)]
    p.caja(0, .9, -.45, 2.2, .95, .04, '#7a5632'); [p.barra((-.9 + i * .3, 1.62, -.42), (-.9 + i * .3, 1.62, -.36), .01, '#c5cace', 4) for i in range(7)]
    for x in (-.9, -.6): p.caja(x, 1.2, -.38, .035, .42, .03, '#a9793f'); p.caja(x, 1.55, -.38, .2, .07, .06, '#59626a', bisel=.015)
    p.caja(-.28, 1.28, -.39, .46, .16, .012, '#b9c0c5', rz=.1, bisel=0); p.caja(-.56, 1.3, -.39, .12, .16, .04, '#c2452d', rz=.1); [p.barra((.05 + i * .14, 1.2 + i * .03, -.39), (.05 + i * .14, 1.62, -.39), .016, '#8d9296', 6) for i in range(4)]; [p.torno(.05 + i * .14, 1.62, -.41, [(0, 0), (.035, 0), (.035, .03), (0, .03)], '#8d9296', 6, False, rx=math.pi / 2) for i in range(4)]
    p.caja(-.72, .91, .12, .26, .1, .3, '#33505f', bisel=.02); p.caja(-.72, 1.0, .02, .2, .14, .08, '#3f6275', bisel=.015); p.caja(-.72, 1.0, .22, .2, .14, .08, '#3f6275', bisel=.015); p.barra((-.72, 1.04, .26), (-.72, 1.04, .46), .02, '#b9c0c5', 7); p.barra((-.84, 1.04, .44), (-.6, 1.04, .44), .011, '#b9c0c5', 5)
    p.caja(.1, .912, .12, .6, .006, .42, '#dfe7ec', ry=.15, bisel=0); p.torno(.5, .91, .2, [(0, 0), (.05, 0), (.05, .13), (0, .13)], '#b8301c', 9); p.caja(-.3, .27, 0, .6, .26, .5, '#5a6168', bisel=.02); p.torno(-.8, .27, 0, [(0, 0), (.17, 0), (.18, .32), (.15, .32), (0, .28)], '#8d9296', 11); return p
def almacen():
    """Almacén de la base: arcón grande con lona, cuerdas, bidón y tablones."""
    p = Pieza(); random.seed(20); [p.caja(0, 0, z, 2.3, .12, .14, '#5f4122') for z in (-.5, .5)]
    for f in range(4): [p.caja(0, .12 + f * .25, s * .68, 2.2, .24, .05, random.choice(['#8a6239', '#7d5832', '#946b40'])) for s in (-1, 1)]; [p.caja(s * 1.08, .12 + f * .25, 0, .05, .24, 1.32, random.choice(['#8a6239', '#7d5832'])) for s in (-1, 1)]
    for x in (-1.04, -.35, .35, 1.04): [p.caja(x, .1, s * .72, .1, 1.04, .05, '#4f3720') for s in (-1, 1)]
    p.caja(0, 1.12, 0, 2.3, .09, 1.5, '#6b4a2c'); p.caja(-.1, 1.2, 0, 1.7, .05, 1.58, '#66703f', bisel=.02); [p.caja(-.1, .74, s * .785, 1.7, .48, .025, '#5c6638', bisel=0, rx=s * -.02) for s in (-1, 1)]; [p.barra((x, 1.26, -.8), (x, 1.26, .8), .018, '#cbbf9a', 5) for x in (-.7, .5)]; [p.barra((x, 1.26, .8), (x, .5, .81), .018, '#cbbf9a', 5) for x in (-.7, .5)]
    p.caja(1.0, .7, .74, .26, .24, .05, '#c9a24a', bisel=.02); [p.caja(-.45 + (i % 3) * .2, 1.25 + (i // 3) * .07, -.1, .18, .06, 1.7, random.choice(['#b98a4c', '#a9793f'])) for i in range(5)]
    p.torno(.75, 1.25, -.2, [(0, 0), (.27, 0), (.28, .02), (.27, .04), (.27, .24), (.29, .26), (.27, .28), (.27, .5), (.28, .54), (0, .53)], '#7f8b92', 14, False); return p
def barriles():
    """Los barriles que explotan."""
    p = Pieza(); random.seed(22); P = [(0, .02), (.27, 0), (.285, .02), (.27, .04), (.27, .28), (.29, .3), (.27, .32), (.27, .57), (.29, .59), (.27, .61), (.27, .84), (.285, .88), (.26, .87), (0, .85)]
    for x, y, z, c in ((-.35, 0, -.2, '#b8301c'), (.34, 0, -.28, '#a32a19'), (.02, 0, .36, '#c23a22'), (.02, .88, 0, '#b8301c')): p.torno(x, y, z, P, c, 14, False, ruido=.2); p.torno(x + .12, y + .85, z, [(0, .04), (.04, .035), (.04, 0)], '#2a2d31', 7)
    p.caja(.02, .32, .635, .3, .26, .012, '#ffd23f', bisel=0); p.caja(.02, .37, .645, .05, .11, .008, '#1c1d20', bisel=0); p.caja(.02, .51, .645, .05, .04, .008, '#1c1d20', bisel=0); p.barra((.02, 1.74, 0), (.1, 1.9, .12), .012, '#e9e0c8', 4); return p

ATREZO = [sacos, bidon, cajon, cajonab, palet, mapa, foco, camuflaje, alambrada, erizo, generador, tienda, sofa, banquete, cofrec, cofret, cofref, taller, almacen, barriles]
def main(sal):
    out = []; hoja = []
    for f in (ATREZO if 'atrezo' in sal else PIEZAS):
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = .7
        random.seed(7); o = f().malla(); me = o.data
        if f not in (farolillo, tejadillo, balcon, patio, retablo, farolillos, manton, cofrec, cofret, cofref):  # el suelo también tapa
            bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, -.002)); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
        mt = bpy.data.materials.new('m'); me.materials.clear(); me.materials.append(mt)
        a = me.color_attributes.new('ao', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = a; me.color_attributes.render_color_index = list(me.color_attributes).index(a)
        bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); me = o.data; me.calc_loop_triangles()
        base, ao = me.color_attributes['base'].data, me.color_attributes['ao'].data; V = {}; P = []; I = []; N = me.corner_normals
        for t in me.loop_triangles:
            for l in t.loops:
                v = me.vertices[me.loops[l].vertex_index].co; n = N[l].vector; k = .3 + .7 * min(1, ao[l].color[0] * 1.15); c = [min(255, max(0, round((base[l].color[i] * k) ** (1 / 2.2) * 255))) for i in range(3)]
                q = (round(v.x * 4000), round(v.z * 4000), round(-v.y * 4000), round(n.x * 127), round(n.z * 127), round(-n.y * 127), *[x // 4 * 4 for x in c])
                if q not in V: V[q] = len(P); P.append(q)
                I.append(V[q])
        A = np.array(P); b = lambda x, t: base64.b64encode(x.astype(t).tobytes()).decode()
        out.append(f"  {f.__name__}: ['{b(A[:, :3], '<i2')}', '{b(A[:, 3:6], 'i1')}', '{b(A[:, 6:], 'u1')}', '{b(np.array(I), '<u2')}'],"); hoja.append((f.__name__, len(P), len(I) // 3)); print(hoja[-1], flush=True)
    open(sal, 'w').write("// Generado por scripts/blender/muebles.py: no lo edites a mano. Posición (1/4000 m), normal, color con la sombra ya dentro e índices.\nexport const MUEBLES = {\n" + '\n'.join(out) + '\n};\n')
main(sys.argv[-1])
