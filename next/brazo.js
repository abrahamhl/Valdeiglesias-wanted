// Cuentas de las máquinas y de las rocas que se excavan, sin Three.js ni juego (tests/next-maquinas.test.ts).
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Largos del brazo en metros con la máquina a tamaño 1: pluma, balancín y dónde se articula la pluma sobre la cabina giratoria. */
export const L1 = 3.4, L2 = 2.2, EJE = [.15, .5, .85];
/** clave → [nombre, para qué, tamaño, nivel con cazo, nivel con martillo, fuerza, precio, capacidad, punta m/s] */
export const MAQUINAS = {
  mini: ['Miniexcavadora', 'Pequeña y ágil: cabe por un camino', .62, 1, 2, .55, 1800, 120, 4.2],
  gira: ['Excavadora de cadenas', 'Brazo largo: con el martillo parte lo que nadie', 1, 2, 3, 1, 5200, 260, 5.2],
  pala: ['Pala cargadora', 'Sube y baja el cazo: empuja, carga y derriba', 1, 2, 2, .8, 3400, 300, 9.5],
};
export const nivelDe = (k, martillo) => MAQUINAS[k][martillo ? 4 : 3];
/** Dobla el brazo para llevar la muñeca a r metros delante y h de alto del eje de la pluma. Devuelve los ángulos con el horizonte y adónde llega de verdad. */
export function dobla(r, h, a = L1, b = L2) {
  let d = Math.hypot(r, h); const m = lim(d, Math.abs(a - b) + .05, a + b - .02); if (d > .001) { r *= m / d; h *= m / d; } d = m;
  const A = Math.acos(lim((a * a + d * d - b * b) / (2 * a * d), -1, 1)), e = Math.atan2(h, r) + A; return { pluma: e, balancin: Math.atan2(h - a * Math.sin(e), r - a * Math.cos(e)), r, h };
}
/** La presión del circuito: aprietas y sube; entre el 55 y el 90 % pica con toda la fuerza; si te pasas, salta la válvula y hay que esperar. e: { p, sal } */
export function aprieta(e, si, dt) {
  e.sal = Math.max(0, (e.sal ?? 0) - dt); e.p ??= 0; if (e.sal > 0) { e.p = Math.max(0, e.p - dt * 1.3); return 0; }
  e.p = lim(e.p + (si ? .62 : -1.5) * dt, 0, 1); if (e.p >= 1) { e.sal = 1.3; e.salta = true; return 0; } return !si ? 0 : e.p > .55 && e.p < .9 ? 1 : e.p >= .9 ? .6 : .3;
}
export const LADO = 620, DIAS = 3;
const az = (i, j, k) => { const v = Math.sin(i * 113.7 + j * 271.9 + k * 61.3) * 43758.5453; return v - Math.floor(v); };
export const TIPOS = [null, ['Berrocal suelto', 'Con un pico cualquiera'], ['Filón de hierro', 'Pico de nivel 2 o máquina'], ['Veta de cuarzo', 'Martillo hidráulico, neumático o pico de nivel 3']];
/** La roca grande de cada parcela del mapa: siempre la misma, para todos. Cerca del pueblo, fáciles; lejos, las buenas. */
export function filon(i, j, cx = 0, cz = 0) { if (az(i, j, 1) > .62) return null; const x = (i + .12 + az(i, j, 2) * .76) * LADO, z = (j + .12 + az(i, j, 3) * .76) * LADO, d = Math.hypot(x - cx, z - cz) / 1000, u = az(i, j, 4) + d * .055; return { id: `${i},${j}`, x, z, nivel: u < .55 ? 1 : u < 1 ? 2 : 3, a: az(i, j, 5) * 6.283 }; }
/** Los trozos de una roca: el corazón y los que lo tapan. Primero caen los de fuera. */
export function trozos(q) { const n = 5 + q.nivel, L = []; for (let k = 0; k < n; k++) { const w = az(q.x, q.z, k + 9), u = az(q.x, q.z, k + 31), a = q.a + (k + (u - .5) * .7) / n * 6.283, r = (1 + q.nivel * .3) * (.75 + u * .6); L.push({ x: q.x + Math.sin(a) * r, z: q.z + Math.cos(a) * r, y: .1 + w * .55, e: .75 + q.nivel * .14 + w * w * .8, v: 1, a: a * 3 + w * 5 }); } L.push({ x: q.x, z: q.z, y: .55 + q.nivel * .1, e: 1.3 + q.nivel * .17, v: 1, a: q.a, nucleo: true }); return L; }
/** Lo que quita un golpe de fuerza f y nivel n a una roca de nivel q. Si no llega, nada. */
export const muerde = (n, q, f) => n < q ? 0 : f / (1 + (q - 1) * .7) * (1 + (n - q) * .35);
