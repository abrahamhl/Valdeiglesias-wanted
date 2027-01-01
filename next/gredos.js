// El circo de la Laguna Grande de Gredos, con su relieve de verdad (IGN, 25 m), al otro lado de la cueva del monasterio de Guisando.
// Está en una esquina del mapa donde no hay nada más (x > 20.000): solo se dibuja estando allí.
import { AGUA, LAGO, altura, cabra, leeCirco, prepara, premioRayo } from './leyendas.js';
import { Molde, material } from './molde.js';
const T = globalThis.window?.THREE, R = Math.random, X0 = 22000, Z0 = -2200, W = (i, j) => [X0 + i * 25, Z0 + j * 25], [CX, CZ] = W(162, 99), RADIO = 640;

export function creaGredos(g, op, { obrador, botin, prog, cuentos }) {
  if (!g.COM) return { on: false, antes() {} };
  const p = g.player, S = g.S, antesL = g.COM.lejos; let C = null, G = null, agua = null, pidiendo = null, J = null, cab = null, bx = 0, bz = 0, t = 0, vuelta = [0, 0], aro = null, rayo = null, tr = 0; const H = (x, z) => (C ? altura(C, x - X0, z - Z0) : 0);
  g.COM.lejos = (x, z) => (x > 20000 ? H(x, z) : antesL ? antesL(x, z) : 0); const aqui = () => p.x > 20000;
  const carga = () => pidiendo ??= fetch('next/comarca/gredos.bin').then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => { C = prepara(leeCirco(b)); return C; }).catch((e) => { pidiendo = null; throw e; });
  const enAgua = (x, z) => { const i = (x - X0) / 25, j = (z - Z0) / 25; return i > LAGO.i0 && i < LAGO.i1 && j > LAGO.j0 - 1 && j < LAGO.j1 && H(x, z) < AGUA - .25; };

  // ---------- el paisaje ----------
  function terreno() {
    const N = C.nx, M = C.nz, c = new T.Color(), a = new T.Color(), no = new T.Vector3(), m = material('tierra'), B = 28; const pt = (i, j) => C.h[j * N + i];
    for (let J0 = 0; J0 < M - 1; J0 += B) for (let I0 = 0; I0 < N - 1; I0 += B) {
      const ci = I0 + B / 2 - 162, cj = J0 + B / 2 - 99, d = Math.hypot(ci, cj) * 25; if (d > 3300) continue; const tl = d < 560 ? 9.7 : 43, s = d < 1150 ? 1 : op.directo ? 4 : 2, V = [], U = [], K = [], NN = [], I = [], I1 = Math.min(N - 1, I0 + B), J1 = Math.min(M - 1, J0 + B), A = []; for (let i = I0; i < I1; i += s) A.push(i); A.push(I1); const D = []; for (let j = J0; j < J1; j += s) D.push(j); D.push(J1);
      for (const j of D) for (const i of A) { const y = pt(i, j), sx = (pt(Math.max(0, i - 1), j) - pt(Math.min(N - 1, i + 1), j)) / 50, sz = (pt(i, Math.max(0, j - 1)) - pt(i, Math.min(M - 1, j + 1))) / 50; no.set(sx, 1, sz).normalize(); V.push(X0 + i * 25 - CX, y, Z0 + j * 25 - CZ); U.push((i * .83 + j * .56) * 25 / tl, (j * .83 - i * .56) * 25 / tl); NN.push(no.x, no.y, no.z);
        const e = 1 - no.y, r = Math.abs(Math.sin(i * 12.99 + j * 78.2) * 43758.5) % 1; const f = .5 + .5 * Math.sin(i * .31 + Math.sin(j * .23) * 2) * Math.cos(j * .27 + i * .11); c.set('#6c6f55').lerp(a.set('#8f8768'), r * .5 + f * .4); c.lerp(a.set('#a5a29c'), Math.min(1, Math.max(0, f * .55 - .12 + (e - .05) * 8 + (y > 160 ? (y - 160) / 260 : 0)))); if (y > 330 && e < .34) c.lerp(a.set('#eef2f6'), Math.min(1, (y - 330) / 90) * (.55 + r * .45)); if (y < AGUA + 1.5) c.lerp(a.set('#6f6a5a'), .6); c.multiplyScalar(.84 + r * .24); K.push(c.r, c.g, c.b); }
      const w = A.length; for (let y = 0; y < D.length - 1; y++) for (let x = 0; x < w - 1; x++) { const k = y * w + x; I.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
      const Q = new T.BufferGeometry(); Q.setAttribute('position', new T.Float32BufferAttribute(V, 3)); Q.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); Q.setAttribute('color', new T.Float32BufferAttribute(K, 3)); Q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); Q.setIndex(I); const o = new T.Mesh(Q, m); o.receiveShadow = s === 1; o.userData.nxP = true; o.name = 'gredos'; G.add(o);
    }
  }
  function obra() {
    G = new T.Group(); G.position.set(CX, 0, CZ); G.name = 'gredos'; terreno();
    { const A = new T.PlaneGeometry((LAGO.i1 - LAGO.i0) * 25, (LAGO.j1 - LAGO.j0 + 1) * 25, 24, 34).rotateX(-Math.PI / 2); A.translate(((LAGO.i0 + LAGO.i1) / 2 - 162) * 25, AGUA, ((LAGO.j0 + LAGO.j1 - 1) / 2 - 99) * 25); agua = new T.Mesh(A, new T.MeshPhongMaterial({ color: '#1c4658', specular: '#bcd6e2', shininess: 90, transparent: true, opacity: .9 })); agua.userData.nxP = true; G.add(agua); }
    const roca = new Molde(); roca.pon(new T.DodecahedronGeometry(1, 0), '#b3afa8', 0, .25, 0, .4, .6).pon(new T.DodecahedronGeometry(.62, 0), '#9d9a93', .95, .05, .3, 1.2, .3); const n = op.directo ? 320 : 1100, im = new T.InstancedMesh(roca.hecho(), material(''), n), o = new T.Object3D(); let k = 0; const az = (i, j) => { const v = Math.sin(i * 91.7 + j * 47.3) * 24634.6; return v - Math.floor(v); };
    for (let i = 0; i < n * 6 && k < n; i++) { const a = az(i, 1) * 6.283, r = 60 + Math.sqrt(az(i, 2)) * 640, x = CX + Math.sin(a) * r, z = CZ + Math.cos(a) * r, y = H(x, z), e = .5 + az(i, 3) ** 3 * 3.4; if (enAgua(x, z) || Math.hypot(x - bx, z - bz) < 34) continue; o.position.set(x - CX, y, z - CZ); o.rotation.set(0, az(i, 4) * 6, 0); o.scale.set(e, e * (.7 + az(i, 5) * .6), e); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); if (e > .9) g.addCirc(x, z, e * .95, y + e); }
    im.count = k; im.castShadow = !op.directo; im.receiveShadow = true; im.userData.nxP = true; im.computeBoundingSphere(); G.add(im);
    const mata = new Molde(); for (let i = 0; i < 7; i++) mata.tubo(Math.sin(i * 2.4) * .16, 0, Math.cos(i * 2.4) * .16, .03, .005, .5 + (i % 3) * .12, i % 2 ? '#8f8658' : '#72744a', Math.sin(i) * .4, 0, Math.cos(i * 2) * .4, 4); const nm = op.directo ? 600 : 3000, ma = new T.InstancedMesh(mata.hecho(), material(''), nm); k = 0; for (let i = 0; i < nm * 3 && k < nm; i++) { const a = az(i, 6) * 6.283, r = Math.sqrt(az(i, 7)) * 260, x = bx + Math.sin(a) * r, z = bz + Math.cos(a) * r, y = H(x, z); if (enAgua(x, z) || Math.abs(H(x + 3, z) - y) > 1.6) continue; const e = .8 + az(i, 8); o.position.set(x - CX, y - .03, z - CZ); o.rotation.set(0, i, 0); o.scale.setScalar(e); o.updateMatrix(); ma.setMatrixAt(k++, o.matrix); } ma.count = k; ma.userData.nxP = true; ma.computeBoundingSphere(); G.add(ma);
    g.scene.add(G); rebano(); refugio();
  }
  /** Cabras monteses: pastan, y si te acercas trepan. */
  function rebano() { const m = new Molde(); hazCabra(m); const n = op.directo ? 7 : 12; cab = { im: new T.InstancedMesh(m.hecho(), material(''), n), L: [] }; cab.im.frustumCulled = false; cab.im.userData.nxP = true; cab.im.castShadow = !op.directo; for (let i = 0; i < n; i++) cab.L.push({ x: bx - 34 - (i % 4) * 5, z: bz + 44 + (i >> 2) * 6, vx: 0, vz: 0, a: i, f: i }); g.scene.add(cab.im); }
  const O = T && new T.Object3D();
  function refugio() {
    obrador.pon({ id: 'laguna', n: 'Laguna Grande de Gredos', x: bx, z: bz, yaw: 0, r: 26, lejos: 700, haz(k) {
      const m = k.mol(''), gr = k.mol('granito'), y = (x, z) => { const [a, b] = k.W(x, z); return H(a, b) - k.Y0; };
      { const [x, z] = [0, -14], h = y(x, z); for (let i = 0; i < 26; i++) { const a = i / 25 * Math.PI, r = 4.2 + (i % 3) * .5; k.mol('revoco').pon(new T.DodecahedronGeometry(1.25 + (i % 4) * .28, 0), i % 2 ? '#8d897f' : '#a29d92', x + Math.cos(a) * r, h + Math.sin(a) * r * .95, z - (i % 2) * .8, i, i * .6); } m.caja(x, h, z - 1.2, 7, 4.2, .4, '#050607'); k.muro(x, z - 1, 7, 1.4, 4.2); k.puerta(x, z + 1.4, 3, 'Volver por la cueva a Guisando', 'CUEVA', () => vuelve()); }
      { const [x, z] = [15, -6], h = y(x, z); gr.caja(x, h - 1.4, z, 8, 4.2, 5.4, '#9a958b'); for (const s of [-1, 1]) m.caja(x, h + 3.35, z + s * 1.45, 8.8, .22, 3.5, '#5b4a3c', 0, s * .5); gr.caja(x, h + 2.8, z, 7.9, 1.1, 1.8, '#8d887e'); m.caja(x - 1.5, h, z + 2.73, 1.1, 2.1, .08, '#5a3c22').caja(x + 1.8, h + 1, z + 2.73, 1.1, .9, .06, '#1d252b').caja(x + 1.8, h + 1.9, z + 2.76, 1.4, .14, .14, '#5a3c22'); k.muro(x, z, 8, 5.4, 3.6); gr.caja(x + 2.8, h + 3.6, z - .6, .8, 1.6, .8, '#837e74'); k.halo(x - 1.5, h + .05, z + 4, 2.2, '#ffb35c'); k.mol('luz').caja(x + 1.8, h + 1.05, z + 2.77, 1, .8, .02, '#ffcf87');
        k.persona(x - 3.2, z + 4.2, .3, 'Hablar', ['#a3261c', '#c98e68', '#2b2f36', '#d8d4c8'], h); k.puerta(x - 3.2, z + 5.2, 2.6, 'Hablar con quien guarda el refugio', 'HABLAR', guarda); }
      k.cartel('LAGUNA GRANDE', -7, y(-7, -4) + 1.5, -4, 3.4, '#5a3c22', '#fff4dc', .2, true); for (const s of [-1.5, 1.5]) m.caja(-7 + s, y(-7, -4) - .3, -4, .14, 2.6, .14, '#4b3320'); k.puerta(-7, -2.6, 2.4, 'Leer la historia de la laguna', 'LEER', () => cuentos('laguna'));
    } });
  }
  // ---------- la tormenta ----------
  function guarda() { const n = prog.nx().gui ??= {}, d = S.dayN || 0; g.openDialog({ name: 'Quien guarda el refugio', text: J ? '¡Corre, no te quedes quieto!' : n.toro === 2 ? 'Uno de piedra, dices. Hay uno al sur, en la orilla. Creía que era una roca con mala cara.' : 'Cuando la laguna se enfada caen rayos y sueltan unas piedras que valen lo suyo. Seis he llegado a contar. ¿Te atreves?', opts: [['Llamar a la tormenta', () => { g.closeDlg(); empieza(); }], ['¿Qué se cuenta de la laguna?', () => cuentos('laguna')], ['Hasta luego', () => g.closeDlg()]] }); void d; }
  function sitioRayo(i) { for (let n = 0; n < 40; n++) { const a = i * 1.047 + (R() - .5) * .7, r = 40 + R() * 150, x = bx + Math.sin(a) * r, z = bz + Math.cos(a) * r; if (!enAgua(x, z) && Math.abs(H(x + 4, z) - H(x - 4, z)) < 5 && Math.abs(H(x, z + 4) - H(x, z - 4)) < 5) return { x, z, y: H(x, z) }; } return null; }
  function empieza() {
    if (J) return; J = { t: 95, n: 0, P: [], A: [], s: 2 }; for (let i = 0; i < 6; i++) { const q = sitioRayo(i); if (q) J.P.push(q); } J.tot = J.P.length; if (!aro) { aro = new T.InstancedMesh(new T.RingGeometry(.86, 1, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: .9, depthWrite: false, side: 2, fog: false }), 8); aro.frustumCulled = false; aro.userData.nxP = true; const m = new Molde(); let x = 0, z = 0; for (let i = 0; i < 9; i++) { const a = (R() - .5) * 5, b = (R() - .5) * 5; m.barra([x, i * 9, z], [a, i * 9 + 9, b], .22, '#ffffff', 5); x = a; z = b; } rayo = new T.Mesh(m.hecho(), new T.MeshBasicMaterial({ color: '#dfeaff', fog: false })); rayo.visible = false; const q = new Molde(); for (const [a, b, h, r] of [[0, 0, 1.2, .3], [.3, .15, .8, -.4], [-.25, .2, .9, .5]]) q.tubo(a, 0, b, .17, .03, h, '#9fd8ff', r, 0, r, 6); J.g = q.hecho(); api.pie = new T.InstancedMesh(J.g, obrador.LUZ, 6); api.pie.frustumCulled = false; api.pie.userData.nxP = true; g.scene.add(aro, rayo, api.pie); }
    g.banner('LA TORMENTA', `Recoge las ${J.tot} piedras de rayo. Si ves un aro en el suelo, sal de él`, 4);
  }
  function acaba(bien) {
    const n = J.n; J = null; aro.count = 0; api.pie.count = 0; rayo.visible = false; const d = S.dayN || 0; if (!n || !bien) { g.banner('SE ACABÓ LA TORMENTA', bien ? 'Otra vez será' : 'Te ha pillado un rayo', 3); return; }
    const q = { id: `rayo:${d}`, x: bx + 6, z: bz + 2, y: H(bx + 6, bz + 2), a: 0, u: R(), min: premioRayo(n) }; const i = botin.fijos.findIndex((o) => o.id === q.id); if (botin.est().ab.includes(q.id)) { const e = n * 90; S.money += e; g.updMoney(); g.banner(`${n} PIEDRAS`, `El cofre de hoy ya te lo llevaste: +${e} €`, 3.4); } else { if (i >= 0) botin.fijos.splice(i, 1); botin.fijos.push(q); g.banner(`${n} ${n > 1 ? 'PIEDRAS' : 'PIEDRA'} DE RAYO`, 'Tu cofre está delante de la cueva', 4); } prog.da(n * 12, 'tormenta'); g.save();
  }
  function tormenta(dt) {
    const a = Math.ceil(J.t); J.t -= dt; if (S.over > 0 || S.hp <= 0) return acaba(false); if (Math.ceil(J.t) !== a) g.hint(`Piedras ${J.n} de ${J.tot} · quedan ${Math.max(0, a - 1)} s`, 1.2); if (J.t <= 0 || J.n >= J.tot) return acaba(true);
    if ((J.s -= dt) <= 0 && J.A.length < 8) { J.s = Math.max(.45, 1.5 - J.n * .17) * (.7 + R() * .6); const cerca = R() < .72, x = p.x + (cerca ? (p.vx || 0) * 1.1 + (R() - .5) * 7 : (R() - .5) * 60), z = p.z + (cerca ? (p.vz || 0) * 1.1 + (R() - .5) * 7 : (R() - .5) * 60); J.A.push({ x, z, y: H(x, z), t: 1.5 }); }
    let k = 0; for (let i = J.A.length - 1; i >= 0; i--) { const q = J.A[i]; q.t -= dt; if (q.t <= 0) { J.A.splice(i, 1); rayo.position.set(q.x, q.y, q.z); rayo.rotation.y = R() * 6; rayo.visible = true; tr = .16; const d = Math.hypot(q.x - p.x, q.z - p.z); g.beep(70, .5, 'sawtooth', Math.max(.05, .4 - d / 160)); g.sacude(Math.max(.05, .5 - d / 60)); g.puff(g.sparkMat, q.x, q.y + .4, q.z, 9, { s0: .1, s1: .03, vy0: 2, vy1: 7, life: .6, spread: 5 }); if (d < 4) { S.hp -= 24; g.hint('¡Te ha dado! Sal del aro en cuanto lo veas', 1.6); p.vx = (p.x - q.x) * 3; p.vz = (p.z - q.z) * 3; } continue; } O.position.set(q.x, q.y + .35, q.z); O.rotation.set(0, 0, 0); O.scale.setScalar(4 * (.35 + .65 * (1 - q.t / 1.5))); O.updateMatrix(); aro.setMatrixAt(k++, O.matrix); }
    aro.count = k; aro.instanceMatrix.needsUpdate = true; if ((tr -= dt) <= 0) rayo.visible = false;
    k = 0; for (let i = J.P.length - 1; i >= 0; i--) { const q = J.P[i]; if (Math.hypot(q.x - p.x, q.z - p.z) < 1.9) { J.P.splice(i, 1); J.n++; g.uiSnd('pickup'); g.beep(520 + J.n * 90, .12, 'triangle', .16); continue; } O.position.set(q.x, q.y + .1 + Math.sin(J.t * 3 + i) * .1, q.z); O.rotation.set(0, J.t, 0); O.scale.setScalar(1.25); O.updateMatrix(); api.pie.setMatrixAt(k++, O.matrix); } api.pie.count = k; api.pie.instanceMatrix.needsUpdate = true;
  }
  // ---------- ir y volver ----------
  async function llega() {
    if (S.mission) return g.hint('Acaba antes la misión que tienes a medias', 2.4); vuelta = [p.x, p.z]; g.fade(); try { await carga(); } catch { return g.hint('La cueva está inundada: sin conexión no se puede cruzar', 3); }
    if (p.car) { p.car.vx = p.car.vz = 0; g.enterExit(); } if (!bx) [bx, bz] = W(160.2, 89.5); if (!G) obra(); G.visible = true; pon(bx, bz - 8, 0); const n = prog.nx().gui ??= {}; if (!n.lag) { n.lag = 1; prog.da(60, 'explorar'); } g.banner('LAGUNA GRANDE DE GREDOS', 'Era verdad: la cueva no se acababa', 4.5); g.POI.laguna = { id: 'laguna', x: bx, z: bz, name: 'Laguna Grande de Gredos', kind: 'nx' }; g.save(); return true;
  }
  function pon(x, z, yaw) { p.x = x; p.z = z; p.vx = p.vz = 0; p.y = g.hgt(x, z); p.yaw = g.camS.yaw = yaw; g.camS.tx = undefined; }
  function vuelve() { if (J) acaba(false); g.fade(); const q = api.boca ?? vuelta; pon(q[0], q[1], 0); if (G) G.visible = false; if (cab) cab.im.visible = false; delete g.POI.laguna; }
  const api = {
    on: true, llega, vuelve, empieza, H, enAgua, boca: null, get aqui() { return aqui(); }, get base() { return [bx, bz]; }, get juego() { return J; }, carga, pie: null, W, get cabras() { return cab?.L; },
    antes(dt) {
      if (!aqui()) { if (G?.visible && !g.cine) { G.visible = false; if (cab) cab.im.visible = false; } return; } if (!G) { if (!pidiendo) { const q = api.boca; if (q) pon(q[0], q[1], 0); } return; }
      G.visible = true; cab.im.visible = true; if (!(dt > 0)) return; t += dt; { const d = Math.hypot(p.x - CX, p.z - CZ); if (d > RADIO) { p.x = CX + (p.x - CX) * RADIO / d; p.z = CZ + (p.z - CZ) * RADIO / d; if ((t % 4) < dt) g.hint('Más arriba solo hay roca y viento', 2); } if (enAgua(p.x, p.z)) { p.x = api.ux ?? p.x; p.z = api.uz ?? p.z; p.vx = p.vz = 0; if ((t % 3) < dt) g.hint('Está helada. Y dicen que hace olvidar', 2); } else { api.ux = p.x; api.uz = p.z; } }
      agua.position.y = Math.sin(t * .7) * .04; if (J) tormenta(dt); else if (tr > 0 && (tr -= dt) <= 0) rayo.visible = false;
      cab.L.forEach((o, i) => { const x0 = o.x, z0 = o.z, v = cabra(o, cab.L, p, dt, 1.2); if (H(o.x, o.z) < AGUA + .9 && H(o.x, o.z) < H(x0, z0)) { o.x = x0; o.z = z0; const q = o.vx; o.vx = o.vz * .6; o.vz = -q * .6; } if (v < .3 && R() < dt * .2) o.a += (R() - .5) * 2; ponCabra(cab.im, i, o, v, H(o.x, o.z), t); }); cab.im.instanceMatrix.needsUpdate = true;
    },
  };
  return api;
}
/** Una cabra: cuerpo, cuello, cuernos hacia atrás y barba. */
export function hazCabra(m, col = '#8a6f52') { m.caja(0, .55, 0, .34, .42, .95, col).caja(0, .5, -.02, .3, .1, .8, '#d8cbb4').caja(0, .85, .5, .2, .42, .24, col, 0, .5).caja(0, 1.12, .7, .18, .2, .38, col, 0, .25).caja(0, 1.02, .82, .07, .16, .06, '#3a2c20').caja(0, .85, -.5, .1, .16, .1, '#4a3826'); for (const s of [-1, 1]) { m.barra([s * .06, 1.28, .62], [s * .13, 1.55, .42], .035, '#3a332b', 5).barra([s * .13, 1.55, .42], [s * .2, 1.52, .14], .026, '#3a332b', 5); for (const z of [-.36, .34]) m.caja(s * .12, 0, z, .09, .58, .1, '#4a3826'); } }
const oC = T && new T.Object3D();
export function ponCabra(im, i, o, v, y, t) { if (v > .4) { const a = Math.atan2(o.vx, o.vz); o.a += Math.atan2(Math.sin(a - o.a), Math.cos(a - o.a)) * .16; } o.f = (o.f || 0) + v * .055; oC.position.set(o.x, y + (v > .4 ? Math.abs(Math.sin(o.f * 3)) * .16 : 0), o.z); oC.rotation.set(v > .4 ? Math.sin(o.f * 6) * .1 : Math.sin(t * .4 + i) > .3 ? .12 : 0, o.a, 0, 'YXZ'); oC.scale.setScalar(.95 + (i % 3) * .1); oC.updateMatrix(); im.setMatrixAt(i, oC.matrix); }
