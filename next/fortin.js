// Cuentas de las bases de guerrilla, sin Three.js ni juego, para poder probarlas solas (tests/next-guerrilla.test.ts).
// Una base es una rejilla propia de 3 m, girada como la calle donde se empieza. Cada pieza: { t, m, x, z, n, d, v }
// t: tipo · m: material (0 madera, 1 piedra, 2 hierro) · x, z: casilla · n: planta · d: lado o giro (0 a 3) · v: vida que le queda (0 a 1).
export const LADO = 3, MATS = ['madera', 'piedra', 'hierro', 'cuero', 'gasolina'], NMAT = { madera: 'Madera', piedra: 'Piedra', hierro: 'Hierro', cuero: 'Cuero', gasolina: 'Gasolina' };
/** De qué se paga cada material de construir: madera, piedra, hierro y encalado (piedra con cal por fuera). */
export const PAGA = ['madera', 'piedra', 'hierro', 'piedra'], NOMAT = ['Madera', 'Piedra', 'Hierro', 'Encalado'];
export const VIDA = [150, 320, 560, 240], MOCHILA = 150, ALMACEN = 900, TOPE_PIEZAS = 300, TOPE_BASES = 4, PISOS = 4;
/** tipo → [nombre, coste, cómo ocupa: e lado, f suelo, c casilla · vida propia]. Con «mat», se paga en el material elegido. */
export const PIEZAS = {
  m: ['Muro', { mat: 10 }, 'e'], p: ['Puerta', { mat: 14 }, 'e'], s: ['Suelo', { mat: 10 }, 'f'], r: ['Rampa', { mat: 10 }, 'c'],
  v: ['Pinchos', { madera: 8, hierro: 3 }, 'c', 220], z: ['Zanja', { madera: 6 }, 'c', 900], b: ['Bidones', { hierro: 10, gasolina: 6 }, 'c', 30], i: ['Mina', { hierro: 6, gasolina: 4 }, 'c', 40],
  a: ['Almacén', { madera: 25, hierro: 5 }, 'c', 420], k: ['Banco de trabajo', { madera: 30 }, 'c', 260], c: ['Red de camuflaje', { madera: 8, cuero: 4 }, 'c', 120], o: ['Atalaya', { madera: 40, hierro: 8 }, 'c', 380],
  w: ['Ventana', { mat: 12 }, 'e'], t: ['Tejado', { mat: 8 }, 'c'], j: ['Jardinera', { madera: 6 }, 'c', 90], l: ['Farol', { madera: 2, hierro: 3 }, 'c', 90],
};
/** Las que se hacen del material que elijas. */
export const DEMAT = 'mpsrwt';
export const vidaDe = (q) => PIEZAS[q.t][3] ?? VIDA[q.m];
export const coste = (t, m) => { const o = {}; for (const [k, n] of Object.entries(PIEZAS[t][1])) o[k === 'mat' ? PAGA[m] : k] = n; return o; };
/** Un muro del lado 2 o 3 es el mismo que el 0 o 1 de la casilla de al lado: así no se ponen dos en el mismo sitio. */
export const ajusta = (q) => PIEZAS[q.t][2] !== 'e' ? q : q.d === 2 ? { ...q, z: q.z - 1, d: 0 } : q.d === 3 ? { ...q, x: q.x - 1, d: 1 } : q;
export const hueco = (q) => PIEZAS[q.t][2] + [q.x, q.z, q.n].join() + (PIEZAS[q.t][2] === 'e' ? 'd' + q.d : '');
/** Esquinas que toca una pieza: por ahí se sujetan unas a otras. Lado 0 = z+, lado 1 = x+. La rampa sube hacia su giro. */
export function esquinas(q) {
  const { x, z, n } = q, k = (a, b, c) => a + '|' + b + '|' + c, t = PIEZAS[q.t][2], C = [[x, z], [x + 1, z], [x + 1, z + 1], [x, z + 1]];
  if (t === 'e') { const P = q.d ? [C[1], C[2]] : [C[3], C[2]]; return P.flatMap(([a, b]) => [k(a, b, n), k(a, b, n + 1)]); }
  if (q.t === 'r') { const alto = [[2, 3], [1, 2], [0, 1], [0, 3]][q.d]; return C.map(([a, b], i) => k(a, b, alto.includes(i) ? n + 1 : n)); }
  return C.map(([a, b]) => k(a, b, n));
}
/** Piezas que se quedan en el aire: las que no llegan al suelo por ninguna otra. */
export function sueltas(L) {
  const M = new Map(), ve = new Set(), cola = []; const E = L.map(esquinas); L.forEach((q, i) => { for (const e of E[i]) (M.get(e) ?? M.set(e, []).get(e)).push(i); if (q.n === 0) { ve.add(i); cola.push(i); } });
  while (cola.length) for (const e of E[cola.pop()]) for (const j of M.get(e)) if (!ve.has(j)) { ve.add(j); cola.push(j); } return L.filter((_, i) => !ve.has(i));
}
/** ¿Se puede poner? Devuelve el motivo si no. */
export function estorba(L, q) {
  if (q.n < 0 || q.n >= PISOS || Math.abs(q.x) > 20 || Math.abs(q.z) > 20) return 'Demasiado lejos de tu base'; if ('zivb'.includes(q.t) && q.n) return 'Eso va en el suelo'; const h = hueco(q);
  if (L.some((o) => hueco(o) === h)) return 'Ahí ya hay algo'; if (q.n && sueltas([...L, q]).includes(q)) return 'No se sujeta en nada'; return null;
}
const ENT = /^-?\d{1,7}$/;
/** La base en un texto corto, para guardarla y mandarla a la sala. */
export const empaqueta = (B) => B.map((b) => [Math.round(b.x * 10), Math.round(b.z * 10), Math.round(b.yaw * 1000), Math.round(b.y * 10)].join() + '|' + b.L.map((q) => q.t + [q.m, q.x, q.z, q.n, q.d, Math.max(1, Math.round(q.v * 9))].join()).join(';')).join('/');
/** Al revés. Lo que llega de fuera no es de fiar: se tira todo lo que no encaje. */
export function desempaqueta(t) {
  if (typeof t !== 'string' || !t || t.length > 7000) return []; const B = []; let tot = 0;
  for (const p of t.split('/').slice(0, TOPE_BASES)) {
    const [c, l] = p.split('|'), C = c.split(','); if (C.length !== 4 || !C.every((v) => ENT.test(v))) continue; const [x, z, w, y] = C.map(Number); if (Math.abs(x) > 1e5 || Math.abs(z) > 1e5 || Math.abs(y) > 2e4) continue; const b = { x: x / 10, z: z / 10, yaw: w / 1000, y: y / 10, L: [] }, H = new Set();
    for (const s of (l || '').split(';')) { const k = s[0], V = s.slice(1).split(','); if (!Object.hasOwn(PIEZAS, k ?? '') || V.length !== 6 || !V.every((v) => ENT.test(v)) || tot >= TOPE_PIEZAS) continue; const [m, a, e, n, d, v] = V.map(Number), q = { t: k, m, x: a, z: e, n, d, v: v / 9 }; if (m < 0 || m > 3 || Math.abs(a) > 21 || Math.abs(e) > 21 || n < 0 || n >= PISOS || d < 0 || d > 3 || v < 1 || v > 9 || H.has(hueco(q))) continue; H.add(hueco(q)); b.L.push(q); tot++; }
    if (b.L.length) B.push(b);
  } return B;
}
/** Daños acumulados «pieza:puntos», también en texto. La pieza es su número de orden en la versión publicada. */
export const pegaDanos = (D) => [...D].map(([i, n]) => i + ':' + Math.round(n)).join().slice(0, 1400).replace(/,[^,]*:?$/, (r) => /:\d+$/.test(r) ? r : '');
export function leeDanos(t) { const D = new Map(); if (typeof t !== 'string' || t.length > 1500) return D; for (const p of t.split(',')) { const m = /^(\d{1,3}):(\d{1,5})$/.exec(p); if (m) D.set(+m[1], Math.min(20000, +m[2])); } return D; }
export const leeAlmacen = (t) => { const V = String(t ?? '').split(','); return Object.fromEntries(MATS.map((k, i) => [k, Math.max(0, Math.min(ALMACEN, Math.floor(+V[i]) || 0))])); };
export const suma = (o) => MATS.reduce((a, k) => a + (o?.[k] || 0), 0);
/** Lo que se lleva quien saquea: la mitad, o tres cuartos si es una venganza. */
export const botin = (a, venganza = false) => Object.fromEntries(MATS.map((k) => [k, Math.floor((a[k] || 0) * (venganza ? .75 : .5))]));
/** Mete en `a` lo que quepa de `o` y devuelve lo que ha sobrado. */
export function mete(a, o, tope) { let cabe = Math.max(0, tope - suma(a)); const R = {}; for (const k of MATS) { const n = Math.min(cabe, o[k] || 0); if (n > 0) a[k] = (a[k] || 0) + n; cabe -= Math.max(0, n); if ((o[k] || 0) > n) R[k] = o[k] - n; } return R; }
export const llega = (a, c) => Object.entries(c).every(([k, n]) => (a[k] || 0) >= n);
/** Probabilidad de que una noche encuentren tu base: cuanto más guardas, más se habla. El camuflaje y las defensas la bajan. */
export function riesgo(b, guardado) { const n = (t) => b.L.filter((q) => q.t === t).length; if (guardado < 60) return 0; return Math.min(.7, .18 + guardado / 1800) * (n('c') ? Math.max(.25, .55 - n('c') * .1) : 1); }
export const defensa = (b) => b.L.reduce((a, q) => a + ({ m: 1 + q.m, w: .5 + q.m % 3, p: 1 + q.m % 3, v: 3, o: 6, i: 4, z: 2, b: 2 }[q.t] ?? 0), 0);
/** Lo que se fabrica en el banco: id → [nombre, coste, nivel de banco]. */
export const RECETAS = {
  hacha: ['Hacha · más madera por golpe', { madera: 30, hierro: 8 }, 1], pico: ['Pico · más piedra y hierro', { madera: 20, hierro: 14 }, 1], pico2: ['Pico de nivel 2 · hierro y ladrillo', { madera: 30, hierro: 45, cuero: 4 }, 1], pico3: ['Pico de nivel 3 · portones soldados', { madera: 40, hierro: 110, piedra: 40, gasolina: 12 }, 2],
  neuma: ['Martillo neumático · parte cualquier roca', { hierro: 130, cuero: 10, gasolina: 30 }, 2],
  pala: ['Pala · para abrir zanjas', { madera: 20, hierro: 10 }, 1],
  balas: ['30 balas', { hierro: 12, gasolina: 2 }, 1], vendas: ['Vendas · te curan del todo', { cuero: 4 }, 1], molotov: ['3 cócteles', { gasolina: 10, cuero: 2 }, 1], banco2: ['Mejorar a banco de armero', { madera: 80, piedra: 60, hierro: 50 }, 1],
  granada: ['3 granadas', { hierro: 18, gasolina: 8 }, 2], escopeta: ['Escopeta de caza', { madera: 40, hierro: 60 }, 2], fusil: ['Fusil remendado', { madera: 30, hierro: 120, gasolina: 20 }, 2],
};
/** Cambio con el chatarrero, en euros por unidad: [lo que cobra, lo que paga]. */
export const TRATO = { madera: [4, 2], piedra: [5, 2], hierro: [9, 4], cuero: [14, 7], gasolina: [11, 5] };
/** ¿Hay algo que recoger en esta parcela del campo? Siempre lo mismo en el mismo sitio, para todos. */
export function veta(i, j) { const h = (a) => { const v = Math.sin(i * 127.1 + j * 311.7 + a * 74.7) * 43758.5453; return v - Math.floor(v); }; const q = h(1); return q > .62 ? null : { k: q < .38 ? 'piedra' : 'hierro', x: (i + .15 + h(2) * .7) * 90, z: (j + .15 + h(3) * .7) * 90, a: h(4) * 6.283 }; }
