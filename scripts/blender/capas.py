"""Las capas de los edificios de Blender: cada una se modela como relieve (yesería, azulejo, celosía, artesonado, sillería…) y Cycles la
ilumina con sol y cielo, para que la sombra de cada hueco vaya dentro de la imagen. Todas repiten sin costura.
Uso: pip install bpy numpy pillow && python scripts/blender/capas.py next/obras [capa …]
Salen next/obras/capas.webp (512 por capa) y capas-m.webp (256, móvil), una debajo de otra en el orden de CAPAS."""
import os, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
N = 640; Y, X = np.mgrid[0:N, 0:N] / N; Y = 1 - Y - 1 / N; TAU = np.pi * 2
def hexa(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2
def suave(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def liso(c): return np.ones((N, N, 3)) * hexa(c)
def pinta(rgb, m, c): m = np.clip(m, 0, 1)[..., None]; return rgb * (1 - m) + (hexa(c) if isinstance(c, str) else c) * m
def ruido(f, oct=4, sem=1, fy=None):
    """Ruido que repite: suma de ondas con fase al azar."""
    r = np.random.default_rng(sem); o = np.zeros((N, N)); a = 1; fy = fy or f
    for k in range(oct):
        g = r.standard_normal((fy, f)); g = np.pad(g, ((0, 1), (0, 1)), 'wrap'); x = X * f; y = Y * fy; i = x.astype(int) % f; j = y.astype(int) % fy; u = x % 1; v = y % 1; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
        o += a * ((g[j, i] * (1 - u) + g[j, i + 1] * u) * (1 - v) + (g[j + 1, i] * (1 - u) + g[j + 1, i + 1] * u) * v); a *= .5; f *= 2; fy *= 2
    return o / 2
def cel(n, m=None, dx=0, dy=0):
    m = m or n; x = (X * n + dx) % 1 - .5; y = (Y * m + dy) % 1 - .5; return x, y, np.floor(X * n + dx).astype(int) % n, np.floor(Y * m + dy).astype(int) % m
def estrella(x, y, r):
    """Estrella de ocho puntas: dos cuadrados girados. Negativo dentro."""
    q = (np.abs(x) + np.abs(y)) / np.sqrt(2); return np.minimum(np.maximum(np.abs(x), np.abs(y)), q) - r

# cada capa devuelve (altura en unidades de la baldosa, color lineal)
def liso_(): return np.zeros((N, N)), liso('#ffffff')
def revoco(): n = ruido(5, 6, 3); m = ruido(3, 4, 8); return n * .004, liso('#f4efe6') * (1 - .05 * np.clip(m, -1, 1)[..., None])
def yeseria():
    # paño de sebka: red de rombos de arquillos mixtilíneos con una hoja dentro
    rgb = liso('#f3ead8'); h = np.zeros((N, N))
    for s in (1, -1):
        for w, alto in ((.17, .030), (.085, .046)):
            f = (X * 3 + s * (Y * 2 + .075 * np.sin(TAU * Y * 6))) % 1; d = np.abs(f - .5); h = np.maximum(h, alto * (1 - suave(w * .75, w, d)))
    x, y, _, _ = cel(3, 2, 0, .5); x2, y2, _, _ = cel(3, 2, .5, 0)
    for a, b in ((x, y), (x2, y2)):
        a = a / 3; b = b / 2; r = np.hypot(a, b * .8); an = np.arctan2(a, b); hoja = r - .062 * (.62 + .38 * np.abs(np.cos(an * 2.5))); h = np.maximum(h, .034 * (1 - suave(-.022, .004, hoja))); h = np.where((r < .014), .045, h)
    return h + ruido(20, 2, 4) * .0006, pinta(rgb, 1 - suave(.002, .02, h), '#c9a98a')
def laceria():
    # alicatado: estrellas de ocho y cruces, junta clara
    x, y, i, j = cel(4); e = estrella(x, y, .345); C = ['#1d5f8a', '#c98a2b', '#2f7f5b', '#20242c']; k = np.where((i + j) % 2 == 0, 0, np.where(i % 2 == 0, 1, 2)); rgb = liso('#f1e8d6')
    for q in range(3): rgb = pinta(rgb, (e < 0) & (k == q), C[q])
    in_ = estrella(x, y, .17); rgb = pinta(rgb, in_ < 0, '#f1e8d6'); rgb = pinta(rgb, estrella(x, y, .09) < 0, C[3]); u, v, _, _ = cel(4, 4, .5, .5); rgb = pinta(rgb, np.maximum(np.abs(u), np.abs(v)) * .5 + (np.abs(u) + np.abs(v)) * .35 < .075, C[3])
    j_ = np.minimum(np.minimum(np.abs(e), np.abs(in_)), np.abs(estrella(x, y, .09))); jt = 1 - suave(.008, .02, j_); return .008 * (1 - jt), pinta(rgb * (1 + .06 * ruido(16, 2, 9)[..., None]), jt * .8, '#d8cdb8')
def cuenca():
    # azulejo sevillano: 2x2 piezas, flor en rueda azul y amarilla
    x, y, _, _ = cel(2); r = np.hypot(x, y); a = np.arctan2(y, x); rgb = liso('#f6f0e0'); T = lambda m, c: pinta(rgb, m, c)
    rgb = T((r < .47) & (r > .41), '#1c4f96'); rgb = T(r < .33 * (.55 + .45 * np.abs(np.cos(a * 4))), '#2b6cb3'); rgb = T(r < .21 * (.6 + .4 * np.abs(np.sin(a * 4))), '#e3a427'); rgb = T(r < .075, '#1c4f96'); u, v, _, _ = cel(2, 2, .5, .5); q = np.hypot(u, v); b = np.arctan2(v, u)
    rgb = T(q < .25 * (.5 + .5 * np.abs(np.cos(b * 2))), '#3a8a55'); rgb = T(q < .11, '#e3a427'); rgb = T(q < .05, '#a83a22'); g = np.minimum(np.abs(np.abs(x) - .5), np.abs(np.abs(y) - .5)); j = 1 - suave(.006, .014, g); return .006 * (1 - j) + .002 * suave(0, .1, np.abs(np.sin(r * 30))), pinta(rgb, j, '#cfc6b4')
def celosia():
    x, y, _, _ = cel(5); e = np.abs(estrella(x, y, .30)); u, v, _, _ = cel(5, 5, .5, .5); f = np.minimum(np.abs(np.abs(x) - np.abs(y)) / 1.41, 9); l = np.minimum(e, np.where(estrella(x, y, .3) > 0, np.minimum(np.abs(u), np.abs(v)), 9)); m = 1 - suave(.045, .06, l); fr = np.minimum(np.minimum(X, 1 - X), np.minimum(Y, 1 - Y)); m = np.maximum(m, fr < .03)
    return .05 * m, pinta(liso('#17110c'), m, '#a8743f') * (1 + .12 * ruido(6, 3, 5, 40)[..., None])
def artesonado():
    x, y, i, j = cel(2); d = np.maximum(np.abs(x), np.abs(y)); h = .05 * (d > .43) + .03 * ((d > .33) & (d <= .43)) + .015 * ((d > .25) & (d <= .33)); e = estrella(x, y, .13); h = h + .035 * (1 - suave(-.02, .01, e)); rgb = liso('#8a5730') * (1 + .16 * ruido(4, 4, 7, 30)[..., None])
    rgb = pinta(rgb, (d > .335) & (d < .36), '#c99a3a'); rgb = pinta(rgb, (d > .25) & (d < .33), '#7c2f24'); rgb = pinta(rgb, d <= .25, '#234a56'); rgb = pinta(rgb, e < 0, '#d0a040'); return h, rgb
def porton():
    # hoja de puerta: dos cuarterones de lazo, clavos de bronce y llamador
    rgb = liso('#6d4527') * (1 + .2 * ruido(30, 3, 2, 4)[..., None]); fr = np.minimum(np.minimum(X, 1 - X), np.minimum(np.abs(Y), np.minimum(1 - Y, np.abs(Y - .5)))); h = np.where(fr < .07, .03, .012); x = (X - .5) * 1; y = (Y * 2 % 1 - .5) / 1.0
    for r in (.36, .24, .12): e = np.abs(estrella(x, y, r)); m = 1 - suave(.012, .02, e); h = np.maximum(h, .03 * m)
    for q in (x, y): m = (1 - suave(.01, .018, np.abs(q))) * (fr > .07); h = np.maximum(h, .024 * m)
    cx = (X * 10) % 1 - .5; cy = (Y * 20) % 1 - .5; d = np.hypot(cx, cy / 2 * 1); cl = (fr < .06) & (np.hypot(cx / 10, cy / 20) < .018); h = h + .018 * cl; rgb = pinta(rgb, cl, '#c7a35a'); return h, rgb
def travertino():
    n = ruido(2, 6, 11, 14); p = ruido(10, 4, 12, 70); rgb = liso('#e9dcc4') * (1 + .07 * n[..., None]); po = suave(.75, 1.15, p); rgb = pinta(rgb, po * .5, '#a98f6c'); x, y, _, _ = cel(1, 2); g = np.minimum(np.abs(Y * 2 % 1), np.abs(1 - Y * 2 % 1)) / 2; k = (np.floor(Y * 2) % 2) * .5; g = np.minimum(g, np.abs((X + k) % 1 - .0)); g = np.minimum(g, np.abs(1 - (X + k) % 1)); j = 1 - suave(.002, .006, g); return -.006 * po - .008 * j, pinta(rgb, j, '#9a876b')
def tablas():
    x, _, i, _ = cel(6); k = np.random.default_rng(4).random(6)[i]; g = ruido(48, 3, 6, 3); v = np.sin((X * 60 + ruido(3, 3, 7, 2) * 3 + k * 20) * 2); rgb = liso('#b98a58') * (1 + .1 * g + .05 * v + .22 * (k - .5))[..., None]; j = 1 - suave(.44, .485, np.abs(x)); return .012 * j, pinta(rgb, 1 - j, '#4a3220')
def lamas():
    x, _, i, _ = cel(12); m = 1 - suave(.27, .32, np.abs(x)); return .06 * m, pinta(liso('#1d1a17'), m, '#c79a66') * (1 + .12 * ruido(36, 3, 6, 3)[..., None])
def silleria():
    r = np.random.default_rng(5); F = 5; j = np.floor(Y * F).astype(int); y = Y * F % 1; x = (X * 2 + (j % 2) * .5 + r.random(F)[j] * .24); i = np.floor(x).astype(int) % 2; x = x % 1; g = np.minimum(np.minimum(x, 1 - x) / 2, np.minimum(y, 1 - y) / F); s = suave(.004, .022, g); t = r.random((F, 2))[j, i]; n = ruido(40, 3, 3); m = ruido(5, 4, 5)
    rgb = liso('#cfc3ae') * (.86 + .2 * t + .09 * n + .06 * m)[..., None]; return .024 * s + .003 * n + .004 * m, pinta(rgb, 1 - s, '#8d8371')
def teja():
    x, _, i, _ = cel(5); F = 4; r = np.random.default_rng(6); y = Y * F + 0; j = np.floor(y).astype(int) % F; v = y % 1; c = np.sqrt(np.clip(1 - (x / .34) ** 2, 0, 1)); h = np.where(np.abs(x) < .34, .075 * c + .03, .022 * (1 - np.sqrt(np.clip(1 - ((np.abs(x) - .5) / .2) ** 2, 0, 1)))) + (1 - v) * .035; t = r.random((F, 5))[j, i]; rgb = liso('#c0714a') * (.78 + .42 * t + .1 * ruido(8, 4, 3))[..., None]; return h, pinta(rgb, (r.random((F, 5))[j, i] > .8) * .5, '#d9b08a')
def barro():
    # barro cocido con olambrilla
    x, y, i, j = cel(4); k = np.random.default_rng(8).random((4, 4))[j, i]; rgb = liso('#b8694a') * (.86 + .3 * k + .08 * ruido(9, 4, 2))[..., None]; g = .5 - np.maximum(np.abs(x), np.abs(y)); jt = 1 - suave(.012, .03, g); u, v, a, b = cel(4, 4, .5, .5); o = np.abs(u) + np.abs(v); rgb = pinta(rgb, jt, '#d2c1a6'); m = o < .19; rgb = pinta(rgb, m, '#f1e9d8'); rgb = pinta(rgb, (np.hypot(u, v) < .11) & (np.hypot(u, v) > .06), '#225c96'); rgb = pinta(rgb, np.hypot(u, v) < .04, '#dba02c'); return .008 * (1 - jt) + .003 * m, rgb
def marmol():
    n = ruido(3, 6, 21); v = np.abs(np.sin((X + Y * 2) * TAU + n * 3.2)); w = np.abs(np.sin((X * 2 - Y) * TAU + ruido(4, 5, 22) * 3)); rgb = pinta(liso('#f7f4ee'), (1 - suave(0, .13, v)) * .55, '#9a8f86'); return n * 0, pinta(rgb, (1 - suave(0, .05, w)) * .4, '#b89b63')
def persiana():
    _, y, _, _ = cel(1, 16); fr = np.minimum(np.minimum(X, 1 - X), np.minimum(Y, 1 - Y)); m = fr < .055; h = np.where(m, .05, .035 * (.5 - y)); return h, liso('#ffffff') * (1 + .05 * ruido(4, 3, 3, 30)[..., None])
def fuente_(t, b=True):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, t)
    return ImageFont.load_default(t)
def carteles():
    """Cuatro carteles inventados: feria, velada, cine de verano y vendimia."""
    I = Image.new('RGB', (N, N), '#efe3c8'); d = ImageDraw.Draw(I); H = N // 2; tx = lambda x, y, s, t, c: d.text((x, y), s, font=fuente_(t), fill=c, anchor='mm')
    for q, (fo, ti, su, pie, c) in enumerate([('#e9b43c', 'TOROS', 'SAN MARTÍN', 'FERIA DE SEPTIEMBRE', '#8c1f16'), ('#16385e', 'VELADA', 'DE GUANTES', 'EN EL RUEDO', '#f3e3bd'), ('#2a1f3d', 'CINE', 'DE VERANO', 'TRAE LA SILLA', '#ffcf5a'), ('#efe3c8', 'FIESTA', 'DE LA VENDIMIA', 'VINO Y MÚSICA', '#5c1c3a')]):
        x, y = q % 2 * H, q // 2 * H; d.rectangle((x + 6, y + 6, x + H - 7, y + H - 7), fo, c, 5); m = x + H // 2
        if q == 0: d.ellipse((m - 88, y + 92, m + 88, y + 262), '#d9762b'); d.pieslice((m - 75, y + 110, m + 75, y + 290), 180, 360, '#241a16'); d.polygon([(m - 70, y + 140), (m - 92, y + 88), (m - 48, y + 128)], '#241a16'); d.polygon([(m + 70, y + 140), (m + 92, y + 88), (m + 48, y + 128)], '#241a16')
        if q == 1: [d.ellipse((m + s * 45 - 48, y + 110, m + s * 45 + 48, y + 215), k) or d.rectangle((m + s * 45 - 26, y + 205, m + s * 45 + 26, y + 250), k) for s, k in ((-1, '#c23a2a'), (1, '#d9a23a'))]
        if q == 2: d.polygon([(m - 110, y + 118), (m + 30, y + 160), (m - 110, y + 230)], '#ffe9a8'); d.rectangle((m + 26, y + 125, m + 104, y + 205), '#c9c3d6'); d.ellipse((m + 34, y + 96, m + 66, y + 128), '#c9c3d6'); d.ellipse((m + 66, y + 96, m + 98, y + 128), '#c9c3d6')
        if q == 3: [d.ellipse((m - 90 + a * 36 + b * 18, y + 108 + b * 31, m - 52 + a * 36 + b * 18, y + 146 + b * 31), '#6b2350') for b in range(5) for a in range(5 - b)]
        tx(m, y + 42, ti, 52, c); tx(m, y + 80, su, 26, c); tx(m, y + H - 34, pie, 20, c)
    return np.zeros((N, N)), (np.asarray(I) / 255.) ** 2.2
def alfombra():
    x, y = X - .5, Y - .5; d = np.maximum(np.abs(x), np.abs(y)); rgb = liso('#8c2a26'); rgb = pinta(rgb, d > .44, '#1f2f45'); rgb = pinta(rgb, (d > .36) & (d < .38), '#e4cfa2'); rgb = pinta(rgb, (d > .44) & (d < .455), '#e4cfa2'); u, v, i, _ = cel(12); b = (np.abs(u) + np.abs(v)) < .34; rgb = pinta(rgb, b & (d > .38) & (d < .44), '#d9a441'); r = np.abs(x) + np.abs(y)
    for q, c in ((.33, '#1f2f45'), (.29, '#e4cfa2'), (.27, '#8c2a26'), (.18, '#d9a441'), (.16, '#1f4a4a'), (.07, '#e4cfa2')): rgb = pinta(rgb, r < q + .012 * np.sign(np.sin(X * 80) * np.sin(Y * 80)), c)
    return .004 * np.sin(Y * 480), rgb * (1 + .12 * ruido(60, 2, 5)[..., None])
def tela(): return .006 * np.sin(X * TAU * 40) * np.sin(Y * TAU * 40) + ruido(4, 3, 9) * .003, liso('#ffffff') * (.97 + .05 * ruido(60, 2, 2))[..., None]
def enchinado():
    # suelo de chino cordobés: canto rodado blanco y negro en dibujo
    r = np.random.default_rng(3); K = 22; P = [(i, j, (i + .5 + r.uniform(-.3, .3)) / K, (j + .5 + r.uniform(-.3, .3)) / K) for i in range(K) for j in range(K)]; D = np.full((N, N), 9.); D2 = D.copy(); q = np.zeros((N, N), int)
    for n, (i, j, a, b) in enumerate(P): dx = np.abs(X - a); dx = np.minimum(dx, 1 - dx); dy = np.abs(Y - b); dy = np.minimum(dy, 1 - dy); d = np.hypot(dx, dy); m = d < D; D2 = np.where(m, D, np.minimum(D2, d)); D = np.where(m, d, D); q = np.where(m, n, q)
    cx = np.array([p[2] for p in P])[q]; cy = np.array([p[3] for p in P])[q]; e = estrella(cx - .5, cy - .5, .33); neg = ((np.abs(e) < .045) | (np.hypot(cx - .5, cy - .5) < .09) | (np.minimum(cx % 1, 1 - cx) + np.minimum(cy, 1 - cy) < .14)); h = suave(.0, .012, D2 - D); k = r.random(K * K)[q]; rgb = pinta(liso('#e2d8c4'), neg, '#4a4a4c') * (.85 + .25 * k)[..., None]; return .016 * h, pinta(rgb, 1 - h, '#8d7d66')
def ladrillo():
    F = 12; r = np.random.default_rng(9); j = np.floor(Y * F).astype(int); y = Y * F % 1; x = X * 4 + (j % 2) * .5; i = np.floor(x).astype(int) % 4; x = x % 1; g = np.minimum(np.minimum(x, 1 - x) / 4, np.minimum(y, 1 - y) / F); s = suave(.006, .012, g); t = r.random((F, 4))[j, i]; return .012 * s + .002 * ruido(30, 3, 3), pinta(liso('#b4684a') * (.8 + .4 * t + .06 * ruido(20, 3, 4))[..., None], 1 - s, '#cdbfa6')
CAPAS = [liso_, revoco, yeseria, laceria, cuenca, celosia, artesonado, porton, travertino, tablas, lamas, silleria, teja, barro, marmol, persiana, carteles, alfombra, tela, enchinado, ladrillo]
NOMBRES = [f.__name__.strip('_') for f in CAPAS]
def rinde(h, rgb, sal, px=512):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.view_settings.view_transform = 'Standard'; M = N // 8; n = N + 2 * M + 1; ix = np.arange(-M, N + M + 1) % N
    H = h[np.ix_(ix, ix)]; C = np.clip(rgb[np.ix_(ix, ix)], 0, 1); u = np.arange(-M, N + M + 1) / N; gx, gy = np.meshgrid(u, 1 - u); V = np.stack([gx, gy, H], -1).reshape(-1, 3); a = (np.arange(n - 1)[:, None] * n + np.arange(n - 1)).ravel(); F = np.stack([a, a + n, a + n + 1, a + 1], -1)
    me = bpy.data.meshes.new('m'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F)) * 4); me.update(calc_edges=True)
    ca = me.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.concatenate([C.reshape(-1, 3), np.ones((len(V), 1))], 1).ravel()); o = bpy.data.objects.new('m', me); sc.collection.objects.link(o)
    mt = bpy.data.materials.new('m'); mt.use_nodes = True; nt = mt.node_tree; nt.nodes.clear(); O = nt.nodes.new('ShaderNodeOutputMaterial'); B = nt.nodes.new('ShaderNodeBsdfDiffuse'); A = nt.nodes.new('ShaderNodeVertexColor'); A.layer_name = 'c'; nt.links.new(A.outputs[0], B.inputs[0]); nt.links.new(B.outputs[0], O.inputs[0]); me.materials.append(mt)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .62
    s = bpy.data.lights.new('s', 'SUN'); s.energy = 1.72; s.angle = .12; so = bpy.data.objects.new('s', s); so.rotation_euler = (np.radians(-34), np.radians(-34), 0); sc.collection.objects.link(so)
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = 1; co = bpy.data.objects.new('c', c); co.location = (.5, .5, 3); sc.collection.objects.link(co); sc.camera = co; sc.render.resolution_x = sc.render.resolution_y = px; sc.render.filepath = sal; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    sal = sys.argv[1]; solo = sys.argv[2:]; tmp = os.environ.get('CAPAS_TMP') or tempfile.mkdtemp(); os.makedirs(tmp, exist_ok=True); os.makedirs(sal, exist_ok=True)
    for f, n in zip(CAPAS, NOMBRES):
        q = f'{tmp}/{n}.png'
        if solo and n not in solo: continue
        if n in ('liso', 'carteles'): Image.fromarray((np.clip(f()[1], 0, 1) ** (1 / 2.2) * 255).astype('u1')).resize((512, 512), 3).save(q)
        else: rinde(*f(), q)
    if all(os.path.exists(f'{tmp}/{n}.png') for n in NOMBRES):
        T = Image.new('RGB', (512, 512 * len(NOMBRES)))
        for i, n in enumerate(NOMBRES): T.paste(Image.open(f'{tmp}/{n}.png').convert('RGB'), (0, 512 * i))
        T.save(f'{sal}/capas.webp', quality=80, method=6); T.resize((256, 256 * len(NOMBRES)), 1).save(f'{sal}/capas-m.webp', quality=78, method=6)
