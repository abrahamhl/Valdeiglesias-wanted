// Motores calculados, no grabados: cada explosión sale de su cilindro cuando le toca por el orden de encendido, recorre su colector, se junta
// con las de su bancada y rebota en el tubo de escape. De ahí sale solo el galope de un V8 americano, el aullido de un V10 o el grito de un V12.
// scripts/motores.mjs calcula unos bucles por motor (con gas y sin gas) y los deja en next/sonido/m-x*.mp3: en el móvil no se calcula nada.

export const HZ = 32000;
const PAR = (n) => Array.from({ length: n }, (_, i) => i * 720 / n), ALT = (n) => Array.from({ length: n }, (_, i) => i % 2);
/**
 * g: grado del cigüeñal en que explota cada cilindro (de 0 a 720) · b: bancada · p: metros de colector · L: metros de escape por bancada
 * rpm: ralentí y corte · dura: lo que dura el soplo de cada explosión (ms) · brillo: agudos que deja pasar el escape (Hz) · tubo: cuánto rebota
 * aspira: ruido de la admisión · sat: aspereza · golpe: picado (diésel) · mec: silbido de cadenas y engranajes · turbo: el turbo se traga parte del golpe
 */
export const PLANOS = {
  l4: { n: 'Cuatro en línea', g: PAR(4), b: [0, 0, 0, 0], p: [.55, .6, .6, .55], L: [2.6], rpm: [900, 7400], dura: 1.5, brillo: 4200, tubo: .45, filo: .8, aspira: .5, sat: 1.5, mec: .03 },
  l4t: { n: 'Dos litros turbo', g: PAR(4), b: [0, 0, 0, 0], p: [.45, .5, .5, .45], L: [2.9], rpm: [900, 7600], dura: 1.8, brillo: 3200, tubo: .48, filo: .72, aspira: .35, sat: 2.2, mec: .02, turbo: 1 },
  l6: { n: 'Seis en línea atmosférico', g: PAR(6), b: [0, 1, 0, 1, 0, 1], p: [.6, .62, .64, .64, .62, .6], L: [2.3, 2.5], rpm: [850, 8000], dura: 1.2, brillo: 5200, tubo: .46, cruce: .4, filo: .85, aspira: .8, sat: 1.9, mec: .04 },
  l6t: { n: 'Seis en línea biturbo', g: PAR(6), b: [0, 1, 0, 1, 0, 1], p: [.5, .55, .5, .55, .5, .55], L: [3.1, 3.3], rpm: [850, 7400], dura: 1.9, brillo: 3300, tubo: .5, cruce: .45, filo: .72, aspira: .4, sat: 2.5, mec: .02, turbo: 1 },
  h4: { n: 'Bóxer turbo', g: PAR(4), b: [0, 1, 0, 1], p: [.4, 1.35, .55, 1.2], L: [2.8, 2.8], rpm: [850, 7000], dura: 2.2, brillo: 2800, tubo: .5, cruce: .25, filo: .62, aspira: .3, sat: 2.1, mec: .02, turbo: 1, junta: 1 },
  v6: { n: 'V6', g: PAR(6), b: ALT(6), p: [.5, .55, .6, .5, .55, .6], L: [2.2, 2.45], rpm: [850, 7400], dura: 1.4, brillo: 4600, tubo: .46, cruce: .3, filo: .8, aspira: .6, sat: 1.9, mec: .03 },
  v8: { n: 'V8 americano', g: PAR(8), b: [0, 1, 1, 0, 1, 0, 0, 1], p: [.5, .7, .6, .55, .75, .65, .5, .6], L: [3.2, 3.5], rpm: [700, 6500], dura: 2.4, brillo: 3000, tubo: .55, cruce: .12, filo: .6, aspira: .35, sat: 2.3, mec: .02 },
  v8p: { n: 'V8 de cigüeñal plano', g: PAR(8), b: ALT(8), p: [.5, .5, .52, .52, .5, .5, .52, .52], L: [1.5, 1.62], rpm: [1000, 8900], dura: .8, brillo: 7600, tubo: .42, cruce: .42, filo: .9, aspira: .9, sat: 2.8, mec: .07 },
  v10: { n: 'V10', g: PAR(10), b: ALT(10), p: [.5, .52, .55, .5, .53, .55, .5, .52, .55, .53], L: [1.7, 1.86], rpm: [950, 8600], dura: .9, brillo: 7000, tubo: .44, cruce: .36, filo: .88, aspira: 1, sat: 3.1, mec: .08 },
  v12: { n: 'V12', g: PAR(12), b: ALT(12), p: [.5, .5, .53, .53, .56, .56, .5, .5, .53, .53, .56, .56], L: [1.9, 2.02], rpm: [950, 8500], dura: .75, brillo: 7200, tubo: .4, cruce: .44, filo: .9, aspira: 1.1, sat: 2.4, mec: .1 },
  dsl: { n: 'Diésel', g: PAR(4), b: [0, 0, 0, 0], p: [.6, .7, .7, .6], L: [3.4], rpm: [780, 4300], dura: 3.8, brillo: 1500, tubo: .5, aspira: .5, sat: 1.5, golpe: 1, mec: .02, turbo: 1 },
};
/** Explosiones por segundo de este motor a esas vueltas de verdad. */
export const hz = (id, rpm) => PLANOS[id].g.length / 2 * rpm / 60;
/** Vueltas a las que se calcula cada bucle: pegadas abajo y arriba, y a un 30 % de distancia entre medias. */
export function regimenes(id) { const [a, b] = PLANOS[id].rpm, n = Math.ceil(Math.log(b / a) / Math.log(1.34)) + 1; return Array.from({ length: n }, (_, i) => a * (b / a) ** (i / (n - 1))); }

