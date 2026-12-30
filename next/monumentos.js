// Lo que rodea a la iglesia y al castillo, que es lo que los hace reconocibles: la plaza alta de losas con su estanque, el rollo y el pretil
// sobre la calle de abajo; la cerca del castillo con su portada, el camino de grava, la hiedra y el patio con sus tinajas.
// Sitio y medidas, de la ortofoto del PNOA; las formas, mirando el sitio real. Todo modelado aquí, sin copiar ninguna foto.
const T = window.THREE, GR = ['#b7b0a3', '#a8a193', '#c3bcae', '#9d968a'], VE = ['#4a6232', '#567038', '#6f8240', '#3b532d'];
const az = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

export function creaMonumentos(g, op, { obrador }) {
  const P = g.POI, I = P.iglesia, C = P.castillo, chico = !!op.directo, CLA = '#d9cdb6';
  /** Losas de piedra irregulares, sin huecos: una rejilla torcida a la que se le recorta la junta. */
  function losas(m, x0, x1, z0, z1, y, l, fuera) {
    const nx = Math.round((x1 - x0) / l), nz = Math.round((z1 - z0) / l), q = (i, j) => [x0 + (x1 - x0) * i / nx + (i && i < nx ? (az(i * 7.3 + j * 3.1) - .5) * l * .62 : 0), z0 + (z1 - z0) * j / nz + (j && j < nz ? (az(i * 2.7 + j * 9.4 + 5) - .5) * l * .62 : 0)], V = GR.map(() => []);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const E = [q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j)], cx = (E[0][0] + E[1][0] + E[2][0] + E[3][0]) / 4, cz = (E[0][1] + E[1][1] + E[2][1] + E[3][1]) / 4; if (fuera(cx, cz)) continue; const A = E.map(([a, b]) => [cx + (a - cx) * .955, y, cz + (b - cz) * .955]); V[Math.floor(az(i * 3.7 + j * 5.9) * 4)].push(...A[0], ...A[1], ...A[2], ...A[0], ...A[2], ...A[3]); }
    V.forEach((L, i) => { if (!L.length) return; const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(new Float32Array(L), 3)); G.computeVertexNormals(); G.setAttribute('uv', new T.BufferAttribute(new Float32Array(L.length / 3 * 2), 2)); m.pon(G, GR[i]); });
  }
  /** Una mata recortada: bola a facetas con los vértices movidos, para que no parezca un globo. */
  const hoja = (r, n) => { const G = new T.IcosahedronGeometry(r, chico ? 0 : 1), A = G.attributes.position; for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), e = 1 + (az(Math.round(x / r * 40) + Math.round(y / r * 40) * 3.1 + Math.round(z / r * 40) * 7.7 + n) - .5) * .42; A.setXYZ(i, x * e, y * e, z * e); } G.computeVertexNormals(); return G; };
  const mata = (m, x, y, z, r, i) => { const n = chico ? 3 : 6; for (let j = 0; j < n; j++) { const a = j * 2.4 + i, e = r * (.62 + az(i * 9 + j) * .3), d = j ? r * .5 : 0; m.pon(hoja(e, i * 7 + j), VE[(i + (j & 1)) % 4], x + Math.cos(a) * d, y + r * (j ? .45 + j / n * .8 : 1.15), z + Math.sin(a) * d, a, j); } };
  /** Quita los árboles del mapa que caen dentro, con su choque. `dentro` va en metros del sitio. */
  function tala(dentro, k) { const s = k.W(0, 0), u = k.W(1, 0), c = u[0] - s[0], n = u[1] - s[1], en = (x, z) => { const a = x - s[0], b = z - s[1]; return dentro(a * c + b * n, -a * n + b * c); }; let w = 0; for (const a of g.TSP) if (!en(a.x, a.z)) g.TSP[w++] = a; g.TSP.length = w; g.ARB.x = 1e9; g.cGrid.each(s[0] - 50, s[1] - 50, s[0] + 50, s[1] + 50, (q) => { if (q.r < 1 && en(q.x, q.z)) q.x = q.z = 1e7; });
    for (const o of g.scene.children) if (o.isInstancedMesh && o.boundingSphere && Math.hypot(o.boundingSphere.center.x - s[0], o.boundingSphere.center.z - s[1]) < o.boundingSphere.radius + 50) { const A = o.instanceMatrix.array; let hay = false; for (let q = 0; q < o.count * 16; q += 16) if ((A[q] || A[q + 5]) && en(A[q + 12], A[q + 14])) { A.fill(0, q, q + 11); hay = true; } if (hay) o.instanceMatrix.needsUpdate = true; } }
  const farola = (k, x, y, z) => { const m = k.mol(''); m.tubo(x, y, z, .16, .1, .7, '#15171a', 0, 0, 0, 8).tubo(x, y + .7, z, .06, .05, 3.2, '#15171a', 0, 0, 0, 7); for (const s of [-1, 1]) { m.barra([x, y + 3.7, z], [x + s * .62, y + 4.05, z], .035, '#15171a', 5); k.mol('luz').bola(x + s * .66, y + 4.22, z, .2, '#fff0cf', .9, 8); } k.muro(x, z, .3, .3, y + 4); k.halo(x, y + .06, z, 3.4, '#ffd9a0'); };

  // ---------- la plaza alta de la iglesia ----------
  // En el eje de la nave: x hacia la cabecera, z hacia el sur. La puerta está en x = -12,6, z = 1,75.
  const X0 = -45, X1 = -12.6, Z0 = -8, Z1 = 30;
  obrador.pon({ id: 'plaza-alta', n: '', x: I.x, z: I.z, y: () => g.hgt(I.x, I.z) + .5, yaw: -.165, r: 1, lejos: 260, haz(k) {
    const pie = (x, z) => { const [a, b] = k.W(x, z); return g.hgt(a, b) - k.Y0; }, m = k.mol(''), G = k.mol('granito'), y = .05, est = (x, z, e = 0) => Math.abs(x + 32) < 6.6 + e && Math.abs(z - 1.75) < 4 + e, jardin = (x, z) => x < -20 && x > X0 + 3 && z > 11 && z < Z1 - 3.4;
    k.suelo((X0 + X1) / 2, y, (Z0 + Z1) / 2, X1 - X0, Z1 - Z0); tala((x, z) => x > X0 - 4 && x < X1 && z > Z0 && z < Z1 + 1.5, k); const bajo = Math.min(...[X0, -30, X1].flatMap((x) => [Z0, 10, Z1].map((z) => pie(x, z)))) - 1; G.caja((X0 + X1) / 2, bajo, (Z0 + Z1) / 2, X1 - X0, y - .03 - bajo, Z1 - Z0, '#8f887b');
    // el muro de contención: por debajo de la plaza no se pasa
    for (const [x, z, w, d] of [[(X0 + X1) / 2, Z1 - .3, X1 - X0, .6], [X0 + .3, 14, .6, Z1 - 14]]) k.muro(x, z + (d > 1 ? d / 2 : 0), w, d, -.2);
    losas(m, X0, X1, Z0, Z1, y, chico ? 2 : 1.35, (x, z) => est(x, z) || jardin(x, z)); m.caja((X0 + X1) / 2 - 7.2, y - .02, 19, 21.9, .05, 15.4, '#a58f6c');
    // pretil de sillares con la albardilla redonda; hueco para la escalera del rincón
    const pretil = (xa, za, xb, zb) => { const L = Math.hypot(xb - xa, zb - za), ry = Math.atan2(-(zb - za), xb - xa), cx = (xa + xb) / 2, cz = (za + zb) / 2; G.caja(cx, y - .3, cz, L, 1.1, .42, '#a59c8b', ry); G.pon(new T.CylinderGeometry(.27, .27, L, 10).rotateZ(Math.PI / 2), '#b9b1a2', cx, y + .84, cz, ry); for (let i = 1.4; i < L; i += 1.4) m.caja(xa + (xb - xa) * i / L, y - .28, za + (zb - za) * i / L, .025, 1.12, .45, '#7f786c', ry); k.muro(cx, cz, L, .5, y + 1.05, ry); };
    pretil(X0 + .25, Z1 - .25, -26, Z1 - .25); pretil(X0 + .25, 27, X0 + .25, Z1 - .25); pretil(X0 + .25, 6, X0 + .25, 23.4);
    // la escalera que baja al poniente y la de la plaza Real
    { const h = pie(X0 - 5, 25.2); k.sube('granito', X0 - 5.2, h, 25.2, X0 + .2, y, 25.2, 3.4, '#a8a193'); for (const z of [23.3, 27.1]) { G.caja(X0 - 2.5, h - .6, z, 5.4, Math.max(.7, -h + .6), .3, '#9d968a', 0, 0, 0); k.muro(X0 - 2.5, z, 5.4, .3, y + .2); } }
    for (let i = 0; i < 6; i++) { const x = X0 + 3 + i * 5.4, h = Math.min(pie(x, Z0 - 1), y); if (h < y - .12) k.sube('granito', x, h, Z0 - Math.max(.8, (y - h) * 1.9), x, y, Z0 + .1, 5.42, '#a8a193'); }
    // el estanque con sus surtidores y los setos
    const [cx, cz] = [-32, 1.75]; for (const [x, z, w, d] of [[cx, cz - 2.9, 11.6, .4], [cx, cz + 2.9, 11.6, .4], [cx - 5.6, cz, .4, 6.2], [cx + 5.6, cz, .4, 6.2]]) { G.caja(x, y - .1, z, w, .62, d, '#b7b0a3'); k.muro(x, z, w, d, y + .5); } k.muro(cx, cz, 11, 5.6, y + .5); m.caja(cx, y - .01, cz, 11, .02, 5.6, '#3f7f86'); k.mol('charco').caja(cx, y + .34, cz, 11, .02, 5.6, '#6fb0a8');
    for (let i = 0; i < 7; i++) { m.tubo(cx - 4.2 + i * 1.4, y + .3, cz, .05, .05, .2, '#2a2d30', 0, 0, 0, 6); k.mol('luz').tubo(cx - 4.2 + i * 1.4, y + .45, cz, .03, .012, .75, '#dff6ff', 0, 0, 0, 5); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) mata(m, cx - 5.6 + i * 1.4, y, cz + s * 3.6, .42 + az(i * 3 + s) * .28, i + (s > 0 ? 2 : 0)); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) mata(m, cx + s * 6.3, y, cz - 2.3 + i * 1.5, .5 + az(i * 5 + s) * .3, i + 1);
    // el rollo de granito con su jaula de hierro
    { const [x, z] = [-42.4, -3.2]; for (const [r, h, a] of [[1.05, .28, 0], [.8, .28, .28], [.55, .3, .56]]) G.caja(x, y + a, z, r * 2, h, r * 2, '#a8a193'); m.tubo(x, y + .86, z, .36, .32, 2.1, '#b7b0a3', 0, 0, 0, 14); for (let i = 0; i < 10; i++) { const a = i * .628; m.tubo(x + Math.cos(a) * .345, y + .95, z + Math.sin(a) * .345, .03, .03, 1.85, '#8f887b', 0, 0, 0, 5); } G.caja(x, y + 2.96, z, .9, .2, .9, '#b7b0a3').tubo(x, y + 3.16, z, .45, .95, .34, '#a8a193', 0, 0, 0, 12); for (let i = 0; i < 8; i++) { const a = i * .785; m.barra([x + Math.cos(a) * .42, y + 3.5, z + Math.sin(a) * .42], [x + Math.cos(a) * .34, y + 4.5, z + Math.sin(a) * .34], .02, '#1b1d20', 4); } m.tubo(x, y + 4.5, z, .42, .05, .5, '#1b1d20', 0, 0, 0, 8).tubo(x, y + 5, z, .02, .02, .6, '#1b1d20', 0, 0, 0, 5); k.muro(x, z, 2, 2, y + 4); }
    // pedestales de granito, bancos de piedra y farolas de dos brazos
    for (const [x, z] of [[-23.6, -3.4], [-23.6, 6.9], [-41, 7]]) { m.tubo(x, y, z, .62, .42, 1.5, '#b0a99c', Math.PI / 4, 0, 0, 4); k.muro(x, z, .9, .9, y + 1.5); } for (const [x, z] of [[-18, -5.4], [-28, -6], [-36, -6], [-17, 9.4]]) { G.caja(x, y, z, 2.1, .46, .55, '#b7b0a3'); k.muro(x, z, 2.1, .55, y + .46); }
    farola(k, -20.5, y, -5.6); farola(k, -39.5, y, -5.8); farola(k, -20.5, y, 9); farola(k, -40.5, y, 9.6); farola(k, -16, y, 25);
    // el jardín: cedro grande, ciprés y árboles de sombra
    k.arbol(-23.6, 14.4, 13, false, y); k.arbol(-29.5, 21.5, 8.5, false, y); k.arbol(-37.6, 16, 9.5, false, y); k.arbol(-39.4, 24, 7.5, false, y); k.arbol(-24.5, 25, 7, false, y); m.tubo(-41.8, y, 12.4, .5, .04, 7.4, '#33482b', 0, 0, 0, 9).tubo(-41.8, y, 12.4, .12, .12, 1, '#5b4632'); m.pon(new T.DodecahedronGeometry(.9, 0).scale(1.6, .7, 1), '#7c7568', -33.5, y + .35, 15); k.muro(-33.5, 15, 2.4, 1.6, y + .9);
    for (let i = 0; i < 12; i++) mata(m, -21.5 - (i % 6) * 3.4, y, i < 6 ? 11.7 : 26, .34 + az(i) * .22, i);
    k.persona(-27.5, -4.6, .4, 'Hablar', ['#5b4a63', '#d9a77f', '#2b2f36', '#d8d4cc'], y); k.persona(-19.4, 21, 2, 'Mirar', ['#7a3b2e', '#c98e68', '#3a3d40', '#6b6257'], y);
  } });

  // ---------- la cerca del castillo ----------
  obrador.pon({ id: 'cerca', n: '', x: C.x + 48, z: C.z - 2, yaw: 0, y: () => g.hgt(C.x + 48, C.z - 2), r: 1, lejos: 240, haz(k) {
    const pie = (x, z) => { const [a, b] = k.W(x, z); return g.hgt(a, b) - k.Y0; }, m = k.mol(''), G = k.mol('granito'), LAD = '#a39685';
    const tapia = (xa, za, xb, zb) => { const L = Math.hypot(xb - xa, zb - za), n = Math.ceil(L / 3); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = xa + (xb - xa) * u, z = za + (zb - za) * u, ry = Math.atan2(-(zb - za), xb - xa), h = pie(x, z), al = 1.9 + az(i + xa) * .35; G.caja(x, h - .8, z, L / n + .05, al + .8, .7, i % 3 ? LAD : '#94887a', ry); for (const s of [-.75, .75]) G.caja(x + (xb - xa) / L * s, h + al, z + (zb - za) / L * s, .72, .62, .5, '#9c907e', ry).caja(x + (xb - xa) / L * s, h + al + .6, z + (zb - za) / L * s, .42, .2, .4, '#8b8072', ry); k.muro(x, z, L / n, .7, h + al + .5, ry); if (i % 4 === 1 && !chico) for (let j = 0; j < 5; j++) mata(m, x - .4, h + .1 + j * .36, z + Math.sin(j * 2 + i) * .8, .36, i + j); } };
    tapia(-2.5, -34, 0, -2.9); tapia(0, 2.9, 0, 21); tapia(0, 21, -4.4, 27);
    // la portada: arco de medio punto, escudo y hojas de madera abiertas
    { const h = pie(0, 0); for (const s of [-1, 1]) { G.caja(0, h - .8, s * 2.25, .95, 6.2, 1.5, LAD); k.muro(0, s * 2.25, .95, 1.5, h + 6); for (let i = 0; i < 6; i++) G.caja(.02, h + i * .52, s * 1.62, 1.06, .5, i % 2 ? .4 : .3, CLA); m.caja(.95, h + .05, s * 1.52, 1.45, 3.1, .09, '#6b543d').caja(.95, h + .7, s * 1.45, 1.4, .1, .04, '#2a2622').caja(.95, h + 2.3, s * 1.45, 1.4, .1, .04, '#2a2622'); k.muro(.95, s * 1.52, 1.45, .12, h + 3); } for (let i = 0; i < 11; i++) { const a = (i + .5) / 11 * Math.PI; G.caja(.02, h + 3.1 + Math.sin(a) * 1.66 - .24, Math.cos(a) * 1.66, 1.06, .48, .46, i % 2 ? CLA : '#cbbfa8', 0, a - Math.PI / 2); } G.caja(0, h + 4.95, 0, .95, 1.3, 6, LAD); for (const s of [-1, 1]) G.pon(new T.BoxGeometry(.93, 1.5, 1.1), LAD, 0, h + 4.4, s * 1.75);
      G.caja(.5, h + 5.05, 0, .12, .95, .8, CLA).caja(.57, h + 5.2, 0, .06, .6, .5, '#b9a98c'); for (let i = -3; i <= 3; i++) G.caja(0, h + 6.2, i * .82, .7, .5, .46, '#9c907e'); }
    tala((x, z) => x > -26 && x < 3 && z > -4.6 && z < 4.6, k);
    // el camino de grava hasta el portón, con columnas de granito tumbadas y arbustos
    for (let i = 0; i < 13; i++) { const x = -1 - i * 1.7, z = -Math.sin(i / 12 * 1.4) * .4 + i * .05, a = pie(x - .85, z), b = pie(x + .85, z); m.caja(x, (a + b) / 2 - .1, z, 1.85, .15, 4.2, i % 2 ? '#57504f' : '#524b4b', 0, 0, Math.atan2(b - a, 1.7)); }
    for (const [x, z, ry, l] of [[-5, 3, .1, 2.6], [-10, 3.2, -.05, 2.8], [-15.4, 3.1, .12, 2.2], [-7.6, -3.2, -.1, 2.4], [-13, -3.4, .3, 1.9]]) { const h = pie(x, z); G.pon(new T.CylinderGeometry(.33, .36, l, 14).rotateZ(Math.PI / 2), '#a8a59d', x, h + .27, z, ry); k.muro(x, z, l, .66, h + .6, ry); }
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = -3 - (i >> 1) * 2.3, z = s * (4.3 + az(i) * 1.2); mata(m, x, pie(x, z), z, .34 + az(i * 3) * .3, i); }
    k.arbol(-6, -7, 8, false, pie(-6, -7)); k.arbol(-12, 7.5, 7, false, pie(-12, 7.5)); k.arbol(-4.6, 9, 6, false, pie(-4.6, 9)); k.arbol(-16, -8.5, 6.5, false, pie(-16, -8.5));
    // cartel de piedra con la historia
    { const x = 2.4, z = 4.6, h = pie(x, z); G.caja(x, h - .1, z, .5, 1.15, .9, '#b7b0a3'); m.caja(x + .2, h + 1.02, z, .55, .05, .85, '#5a3a26', 0, 0, -.35); k.puerta(x + 1, z, 1.8, 'Leer el cartel', 'LEER', () => g.openDialog({ name: 'Castillo de la Coracera', text: 'Lo mandó levantar don Álvaro de Luna hacia 1434 como casa fuerte y pabellón de caza. La torre del homenaje recuperó sus almenas en 2009. Dentro hay un patio y se puede subir a lo alto.', opts: [['Vale', () => g.closeDlg()]] })); }
  } });

  // ---------- la hiedra del portón y el patio ----------
  obrador.pon({ id: 'patio', n: '', x: C.x, z: C.z, yaw: 0, y: () => g.hgt(C.x, C.z), r: 1, lejos: 170, haz(k) {
    const pie = (x, z) => { const [a, b] = k.W(x, z); return g.hgt(a, b) - k.Y0; }, m = k.mol(''), BA = ['#a5673f', '#94573a', '#b57a4e'];
    for (let i = 0; i < (chico ? 20 : 42); i++) { const n = i % 2 ? 1 : 0, u = az(i * 1.7), h = az(i * 2.9) * 4.6; const [x, z] = n ? [25.4 + az(i) * .5, 3.4 + u * 6] : [25.9 + az(i) * .5, -6.2 - u * 3.4]; mata(m, x, pie(x, z) + h * (1 - u * .55) - .3, z, .4 + az(i * 5) * .25, i); }
    const tinaja = (x, z, e, t) => { const h = pie(x, z), c = BA[Math.floor(az(x + z) * 3)]; if (t) { m.pon(new T.CylinderGeometry(.55 * e, .85 * e, 1.5 * e, 14).rotateZ(Math.PI / 2), c, x, h + .72 * e, z, t); m.pon(new T.CylinderGeometry(.62 * e, .62 * e, .12, 14).rotateZ(Math.PI / 2), '#7a452c', x - .78 * e * Math.cos(t), h + .72 * e, z + .78 * e * Math.sin(t), t); } else m.tubo(x, h, z, .38 * e, .85 * e, .95 * e, c, 0, 0, 0, 14).tubo(x, h + .95 * e, z, .85 * e, .5 * e, .8 * e, c, 0, 0, 0, 14).tubo(x, h + 1.75 * e, z, .56 * e, .56 * e, .12, '#7a452c', 0, 0, 0, 14).tubo(x, h + 1.8 * e, z, .44 * e, .44 * e, .08, '#1b1512', 0, 0, 0, 12); k.muro(x, z, 1.5 * e, 1.5 * e, h + 1.7 * e); };
    tinaja(9.3, 8.4, 1.1); tinaja(9.2, 11.2, 1, .5); tinaja(8.6, 13.4, .95, -.6); tinaja(6, 13.6, 1.1); tinaja(-8.4, 13.6, .9);
    { const [x, z] = [2.6, 6.8], h = pie(x, z); m.tubo(x, h - .1, z, 1.7, 1.7, .62, '#9c5a3c', 0, 0, 0, 18).tubo(x, h + .5, z, 1.78, 1.78, .1, '#b06a48', 0, 0, 0, 18).tubo(x, h + .58, z, 1.5, 1.5, .05, '#4a3a2a', 0, 0, 0, 16); for (let i = 0; i < 7; i++) mata(m, x + Math.sin(i * .9) * .95, h + .5, z + Math.cos(i * .9) * .95, .3 + az(i) * .16, i); k.muro(x, z, 2.9, 2.9, h + .55); k.arbol(x, z, 8, false, h + .5); }
    k.arbol(-5.6, -1.6, 6.5, false, pie(-5.6, -1.6)); for (let i = 0; i < 9; i++) { const a = i * .698; m.pon(new T.DodecahedronGeometry(.3 + az(i) * .12, 0), GR[i % 4], -1.6 + Math.cos(a) * .85, pie(-1.6, 11.5) + .18, 11.5 + Math.sin(a) * .85); }
  } });
}
