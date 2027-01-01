// La voz de cada coche. La grabación pone el motor (motor.js); aquí se decide cómo de grande suena, lo largo que es el escape y qué hace
// el turbo: un cuatro cilindros apretado estornuda corto y seco, un V8 grande retumba y un todoterreno suelta aire, no silba.
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/**
 * t: tono (menos de 1, motor más grande y grave) · g: decibelios de grave · eco: [segundos de escape, cuánto vuelve] · r: aspereza (dB de medios)
 * tu: turbo { k: 'aleteo' (stu-tu-tu) | 'soplo' (pshhh) | 'aire' (pff grave), hz: hasta qué agudo llega, d: cuánto dura, v: volumen, lag: segundos en cargar, sil: silbido al cargar }
 */
const BASE = { t: 1, g: 2, eco: [.012, .12], r: 0, tu: null };
const POR = { // según el motor
  coche: { g: 1, eco: [.009, .08] }, seis: { t: .96, g: 4, eco: [.017, .24], r: 1, tu: { k: 'aleteo', hz: 2300, d: .62, v: 1, lag: .75, sil: .7 } }, plano: { g: 2, eco: [.012, .2], r: 2 },
  boxer: { t: .9, g: 5, eco: [.021, .28], r: 1.5, tu: { k: 'aleteo', hz: 1900, d: .5, v: .9, lag: .55, sil: .5 } }, turbo4: { g: 2, eco: [.011, .16], r: 1.5, tu: { k: 'soplo', hz: 2600, d: .32, v: .8, lag: .35, sil: .45 } },
  v8: { t: .84, g: 7, eco: [.027, .34], r: 1 }, v12: { t: .97, g: 3, eco: [.014, .22], r: 2 }, diesel: { t: .84, g: 6, eco: [.024, .2], r: -1, tu: { k: 'aire', hz: 950, d: .42, v: .9, lag: .9, sil: .3 } }, mono: { g: 1, eco: [.006, .1] }, tetra: { g: 1, eco: [.007, .14], r: 1 },
};
const PROPIA = { // y lo que cambia en cada coche
  kiri10: { t: .93, g: 5, eco: [.02, .3], tu: { k: 'aleteo', hz: 2000, d: .8, v: 1.1, lag: 1, sil: .9 } }, zaeta: { t: .99, tu: { k: 'soplo', hz: 2100, d: .5, v: .95, lag: .5, sil: .5 } }, horiz: { t: .94, g: 5, tu: { k: 'aleteo', hz: 1750, d: .95, v: 1.1, lag: .8, sil: .8 } },
  kiri86: { t: 1.06, tu: { k: 'soplo', hz: 2900, d: .24, v: .7, lag: .25, sil: .3 } }, sigil: { t: .97, tu: { k: 'aleteo', hz: 2400, d: .36, v: .85, lag: .4, sil: .5 } }, padel: { t: .92, g: 5, eco: [.018, .26], tu: { k: 'soplo', hz: 1900, d: .44, v: 1, lag: .5, sil: .6 } }, asti: { t: 1.08, r: 3, tu: { k: 'soplo', hz: 2700, d: .22, v: .7, lag: .25, sil: .25 } },
  titan: { t: .74, g: 10, eco: [.034, .44], r: 0, tu: { k: 'aire', hz: 1100, d: .7, v: 1, lag: .6, sil: .15 } }, suvx: { t: .86, g: 7, eco: [.026, .32], tu: { k: 'aire', hz: 1350, d: .5, v: .85, lag: .5, sil: .2 } }, exter: { t: .82, g: 8, eco: [.03, .4], r: 2 }, lifted: { t: .76, g: 9, eco: [.036, .42], r: 1 }, bokaroo: { t: .88, g: 7 }, eugene: { t: .8, g: 8, eco: [.032, .36] }, riverside: { t: .8, g: 7, eco: [.036, .3], r: -1 },
  saba: { t: .92, g: 4 }, gourami: { t: 1.03, r: 3 }, conquer: { t: .8, g: 8, eco: [.03, .26] }, furgon: { t: .94, g: 4, tu: null }, milano: { t: 1.12, g: 0 }, compact: { t: 1.07, g: 0 }, lasley: { t: .92, g: 3, eco: [.014, .2] }, urban: { t: .9, g: 4, eco: [.014, .14] }, ace: { t: 1, g: 1 }, bav2: { t: 1.05 }, bav3: { t: .95, g: 3, eco: [.016, .26] }, roadster: { t: 1.03, r: 3 }, libeccio: { t: .9, g: 3, r: 2.5, eco: [.015, .24] },
};
const TURBOS = { coche: { k: 'soplo', hz: 2400, d: .28, v: .75, lag: .4, sil: .4 }, plano: { k: 'aleteo', hz: 2200, d: .5, v: .9, lag: .7, sil: .6 }, v8: { k: 'aire', hz: 1500, d: .6, v: 1, lag: .5, sil: .5 }, v12: { k: 'soplo', hz: 2000, d: .5, v: .9, lag: .6, sil: .5 } };
const hechas = new Map();
/** Perfil de un coche: motor m, modelo n, nivel de turbo y de escape montados en el taller. Los turbos grandes tardan más y suenan más graves. */
export function vozDe(m, n, turbo = 0, esc = 0) {
  const id = m + '|' + n + '|' + turbo + '|' + esc; let v = hechas.get(id); if (v) return v; v = { ...BASE, ...POR[m], ...(PROPIA[n] ?? {}) }; let u = v.tu; if (!u && turbo > 0) u = TURBOS[m] ?? TURBOS.coche;
  if (u) u = { ...u, hz: u.hz * (1 - .07 * turbo), d: u.d * (1 + .16 * turbo), v: Math.min(1.35, u.v * (1 + .1 * turbo)), lag: u.lag * (1 + .12 * turbo), k: turbo >= 2 && u.k === 'soplo' ? 'aleteo' : u.k };
  v.tu = u; v.g += esc * 1.1; v.eco = [v.eco[0] * (1 + .06 * esc), Math.min(.52, v.eco[1] + .05 * esc)]; v.r += esc * .5; hechas.set(id, v); return v;
}
/** Lo que sopla la válvula en el instante t (0 a 1): de un tirón o a golpes, cada vez más lentos. */
// 17 golpes por segundo que se van frenando: a 27 se oía un zumbido. Medido en turbos con mucho volumen detrás, 5 a 10; con el tubo corto de un coche van más deprisa
export function envuelve(k, t, d) { if (t < 0 || t >= d) return 0; const u = t / d, cae = (1 - u) ** (k === 'aire' ? 1.3 : 1.8), ent = Math.min(1, t / (k === 'aire' ? .03 : .008)); if (k !== 'aleteo') return cae * ent; const f = 2 * Math.PI * (17 * t - 5 * t * t); return cae * ent * (.05 + .95 * Math.max(0, Math.cos(f)) ** 1.6); }