/** Azar con semilla: el mismo motor suena igual en todos los aparatos. */
const azar = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/**
 * Un bucle que se repite sin costura: un número entero de ciclos de motor. carga: 1 pisando a fondo, 0 reteniendo.
 * Da una vuelta en vacío para que el escape ya esté resonando cuando empieza la que se guarda.
 */
export function bucle(id, rpm, carga, sr = HZ) {
  const M = PLANOS[id], N = M.g.length, T = 120 / rpm, K = Math.max(6, Math.round(.62 / T)), n = Math.round(K * T * sr), Tn = n / K, R = azar(rpm * 7 + N * 131 + (carga > .5 ? 1 : 0)), nb = M.L.length, C = 500 / sr;
  const pul = M.L.map(() => new Float32Array(n)), adm = new Float32Array(n), pic = new Float32Array(n), ra = new Float32Array(n); for (let i = 0; i < n; i++) ra[i] = R() * 2 - 1;
  // cada explosión, con lo que cambia de un cilindro a otro y de un ciclo al siguiente (al ralentí y reteniendo, mucho más)
  const cil = M.g.map(() => .9 + R() * .2), baila = (carga > .5 ? .05 : .2) + .16 * Math.max(0, 1 - rpm / 1800), ta = .00005 * sr * (M.turbo ? 1.8 : 1), td = M.dura / 1000 * sr * (carga > .5 ? 1 : .62) * Math.min(1, .35 + 2600 / rpm * .65), fuerza = carga > .5 ? 1 : .42;
  for (let k = 0; k < K; k++) for (let c = 0; c < N; c++) {
    const a = cil[c] * (1 + (R() - .5) * 2 * baila) * fuerza, t0 = (k + M.g[c] / 720) * Tn + M.p[c] / C + (R() - .5) * baila * Tn / N * .12, P = pul[M.b[c] % nb], i0 = Math.ceil(t0), fin = Math.min(n - 1, Math.ceil(td * 6));
    for (let j = 0; j < fin; j++) { const t = i0 + j - t0, e = (1 - Math.exp(-t / ta)) * Math.exp(-t / td); P[(i0 + j) % n] += a * (e - .26 * Math.exp(-((t - td * 3) ** 2) / (td * td * 1.6))); }
    const ia = Math.round(t0 + Tn * .46 / 1), la = Math.round(Tn * .2); for (let j = 0; j < la; j++) adm[(ia + j) % n] += Math.sin(Math.PI * j / la) * (.6 + .4 * ra[(ia + j * 3) % n]); // el cilindro chupando aire
    if (M.golpe) { const lp = Math.round(.004 * sr); for (let j = 0; j < lp; j++) pic[(i0 + j) % n] += a * Math.exp(-j / (.0009 * sr)) * (Math.sin(j / sr * 6.283 * 1850) + .6 * Math.sin(j / sr * 6.283 * 2900 + c)); }
  }
  const out = new Float32Array(n), corte = Math.exp(-6.283 * 1.9 * M.brillo * (carga > .5 ? 1 : .5) * (.55 + .45 * Math.min(1, rpm / 6000)) / sr), cierra = Math.exp(-6.283 * 1900 / sr); // lo que rebota en la boca del escape vuelve más sordo
  const cru = nb > 1 ? M.cruce ?? .1 : 0, rad = M.filo ?? .8;
  const D = M.L.map((l) => Math.max(8, 2 * l / C)), lin = D.map((d) => new Float32Array(Math.ceil(d) + 2)), w = D.map(() => 0), lpR = D.map(() => 0), lp1 = D.map(() => 0), lp2 = D.map(() => 0), dc = D.map(() => 0);
  let a1 = 0, a2 = 0, s1 = 0, rn = 0; const fr = 1 - Math.exp(-6.283 * 1400 / sr); const fa = 2 * Math.sin(Math.PI * (230 + rpm * .045) / sr), nm = Math.round(K * N * 4.5); // admisión: un bote que resuena
  for (let v = 0; v < 2; v++) for (let i = 0; i < n; i++) {
    let s = 0;
    for (let b = 0; b < nb; b++) {
      const q = lin[b], m = q.length, d = D[b], r = w[b] - d, r0 = Math.floor(r), f = r - r0, vu = q[((r0 % m) + m) % m] * (1 - f) + q[(((r0 + 1) % m) + m) % m] * f; lpR[b] = vu + (lpR[b] - vu) * cierra;
      const P = pul[b][i] * (1 - cru) + (nb > 1 ? pul[1 - b][i] * cru : 0), x = P + P * Math.abs(P) * ra[(i * (b + 1)) % n] * (carga > .5 ? .55 : .3) - M.tubo * lpR[b]; q[w[b] % m] = x; w[b] = (w[b] + 1) % (m * 64); // la boca abierta devuelve la onda del revés
      const sale = x - lpR[b] * .55; lp1[b] = sale + (lp1[b] - sale) * corte; lp2[b] = lp1[b] + (lp2[b] - lp1[b]) * corte; dc[b] += (lp2[b] - dc[b]) * .004; s += (lp2[b] - dc[b]) * (b ? .92 : 1);
    }
    a1 += fa * a2; const h = adm[i] - a1 - .35 * a2; a2 += fa * h; rn += (ra[(i * 5) % n] - rn) * .35;
    s += M.aspira * (carga > .5 ? .34 : .07) * a2 + pic[i] * .5 * (M.golpe ?? 0) + M.mec * (.3 + rpm / 9000) * Math.sin(i / n * 6.28318530718 * nm) * (1 + .4 * rn);
    s1 += (s - s1) * fr; if (v) out[i] = s * (1 - rad) + (s - s1) * 2.2 * rad;
  }
  // mismo volumen para todos y los picos redondeados: cuanto más aprieta, más áspero
  let e = 0; for (let i = 0; i < n; i++) e += out[i] * out[i]; const g1 = .5 * M.sat * (carga > .5 ? 1 : .6) / Math.sqrt(e / n || 1); let e2 = 0; for (let i = 0; i < n; i++) { out[i] = Math.tanh(out[i] * g1 + .12) - Math.tanh(.12); e2 += out[i]; } const me = e2 / n; e2 = 0; for (let i = 0; i < n; i++) { out[i] -= me; e2 += out[i] * out[i]; }
  const g2 = .2 / Math.sqrt(e2 / n || 1); for (let i = 0; i < n; i++) out[i] = Math.max(-1, Math.min(1, out[i] * g2)); return out;
}
