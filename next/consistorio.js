// El Ayuntamiento por los cuatro costados: antes solo tenía cara; por detrás y por los lados era una pared lisa.
// Se apoya en la caja que levanta game.js (24 × 14 m, 9,5 de alto): aquí van tejado, granito, balcones, puertas y la torre del reloj.
const T = window.THREE, GR = '#a99f90', GO = '#8f8678', HI = '#23262a', MA = '#5b3c27', CR = '#2e3a44';

export function creaConsistorio(g, op, O) {
  const P = g.POI.ayto; if (!P) return null;
  return O.pon({ id: 'consistorio', n: 'Ayuntamiento', x: P.x, z: P.z, yaw: 0, r: 20, lejos: 420, haz(k) {
    const M = k.mol(''), Gr = k.mol('granito'), poco = op.directo || op.nivel === 'bajo';
    // Cada fachada con su propio eje: u a lo largo, v hacia fuera.
    const cara = (cx, cz, ry, L, balcones, puertas) => {
      const c = Math.cos(ry), s = Math.sin(ry), C = (m, u, y, v, w, h, d, col) => m.caja(cx + u * c + v * s, y, cz - u * s + v * c, w, h, d, col, ry);
      const n = puertas === null ? 5 : Math.floor(L / 3.4), paso = puertas === null ? 4 : L / n; // delante, encima de las cinco ventanas que ya había
      C(Gr, 0, -2.4, .06, L + .2, 3.5, .22, GR); C(Gr, 0, 1.1, .08, L + .3, .14, .3, GO); // zócalo y su moldura
      C(Gr, 0, 4.35, .06, L + .2, .24, .24, GO); C(Gr, 0, 9.02, .1, L + .4, .2, .34, GO); C(Gr, 0, 9.22, .16, L + .6, .26, .5, GR); // impostas y cornisa
      for (let i = 0; i < n; i++) {
        const u = (i + .5 - n / 2) * paso, alta = 5.0;
        // planta noble: balcón corrido con hierro, marco de piedra y contraventanas
        C(Gr, u, alta - .1, .07, 1.72, 2.75, .16, GR); C(M, u, alta, .12, 1.24, 2.4, .14, CR); C(M, u, alta, .2, .07, 2.4, .06, '#e8e0d0'); C(M, u, alta + 1.5, .2, 1.24, .07, .06, '#e8e0d0'); C(Gr, u, alta + 2.62, .16, 1.95, .16, .4, GO);
        if ((i * 7 + 3) % 5 === 0) C(k.mol('luz'), u, alta + .1, .16, 1.1, 2.2, .1, '#c79b57');
        if (!poco) for (const q of [-1, 1]) { C(M, u + q * .95, alta, .14, .52, 2.4, .07, MA); for (let j = 0; j < 7; j++) C(M, u + q * .95, alta + .18 + j * .31, .18, .42, .05, .05, '#7a5438'); }
        if (balcones) { C(Gr, u, alta - .28, .42, 2.3, .16, .85, GO); C(M, u, alta + .88, .82, 2.3, .05, .05, HI); for (const q of [-1, 1]) C(M, u + q * 1.13, alta + .88, .44, .05, .05, .8, HI); const b = poco ? 6 : 14; for (let j = 0; j <= b; j++) C(M, u + (j / b - .5) * 2.26, alta - .12, .82, .028, 1, .028, HI); }
        // planta baja
        if (puertas === null) continue;
        if (puertas.includes(i)) { C(Gr, u, 0, .08, 2.5, 3.5, .24, GR); C(M, u, 0, .16, 1.8, 3, .18, MA); C(M, u, 0, .26, .06, 3, .04, '#2c1c12'); for (const q of [-1, 1]) for (const y of [.35, 1.35, 2.25]) C(M, u + q * .45, y, .27, .55, .65, .05, '#4a2f1e'); C(Gr, u, -.5, .5, 2.8, .62, 1, GO); C(Gr, u, 3.5, .14, 2.8, .2, .4, GO); }
        else { C(Gr, u, 1.35, .07, 1.6, 2.05, .16, GR); C(M, u, 1.5, .12, 1.16, 1.75, .14, CR); const b = poco ? 3 : 6; for (let j = 0; j < b; j++) C(M, u + ((j + .5) / b - .5) * 1.16, 1.45, .26, .035, 1.85, .035, HI); for (const y of [1.75, 2.85]) C(M, u, y, .26, 1.26, .04, .04, HI); }
      }
    };
    cara(0, 7.04, 0, 23.4, true, null); cara(0, -7.04, Math.PI, 23.4, false, [3]); cara(12.04, 0, Math.PI / 2, 13.4, false, [1]); cara(-12.04, 0, -Math.PI / 2, 13.4, false, []);
    // Soportales: puerta grande, faroles y bancos al fondo; capiteles y arcos rebajados entre los pilares
    Gr.caja(0, 0, 7.1, 3.4, 3.9, .3, GR); for (const s of [-1, 1]) { M.caja(s * .62, 0, 7.24, 1.2, 3.3, .2, MA); for (const y of [.3, 1.3, 2.3]) M.caja(s * .62, y, 7.36, .8, .75, .05, '#4a2f1e'); M.bola(s * .16, 1.55, 7.4, .06, '#c8a03c', 1, 6); }
    for (const x of [-8, -4, 4, 8]) { Gr.caja(x, 1.1, 7.12, 1.8, 2.5, .16, GR); M.caja(x, 1.25, 7.18, 1.36, 2.2, .16, CR); for (let j = 0; j < (poco ? 3 : 6); j++) M.caja(x + ((j + .5) / (poco ? 3 : 6) - .5) * 1.36, 1.2, 7.34, .035, 2.3, .035, HI); }
    for (let x = -10; x <= 10; x += 4) { Gr.caja(x, 2.95, 7.6, 1.16, .22, 1.16, GO); Gr.caja(x, 3.17, 7.6, 1.34, .22, 1.3, GR); Gr.caja(x, -.5, 7.6, 1.2, .85, 1.2, GO); }
    // esquinas de sillares, largos y cortos
    for (const X of [-12, 12]) for (const Z of [-7, 7]) for (let i = 0; i < 13; i++) { const a = i % 2 ? .95 : .6, b = i % 2 ? .6 : .95; Gr.caja(X - Math.sign(X) * (a / 2 - .1), 1.2 + i * .6, Z - Math.sign(Z) * (b / 2 - .1), a, .57, b, i % 3 ? GR : GO); }
    // tejado a cuatro aguas con su alero y su cumbrera
    const e = [12.75, 7.75], u = 5.6, h0 = 9.45, h1 = 12, V = [[-e[0], h0, e[1]], [e[0], h0, e[1]], [e[0], h0, -e[1]], [-e[0], h0, -e[1]], [-u, h1, 0], [u, h1, 0]], q = []; for (const t of [[0, 1, 5], [0, 5, 4], [2, 3, 4], [2, 4, 5], [1, 2, 5], [3, 0, 4]]) for (const i of t) q.push(...V[i]);
    const R = new T.BufferGeometry(); R.setAttribute('position', new T.Float32BufferAttribute(q, 3)); R.computeVertexNormals(); k.mol('tejado').pon(R, '#c98a63'); M.caja(0, 9.36, 0, 25.4, .1, 15.4, '#6d4a31'); k.mol('tejado').barra([-u, h1, 0], [u, h1, 0], .16, '#b5714b', 6); for (const [i, j] of [[0, 4], [3, 4], [1, 5], [2, 5]]) k.mol('tejado').barra(V[i], V[j], .13, '#b5714b', 6);
    k.muro(0, 0, 15, 7, 11.2);
    // torre del reloj, sobre la que ya había
    Gr.caja(0, 9.4, 5.2, 4.2, 3.9, 3.6, GR); for (const s of [-1, 1]) Gr.caja(s * 2.05, 9.4, 6.98, .5, 3.9, .3, GO); Gr.caja(0, 13.3, 5.2, 4.8, .3, 4.2, GO); M.tubo(0, 11.55, 7, 1.02, 1.02, .12, '#23262a', 0, Math.PI / 2, 0, 20); M.tubo(0, 11.55, 7.06, .9, .9, .12, '#f3ecd9', 0, Math.PI / 2, 0, 20);
    for (let i = 0; i < 12; i++) M.caja(Math.sin(i * Math.PI / 6) * .74, 11.55 + Math.cos(i * Math.PI / 6) * .74 - .05, 7.2, .06, .1, .03, '#23262a');
    if (!k.solo) { const mano = (l, w, f) => k.suelto(new k.Molde().caja(0, -.08, 0, w, l, .03, '#17191c'), '', 0, 11.55, 7.22, f), ho = () => g.hora / 24 * Math.PI * 2; mano(.48, .08, (o) => { o.rotation.z = -ho() * 2; }); mano(.72, .05, (o) => { o.rotation.z = -ho() * 24; }); }
    // espadaña de hierro con la campana
    for (const s of [-1, 1]) for (const z of [4, 6.4]) M.barra([s * 1.4, 13.6, z], [s * .25, 16.2, 5.2], .06, HI, 5); M.tubo(0, 14.3, 5.2, .52, .26, .8, '#8a6a2c', 0, 0, 0, 12); M.bola(0, 15.1, 5.2, .22, '#8a6a2c', 1, 8); M.barra([0, 16.1, 5.2], [0, 17.6, 5.2], .035, HI, 5); M.caja(.3, 17.2, 5.2, .6, .22, .03, HI);
    if (!k.solo) k.cartel('CASA CONSISTORIAL', 0, 4.06, 8.16, 6.4, '#ded4c0', '#3a322a');
  } });
}
