// Cuentas de las armas por piezas y de quien las compra y las vende. Sin Three.js ni juego: se prueba solo (tests/next-armeria.test.ts).
export const PIEZAS = { canon: 'Cañón', mecanismo: 'Mecanismo', culata: 'Culata' }, ORDEN = Object.keys(PIEZAS);
/** Piezas que pide cada arma: [cañones, mecanismos, culatas]. */
export const MONTAR = { revolver: [1, 1, 1], escopeta: [2, 1, 1], subfusil: [1, 2, 1], fusil: [2, 2, 1], precision: [2, 3, 2] };
export const VALOR = { pistola: 300, revolver: 520, escopeta: 950, subfusil: 1250, fusil: 2300, precision: 3400 };
export const PIEZA = 140, BOLSA = 6, NIVELES = 3;
const azar = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + 4.2) * 43758.5453; return v - Math.floor(v); };
/** Lo que se busca hoy un arma: de 0,7 (nadie la quiere) a 1,5 (se la quitan de las manos). Cambia cada día. */
export const demanda = (k, dia) => Math.round((.7 + .8 * azar(Object.keys(VALOR).indexOf(k) + 1, (dia || 0) + 1)) * 100) / 100;
const diez = (n) => Math.round(n / 10) * 10;
/** Lo que te cobra y lo que te paga. La confianza (0 a 5) acerca los dos precios; el mismo día nunca se gana comprando y vendiendo. */
export const compra = (k, dia, conf = 0) => diez(VALOR[k] * demanda(k, dia) * (1.25 - .03 * conf));
export const vende = (k, dia, conf = 0) => diez(VALOR[k] * demanda(k, dia) * (.72 + .04 * conf));
/** Cómo se oye: para que se entienda sin números. */
export const seBusca = (k, dia) => { const d = demanda(k, dia); return d > 1.28 ? 'se la quitan de las manos' : d > 1 ? 'se vende bien' : d > .85 ? 'normal' : 'hoy no la quiere nadie'; };
export const cuesta = (k) => Object.fromEntries(ORDEN.map((q, i) => [q, MONTAR[k][i]]));
/** Mejorar de nivel n a n + 1: dos de cada por nivel. Cada nivel pega un 15 % más. */
export const mejora = (n) => Object.fromEntries(ORDEN.map((q) => [q, 2 * n])), fuerza = (n) => 1 + .15 * (Math.max(1, n || 1) - 1);
export const tiene = (a, c) => Object.entries(c).every(([k, n]) => (a[k] || 0) >= n);
/** Dónde para el vendedor: cada día un sitio, nunca dos seguidos el mismo. */
export const puesto = (dia, n) => ((Math.floor(dia || 0) * 3 + 1) % n + n) % n;
/** De tarde a madrugada. */
export const abierto = (h) => h >= 16 || h < 6;
/** Qué suelta alguien al caer: null casi siempre; quien va armado, más de la mitad de las veces. */
export function suelta(armado, r = Math.random) { return r() < (armado ? .6 : .18) ? ORDEN[Math.floor(r() * 3) % 3] : null; }
/** Encargo del día: qué arma, cuántas y cuánto pagan. */
export function encargo(dia, conf = 0) { const L = ['revolver', 'escopeta', 'subfusil', 'fusil'], k = L[Math.min(L.length - 1, Math.floor(azar(9, dia || 0) * (2 + Math.min(2, conf))))], n = 1 + Math.floor(azar(5, dia || 0) * 3); return { k, n, pago: diez(VALOR[k] * n * 1.9) }; }
/** Lo guardado, sin sorpresas. */
export function sana(q) { const n = (v, m) => Math.max(0, Math.min(m, Math.floor(+v || 0))), r = { pz: {}, niv: {}, al: {}, conf: n(q?.conf, 5), pts: n(q?.pts, 99), sabe: Number.isFinite(q?.sabe) ? q.sabe : -1, caj: {}, enc: Number.isFinite(q?.enc) ? q.enc : -1, hechas: n(q?.hechas, 9999), leido: q?.leido ? 1 : 0 }; for (const k of ORDEN) r.pz[k] = n(q?.pz?.[k], 99); for (const k in VALOR) { const v = n(q?.niv?.[k], NIVELES); if (v > 1) r.niv[k] = v; const a = n(q?.al?.[k], BOLSA); if (a) r.al[k] = a; } for (const [k, d] of Object.entries(q?.caj ?? {}).slice(0, 12)) if (Number.isFinite(d)) r.caj[k] = d; return r; }
