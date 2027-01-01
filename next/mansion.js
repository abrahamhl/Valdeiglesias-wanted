// La casa de Ismajaki: chalé mediterráneo en una parcela con pinos, al estilo de las urbanizaciones de la sierra oeste. Zócalo de piedra con la
// piscina a ras de la terraza, salón y cocina abiertos al porche, torre de entrada con la escalera, dormitorio arriba con su terraza (y el
// trampolín), y garaje de seis plazas al patio. El estilo y las reformas se guardan con la partida (S.nx.casa) y se redibujan al momento.
const NEG = '#1b1d21', TAU = Math.PI * 2;
/** n nombre, p precio, W paredes, P piedra, S suelo, M madera, T teja, F carpintería, t telas, oro (1 = remates de oro), C remates claros, N neones. */
export const ESTILOS = {
  chale: { n: 'Piedra, madera y oro', p: 0, W: '#efe4d0', P: '#cdb797', S: '#d9cbb2', M: '#9a6236', T: '#a0634b', F: '#17181b', t: '#3f5a52', oro: 1, C: '#f7f0e2', N: ['#ffb347', '#28d7ff', '#ff5fb8'] },
  negra: { n: 'Negra y oro', p: 0, W: '#2b2c31', P: '#5a5550', S: '#a79f92', M: '#8b5a2d', T: '#303138', F: '#0e0f11', t: '#7a5a12', oro: 1, C: '#3a3b41', N: ['#ffb52e', '#ff3b6b', '#28d7ff'] },
  neon: { n: 'Noche de neón', p: 0, W: '#4a4468', P: '#5b5470', S: '#b3abc2', M: '#3a2740', T: '#2a2338', F: '#120f1c', t: '#4a1f7d', oro: 1, C: '#d8cfe2', N: ['#ff2bd0', '#08b8ff', '#8f55ff'] },
  ismajaki: { n: 'Ismajaki.com VIP', p: 0, W: '#26232f', P: '#4a4652', S: '#8f8a99', M: '#4a3020', T: '#1f1d27', F: '#0d0c12', t: '#b8142c', oro: 1, C: '#f6eedb', N: ['#ffd23f', '#ff2bd0', '#08b8ff'] },
  oro: { n: 'Mármol y oro', p: 0, W: '#f6eedb', P: '#e2d3b2', S: '#eee2c6', M: '#5a3a22', T: '#8a4a34', F: '#241b10', t: '#8c1f2b', oro: 1, C: '#fffaf0', N: ['#ffb52e', '#ff7a3d', '#ffe08a'] },
  blanca: { n: 'Blanca moderna', p: 4000, W: '#f6f5f1', P: '#c9c4ba', S: '#e7e3d9', M: '#a87a4c', T: '#7f8790', F: '#2b3036', t: '#2f5f7d', oro: 0, C: '#ffffff', N: ['#39c6ff', '#7dffcf', '#ffffff'] },
  toda: { n: 'Entera de oro', p: 25000, W: 'oro', P: '#cdb27a', S: '#f3e6c4', M: '#3a2412', T: '#7a3a28', F: '#1a120a', t: '#6b1020', oro: 1, C: '#fff4d6', N: ['#ffd23f', '#ff9a2e', '#fff0b0'] },
};
/** Reformas: [nombre, precio, para qué]. */
export const REFORMAS = {
  marca: ['Letrero ISMAJAKI.COM', 7500, 'Neón en el tejado, visible desde todo el pueblo (gratis en Pase Nv 15)'],
  estatua: ['Estatua de oro', 6000, 'Tú, pinchando, a tamaño de ego'], fuente: ['Fuente con chorros', 4500, 'En el patio, para que se oiga al llegar'], palmeras: ['Palmeras con luces', 3500, 'Diez, alrededor del jardín'],
  focos: ['Cañones de luz', 5000, 'De noche se te ve desde Pelayos'], pista: ['Pista de baile', 8000, 'Suelo de colores y gente bailando'], jacuzzi: ['Jacuzzi en la terraza', 5500, 'Con vistas al pueblo'],
};
/** La piscina va enrasada en la terraza de piedra: el agua queda hundida aunque el terreno no se pueda cavar. */
export const PISCINA = { x: -5, z: 9.6, w: 16, d: 7.2, agua: 1.25, borde: 1.36 }, PISCINAS = [PISCINA];
export const PLAZAS = [0, 1, 2, 3, 4, 5].map((i) => [20.3 + i * 3.6, -10.6]);
/** Alturas: planta baja, planta de arriba y su terraza, alero. */
export const ALTO = { y1: 1.46, y2: 4.9, y3: 7.9 };
/** Entrada de coches [x, z]: del camino a la verja y al patio, donde se da la vuelta. */
export const PUERTA = { x: 46, z: 6, hueco: 9 }, CARRIL = [[58, 8], [52, 7.2], [PUERTA.x, PUERTA.z], [38, 5]], SALIDA = [31, 3.5];
/** Trozos macizos de una pared de largo L y alto h con huecos { u, w, y, h } (u = centro desde el principio): [u0, u1, y0, y1]. */
export function trozos(L, h, H) { const o = []; let u = 0; for (const q of [...H].sort((a, b) => a.u - b.u)) { const a = q.u - q.w / 2, b = q.u + q.w / 2; if (a > u + .01) o.push([u, a, 0, h]); if (q.y > .01) o.push([a, b, 0, q.y]); if (q.y + q.h < h - .01) o.push([a, b, q.y + q.h, h]); u = b; } if (u < L - .01) o.push([u, L, 0, h]); return o; }

