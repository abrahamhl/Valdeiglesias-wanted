"""Saca las voces de los motores de grabaciones de verdad (CC0, ver CREDITOS.md). No calcula ningún sonido: sigue las vueltas de cada
aceleración grabada, endereza trozos cercanos a unas vueltas fijas y los enlaza en bucles; pisando, de la subida; reteniendo, de la bajada.
Uso: python3 scripts/motores-reales.py CARPETA_DE_MP3 [motor…] [--ver imagen.png]     (los mp3 se llaman como su número de Freesound)
Escribe next/sonido/m-r*.mp3 y next/motores-datos.js. Necesita ffmpeg y numpy."""
import json, os, subprocess, sys
import numpy as np
HZ = 32000; AIRE = 2400
# motor: f = Hz de su línea al ralentí y al corte; s = grabaciones [número, desde, hasta, hz mínimo y máximo que se siguen, a cuánto equivale en la
# línea del motor, desde y hasta qué Hz del motor se usa]. Un mismo motor junta varias cuando ninguna llega sola del ralentí al corte.
M = {
    'l6t': dict(n='Seis en línea turbo', f=(42, 430), s=[('@seis', .1, 1.97, 30, 40, 1, 30, 54), ('466715', .1, 2.9, 66, 95, 1, 60, 100), ('496171', 2.3, 10.9, 105, 235, 1, 100, 235), ('496171', 11, 25.15, 110, 460, 1, 105, 440), ('496171', 25.5, 28.4, 105, 420, 1, 100, 440)]),
    'v10': dict(n='V10', f=(50, 335), s=[('478597', 1, 14, 95, 160, .5, 46, 80), ('457560', .8, 13, 78, 345, 1, 80, 340)]),
    'v8p': dict(n='V8 de cigüeñal plano', f=(78, 600), s=[('241083', 4, 17.4, 72, 310, 1, 72, 300), ('241083', 18.6, 25.8, 74, 95, 1, 72, 95), ('457560', 2.2, 12, 160, 345, 2, 330, 680)]),
    'v8m': dict(n='V8 europeo', f=(55, 460), s=[('585215', .2, 9.65, 50, 225, 1, 50, 220), ('339703', .1, 9.2, 150, 300, 1, 190, 300), ('213665', 2, 10.9, 215, 420, 1, 300, 405), ('213665', 11, 13.25, 395, 490, 1, 395, 480)]),
    'v8': dict(n='V8 americano', f=(41, 440), s=[('360451', 15, 48, 38, 240, 1, 38, 225), ('213665', .2, 10.9, 190, 420, 1, 215, 405), ('213665', 11, 13.25, 395, 490, 1, 395, 480)]),
    'v12': dict(n='V12', f=(62, 400), s=[('112075', 16.3, 32, 60, 90, 1, 60, 90), ('112075', 35, 58.5, 85, 220, 1, 90, 212), ('457560', 1.6, 13, 130, 345, 1.2, 225, 410)]),
    'h4': dict(n='Bóxer turbo', f=(26, 235), s=[('273334', .1, 29.5, 24, 170, 1, 24, 140), ('183654', 12, 16.3, 130, 195, 1, 135, 190), ('183654', 17.6, 22.9, 190, 260, 1, 185, 260), ('183654', 23.9, 25.2, 110, 215, 1, 120, 215)]),
}
def lee(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(HZ), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
PASO = .01; AQUI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'next')
ruta = lambda D, g: f'{AQUI}/sonido/m-{g[1:]}.mp3' if g[0] == '@' else f'{D}/{g}.mp3'
def sigue(x, lo, hi, arm=6):
    """La línea de explosiones en cada centésima: el camino suave que más energía recoge en ella y en sus múltiplos."""
    D = 8; y = np.convolve(x, np.hanning(33) / np.hanning(33).sum(), 'same')[::D]; sr = HZ / D; N = 512; P = 4096; w = np.hanning(N)
    T = np.arange(0, len(x) / HZ, PASO); G = np.exp(np.linspace(np.log(lo), np.log(hi), int(np.log(hi / lo) / .008)))
    S = []
    for t in T:
        i = int(t * sr) - N // 2; s = np.zeros(N); a, b = max(0, i), min(len(y), i + N)
        if b > a: s[a - i:b - i] = y[a:b]
        F = np.log(np.abs(np.fft.rfft(s * w, P)) + 1e-5); k = 61; F = F - np.convolve(np.pad(F, k, 'edge'), np.ones(2 * k + 1) / (2 * k + 1), 'valid'); S.append(F)
    S = np.array(S); E = np.zeros((len(T), len(G)))
    for h in range(1, arm + 1): E += S[:, np.minimum(P // 2, np.round(G * h / sr * P).astype(int))] * (1.6 if h == 1 else 1 / h ** .5)
    E += .25 * S[:, np.round(G * .5 / sr * P).astype(int)]
    K = 4; C = np.zeros_like(E); B = np.zeros(E.shape, int); C[0] = E[0]; pen = np.abs(np.arange(-K, K + 1)) * .3
    for i in range(1, len(T)):
        c = np.pad(C[i - 1], K, constant_values=-1e9); V = np.stack([c[K + d:K + d + len(G)] - pen[d + K] for d in range(-K, K + 1)]); j = V.argmax(0); C[i] = V[j, np.arange(len(G))] + E[i]; B[i] = np.clip(np.arange(len(G)) + j - K, 0, len(G) - 1)
    p = [int(C[-1].argmax())]
    for i in range(len(T) - 1, 0, -1): p.append(B[i][p[-1]])
    f = G[np.array(p[::-1])]; k = np.hanning(9); return T, np.convolve(np.pad(f, 4, 'edge'), k / k.sum(), 'valid'), S, sr, P
def filtra(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / HZ); return np.fft.irfft(F * (1 / (1 + (lo / np.maximum(f, 1)) ** 6)) ** .5 * (1 / (1 + (f / hi) ** 8)) ** .5, len(x))
def nivela(x, v=.09):
    k = np.hanning(int(v * HZ) | 1); k /= k.sum(); e = np.sqrt(np.convolve(np.pad(x * x, len(k) // 2, 'reflect'), k, 'valid')); return x / np.maximum(e, e.max() * .03 + 1e-9)
def endereza(x, T, f, F):
    """Estira el tiempo para que la línea quede fija en F: el timbre apenas se mueve porque solo se usan trozos con las vueltas casi iguales."""
    t = np.arange(len(x)) / HZ; fase = np.concatenate([[0], np.cumsum(np.interp(t, T, f))[:-1]]) / HZ; n = int(fase[-1] / F * HZ); return np.interp(np.arange(n) * F / HZ, fase, x) if n > 10 else x[:0]
def junta(a, b, F, c):
    """Une dos trozos donde mejor encajan sus explosiones, con un fundido de c muestras."""
    c = min(c, len(a) // 2, len(b) // 3); cola = a[-c:]; m = int(min(len(b) - c, 4 * HZ / F)); R = [float(cola @ b[i:i + c]) / (np.linalg.norm(b[i:i + c]) + 1e-9) for i in range(0, max(1, m), 2)]; i = int(np.argmax(R)) * 2; r = R[i // 2] / (np.linalg.norm(cola) + 1e-9)
    w = np.linspace(0, 1, c); n = np.sqrt(w * w + (1 - w) ** 2 + 2 * w * (1 - w) * max(0, r)); return np.concatenate([a[:-c], (cola * (1 - w) + b[i:i + c] * w) / n, b[i + c:]])
BANDAS = np.geomspace(60, 12000, 24)
def iguala(L, k=.75):
    """Acerca el color de cada bucle al de sus vecinos, para que no se oiga el salto de una grabación a otra."""
    E = []
    for y in L: P = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / HZ); E.append([10 * np.log10(P[(f > b / 1.25) & (f < b * 1.25)].mean() / len(y) + 1e-12) for b in BANDAS])
    E = np.array(E); E -= E.mean(1, keepdims=True); n = len(L); R = []
    for i, y in enumerate(L):
        w = np.exp(-.5 * ((np.arange(n) - i) / 1.6) ** 2); d = np.clip(((w @ E) / w.sum() - E[i]) * k, -12, 10); f = np.fft.rfftfreq(len(y), 1 / HZ); z = np.fft.irfft(np.fft.rfft(y) * 10 ** (np.interp(np.log(np.maximum(f, 1)), np.log(BANDAS), d) / 20), len(y)); R.append(z / np.sqrt(np.mean(z * z)) * .16)
    return R
def bucle(tr, F, baja, quiere):
    """Un bucle a F Hz con los trozos de verdad más cercanos, subiendo de vueltas o bajando."""
    for tol in (.06, .1, .16, .24, .32):
        L = []
        for (x, T, f, r, lo, hi) in tr:
            if not lo * .97 <= F <= hi * 1.03: continue
            fr = f * r; d = np.convolve(np.pad(np.gradient(np.log(fr), PASO), 7, 'edge'), np.ones(15) / 15, 'valid'); ok = (np.abs(np.log(fr / F)) < tol) & ((d < -.06) if baja else (d > -.06)); i = 0
            while i < len(ok):
                if ok[i]:
                    j = i
                    while j < len(ok) and ok[j] and j - i < quiere / PASO: j += 1
                    if (j - i) * PASO > max(.1, 5 / F): L.append((-(j - i), i, j, x, T, fr))
                    i = j
                else: i += 1
        if sum(-l[0] for l in L) * PASO > .8 or tol == .32: break
    if not L: return None
    L.sort(key=lambda l: l[0]); y = None; c = int(max(.03, 3 / F) * HZ)
    for (_, i, j, x, T, fr) in L[:9]:
        a, b = int(T[i] * HZ), int(min(len(x) / HZ, T[j - 1] + PASO) * HZ); z = nivela(endereza(x[a:b], T[i:j] - T[i], fr[i:j], F))
        if len(z) < c * 2: continue
        y = z if y is None else junta(y, z, F, c)
        if len(y) > quiere * HZ: break
    if y is None: return None
    # cerrar el bucle: el final se funde con el principio en el punto en que encajan
    y = y[:int((quiere + .3) * HZ)]; c = min(int(max(.06, 4 / F) * HZ), len(y) // 4); ini = y[:c]; m = int(min(len(y) // 3, 6 * HZ / F)); R = [float(ini @ y[len(y) - c - i:len(y) - i]) / (np.linalg.norm(y[len(y) - c - i:len(y) - i]) + 1e-9) for i in range(m)]; i = int(np.argmax(R)); r = max(0, R[i] / (np.linalg.norm(ini) + 1e-9)); fin = len(y) - c - i
    w = np.linspace(0, 1, c); z = y[:fin].copy(); z[:c] = (ini * w + y[fin:fin + c] * (1 - w)) / np.sqrt(w * w + (1 - w) ** 2 + 2 * w * (1 - w) * r); return z / (np.sqrt(np.mean(z * z)) + 1e-9) * .16
if __name__ == '__main__':
    A = sys.argv[1:]; ver = A.pop(A.index('--ver') + 1) if '--ver' in A else None; A = [a for a in A if a != '--ver']; D = A[0]; Q = A[1:] or list(M)
    if ver:
        from PIL import Image, ImageDraw
        W, H, I = 760, 300, []
        for q in Q:
            for (g, a, b, lo, hi, r, *_) in M[q]['s']:
                x = lee(ruta(D, g))[int(a * HZ):int(b * HZ)]; T, f, S_, sr, P = sigue(x, lo, hi); top = hi * 2.6; im = np.clip(S_[:, :int(top / sr * P)].T[::-1] / 3.2, 0, 1); im = Image.fromarray((im * 255).astype('uint8')).resize((W, H)).convert('RGB'); d = ImageDraw.Draw(im)
                d.line([(t / (b - a) * W, H - v / top * H) for t, v in zip(T, f)], fill=(255, 60, 60), width=1); d.text((4, 3), f'{q} {g}  {f.min():.0f}-{f.max():.0f} Hz', fill=(255, 255, 0))
                for s in range(int(a) + 1, int(b), max(1, int((b - a) / 14))): d.text(((s - a) / (b - a) * W, H - 11), str(s), fill=(0, 255, 255))
                I.append(im)
        o = Image.new('RGB', (2 * W + 6, (len(I) + 1) // 2 * (H + 4)))
        for i, im in enumerate(I): o.paste(im, (i % 2 * (W + 6), i // 2 * (H + 4)))
        o.save(ver)
        sys.exit()
    fich = f'{AQUI}/motores-datos.js'; DAT = {}
    if os.path.exists(fich) and 'GRABADOS' in open(fich).read(): DAT = json.loads(open(fich).read().split('GRABADOS = ')[1].rstrip().rstrip(';'))
    for q in Q:
        m = M[q]; tr = []
        for (g, a, b, lo, hi, r, de, al) in m['s']:
            x = lee(ruta(D, g))[int(a * HZ):int(b * HZ)]; x = filtra(x, 28, 13500); T, f, *_ = sigue(x, lo, hi); tr.append((x, T, f, r, de, al))
        a, b = m['f']; n = int(np.ceil(np.log(b / a) / np.log(1.26))) + 1; on, off = [], []
        for k in range(n):
            F = a * (b / a) ** (k / (n - 1)); y = bucle(tr, F, False, 1.5)
            if y is None or len(y) < .3 * HZ: continue # corto zumba: mejor estirar el vecino
            z = bucle(tr, F, True, 1.1); z = None if z is None or len(z) < .3 * HZ else z; on.append((F, y)); off.append(filtra(y, 28, 2600) if z is None else z)
        on = list(zip([F for F, _ in on], iguala([v for _, v in on]))); off = [v * .8 for v in iguala(off)]
        y = []; o = 0; B = []; pos = []
        for z in [v for _, v in on] + off: l = len(z); y.append(z[(np.arange(l + 2 * AIRE) - AIRE) % l]); pos.append((o + AIRE, l)); o += l + 2 * AIRE
        y = np.concatenate(y); y = np.tanh(y * 1.05) ; B = [[*pos[i], round(F, 2), *pos[len(on) + i]] for i, (F, _) in enumerate(on)]
        sal = f'{AQUI}/sonido/m-r{q}.mp3'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(HZ), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', '-map_metadata', '-1', sal], input=y.astype('<f4').tobytes(), check=True)
        DAT['r' + q] = dict(n=m['n'], f=list(m['f']), b=B); print(q, 'bucles', len(on), ' '.join(f'{F:.0f}Hz:{len(v) / HZ:.2f}/{len(w) / HZ:.2f}' for (F, v), w in zip(on, off)), os.path.getsize(sal) // 1024, 'KB')
    open(fich, 'w').write('// Lo escribe scripts/motores-reales.py. b: [donde empieza, largo, Hz de su línea, donde empieza sin gas, largo sin gas]\nexport const GRABADOS = ' + json.dumps(DAT, ensure_ascii=False, separators=(',', ':')) + ';\n')
