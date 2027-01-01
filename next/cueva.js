// La cueva de la Encantada, debajo del pantano. Cuentos de encantadas que se peinan con peine de oro los hay por media sierra; esta cueva, lo
// que hay dentro y su dueña son inventados. Aquí va la forma: pasillos y salas. De moverse y del aire se ocupa buceo.js.
const T = globalThis.window?.THREE;
/** Recorrido: [x, z, radio, altura del centro]. Cada tramo une dos puntos. */
export const NUDOS = [[0, 36, 6, 7], [-4, 18, 4, 6.4], [-24, 6, 10, 7], [-12, -14, 3.6, 5], [14, -22, 11, 8], [6, 0, 6, 9.5], [36, -12, 4, 5.4], [46, 10, 12, 8]], TRAMOS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7]];
/** Cuánto hay abierto en (x, z): [altura del suelo, altura del techo]. Fuera de la cueva valen lo mismo. */
export function hueco(x, z) {
  let m = 0, y = 7; for (const [a, b] of TRAMOS) { const A = NUDOS[a], B = NUDOS[b], dx = B[0] - A[0], dz = B[1] - A[1], u = Math.max(0, Math.min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - A[0] - dx * u, z - A[1] - dz * u), cuello = Math.min(A[2], B[2], 4.2), r = Math.max(cuello, A[2] * (1 - u * Math.hypot(dx, dz) / (A[2] * 1.15)), B[2] * (1 - (1 - u) * Math.hypot(dx, dz) / (B[2] * 1.15))), R = d < r ? (1 - (d / r) ** 2) ** .8 * Math.min(6.4, 1.6 + r * .46) : 0; if (R > m) { m = R; y = A[3] + (B[3] - A[3]) * u; } }
  for (const [X, Z, r, Y] of NUDOS) { const d = Math.hypot(x - X, z - Z), R = d < r ? (1 - (d / r) ** 2) ** .8 * Math.min(6.4, 1.6 + r * .46) : 0; if (R > m) { m = R; y = Y; } }
  const o = m > 0 ? Math.sin(x * .9 + z * .4) * .22 + Math.cos(z * 1.1 - x * .3) * .2 : 0; return [y - m + o * Math.min(1, m), y + m * .92 + o * .8 * Math.min(1, m)];
}
export const sueloC = (x, z) => hueco(x, z)[0], techoC = (x, z) => hueco(x, z)[1];
/** Aquí se puede respirar: dos bolsas de aire en el techo de las salas grandes. */
export const BOLSAS = [[-24, 6], [14, -22], [46, 10]];
export const RELIQUIAS = [['Peine de plata', -30, 10], ['Collar de cuentas', -18, 2], ['Candil de aceite', 20, -28], ['Llave verde', 6, 1], ['El arca de la Encantada', 50, 13]];
/** Levanta la sala: dos mantos de roca (suelo y techo), columnas, cristales que dan luz y los restos de quien vivió ahí. */
export function levanta(k, op) {
  const nx = op.directo ? 62 : 96, nz = op.directo ? 46 : 70, W = 116, H = 88;
  for (const [q, c, lado] of [[0, '#6f7a6c', 0], [1, '#4c5a58', 1]]) {
    const G = new T.PlaneGeometry(W, H, nx, nz).rotateX(-Math.PI / 2), P = G.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) + 10, z = P.getZ(i); P.setXYZ(i, x, hueco(x, z)[q], z); }
    if (lado) { const I = G.index.array; for (let i = 0; i < I.length; i += 3) { const a = I[i]; I[i] = I[i + 1]; I[i + 1] = a; } } G.computeVertexNormals(); k.mol('tierra').pon(G, c);
  }
  const cris = (x, z, n, col, arriba) => { const [a, b] = hueco(x, z); for (let i = 0; i < n; i++) { const h = .7 + (i * .37 % 1) * 1.3, an = i * 2.4; k.mol('luz').pon(new T.ConeGeometry(.16 + (i % 3) * .05, h, 5), col, x + Math.sin(an) * .55, arriba ? b - h / 2 + .15 : a + h / 2 - .12, z + Math.cos(an) * .55, (arriba ? Math.PI : 0) + Math.cos(an) * .4, 0, Math.sin(an) * .4); } };
  for (const [x, z, c, s] of [[-31, 3, '#58e6d0', 0], [-19, 12, '#58e6d0', 0], [-25, 8, '#8affea', 1], [-9, -12, '#ff8fd0', 0], [9, -29, '#ff8fd0', 0], [22, -18, '#c89bff', 0], [14, -23, '#ff8fd0', 1], [8, 3, '#58e6d0', 0], [35, -14, '#c89bff', 1], [40, 17, '#ffd36a', 0], [53, 5, '#ffd36a', 0], [46, 9, '#ffe29a', 1], [-3, 22, '#58e6d0', 1]]) cris(x, z, op.directo ? 4 : 7, c, s);
  for (const [x, z, r] of [[-27, 1, .7], [-20, 8, .5], [11, -18, .8], [19, -25, .6], [43, 4, .8], [41, 13, .6], [50, 7, .5]]) { const [a, b] = hueco(x, z); k.mol('granito').tubo(x, a - .3, z, r * 1.3, r * .55, (b - a) / 2 + .4, '#7c8778', 0, 0, 0, 8); k.mol('granito').tubo(x, (a + b) / 2, z, r * .55, r * 1.2, (b - a) / 2 + .4, '#6a756a', 0, 0, 0, 8); }
  // quien vivió aquí: un telar, cántaros, una silla de piedra mirando al arca
  { const [a] = hueco(46, 10); k.mol('granito').caja(50, a - .2, 13, 2.6, .9, 1.9, '#8b8f80', -.5); k.mol('').caja(50, a + .7, 13, 1.5, .7, .9, '#6b4a2a', -.5).caja(50, a + 1.4, 13, 1.54, .16, .94, '#c79a3a', -.5); k.mol('granito').caja(44, a - .1, 15, 1.3, .7, 1.2, '#7c8778', .9).caja(43.5, a + .6, 15.5, 1.3, 1.5, .25, '#7c8778', .9); }
  for (let i = 0; i < 5; i++) { const x = -29 + i * 1.3, z = 11 - i * .4, [a] = hueco(x, z); k.mol('').tubo(x, a - .05, z, .28, .2, .55, ['#a55a35', '#8d4a2c', '#b8713f'][i % 3], .2 * (i % 2), 0, .5 * (i % 3), 9); }
}