export function hazMansion(k, { g, N, extra, sofa, cipres, arbol, farola }) {
  const casa = extra.casa?.() ?? {}, e = ESTILOS[casa.estilo] ?? ESTILOS.chale, tengo = casa.ref ?? {}, { y1, y2, y3 } = ALTO, y0 = PISCINA.borde, y4 = 9.3, T = window.THREE, { S, P, M, C } = e, FE = e.F, [n1, n2, n3] = e.N;
  const W = e.W === 'oro' ? '#f2d492' : e.W, mW = e.W === 'oro' ? 'oro' : '', A = e.oro ? 'oro' : '', cA = e.oro ? '#fff' : '#c8a03c', B = (m, x, y, z, w, h, d, c, ry) => k.mol(m).caja(x, y, z, w, h, d, c, ry);
  const viejo = !window.NX_OBRAS; // sin obras (motor de siempre) se queda el mobiliario de cajas
  const linea = (L, c, r = .035) => { for (let i = 0; i + 1 < L.length; i++) k.mol('neon').barra(L[i], L[i + 1], r, c, 4); };
  /** Pared recta con puertas y ventanas de verdad: hueco, marco negro, cristal y, si es de fuera, alféizar. t: 'p' paso libre, 'v' ventana, 'c' cristalera. */
  const pared = (x0, z0, x1, z1, y, h, H = [], m = mW, c = W, gr = .34) => {
    const L = Math.hypot(x1 - x0, z1 - z0), X = (x1 - x0) / L, Z = (z1 - z0) / L, caja = (mm, u, v, w, a, f, col, ch) => k.caja(mm, x0 + X * u, y + v, z0 + Z * u, X ? w : f, a, X ? f : w, col, { ch });
    for (const [a, b, p, q] of trozos(L, h, H)) caja(m, (a + b) / 2, p, b - a, q - p, gr, c, true);
    for (const q of H) { const f = gr + .08, s = .09; for (const l of [-1, 1]) caja('', q.u + l * (q.w / 2 - s / 2), q.y, s, q.h, f, FE, false); caja('', q.u, q.y + q.h - s, q.w, s, f, FE, false); if (q.t === 'p') continue; caja('', q.u, q.y, q.w, s, f, FE, false); caja('cristal', q.u, q.y + s, q.w - s * 2, q.h - s * 2, .05, '#9cc3d3', false); k.muro(x0 + X * q.u, z0 + Z * q.u, X ? q.w : .2, X ? .2 : q.w, y + q.y + q.h, 0, y + q.y); const n = Math.max(1, Math.round(q.w / 1.7)); for (let i = 1; i < n; i++) caja('', q.u - q.w / 2 + q.w * i / n, q.y, .06, q.h, .12, FE, false); if (q.t === 'v') caja('', q.u, q.y - .1, q.w + .3, .1, gr + .28, C, false); }
  };
  /** Tejado a cuatro aguas con alero de madera, canecillos y cumbrera. w y d ya cuentan el vuelo. */
  const tejado = (x, z, w, d, y, h) => {
    const a = w / 2, b = d / 2, r = Math.max(0, a - b), s = Math.max(0, b - a), p = [[-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b], [-r, h, -s], [r, h, s]], V = [], tri = (...i) => { for (const j of i) V.push(...p[j]); };
    if (a >= b) { tri(3, 2, 5, 3, 5, 4); tri(1, 0, 4, 1, 4, 5); tri(2, 1, 5); tri(0, 3, 4); } else { tri(2, 1, 4, 2, 4, 5); tri(0, 3, 5, 0, 5, 4); tri(3, 2, 5); tri(1, 0, 4); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(V, 3)); G.computeVertexNormals(); k.mol('tejado').pon(G, e.T, x, y + .16, z); B('', x, y, z, w - .06, .16, d - .06, M);
    for (const [i, j] of [[0, 4], [3, a >= b ? 4 : 5], [1, a >= b ? 5 : 4], [2, 5], [4, 5]]) if (Math.hypot(p[i][0] - p[j][0], p[i][2] - p[j][2]) > .1) k.mol('tejado').barra([x + p[i][0], y + .2 + p[i][1], z + p[i][2]], [x + p[j][0], y + .2 + p[j][1], z + p[j][2]], .12, e.T, 6);
    for (let i = 0; i <= w / 1.1; i++) for (const l of [-1, 1]) B('', x - a + .3 + i * (w - .6) / Math.floor(w / 1.1), y - .14, z + l * (b - .42), .1, .16, .7, M); B(A || '', x, y + .1, z + b, w, .05, .05, cA); B(A || '', x, y + .1, z - b, w, .05, .05, cA); for (const l of [-1, 1]) B(A || '', x + l * a, y + .1, z, .05, .05, d, cA);
  };
  const baranda = (x0, z0, x1, z1, y) => { const L = Math.hypot(x1 - x0, z1 - z0), X = (x1 - x0) / L, Z = (z1 - z0) / L, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, n = Math.max(1, Math.round(L / 1.8)); B('cristal', mx, y + .08, mz, X ? L : .04, .86, X ? .04 : L, '#b5d3da'); B('', mx, y + .98, mz, X ? L + .06 : .1, .06, X ? .1 : L + .06, M); for (let i = 0; i <= n; i++) B('', x0 + X * L * i / n, y, z0 + Z * L * i / n, .06, .98, .06, FE); k.muro(mx, mz, X ? L : .16, X ? .16 : L, y + 1.05, 0, y); };
  const planta = (x0, x1, z0, z1, y, techo = M) => { B('', (x0 + x1) / 2, y - .34, (z0 + z1) / 2, x1 - x0, .06, z1 - z0, techo); B('losa', (x0 + x1) / 2, y - .28, (z0 + z1) / 2, x1 - x0, .28, z1 - z0, S); k.planta((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, z1 - z0); };
  const pilar = (x, z, y, h, w = .62) => { k.caja('granito', x, y, z, w, h, w, P); B('', x, y + h - .12, z, w + .12, .12, w + .12, M); };
  const maceta = (x, z, y, h = 1.1) => { k.tubo('', x, y, z, .3, .4, .55, '#b8643c', 12); for (let i = 0; i < 3; i++) k.mol('').bola(x + Math.sin(i * 2.1) * .16, y + .6 + i * .16 * h, z + Math.cos(i * 2.1) * .16, .34 - i * .04, ['#4b6b34', '#5c7d3c', '#6f8f48'][i], 1, 7); };
  const cojin = (x, z, y, w, d, c) => B('', x, y, z, w, .16, d, c);

  // ---- parcela: césped, tapia de piedra y revoco con lamas, y la verja del camino ----
  B('hierba', 8, .03, 3, 77, .08, 53, '#5f7f41'); B('empedrado', 31.2, .1, 1.7, 28.4, .05, 14.8, '#b7a78d'); B('acera', 31.2, .1, 9.2, 28.6, .12, .24, C); B('acera', 17, .1, 6.4, .24, .12, 5.6, C); B('empedrado', 26, .1, 11.6, 3, .04, 4.6, '#b7a78d');
  for (let i = 0; i + 1 < CARRIL.length; i++) { const [a, b] = CARRIL[i], [c, d] = CARRIL[i + 1], L = Math.hypot(c - a, d - b); B('empedrado', (a + c) / 2, .09, (b + d) / 2, L + .8, .05, 6.4, '#ab9b82', Math.atan2(-(d - b), c - a)); }
  const tapia = (a, b, c, d) => { const L = Math.hypot(c - a, d - b), X = Math.abs(c - a) / L, Z = 1 - X, mx = (a + c) / 2, mz = (b + d) / 2, n = Math.round(L / 6); B('granito', mx, -.5, mz, X ? L : .5, 1.5, Z ? L : .5, P); B(mW, mx, 1, mz, X ? L : .3, .5, Z ? L : .3, W); for (let i = 0; i < 4; i++) B('', mx, 1.58 + i * .2, mz, X ? L : .08, .12, Z ? L : .08, M); for (let i = 0; i <= n; i++) { const x = a + (c - a) * i / n, z = b + (d - b) * i / n; B('granito', x, -.5, z, .7, 3, .7, P); B('', x, 2.5, z, .84, .1, .84, C); if (i % 3 === 1) k.mol('luz').bola(x, 2.78, z, .14, '#ffdf9e', 1, 7); } k.muro(mx, mz, X ? L : .5, Z ? L : .5, 2.6); };
  const { x: px, z: pz, hueco } = PUERTA, q1 = pz - hueco / 2, q2 = pz + hueco / 2; tapia(-30, -23, 46, -23); tapia(-30, 29, 46, 29); tapia(-30, -23, -30, 6); tapia(-30, 11, -30, 29); tapia(46, -23, 46, q1 - .9); tapia(46, q2 + .9, 46, 29);
  for (const z of [q1 - .7, q2 + .7]) { pilar(px, z, 0, 3.9, 1.4); k.mol('luz').caja(px + .72, 1.4, z, .04, 1.6, .12, '#ffdf9e'); } B('', px, 3.9, pz, 2.4, .24, hueco + 3.4, FE); for (let i = 0; i < 12; i++) B('', px, 3.72, q1 + .5 + i * (hueco - 1) / 11, 2, .18, .16, M); k.cartel('ISMAJAKI', px + 1.24, 3.86, q1 - .7, 1.9, FE, '#ffd76a', Math.PI / 2); linea([[px + 1.21, 3.9, q1 - 1.4], [px + 1.21, 3.9, q2 + 1.4]], n1);
  { const m = new k.Molde(); for (let i = 0; i < 9; i++) m.caja(0, .22 + i * .27, 0, .07, .2, hueco - .1, M); for (const z of [-.49, 0, .49]) m.caja(0, .12, z * hueco, .12, 2.6, .12, FE); let v = 0; const [WX, WZ] = k.W(px, pz); k.suelto(m, '', px - .55, 0, pz, (o, dt) => { const cerca = Math.hypot(g.player.x - WX, g.player.z - WZ) < 26; v += ((cerca ? 1 : 0) - v) * Math.min(1, dt * 1.8); o.position.z = pz + v * (hueco + .6); }); } // la verja corre sola cuando llegas: no choca nunca con el coche
  for (const [x, z, h] of [[-26, -19, 9], [-14, -20, 8], [2, -20, 10], [20, -20, 8], [40, -20, 9], [-27, 24, 8], [42, 25, 7]]) arbol(k, x, z, h, true); for (const [x, z] of [[-24, 1], [-25, 17], [17, 23], [36, 20], [28, 24]]) arbol(k, x, z, 4.2); for (let i = 0; i < 6; i++) cipres(k, 20 + i * 4, 27, 5.4); for (const [x, z] of [[14, 20], [43, 13]]) palmera(k, x, z, A, cA); for (const [x, z] of [[43.5, 0], [18.4, 12.4], [-22, 22]]) farola(k, x, z, 3.4);
  for (let i = 0; i < 14; i++) { const x = 13 + (i % 7) * .9, z = 18.4 + (i > 6 ? .8 : 0); k.mol('').bola(x, .3, z, .42, ['#8e6bb0', '#6f8f48', '#a884c4'][i % 3], .8, 6); } // lavanda

  // ---- zócalo de piedra: toda la casa y la terraza al mismo nivel que el agua ----
  k.caja('granito', -1.5, -.6, -6, 37, y0 + .56, 18, P, { ch: true }); B('losa', -1.5, y0 - .05, -6, 37.3, .1, 18.3, S); k.planta(-1.5, y0 + .05, -6, 37.2, 18.2);
  piscina(k, A, cA, S, PISCINA, [7, 9, 3, 4.2]); for (const [x, z, w, d] of [[-4, 17.45, 32.1, .12], [-20.05, 10, .12, 14.8], [12.05, 10, .12, 14.8]]) B('granito', x, 0, z, w, y0 - .18, d, P);
  k.sube('acera', -5, 0, 20.4, -5, y0, 17.4, 7, S); k.sube('acera', 20.6, .1, .4, 17, y0 + .05, .4, 4.4, S); linea([[-19.9, y0 - .24, 17.53], [-8.6, y0 - .24, 17.53]], n2); linea([[-1.4, y0 - .24, 17.53], [11.9, y0 - .24, 17.53]], n2);
  if (viejo) { for (const [x, z] of [[-19.3, 16.6], [11.3, 16.6], [12.8, 2.3], [16.4, 2.3], [-19.2, 3.8]]) maceta(x, z, y0 + .02); }

  // ---- planta baja: salón, comedor y cocina de punta a punta, abiertos al porche ----
  if (viejo) B('raya', -4, y1 - .04, -8, 23.8, .05, 11.8, S === '#d9cbb2' ? '#c9a574' : S); k.planta(.2, y1, -8, 32.4, 11.8); if (viejo) for (let i = 0; i < 23; i++) B('raya', -15.4 + i * 1.04, y1 + .012, -8, .03, .006, 11.8, M);
  pared(-16, -2, 8, -2, y0, y2 - y0 - .34, [{ u: 4.2, w: 7, y: .1, h: 2.75, t: 'c' }, { u: 11, w: 4.6, y: .1, h: 2.75, t: 'p' }, { u: 18.6, w: 7.6, y: .1, h: 2.75, t: 'c' }]);
  pared(-16, -14, -16, -2, y0, y2 - y0 - .34, [{ u: 3.6, w: 3.2, y: 1, h: 1.7, t: 'v' }, { u: 9, w: 2.4, y: .1, h: 2.6, t: 'c' }], 'granito', P, .5); pared(-16, -14, 8, -14, y0, y2 - y0 - .34, [{ u: 13, w: 3, y: 1.5, h: 1, t: 'v' }, { u: 21, w: 2.6, y: 1.5, h: 1, t: 'v' }]);
  pared(8, -14, 8, -2, y0, y2 - y0 - .34, [{ u: 8.4, w: 3.2, y: .1, h: 2.6, t: 'p' }], mW, W, .24);
  // porche: pilares de piedra, vigas de madera y la terraza de arriba como techo
  for (const x of [-15.6, -7.8, -.2, 7.6]) pilar(x, 2.5, y0, y2 - y0 - .62); B('', -4, y2 - .62, 2.5, 24.4, .3, .42, M); for (let i = 0; i < 20; i++) B('', -15.6 + i * 1.22, y2 - .5, .3, .14, .18, 4.6, M);
  for (let i = 0; i < 5; i++) { k.mol('luz').caja(-13 + i * 4.6, y2 - .53, .4, .5, .04, .5, '#ffeccc'); k.mol('luz').caja(-13.4 + i * 4.8, y2 - .37, -8, .7, .03, .7, '#ffeccc'); }
  planta(-16.4, 8, -14, 3, y2); planta(8, 13.2, -14, -2, y2); planta(13.2, 16.5, -14, -11.4, y2); B(A || '', -4.2, y2 - .1, 3.02, 24.5, .08, .06, cA); linea([[-16.3, y2 - .2, 3.06], [7.9, y2 - .2, 3.06]], n1);
  // salón
  if (viejo) { sofa(k, -11.6, -5, 4.4, Math.PI, '#e9dfca', y1); sofa(k, -14.2, -8.2, 3, Math.PI / 2, '#e9dfca', y1); B('raya', -11.4, y1 + .02, -7.8, 5.6, .02, 4.4, e.t); k.caja('', -11.4, y1, -7.8, 1.8, .36, 1, M); B(A || '', -11.4, y1 + .36, -7.8, 1.9, .04, 1.1, cA); }
  if (viejo) { k.caja('granito', -11.4, y1, -13.5, 5, 3, .7, P); B('luz', -11.4, y1 + 1.35, -13.13, 3.2, 1.5, .05, '#35506e'); B('', -11.4, y1 + 1.3, -13.14, 3.36, 1.6, .04, NEG); B('', -11.4, y1 + .3, -13.12, 2.4, .5, .06, '#120d0a'); for (let i = 0; i < 5; i++) k.mol('luz').bola(-12.1 + i * .35, y1 + .42, -13.06, .1 + (i % 2) * .05, i % 2 ? '#ff8a2e' : '#ffc14d', 1.7, 5); } // chimenea y tele
  if (viejo) { k.caja('', -15.5, y1, -5.2, .5, 2.3, 1.7, NEG); B('luz', -15.22, y1 + .3, -5.2, .04, 1.7, 1.4, '#cfe6ff'); for (let i = 0; i < 4; i++) B('', -15.18, y1 + .5 + i * .38, -5.2, .05, .09, 1.1, '#2b2f36'); }
  // comedor y cocina
  if (viejo) { k.caja('', -3, y1, -8.6, 1.3, .74, 4, M); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { k.caja('', -3 + s * 1.1, y1, -10 + i * 1.4, .5, .46, .5, FE, { ch: false }); B('', -3 + s * 1.33, y1 + .46, -10 + i * 1.4, .06, .5, .5, FE); } for (let i = 0; i < 3; i++) { k.mol('').barra([-3, y2 - .34, -9.8 + i * 1.2], [-3, y1 + 2, -9.8 + i * 1.2], .012, NEG, 4); k.mol(A).tubo(-3, y1 + 1.75, -9.8 + i * 1.2, .22, .06, .26, cA); k.mol('luz').bola(-3, y1 + 1.74, -9.8 + i * 1.2, .1, '#ffe7ad', 1, 6); } }
  if (viejo) { k.caja('', 4, y1, -13.5, 7.4, .92, .7, FE); B('acera', 4, y1 + .92, -13.5, 7.5, .05, .76, C); B('', 1.6, y1 + 1.6, -13.65, 2.4, .8, .4, M); B('', 6.6, y1 + 1.6, -13.65, 1.8, .8, .4, M); k.caja('', 7.2, y1, -13.4, .95, 2.2, .8, '#b9bec2'); k.caja('', 3.6, y1, -10, 3.4, .92, 1.1, M); B('acera', 3.6, y1 + .92, -10, 3.8, .07, 1.4, C); B(A || '', 3.6, y1 + .1, -9.44, 3.4, .06, .02, cA); for (let i = 0; i < 3; i++) k.tubo('', 2.5 + i * 1.1, y1, -8.7, .2, .2, .7, FE, 10, false); for (let i = 0; i < 3; i++) k.mol('luz').bola(2.6 + i, y2 - 1.1, -10, .13, '#ffdf9e', 1, 8); }

  // ---- torre de entrada: doble altura, escalera de madera y ventanal ----
  pared(8, -2, 16.5, -2, y0, y2 - y0 - .3, [{ u: 5.8, w: 2.2, y: .1, h: 2.6, t: 'p' }], 'granito', P, .5); pared(8, -2, 16.5, -2, y2 - .3, y4 - y2 + .3, [{ u: 5.8, w: 2.2, y: .5, h: 2.9, t: 'c' }], 'granito', P, .5);
  pared(16.5, -14, 16.5, -2, y0, y4 - y0, [{ u: 6, w: 1, y: 2.6, h: 4.2, t: 'c' }], 'granito', P, .5); pared(8, -14, 16.5, -14, y0, y4 - y0, [{ u: 3, w: 2.2, y: 4.6, h: 1.6, t: 'v' }], 'granito', P, .5); pared(8, -14, 8, -2, y2, y4 - y2, [{ u: 1.7, w: 1.7, y: 0, h: 2.5, t: 'p' }], mW, W, .24);
  k.sube('', 14.85, y1, -3.4, 14.85, y2, -11.4, 2.5, M, true); for (const s of [-1, 1]) k.mol('').barra([14.85 + s * 1.2, y1 - .1, -3.4], [14.85 + s * 1.2, y2 - .1, -11.4], .09, FE, 5); k.mol(A).barra([13.62, y1 + 1, -3.4], [13.62, y2 + 1, -11.4], .04, cA, 6); baranda(13.25, -11.4, 13.25, -2.3, y2);
  B('', 13.8, y0 + 2.86, -1.2, 3.4, .16, 1.9, M); B(A || '', 13.8, y0 + 2.9, -.24, 3.5, .08, .05, cA); { const m = new k.Molde(); m.caja(0, 0, 1, .1, 2.5, 2, M).caja(.08, 1, 1.7, .08, .6, .06, '#d9b45a'); const o = k.suelto(m, '', 12.75, y0 + .1, -2.1); o.rotation.y = .12; } linea([[12.2, y0 + .1, -1.72], [12.2, y0 + 2.8, -1.72], [15.4, y0 + 2.8, -1.72], [15.4, y0 + .1, -1.72]], n1);
  if (viejo) { k.caja('', 9, y1, -12.6, .5, .9, 2.4, M); B('cristal', 8.2, y1 + 1, -12.6, .04, 1.6, 1.6, '#e9f4ff'); B('raya', 11, y1 + .02, -6, 2.4, .02, 5, e.t); for (let i = 0; i < 5; i++) { k.mol('').barra([11 + Math.sin(i * 1.9) * .5, y4, -6 + Math.cos(i * 1.9) * .5], [11 + Math.sin(i * 1.9) * .5, 7.2 - i * .35, -6 + Math.cos(i * 1.9) * .5], .01, NEG, 3); k.mol('luz').bola(11 + Math.sin(i * 1.9) * .5, 7.1 - i * .35, -6 + Math.cos(i * 1.9) * .5, .16, '#ffdf9e', 1, 8); } }

  // ---- arriba: dormitorio con vestidor, y la terraza que lo rodea ----
  pared(-8, -2, 8, -2, y2, y3 - y2, [{ u: 3.2, w: 3.6, y: 0, h: 2.4, t: 'c' }, { u: 7.4, w: 2.2, y: 0, h: 2.5, t: 'p' }, { u: 13, w: 3, y: .9, h: 1.4, t: 'v' }]); pared(-8, -14, -8, -2, y2, y3 - y2, [{ u: 6, w: 4, y: .5, h: 1.9, t: 'v' }]); pared(-8, -14, 8, -14, y2, y3 - y2, [{ u: 12, w: 2, y: 1.3, h: 1, t: 'v' }]); pared(2.6, -10.4, 2.6, -2.2, y2, y3 - y2, [], mW, W, .2);
  B('', 0, y3 - .06, -8, 15.8, .06, 11.8, C); for (let i = 0; i < 3; i++) B('luz', -5 + i * 5, y3 - .09, -7, .6, .03, .6, '#ffeccc'); B('', 12.2, y4 - .06, -8, 8.4, .06, 11.8, M);
  if (viejo) { k.caja('', -3, y2, -12, 3.6, .3, 3.4, M, { ch: true }); B('', -3, y2 + .3, -11.9, 3.3, .32, 3.2, '#f4efe4'); B('', -3, y2 + .6, -11.3, 3.36, .06, 2, e.t); B('', -3, y2, -13.74, 5.4, 1.5, .14, FE); B(A || '', -3, y2 + 1.5, -13.74, 5.5, .06, .16, cA); for (const s of [-1, 1]) { B('', -3 + s * .8, y2 + .62, -13.2, 1.2, .2, .55, '#fff'); k.caja('', -3 + s * 2.4, y2, -13.3, .7, .5, .6, M); k.mol('luz').bola(-3 + s * 2.4, y2 + .8, -13.3, .17, '#ffdf9e', 1.1, 8); } } linea([[-5.7, y2 + 1.62, -13.64], [-.3, y2 + 1.62, -13.64]], n3);
  if (viejo) B('raya', 0, y2 + .008, -8, 15.6, .02, 11.6, S === '#d9cbb2' ? '#c9a574' : S); if (viejo) for (let i = 0; i < 15; i++) B('raya', -7.3 + i * 1.04, y2 + .024, -8, .03, .006, 11.6, M); if (viejo) { B('raya', -3, y2 + .03, -8, 5, .02, 3.4, e.t); sofa(k, -5.6, -4, 2.4, Math.PI, '#e9dfca', y2); k.caja('', 7.5, y2, -6.6, .8, 2.5, 7.4, FE); for (let i = 0; i < 9; i++) B('', 7.05, y2 + .8, -9.8 + i * .8, .12, 1.25, .5, ['#c0392b', '#f4f1e8', '#1b1b1d', '#c9a227', '#13409f', '#0c6b3c', '#e0218a', '#ddd', '#5a1f8a'][i]); B('luz', 7.06, y2 + 2.36, -6.6, .05, .05, 7, '#fff2cf'); B('cristal', 2.74, y2, -6, .05, 2.2, 1.6, '#e9f4ff'); k.caja('', 5, y2, -5, 1.2, .45, .8, e.t); }
  tejado(-.4, -8, 17.6, 13.8, y3, 2.5); tejado(12.25, -8, 10.4, 13.8, y4, 2.3); k.caja('granito', -4.6, y3 + .8, -11.4, 1.2, 2.4, 1, P); B('', -4.6, y3 + 3.2, -11.4, 1.5, .14, 1.3, C);
  baranda(-16.3, 2.9, -5.9, 2.9, y2); baranda(-4.1, 2.9, 7.9, 2.9, y2); baranda(7.9, -1.7, 7.9, 2.9, y2); baranda(-16.3, -13.9, -16.3, -1.2, y2); baranda(-16.3, -13.9, -8.2, -13.9, y2); baranda(-16.3, 1.2, -16.3, 2.9, y2);
  if (viejo) { sofa(k, -12.4, 1.6, 3.6, Math.PI, '#d9cdb6', y2); sofa(k, -9.4, -.6, 2.4, -Math.PI / 2, '#d9cdb6', y2); k.tubo('', -12.2, y2, -.4, .5, .5, .36, M, 14); maceta(-15.6, 2.2, y2); maceta(7.2, 2.2, y2); maceta(-8.8, -13.2, y2); if (!tengo.jacuzzi) for (const x of [-14.4, -11.6]) { k.caja('', x, y2, -8, .8, .3, 2, M, { ch: false }); cojin(x, -8, y2 + .3, .76, 1.9, '#f2ead8'); } }
  B(A || '', -5, y2 - .1, 4.7, 1.3, .1, 4, cA); k.planta(-5, y2, 4.6, 1.4, 4.2); B('raya', -5, y2 + .005, 4.7, 1.1, .012, 3.9, '#1b1b1d'); for (const s of [-1, 1]) k.mol('').barra([-5 + s * .5, y2 - 1.4, 2.7], [-5 + s * .5, y2 - .1, 5.4], .06, FE, 6); // trampolín sobre la piscina
  k.sube('acera', -17.7, y0 + .05, -10, -17.7, y2, -1.2, 1.9, S); B('granito', -17.7, y0, -1.9, 1.9, y2 - y0 - .7, 1.2, P); planta(-18.7, -16.4, -1.2, 1.2, y2); baranda(-18.6, -1.2, -18.6, 1.1, y2); baranda(-18.6, 1.1, -16.4, 1.1, y2); k.mol('').barra([-18.6, y0 + 1, -10], [-18.6, y2 + 1, -1.2], .05, M, 6); for (let i = 0; i < 6; i++) k.mol('').barra([-18.6, y0 + i * .7, -10 + i * 1.76], [-18.6, y0 + 1 + i * .7, -10 + i * 1.76], .03, FE, 4);

  // ---- terraza de la piscina: tumbonas, barra y barbacoa, y la mesa de mezclas ----
  if (viejo) { for (let i = 0; i < 4; i++) { const x = -18.2, z = 6.4 + i * 2.6; k.caja('', x, y0, z, 2, .3, .8, M, { ch: false }); cojin(x, z, y0 + .3, 1.9, .74, '#f5eedf'); B('', x - .8, y0 + .44, z, .34, .12, .6, e.t); } for (const z of [7.7, 12.9]) { k.tubo('', -18.6, y0, z, .05, .05, 2.5, M, 6); k.mol('').tubo(-18.6, y0 + 2.3, z, 1.7, .06, .55, '#efe3cb', 0, 0, 0, 8); } }
  if (viejo) { k.caja('granito', 9.6, y0, 5.4, 4, 1.02, .8, P); B('acera', 9.6, y0 + 1.02, 5.4, 4.3, .07, 1.1, C); for (let i = 0; i < 3; i++) k.tubo('', 8.5 + i * 1.1, y0, 6.4, .2, .2, .72, FE, 10, false); for (let i = 0; i < 6; i++) k.mol('').tubo(8 + i * .3, y0 + 1.09, 5.2, .05, .03, .3, ['#1f7a3d', '#c98a1e', '#e9e4d8', '#7a1f1f'][i % 4], 0, 0, 0, 6); linea([[7.7, y0 + .94, 5.84], [11.5, y0 + .94, 5.84]], n2); for (const [x, z] of [[7.8, 4.6], [11.6, 4.6], [7.8, 7.2], [11.6, 7.2]]) B('', x, y0, z, .12, 2.6, .12, M); for (let i = 0; i < 9; i++) B('', 7.8 + i * .475, y0 + 2.6, 5.9, .08, .14, 3.3, M); }
  k.caja('', 9, y0, 14.6, 3, 1.05, 1, FE); B(A || '', 9, y0 + 1.05, 14.6, 3.1, .05, 1.1, cA); for (const q of [-.8, .8]) { k.mol('').tubo(9 + q, y0 + 1.1, 14.6, .33, .33, .06, '#33373c', 0, 0, 0, 16); k.mol(A).tubo(9 + q, y0 + 1.16, 14.6, .1, .1, .02, cA, 0, 0, 0, 8); } B('', 9, y0 + 1.1, 14.6, .5, .08, .6, '#33373c'); for (const q of [-2.4, 2.4]) { k.caja('', 9 + q, y0, 14.7, .9, 2.1, .8, '#111316'); for (const y of [.6, 1.45]) k.mol(A).tubo(9 + q, y0 + y, 14.28, .3, .26, .06, cA, 0, -Math.PI / 2, 0, 14); } linea([[7.5, y0 + .2, 14.08], [10.5, y0 + .2, 14.08]], n3); k.puerta(9, 15.8, 2, 'Pinchar en la terraza', 'PINCHAR', () => extra.pincha?.('mansion'), y0);
  // rincón del fuego en el jardín
  if (viejo) { k.tubo('granito', -17, 0, 23.4, 1, 1, .5, P, 14); for (let i = 0; i < 6; i++) k.mol('luz').bola(-17 + Math.sin(i) * .4, .6, 23.4 + Math.cos(i) * .4, .16, i % 2 ? '#ff8a2e' : '#ffc14d', 1.8, 5); for (const [x, z, r] of [[-17, 20.6, 0], [-20, 23.4, Math.PI / 2], [-14, 23.4, -Math.PI / 2]]) sofa(k, x, z, 2.8, r, '#cbbd9f', .08); }

  // ---- garaje de seis plazas al patio ----
  const gx = 29.3, gw = 22.6; B('acera', gx, .1, -10.2, gw, .06, 9.6, '#4a4b50'); pared(18, -15, 18, -5.4, 0, 3.3, [], 'granito', P); pared(40.6, -15, 40.6, -5.4, 0, 3.3, [], 'granito', P); pared(18, -15, 40.6, -15, 0, 3.3, [{ u: 6, w: 3, y: 1.9, h: .8, t: 'v' }, { u: 16, w: 3, y: 1.9, h: .8, t: 'v' }]);
  for (let i = 0; i <= 3; i++) pilar(18.3 + i * 7.33, -5.5, 0, 2.9, .7); B('', gx, 2.8, -5.5, gw, .5, .5, M); B('', gx, 3.24, -10.2, gw, .06, 9.6, C); tejado(gx, -10.2, gw + 1.6, 11.2, 3.3, 1.9); k.muro(gx, -10.2, gw + 1.6, 11.2, 5, 0, 3.1); /* para la cámara: si no, se queda encima del tejado */ linea([[18.8, 2.84, -5.22], [39.8, 2.84, -5.22]], n1); k.cartel('GARAJE ISMAJAKI.COM', gx, 3.02, -5.2, 5, FE, '#ffd76a');
  for (const [x] of PLAZAS) { B('luz', x, 3.2, -10.6, .14, .04, 6, '#fff4dc'); B('raya', x - 1.8, .165, -10.6, .08, .012, 6.4, cA === '#fff' ? '#d9b45a' : cA); } B('raya', 40.1, .165, -10.6, .08, .012, 6.4, '#d9b45a'); k.caja('', 34, 0, -14.6, 11, .9, .5, '#8d1f14'); k.puerta(gx, -4, 3.2, 'Catálogo de coches: cambia, compra o tunea', 'GARAJE', () => extra.garaje?.());
  k.persona(38.4, -3.6, .5, 'Hablar', ['#1d1f26', '#c98e68', '#2b2f38', '#1a1210', { avatar: 'Construction_Male_05' }], .1); k.caja('', 40, .1, -3.8, .8, .95, 1.7, M); k.puerta(38, -2.6, 2, 'Hablar con tu mecánico', 'MECÁNICO', () => extra.mecanico?.());

  // ---- muebles, lámparas, tinajas y jardín: la obra de Blender (scripts/blender/mansion.py), con la tela, la madera, el metal y la piedra del estilo ----
  if (!viejo) k.obra('mansion', { paleta: { 1: e.t, 2: M === '#9a6236' ? '#b98653' : M, 5: S === '#d9cbb2' ? '#ffffff' : S, 3: e.oro ? '#d9b45a' : '#4a4d52', 4: e.oro ? '#e8d9bd' : '#cfcac0' } });

  // ---- lo que se hace en cada sitio ----
  k.puerta(-3, -9.6, 2, 'Dormir hasta la noche o la mañana', 'DORMIR', () => extra.duerme?.(), y2); k.puerta(6, -6.6, 1.9, 'Vestidor: elige qué te pones', 'ROPA', () => extra.vestidor?.(), y2); k.puerta(-14.4, -5.2, 1.7, 'Armario de armas', 'ARMAS', () => extra.armario?.(), y1); k.puerta(3.6, -8.4, 1.7, 'Reformar la casa', 'REFORMAS', () => extra.reformas?.(), y1);
  // ---- fuera de la tapia: el helipuerto, y pinar hasta el borde ----
  k.mol('').tubo(-42, .1, 8.5, 7, 7, .06, '#4a4d4f', 0, 0, 0, 28); for (const [a, b, w, d] of [[-44.4, 8.5, .8, 5.4], [-39.6, 8.5, .8, 5.4], [-42, 8.5, 4.8, .8]]) B('raya', a, .17, b, w, .02, d, '#f1c40f'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; B('luz', -42 + Math.sin(a) * 6.8, .16, 8.5 + Math.cos(a) * 6.8, .2, .08, .2, '#39e06a'); } B('empedrado', -31.5, .09, 8.5, 8, .05, 3, '#ab9b82');
  for (const [x, z, h] of [[-50, -30, 10], [-38, -36, 9], [-22, -34, 11], [-6, -38, 9], [12, -34, 10], [30, -38, 11], [46, -32, 9], [52, -18, 8], [-52, -8, 9], [-54, 32, 10], [-38, 38, 9], [-18, 38, 10], [4, 40, 9], [24, 38, 11], [42, 40, 9], [54, 28, 8]]) arbol(k, x, z, h, true);
  for (const [x, y, z, r, c, f] of [[-4, 3.6, .6, 12, '#ffcf8a', 2.6], [11, 5, -6, 9, '#ffd9a0', 2.4], [-5, 1.6, 12, 11, n2, 2], [gx, 2.4, -3, 13, '#ffd9a0', 2.6]]) { k.foco(x, y, z, r, c, f); } k.halo(gx, .2, -2, 6, '#ffcf8a');
  // ---- reformas ----
  if (tengo.marca || casa.estilo === 'ismajaki') k.nuevo('marca', () => { for (const x of [-4.6, 3.6]) k.tubo('', x, y3 + .6, -2.6, .07, .07, 2.5, FE, 6); k.rotulo('ISMAJAKI.COM', -.5, y3 + 2.4, -2.4, 9.5, '#ffd23f', 0); k.foco(-.5, y3 + 2.6, 0, 18, '#ffd23f', 5); });
  if (tengo.estatua) k.nuevo('estatua', () => estatua(k, 22, 18)); if (tengo.fuente) k.nuevo('fuente', () => fuente(k, 38, 14.6, A, cA)); if (tengo.palmeras) k.nuevo('palmeras', () => { for (let i = 0; i < 5; i++) { palmera(k, -26 + i * 9, 27, A, cA); palmera(k, -27.6, -20 + i * 5, A, cA); } });
  if (tengo.focos) k.nuevo('focos', () => { for (const [x, z, f] of [[-28, -21, 0], [44, 26, 2]]) { k.caja('', x, 0, z, 1.2, .7, 1.2, NEG); const m = new k.Molde(); m.tubo(0, 0, 0, .5, 5.5, 120, '#fff0c0', 0, 0, 0, 14); const o = k.suelto(m, 'luz', x, .8, z, (q, dt, t) => { const no = extra.noche ?? 0; q.visible = no > .35; q.rotation.set(Math.sin(t * .35 + f) * .5, 0, Math.cos(t * .28 + f) * .5); }); o.material = haz(); o.castShadow = false; } });
  if (tengo.jacuzzi) k.nuevo('jacuzzi', () => { k.tubo('', -12, y2, -8, 1.7, 1.7, .8, M, 20); k.mol('luz').tubo(-12, y2 + .72, -8, 1.5, 1.5, .1, '#6fdcf2', 0, 0, 0, 20); k.puerta(-12, -8, 2.7, 'Meterte en el jacuzzi', 'JACUZZI', () => extra.jacuzzi?.(k.W(-12, -8), k.Y0 + y2), y2); });
  if (tengo.pista) k.nuevo('pista', () => { const col = ['#ff3d7f', '#ffb52e', '#39c6ff', '#8a4dff', '#3ddc84']; for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) k.mol('luz').caja(.5 + i * 1.5, .12, 22 + j * 1.5, 1.42, .1, 1.42, col[(i * 2 + j) % 5]); for (let i = 0; i < 5; i++) k.persona(1 + i * 1.7, 22.4 + (i % 2) * 2, Math.PI + (i - 2) * .3, 'Baile', undefined, .1); });
  void N;
}