/** El turbo sonando: carga, silbido y válvula. Todo ruido filtrado: nada por encima de lo que diga `hz`, que es lo que molestaba. */
export function creaTurbo(A, destino) {
  const N = A.sampleRate, ruido = A.createBuffer(1, N, N), d = ruido.getChannelData(0); for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1; const curvas = new Map(); let sil = null, p = 0;
  const monta = () => { const s = A.createBufferSource(), f = A.createBiquadFilter(), v = A.createGain(); s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.Q.value = 9; v.gain.value = 0; s.connect(f); f.connect(v); v.connect(destino); s.start(); sil = { f, v }; };
  return {
    get presion() { return p; },
    /** Cada fotograma: con gas y vueltas se carga; sin gas se vacía. */
    carga(u, gas, q, dt, vol) { if (!u) { p = 0; sil?.v.gain.setTargetAtTime(0, A.currentTime, .05); return; } const meta = gas > .3 ? lim(q * 1.25, 0, 1) * gas : 0; p += (meta - p) * (1 - Math.exp(-dt / (meta > p ? u.lag * .55 : .16))); if (!sil) monta(); const T = A.currentTime; sil.f.frequency.setTargetAtTime(Math.min(u.hz * 1.15, 700 + p * u.hz * .62), T, .06); sil.v.gain.setTargetAtTime(p * p * .16 * u.sil * vol, T, .07); },
    /** Al soltar o cambiar: x es la fuerza (al cambiar de marcha, menos). Devuelve si ha sonado. */
    suelta(u, x, vol, cuando = A.currentTime) {
      if (!u || p < .28 || vol <= 0) return false; const d = u.d * (.55 + .45 * p) * (x < .8 ? .6 : 1), id = u.k + d.toFixed(2); let c = curvas.get(id); if (!c) { const n = Math.ceil(d * 240); c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = envuelve(u.k, i / 240, d); c[n - 1] = 0; if (curvas.size > 60) curvas.clear(); curvas.set(id, c); }
      const s = A.createBufferSource(), a = A.createBiquadFilter(), b = A.createBiquadFilter(), am = A.createGain(), v = A.createGain(), j = .94 + Math.random() * .12; s.buffer = ruido; a.type = 'bandpass'; a.Q.value = u.k === 'aire' ? .6 : 1.1; a.frequency.setValueAtTime(u.hz * .8 * j, cuando); a.frequency.exponentialRampToValueAtTime(u.hz * .38 * j, cuando + d); b.type = 'lowpass'; b.frequency.value = u.hz * 1.3; b.Q.value = .4; am.gain.value = 0; am.gain.setValueCurveAtTime(c, cuando, d); v.gain.value = x * vol * u.v * (.5 + .5 * p) * .62;
      s.connect(a); a.connect(b); b.connect(am); am.connect(v); v.connect(destino); s.start(cuando, Math.random() * .3, d + .02); s.onended = () => v.disconnect(); p *= x < .8 ? .45 : .1; return true;
    },
  };
}
