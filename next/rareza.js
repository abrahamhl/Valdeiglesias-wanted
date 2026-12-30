// El botín por rarezas: qué sale de cada cofre, con qué calidad, y los objetos que se llevan puestos y cambian de verdad cómo juegas.
// Solo cuentas, sin Three.js ni juego (tests/next-botin.test.ts). Los cofres se ven y se abren en botin.js.
/** [nombre, color, una de cada cien (sin suerte)] de menos a más. */
export const RAREZAS = [['básico', '#cfd3d6', 52], ['bueno', '#58c26a', 27], ['raro', '#3f9be0', 13], ['épico', '#a862e8', 6], ['legendario', '#ffb52e', 2]];
export const RANURAS = 3;
/** Daño de un arma según su calidad. */
export const PEGA = [1, 1.1, 1.22, 1.36, 1.55];
/** clave → [nombre, qué hace, valor en cada rareza, unidad]. Inventados, pero con lo de aquí. */
export const OBJETOS = {
  zurron: ['Zurrón de pastor', 'más hueco en la mochila', [25, 45, 70, 105, 160], ' huecos'], herradura: ['Herradura torcida', 'más suerte en los cofres', [6, 12, 20, 30, 45], ' %'],
  medalla: ['Medalla de la romería', 'vida que se recupera sola', [.4, .8, 1.3, 2, 3], ' por segundo'], peto: ['Peto de cuero', 'menos daño al recibir', [6, 11, 17, 24, 34], ' %'],
  cinto: ['Cinto de cantero', 'más material por golpe', [15, 30, 50, 75, 110], ' %'], polvora: ['Pólvora fina', 'más daño con las armas', [5, 9, 14, 20, 28], ' %'],
  chapa: ['Chapa de herrero', 'tu coche aguanta más', [10, 18, 27, 38, 50], ' %'], rueda: ['Muñequera de la peña', 'más daño a muros y puertas', [15, 30, 50, 80, 120], ' %'],
};
const CLAVES = Object.keys(OBJETOS), ARMAS = ['pistola', 'revolver', 'escopeta', 'subfusil', 'fusil', 'precision'], PIEZA = ['canon', 'mecanismo', 'culata'];
/** Un número de 0 a 1 que siempre es el mismo para lo mismo. */
export const azar = (...a) => { let h = 2166136261; for (const v of a) { h ^= Math.round(v * 8) | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; } h = Math.imul(h ^ h >>> 16, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
/** Rareza a partir de un número de 0 a 1. suerte (0 a 100) quita básicos y reparte entre los demás; min: lo peor que puede salir. */
export function rareza(u, suerte = 0, min = 0) { const k = 1 + Math.max(0, Math.min(100, suerte)) / 50, P = RAREZAS.map(([, , p], i) => i < min ? 0 : i ? p * k : p), T = P.reduce((a, b) => a + b, 0); let r = Math.max(0, Math.min(.999999, u)) * T; for (let i = min; i < P.length; i++) if ((r -= P[i]) < 0) return i; return min; }
/** Lo que trae un cofre: { q, euros, mat, pieza, arma, objeto }. R: azar de 0 a 1. */
export function contenido(q, R = Math.random) {
  const o = { q, euros: Math.round((40 + 45 * q * q + R() * 60 * (q + 1)) / 5) * 5, mat: {} }, m = ['madera', 'piedra', 'hierro', 'cuero', 'gasolina']; for (let i = 0; i < 1 + (q > 1 ? 1 : 0); i++) { const k = m[Math.floor(R() * m.length)]; o.mat[k] = (o.mat[k] || 0) + Math.round((6 + R() * 8) * (1 + q * .6)); }
  if (R() < .25 + q * .15) o.pieza = [PIEZA[Math.floor(R() * 3)], q > 2 ? 2 : 1]; const u = R(); if (q && u < .3 + q * .06) { const t = Math.min(ARMAS.length, 2 + q); o.arma = [ARMAS[Math.floor(R() * t)], q]; } else if (u > (q ? .52 - q * .08 : .86)) o.objeto = [CLAVES[Math.floor(R() * CLAVES.length)], q]; if (q > 3 && !o.arma && !o.objeto) o.objeto = [CLAVES[Math.floor(R() * CLAVES.length)], q]; return o;
}
/** Suma de lo que llevas puesto: { zurron: 45, … }. */
export function puesto(E) { const r = {}; for (const c of (E?.on ?? []).slice(0, RANURAS)) { const [k, q] = parte(c) ?? []; if (k) r[k] = (r[k] || 0) + OBJETOS[k][2][q]; } return r; }
/** «zurron2» → ['zurron', 2]. */
export function parte(c) { const m = /^([a-z]+)([0-4])$/.exec(String(c)); return m && Object.hasOwn(OBJETOS, m[1]) ? [m[1], +m[2]] : null; }
export const nombre = (c) => { const p = parte(c); return p ? `${OBJETOS[p[0]][0]} · ${RAREZAS[p[1]][0]}` : ''; };
export const efecto = (c) => { const p = parte(c); if (!p) return ''; const [, t, v, u] = OBJETOS[p[0]]; return `+${String(v[p[1]]).replace('.', ',')}${u}: ${t}`; };
/** Lo que pagan por uno que te sobra. */
export const valor = (c) => { const p = parte(c); return p ? [40, 120, 350, 900, 2500][p[1]] : 0; };
/** Lo guardado, sin sorpresas: { al: objetos en el arcón, on: puestos, ar: calidad de cada arma, ab: cofres abiertos, d: día, n: cuántos en total, l: legendarios }. */
export function sana(E) {
  const r = { al: [], on: [], ar: {}, ab: [], d: Number.isFinite(E?.d) ? E.d : -1, n: Math.max(0, Math.floor(+E?.n || 0)), l: Math.max(0, Math.floor(+E?.l || 0)), u: {} }; for (const c of Array.isArray(E?.al) ? E.al.slice(0, 40) : []) if (parte(c)) r.al.push(c); const ya = new Set(); for (const c of Array.isArray(E?.on) ? E.on : []) { const p = parte(c); if (p && !ya.has(p[0]) && r.on.length < RANURAS) { ya.add(p[0]); r.on.push(c); } }
  for (const k of ARMAS) { const v = Math.floor(+E?.ar?.[k]); if (v > 0 && v < 5) r.ar[k] = v; } if (Array.isArray(E?.ab)) r.ab = E.ab.filter((s) => typeof s === 'string' && s.length < 24).slice(-400); if (E?.u && typeof E.u === 'object') for (const k of Object.keys(E.u).slice(0, 60)) if (k.length < 24) r.u[k] = 1; return r;
}
/** Poner un objeto: quita el del mismo tipo o, si no caben más, el peor. Devuelve lo que ha salido. */
export function equipa(E, c) { const i = E.al.indexOf(c), p = parte(c); if (i < 0 || !p) return null; E.al.splice(i, 1); let j = E.on.findIndex((o) => parte(o)[0] === p[0]); if (j < 0 && E.on.length >= RANURAS) j = E.on.reduce((m, o, k) => parte(o)[1] < parte(E.on[m])[1] ? k : m, 0); let f = null; if (j >= 0) { f = E.on[j]; E.on.splice(j, 1); E.al.push(f); } E.on.push(c); return f; }
