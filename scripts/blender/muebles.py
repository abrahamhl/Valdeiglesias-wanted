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

PIEZAS = [maceton, jardinera, poyete, enea, barril, fuente, lena, farolillo, tejadillo, macetas]
def main(sal):
    out = []; hoja = []
    for f in PIEZAS:
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = .7
        random.seed(7); o = f().malla(); me = o.data
        if f not in (farolillo, tejadillo):  # el suelo también tapa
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