/** Piscina enrasada en una tarima. m: metros de tarima a la izquierda, a la derecha, detrás y delante. El agua la pinta casa.js. */
function piscina(k, A, cA, S, { x, z, w, d, borde: h }, [iz, de, tr, fr]) {
  const X0 = x - w / 2, X1 = x + w / 2, Z0 = z - d / 2, Z1 = z + d / 2; for (const [a, b, c, e] of [[X0 - iz, X1 + de, Z1, Z1 + fr], [X0 - iz, X1 + de, Z0 - tr, Z0], [X1, X1 + de, Z0, Z1], [X0 - iz, X0, Z0, Z1]]) { const p = [(a + b) / 2, (c + e) / 2, b - a, e - c]; k.mol('acera').caja(p[0], 0, p[1], p[2], h, p[3], S); k.muro(p[0], p[1], p[2], p[3], h); k.planta(p[0], h, p[1], p[2], p[3]); }
  for (const c of [Z0, Z1]) k.mol(A).caja(x, h, c, w + .3, .03, .24, cA); for (const c of [X0, X1]) k.mol(A).caja(c, h, z, .24, .03, d, cA); k.mol(A).caja((X0 - iz + X1 + de) / 2, h - .16, Z1 + fr + .02, w + iz + de, .17, .06, cA);
  k.mol('').caja(x, .02, z, w, .12, d, '#1f8fb0'); for (let i = 0; i < w / 2.4 - .5; i++) k.mol('').caja(X0 + 1.4 + i * 2.4, .14, z, .1, .015, d, '#d8b04a'); k.sube('acera', X1 - 2.4, .1, z, X1, h, z, 3, '#e9dfc6');
  for (let i = 0; i < w / 2.4 - .5; i++) for (const s of [-1, 1]) k.mol('luz').caja(X0 + 1.3 + i * 2.4, .75, z + s * (d / 2 - .01), .34, .2, .03, '#bdf3ff');
}
function estatua(k, x, z) {
  const m = k.mol('oro'), c = '#fff'; k.caja('acera', x, 0, z, 2.6, 1.3, 2.6, '#1c1712'); m.caja(x, 1.3, z, 2.2, .12, 2.2, c); const y = 1.42;
  for (const s of [-1, 1]) { m.barra([x + s * .24, y, z + .02], [x + s * .17, y + 1.35, z], .16, c, 10); m.caja(x + s * .25, y, z + .1, .24, .16, .5, c); }
  m.pon(new window.THREE.CapsuleGeometry(.36, .75, 5, 14).scale(1.12, 1, .72), c, x, y + 1.95, z); m.barra([x - .42, y + 2.35, z], [x - .78, y + 2.95, z + .1], .11, c, 9); m.barra([x - .78, y + 2.95, z + .1], [x - .5, y + 3.75, z + .15], .095, c, 9); m.bola(x - .48, y + 3.84, z + .15, .13, c, 1.1, 10); // un brazo en alto
  m.barra([x + .42, y + 2.35, z], [x + .72, y + 1.85, z + .25], .11, c, 9); m.barra([x + .72, y + 1.85, z + .25], [x + .4, y + 1.7, z + .72], .095, c, 9); m.tubo(x + .22, y + 1.62, z + .85, .42, .42, .05, c, 0, .35, 0, 22); m.tubo(x, y + 2.5, z, .13, .12, .2, c); m.bola(x, y + 2.95, z + .02, .29, c, 1.2, 14);
  m.pon(new window.THREE.TorusGeometry(.33, .05, 8, 18, Math.PI), c, x, y + 2.98, z); for (const s of [-1, 1]) m.tubo(x + s * .28, y + 2.93, z, .15, .15, .12, c, 0, 0, Math.PI / 2, 12); // cascos
}
function fuente(k, x, z, A, cA) {
  k.tubo('acera', x, 0, z, 3.4, 3.4, .6, '#e9dfc6', 26); k.mol('luz').tubo(x, .5, z, 3.1, 3.1, .12, '#58c8e6', 0, 0, 0, 26); k.mol(A).tubo(x, .5, z, .35, .22, 1.9, cA, 0, 0, 0, 12); k.mol(A).tubo(x, 2.2, z, .3, 1.5, .4, cA, 0, 0, 0, 20); k.mol(A).tubo(x, 2.6, z, .16, .1, .9, cA, 0, 0, 0, 10); k.mol(A).bola(x, 3.6, z, .22, cA, 1, 10);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, m = new k.Molde(); for (let j = 0; j < 7; j++) { const u = j / 7, v = (j + 1) / 7, r = (q) => 1.4 + q * 1.5, y = (q) => 2.55 + q * 1.5 - q * q * 3.5; m.barra([Math.sin(a) * r(u), y(u), Math.cos(a) * r(u)], [Math.sin(a) * r(v), y(v), Math.cos(a) * r(v)], .035, '#d9f5ff', 4); } if (i) k.mol('luz').L.push(...m.L.map((q) => q.translate(x, 0, z))); }
}
function palmera(k, x, z, A, cA) {
  k.tubo('', x, 0, z, .24, .16, 5.4, '#7a5a3a', 8); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; let p = [x, 5.4, z]; for (let j = 1; j < 4; j++) { const r = j * .85, q = [x + Math.sin(a) * r, 5.4 + .75 * Math.sin(j * .9) - j * j * .1, z + Math.cos(a) * r]; k.mol('').barra(p, q, .13 - j * .03, '#4f7a35', 4); k.mol('').caja((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, .75 - j * .12, .03, .95, '#5c8b3d', a, j * .22 - .2); p = q; } }
  k.mol(A).tubo(x, 0, z, .5, .42, .5, cA, 0, 0, 0, 12); for (let i = 0; i < 4; i++) k.mol('luz').pon(new window.THREE.TorusGeometry(.24 - i * .015, .025, 5, 12).rotateX(Math.PI / 2), '#ffcf6a', x, 1 + i * 1.1, z);
}
let mh = null; const haz = () => mh ??= new window.THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: .1, depthWrite: false, side: 2, blending: window.THREE.AdditiveBlending });
