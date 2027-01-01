// El Camino del Oso y las Cabreras: la osa que da nombre al camino, las cabras de los riscos y las buitreras. El camino, los cerros y los
// buitres son de verdad (CREDITOS.md); la osa y su historia son del juego: aquí ya no quedan osos.
import { Molde } from './molde.js';
import { hazCabra, ponCabra } from './gredos.js';
import { cabra } from './leyendas.js';
import { dado } from './dado.js';
import { canto, granito } from './granito.js';
const T = globalThis.window?.THREE, R = Math.random, TAU = Math.PI * 2, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const GUARDA = [5765, -2752], COLMENAS = [5362, -3915], OSERA = [5859, -3713], REBANO = [5996, -3092], NIDOS = [[5740, -3700], [5782, -3098], [6356, -3336]];
/** Dónde pueden dar vueltas los buitres: cada día, en uno. */
export const CARRONA = [[5993, -3094], [5367, -3912], [5846, -3728], [6512, -2742], [2850, -4240], [5246, -3700], [4810, -4300]];
/** Qué hace la osa. o: { e: lo que hacía, t: segundos con ello, amiga }; q: { d: metros a ti, v: a qué velocidad vas, coche, miel: metros al tarro }. */
export function animo(o, q) {
  if (q.miel < 60) return 'come'; if (q.coche && q.d < 40) return 'huye'; if (o.amiga || o.calma > 0) return q.d < 9 ? 'mira' : 'ronda';
  if (o.e === 'embiste') return o.t > 6 || q.d > 60 ? 'ronda' : 'embiste'; if (o.e === 'huye' && o.t < 5) return 'huye';
  if (o.e === 'avisa') { if (q.d < 7 || (q.v > 4.4 && o.t > .9 && q.d < 26)) return 'embiste'; if (o.t > 4 && q.d < 15) return 'embiste'; return q.d > 27 ? 'ronda' : 'avisa'; }
  if (q.d < 20 || (q.v > 4.4 && q.d < 32)) return 'avisa'; return q.d < 48 ? 'mira' : 'ronda';
}
/** Huellas cada `paso` metros por un camino [x, z, x, z…]: [x, z, hacia dónde]. */
export function huellas(p, paso = 3) { const L = []; let s = 0; for (let i = 0; i + 3 < p.length; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = Math.hypot(dx, dz); if (l < .01) continue; for (; s < l; s += paso) { const k = L.length % 2 ? .28 : -.28; L.push([p[i] + dx * s / l + dz / l * k, p[i + 1] + dz * s / l - dx / l * k, Math.atan2(dx, dz)]); } s -= l; } return L; }

export function creaCabreras(g, op, { comarca, obrador: O, prog, guion: G, botin, altura }) {
  const p = g.player, S = g.S, poco = op.nivel === 'minimo', LEJ = op.directo ? 150 : 260; if (!comarca.on) return { on: false, antes() {}, tapa: () => false };
  const est = () => { const n = prog.nx(); const q = n.oso && typeof n.oso === 'object' ? n.oso : (n.oso = {}); q.c ??= 0; q.miel ??= 0; return q; }, H = (x, z) => g.hgt(x, z), dlg = (name, text, opts = []) => g.openDialog({ name, text, opts: [...opts, ['Hasta luego', () => g.closeDlg()]] });
  const camino = comarca.C.pistas.find((q) => q[1] === 'Camino del Oso')?.[2] ?? []; let t = 0, tL = 0;
  const poi = (id, name, [x, z]) => { g.POI[id] = { id, name, x, z, kind: 'nx' }; }; poi('oso', 'Camino del Oso', GUARDA); poi('cabreras', 'Las Cabreras', REBANO); poi('osera', 'La osera', OSERA); poi('colmenas', 'Las colmenas', COLMENAS); poi('buitrera', 'La buitrera', NIDOS[1]);

  const roca = (k, m) => { const o = new T.Mesh(m.hecho(), granito(op)); o.castShadow = o.receiveShadow = !op.directo; o.userData.nxP = true; k.g.add(o); };
  // ---------- sitios ----------
  O.pon({ id: 'oso', n: 'Camino del Oso', x: GUARDA[0], z: GUARDA[1], yaw: Math.PI, r: 13, lejos: 420, haz(k) {
    const m = k.mol(''), gr = k.mol('granito'), MA = '#6b4a2c', M2 = '#4a3220'; k.mol('tierra').caja(0, -.6, 0, 22, .66, 17, '#a08a63');
    k.caja('granito', -3, -1, -3.4, 7.4, 3.9, 5, '#a59b8b'); for (let i = 0; i < 26; i++) gr.caja(-6.4 + (i * 1.37 % 6.8), .2 + (i * .61 % 2.4), -.86, .7 + i % 3 * .2, .34, .1, i % 2 ? '#b8ad9a' : '#8f877a'); for (const s of [-1, 1]) k.mol('tejado').caja(-3, 3.3, -3.4 + s * 1.5, 8.2, .16, 3.5, '#8a4a30', 0, s * .5); { const t = new T.Shape(); t.moveTo(-2.5, 0); t.lineTo(2.5, 0); t.lineTo(0, 1.32); gr.pon(new T.ExtrudeGeometry(t, { depth: 7.3, bevelEnabled: false }).translate(0, 0, -3.65).rotateY(Math.PI / 2), '#a59b8b', -3, 2.88, -3.4); } gr.caja(-5.4, 3, -4.2, .8, 2, .8, '#8f877a');
    m.caja(-3, 0, -.82, 1.1, 2.1, .1, M2).caja(-5.3, 1.1, -.82, 1, .8, .08, '#2b3a40').caja(-.9, 1.1, -.82, 1, .8, .08, '#2b3a40'); k.caja('', -5.4, 0, .1, 1.7, .45, .5, MA);
    for (const x of [2.2, 6.4]) k.tubo('', x, 0, -1.4, .11, .11, 2.7, M2, 7); k.mol('').caja(4.3, 1, -1.4, 4.2, 1.5, .1, MA).caja(4.3, 2.75, -1.35, 4.9, .1, .8, M2, 0, .15); k.cartel('CAMINO DEL OSO', 4.3, 2.12, -1.33, 3.7, '#3f4a2a', '#f3e6c4'); k.cartel('A LAS CABRERAS  ·  BUITRERAS', 4.3, 1.42, -1.33, 2.9, '#e9dfc6', '#2a241a');
    // la huella de granito, para la foto
    gr.tubo(7.4, 0, 4.2, 1.5, 1.35, .5, '#9d9488', 0, 0, 0, 14).pon(new T.SphereGeometry(.55, 10, 6).scale(1.15, .22, .85), '#5e574d', 7.4, .5, 4.5); for (let i = 0; i < 5; i++) gr.pon(new T.SphereGeometry(.17, 8, 5).scale(1, .5, 1.25), '#5e574d', 6.72 + i * .34, .5, 3.72 - Math.sin(i / 4 * Math.PI) * .2); k.muro(7.4, 4.2, 2.6, 2.6, .5);
    for (const [x, z, h, b] of [[-9, -6, 9, true], [9, -6, 8, true], [-9.4, 3, 6, false]]) k.arbol(x, z, h, b);
    k.persona(-.4, 1.4, .3, 'Hablar', ['#4e5f35', '#c98e68', '#3b4030', '#2a1d14'], 0, { mujer: true, gorra: true }); k.puerta(-.4, 2.2, 2.6, 'Hablar con Quiteria, agente forestal', 'QUITERIA', quiteria);
  } });
  O.pon({ id: 'colmenas', n: 'Las colmenas', x: COLMENAS[0], z: COLMENAS[1], yaw: .6, r: 9, lejos: 260, haz(k) {
    const m = k.mol(''); for (let i = 0; i < 8; i++) { const x = -5 + (i % 4) * 3.2, z = i < 4 ? -2 : 2; k.caja('', x, .3, z, .62, .75, .7, ['#e8e2d0', '#7fa3b8', '#d9b24a', '#9ab07a'][i % 4]); m.caja(x, 1.05, z, .7, .1, .78, '#8d9499').caja(x, .34, z + .36, .4, .05, .06, '#1d1a14'); for (const a of [-.22, .22]) m.caja(x + a, 0, z, .08, .3, .6, '#6b4a2c'); }
    k.puerta(-.2, 0, 3, 'Coger miel. Despacio, que no se enfaden', 'MIEL', miel); k.suelto(new Molde().bola(0, 0, 0, .035, '#2a1d08', 1, 4).bola(.5, .4, .3, .035, '#e0a020', 1, 4).bola(-.6, .2, .5, .035, '#2a1d08', 1, 4).bola(.2, .7, -.6, .035, '#e0a020', 1, 4).bola(-.4, .9, -.2, .035, '#2a1d08', 1, 4), '', 0, 1.2, 0, (o, dt, q) => { o.position.set(Math.sin(q * 1.7) * 3, 1.2 + Math.sin(q * 3.1) * .3, Math.cos(q * 1.3) * 2); o.rotation.y = q * 3; });
  } });
  O.pon({ id: 'osera', n: 'La osera', x: OSERA[0], z: OSERA[1], yaw: 2.4, r: 12, lejos: 380, haz(k) {
    const gr = new Molde(), dt = poco ? 1 : op.directo ? 2 : 4; [[-3.4, -4, 2.8], [3.2, -4.4, 3.1], [0, -7, 3.6], [-5.6, -1.6, 1.6], [5.4, -1.8, 1.7]].forEach(([x, z, r], i) => { gr.pon(canto(r * 1.1, r * .95, r, i * 7 + 3, dt, false), '#ffffff', x, r * .45, z, i * 1.7); k.muro(x, z, r * 1.5, r * 1.5, r * 1.2, i * .5); }); gr.pon(canto(5.1, 1.3, 3.7, 41, dt, false), '#ffffff', 0, 4.5, -4.6, .3); roca(k, gr); k.mol('').pon(new T.CircleGeometry(1.6, 12), '#0b0907', 0, 1.5, -3.5); k.mol('tierra').tubo(0, .02, -1.2, 2.6, 2.4, .1, '#7d6844', 0, 0, 0, 12); for (let i = 0; i < 5; i++) k.mol('').barra([-1.6 + i * .8, .12, -.4 + i % 2], [-1.2 + i * .8, .16, .1 + i % 3 * .3], .05, '#e6dcc4', 5);
  } });

  // ---------- la osa ----------
  const PELO = '#5a3b22', PEL2 = '#6f4a2c', NEG = '#241710'; let osa = null, cria = null;
  const elip = (m, x, y, z, a, b, c, col, rx = 0) => m.pon(new T.SphereGeometry(1, poco ? 8 : 12, poco ? 6 : 9).scale(a, b, c), col, x, y, z, 0, rx);
  /** Cuerpo y cabeza en una malla; las cuatro patas, aparte, para que ande. */
  function haceOso(e) {
    const m = new Molde(); elip(m, 0, 1, -.1, .56, .55, .95, PELO); elip(m, 0, 1.22, .5, .47, .47, .52, PEL2); elip(m, 0, .98, -.78, .5, .52, .5, PELO); elip(m, 0, 1.3, .98, .33, .32, .42, PELO); elip(m, 0, 1.4, 1.32, .29, .28, .3, PEL2); elip(m, 0, 1.31, 1.6, .15, .13, .22, '#9a7650'); elip(m, 0, 1.38, 1.8, .07, .05, .05, NEG); for (const s of [-1, 1]) { elip(m, s * .22, 1.67, 1.22, .1, .11, .06, PELO); elip(m, s * .12, 1.47, 1.56, .035, .04, .03, NEG); } elip(m, 0, 1.05, -1.25, .1, .1, .1, PELO);
    const o = new T.Group(), c = new T.Mesh(m.hecho(), g.matCar), pt = new Molde(); elip(pt, 0, -.32, 0, .19, .46, .21, PELO); elip(pt, 0, -.74, .08, .18, .11, .26, NEG); const GP = pt.hecho(), P = [[-.3, .82, .55], [.3, .82, .55], [-.3, .82, -.72], [.3, .82, -.72]].map((q) => { const l = new T.Mesh(GP, g.matCar); l.position.set(...q); return l; });
    for (const l of [c, ...P]) { l.userData.nxP = true; l.castShadow = !op.directo; o.add(l); } o.scale.setScalar(e); o.visible = false; o.userData.nxP = true; o.rotation.order = 'YXZ'; g.scene.add(o); return { g: o, P, x: OSERA[0], z: OSERA[1] + 4, yaw: 0, v: 0, f: 0, e: 'ronda', t: 0, pie: 0, dx: OSERA[0], dz: OSERA[1], golpe: 0 };
  }
  function mueve(o, dt, tx, tz, v) { const a = Math.atan2(tx - o.x, tz - o.z), d = Math.hypot(tx - o.x, tz - o.z); if (d < .6) v = 0; o.v += (v - o.v) * Math.min(1, dt * 3); if (d > .3) o.yaw += giro(a - o.yaw) * Math.min(1, dt * 4); const x = o.x + Math.sin(o.yaw) * o.v * dt, z = o.z + Math.cos(o.yaw) * o.v * dt; if (!comarca.enLago(x, z)) { o.x = x; o.z = z; } return d; }
  function posa(o, dt) { o.f += o.v * dt * 1.9; const y = H(o.x, o.z), s = o.g.scale.x, pen = Math.atan2(H(o.x + Math.sin(o.yaw) * s, o.z + Math.cos(o.yaw) * s) - H(o.x - Math.sin(o.yaw) * s, o.z - Math.cos(o.yaw) * s), 2 * s); o.g.position.set(o.x, y + o.pie * .9 * s, o.z); o.g.rotation.set(-pen * (1 - o.pie) - o.pie * 1.05, o.yaw, Math.sin(o.f * 2) * .03); const a = Math.min(.6, o.v * .16); o.P.forEach((l, i) => { l.rotation.x = Math.sin(o.f * 2 + (i === 0 || i === 3 ? 0 : Math.PI)) * a + (i > 1 ? o.pie * 1.05 : o.pie * .45); }); }
  const ruge = () => { g.beep(74, .55, 'sawtooth', .3); g.beep(58, .8, 'square', .16); };
  let tarro = null; const quitaTarro = () => { if (tarro) { g.scene.remove(tarro.o); tarro = null; } };
  function echaMiel() { const e = est(); if (!e.miel || tarro) return; e.miel--; const a = Math.atan2(osa.x - p.x, osa.z - p.z), x = p.x + Math.sin(a) * 3.4, z = p.z + Math.cos(a) * 3.4, o = new T.Mesh(new Molde().tubo(0, 0, 0, .2, .2, .36, '#d98f1a', 0, 0, 0, 10).tubo(0, .36, 0, .22, .22, .08, '#e8e2d0', 0, 0, 0, 10).hecho(), g.matCar); o.userData.nxP = true; o.position.set(x, H(x, z), z); g.scene.add(o); tarro = { o, x, z, t: 0 }; g.uiSnd('pickup'); g.hint('Miel de jara. Aléjate despacio y déjala comer', 2.6); g.save(); }
  const pMiel = { x: 0, z: 0, r: 0, label: 'Dejar un tarro de miel para la osa', short: 'MIEL', act: echaMiel }; g.DOORS.push(pMiel);
  function cambia(e) { osa.e = e; osa.t = 0; if (e === 'avisa') { ruge(); if (!osa.dicho || t - osa.dicho > 25) { osa.dicho = t; g.hint(est().miel ? 'Te avisa. No corras: déjale miel o vete andando hacia atrás' : 'Te avisa. No corras: vete andando, sin prisa', 3.4); } } else if (e === 'embiste') { ruge(); g.sacude(.4); g.hint('¡Carga! Quítate de en medio', 1.6); } }
  function anda(dt) {
    const o = osa, d = Math.hypot(o.x - p.x, o.z - p.z), c = p.car, v = c ? Math.hypot(c.vx, c.vz) : Math.hypot(p.vx, p.vz), mision = S.mission?.id === 'oso1'; o.t += dt; o.amiga = !!est().amiga; o.golpe -= dt; if (tarro && (tarro.t += dt) > 60) quitaTarro();
    const e = animo(o, { d, v, coche: !!c, miel: tarro ? Math.hypot(tarro.x - o.x, tarro.z - o.z) : 1e9 }); if (e !== o.e) cambia(e); o.pie += ((o.e === 'avisa' ? 1 : 0) - o.pie) * Math.min(1, dt * 3.4);
    // si es tu amiga, no le gustan los que te buscan las cosquillas
    if (o.amiga) { const m = g.brawlers.find((b) => b.st !== 'down' && b.evt && !b.room && Math.hypot(b.x - o.x, b.z - o.z) < 34); if (m) { if (mueve(o, dt, m.x, m.z, 9) < 2 && o.golpe < 0) { o.golpe = 1.1; ruge(); g.hitPerson(m, o.x, o.z, 60); } return posa(o, dt); } }
    if (o.e === 'come') { if (mueve(o, dt, tarro.x, tarro.z, 2.4) < 1.5) { o.v = 0; if ((o.come = (o.come || 0) + dt) > 7) { o.come = 0; quitaTarro(); const n = est(); n.veces = (n.veces || 0) + 1; if (!mision) { prog.da(20, 'osa'); g.hint(n.veces === 1 ? 'Se ha relamido y se ha sentado. Te mira distinto' : 'Se la ha comido entera. Hoy ya no quiere guerra', 3); } o.calma = 40; g.save(); } } }
    else if (o.e === 'embiste') { const m = mueve(o, dt, p.x, p.z, 9.4); if (m < 2.1 && o.golpe < 0 && !c) { o.golpe = 3; S.hp -= o.calma > 0 ? 8 : 32; const a = Math.atan2(p.x - o.x, p.z - o.z); p.vx += Math.sin(a) * 9; p.vz += Math.cos(a) * 9; g.sacude(1); g.uiSnd('hurt'); ruge(); o.t = 9; } }
    else if (o.e === 'huye') mueve(o, dt, o.x * 2 - p.x, o.z * 2 - p.z, 8); else if (o.e === 'mira' || o.e === 'avisa') { o.v *= Math.exp(-4 * dt); o.yaw += giro(Math.atan2(p.x - o.x, p.z - o.z) - o.yaw) * Math.min(1, dt * 3); }
    else if (mueve(o, dt, o.dx, o.dz, 1.5) < 1.6 || o.t > 40) { o.t = 0; const a = R() * TAU, r = 6 + R() * 40; o.dx = OSERA[0] + Math.sin(a) * r; o.dz = OSERA[1] + 5 + Math.cos(a) * r; } if (o.calma > 0) o.calma -= dt; posa(o, dt);
  }
  function miel() { const e = est(), v = Math.hypot(p.vx, p.vz); if (v > 3.5) { S.hp -= 12; g.uiSnd('hurt'); g.sacude(.4); return g.hint('¡A la carrera no! Media colmena detrás de ti', 2.4); } if (e.miel >= 3) return g.hint('Ya llevas tres tarros. Deja algo para las abejas', 2.2); e.miel++; g.uiSnd('pickup'); g.hint(`Miel de jara: ${e.miel} de 3 tarros`, 2); g.save(); }

  // ---------- cabras en los riscos ----------
  let im = null; const CA = [], NC = poco ? 6 : op.directo ? 9 : 16; function rebano() { const m = new Molde(); hazCabra(m, '#8a6f52'); im = new T.InstancedMesh(m.hecho(), g.matCar, NC); im.frustumCulled = false; im.userData.nxP = true; im.castShadow = !op.directo; g.scene.add(im); for (let i = 0; i < NC; i++) CA.push({ x: REBANO[0] + (R() - .5) * 44, z: REBANO[1] + (R() - .5) * 44, vx: 0, vz: 0, a: R() * TAU, y: 0 }); }
  function pasta(dt) { const q = { x: p.x, z: p.z }; CA.forEach((o, i) => { const dx = REBANO[0] - o.x, dz = REBANO[1] - o.z, l = Math.hypot(dx, dz); if (l > 60) { o.vx += dx / l * dt * 9; o.vz += dz / l * dt * 9; } else if (Math.sin(t * .23 + i * 2.1) > .93) { o.vx += Math.sin(i * 4 + t * .1) * dt * 2.6; o.vz += Math.cos(i * 4 + t * .1) * dt * 2.6; } const v = cabra(o, CA, q, dt, 1.25), y = H(o.x, o.z); o.y += (y - o.y) * Math.min(1, dt * 14); if (Math.abs(o.y - y) > 4) o.y = y; ponCabra(im, i, o, v, o.y, t); }); im.instanceMatrix.needsUpdate = true; }

  // ---------- buitres ----------
  let bu = null; const NB = poco ? 8 : 15, BU = [], O3 = new T.Object3D(); let diaB = -1, sitio = null;
  function buitres() { const m = new Molde(), c = '#5b4531', o = '#2a211a'; elip(m, 0, 0, 0, .2, .17, .55, c); elip(m, 0, .06, .55, .1, .1, .2, '#e9dfcc'); m.caja(0, -.02, -.75, .5, .04, .5, o); for (const s of [-1, 1]) { m.caja(s * .68, .06, .05, 1.1, .05, .62, c, 0, 0, s * .1).caja(s * 1.62, .19, 0, .95, .04, .55, o, s * .12, 0, s * .16); for (let i = 0; i < 4; i++) m.caja(s * 2.2, .27, .2 - i * .15, .5, .03, .08, o, s * (.1 - i * .12), 0, s * .22); } bu = new T.InstancedMesh(m.hecho(), new T.MeshLambertMaterial({ vertexColors: true, side: 2 }), NB); bu.frustumCulled = false; bu.userData.nxP = true; g.scene.add(bu); for (let i = 0; i < NB; i++) BU.push({ n: i < 5 ? -1 : (i % NIDOS.length), r: 16 + R() * 34, h: 26 + R() * 46, a: R() * TAU, w: .16 + R() * .1 }); }
  /** El cofre del día: lo señalan cinco buitres dando vueltas encima. */
  function carrona() { const d = S.dayN || 0; diaB = d; const r = dado(d * 71 + 9); sitio = CARRONA[Math.floor(r() * CARRONA.length)]; const id = 'buitre:' + d; for (let i = botin.fijos.length; i--;) if (String(botin.fijos[i].id).startsWith('buitre:')) botin.fijos.splice(i, 1); if (!botin.est().ab.includes(id)) botin.fijos.push({ id, x: sitio[0], z: sitio[1], y: H(...sitio), a: r() * TAU, u: r(), min: 2 }); }
  function planea(dt) { BU.forEach((b, i) => { const c = b.n < 0 ? sitio : NIDOS[b.n]; b.a += b.w * dt; const x = c[0] + Math.cos(b.a) * b.r * (b.n < 0 ? .6 : 1), z = c[1] + Math.sin(b.a) * b.r * (b.n < 0 ? .6 : 1), y = H(...c) + b.h + Math.sin(t * .3 + i) * 5; O3.position.set(x, y, z); O3.rotation.set(0, -b.a, Math.sin(t * .7 + i * 2) * .08 + .3, 'YXZ'); O3.scale.setScalar(1.25); O3.updateMatrix(); bu.setMatrixAt(i, O3.matrix); }); bu.instanceMatrix.needsUpdate = true; }
  O.pon({ id: 'cabreras', n: 'Las Cabreras', x: 6004, z: -3098, yaw: -.6, r: 9, lejos: 420, haz(k) {
    const gr = new Molde(), m = k.mol(''); for (let i = 0; i < 9; i++) { const e = .95 - i * .085; gr.pon(canto(e, e * .5, e, i * 5 + 1, poco ? 1 : 2, false), '#ffffff', Math.sin(i * 2) * .12, .2 + i * .42, -3 + Math.cos(i * 3) * .1, i); } roca(k, gr); g.addCirc(...k.W(0, -3), 1, k.Y0 + 4); k.cartel('LAS CABRERAS · 834 M', 3.4, 1.5, -2, 2.8, '#e9dfc6', '#2a241a'); for (const s of [-1, 1]) m.caja(3.4 + s * 1.2, 0, -2.06, .1, 1.8, .08, '#5b4028');
    m.barra([-4, .5, 2], [-1, 1.7, 5], .05, '#d9d4c4').caja(-2.6, .8, 3.6, 3, .04, .6, '#d8451f', Math.PI / 4, 0, .3); k.puerta(-2.4, 2.4, 2.2, 'Coger el ala delta', 'ALA DELTA', () => altura.lanza(k.s.x, k.s.z, k.Y0 + 7, 11)); k.puerta(.4, -1, 2.2, 'Mirar la buitrera', 'BUITRES', () => { const e = est(); if (!e.bu) { e.bu = 1; prog.da(40, 'buitrera'); g.save(); } dlg('Buitrera de las Cabreras', 'Buitres leonados: más de dos metros y medio de ala y ni un aleteo. Suben con el aire caliente, igual que el ala delta. Cuando cinco dan vueltas bajas en otro sitio, es que ahí hay algo. Ve antes que ellos.'); });
  } }); altura.TER.push(...NIDOS, [6059, -3270]);

  // ---------- Quiteria y el osezno ----------
  const cebo = [5640, -3478]; let jaula = null; const quitaJaula = () => { if (jaula) { g.scene.remove(jaula); jaula = null; } };
  function enjaula() { const m = new Molde(), h = '#5b6167'; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) m.barra([-1 + i * .4, 0, s], [-1 + i * .4, 1.3, s], .035, h, 5).barra([s, 0, -1 + i * .4], [s, 1.3, -1 + i * .4], .035, h, 5); m.caja(0, 1.3, 0, 2.1, .07, 2.1, h).caja(0, 0, 0, 2.1, .06, 2.1, h); jaula = new T.Mesh(m.hecho(), g.matCar); jaula.userData.nxP = true; jaula.position.set(cebo[0], H(...cebo), cebo[1]); g.scene.add(jaula); cria ??= haceOso(.45); cria.x = cebo[0]; cria.z = cebo[1]; cria.v = 0; cria.con = 0; cria.g.visible = true; }
  const deja = () => { quitaJaula(); if (cria) { cria.g.visible = false; cria.con = 0; } };
  function pasos() {
    const a = camino, P = (i) => ({ x: a[i * 2], z: a[i * 2 + 1] }), cerca = (x, z) => { let b = 0, m = 1e9; for (let i = 0; i < a.length / 2; i++) { const d = Math.hypot(a[i * 2] - x, a[i * 2 + 1] - z); if (d < m) { m = d; b = i; } } return P(b); };
    return [G.ve(cerca(5580, -3280), 'Sigue las huellas por el Camino del Oso', { r: 16, charla: [['Quiteria', 'Hacía siglos que no se veía una por aquí. Y ha venido con un osezno'], ['Quiteria', 'Llevo dos días viendo solo las huellas grandes. Las pequeñas se acaban de golpe']] }),
      G.ve({ x: COLMENAS[0], z: COLMENAS[1] }, 'Pasa por las colmenas', { r: 9, pie: true }), G.haz('Coge un tarro de miel, andando', () => { est().miel = Math.min(est().miel, 2); G.guia({ x: COLMENAS[0], z: COLMENAS[1] }); }, () => est().miel > 0 && G.fin(true)),
      G.ve({ x: cebo[0], z: cebo[1] }, 'Busca al osezno: se oye algo monte arriba', { r: 40, al: enjaula }), G.pelea({ x: cebo[0], z: cebo[1] }, op.directo ? 3 : 4, 'Furtivo', 'Echa a los furtivos', { r: 7 }),
      G.haz('Abre la jaula', () => { if (!jaula) enjaula(); G.guia({ x: cebo[0], z: cebo[1] }); }, () => { if (p.car || Math.hypot(p.x - cebo[0], p.z - cebo[1]) > 3) return false; quitaJaula(); cria.con = 1; g.uiSnd('success'); g.hint('Se te ha pegado a los talones. Llévaselo a su madre, y sin correr', 3.6); return G.fin(true); }),
      G.haz('Lleva al osezno a la osera. Si te alejas, se para', () => { cria ??= haceOso(.45); cria.g.visible = true; cria.con = 1; G.guia({ x: OSERA[0], z: OSERA[1] }); }, () => { if (Math.hypot(cria.x - p.x, cria.z - p.z) > 160) return 'fail'; return Math.hypot(cria.x - OSERA[0], cria.z - OSERA[1]) < 26 && G.fin(true); }, 'Has perdido al osezno'),
      G.haz('Deja la miel y apártate', () => { const e = est(); if (!e.miel) e.miel = 1; cria.con = 2; }, (dt, st) => { if ((st.v = (st.v || 0) + (tarro ? dt : 0)) < 5) return false; return true; })];
  }
  function fin() { const e = est(); e.c = 1; e.amiga = 1; deja(); g.save(); g.banner('LA OSA TE CONOCE', 'Ya no te gruñe. Y a los que te busquen por aquí, sí', 5); }
  function quiteria() {
    const e = est(); if (S.mission) return dlg('Quiteria', 'Termina lo que llevas entre manos y vuelves. El monte no se mueve.');
    if (!e.c) return dlg('Quiteria, agente forestal', 'Este camino se llama del Oso desde mucho antes que yo. Era un nombre y ya está. Hasta el martes: huellas como platos. Si la ves, no corras. Nunca. Y me falta un osezno.', [['¿Te ayudo a buscarlo?', () => { g.closeDlg(); g.startMission2({ id: 'oso1', hidden: 1, name: 'El Camino del Oso', pay: 1800, steps: pasos() }); }], ['¿Qué hago si me la encuentro?', consejo]]);
    if (e.d !== (S.dayN || 0)) return dlg('Quiteria', 'La he visto esta mañana con el pequeño, tan tranquila. ¿Me haces la ronda? Mira si están bien las cabras y la buitrera y te lo apunto como jornal.', [['Voy', () => { g.closeDlg(); g.startMission2({ id: 'oso2', hidden: 1, name: 'La ronda de Quiteria', pay: 450, steps: [G.ve({ x: REBANO[0], z: REBANO[1] }, 'Cuenta las cabras en las Cabreras', { r: 30 }), G.ve({ x: OSERA[0], z: OSERA[1] }, 'Mira si la osa está en su sitio', { r: 45 }), G.ve({ x: GUARDA[0], z: GUARDA[1] }, 'Cuéntaselo a Quiteria', { r: 10, pie: true })] }); }], ['¿Qué hago con la osa?', consejo]]); return dlg('Quiteria', 'Por hoy, el monte está en orden. Mañana, más.', [['¿Y los buitres?', () => dlg('Quiteria', 'Si dan vueltas bajos y no es su cortado, hay algo debajo. A veces es una oveja. A veces es algo que alguien no quería que se encontrara.')]]);
  }
  const consejo = () => dlg('Quiteria', 'Si se pone de pie, te está avisando, no atacando. Tú, quieto, y luego hacia atrás andando. Si corres, carga. Y si llevas miel, le dejas un tarro y aquí paz y después gloria. En las colmenas tienes, pero entra despacio.');

  // ---------- huellas ----------
  let hu = null; const HU = huellas(camino, 3.2), NH = poco ? 30 : 60; let hx = 1e9, hz = 0;
  function pisa() { if (!hu) { const m = new Molde(); m.pon(new T.CircleGeometry(.17, 8).rotateX(-Math.PI / 2).scale(1.1, 1, .8), '#1f1710'); for (let i = 0; i < 5; i++) m.pon(new T.CircleGeometry(.05, 5).rotateX(-Math.PI / 2), '#1f1710', -.16 + i * .08, 0, .2 + Math.sin(i / 4 * Math.PI) * .06); hu = new T.InstancedMesh(m.hecho(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -12 }), NH); hu.frustumCulled = false; hu.userData.nxP = true; g.scene.add(hu); }
    if (Math.hypot(p.x - hx, p.z - hz) < 12) return; hx = p.x; hz = p.z; let n = 0; for (const [x, z, a] of HU) { if (n >= NH) break; if (Math.abs(x - p.x) > 60 || Math.abs(z - p.z) > 60) continue; O3.position.set(x, H(x, z) + .05, z); const e = .7; O3.rotation.set(Math.atan2(H(x - Math.sin(a) * e, z - Math.cos(a) * e) - H(x + Math.sin(a) * e, z + Math.cos(a) * e), 2 * e), a, 0, 'YXZ'); O3.scale.setScalar(1.5); O3.updateMatrix(); hu.setMatrixAt(n++, O3.matrix); } hu.count = n; hu.visible = n > 0; hu.instanceMatrix.needsUpdate = true; }

  return {
    on: true, get osa() { return osa; }, get cria() { return cria; }, CA, BU, /** Lo que se puede avistar ahora: [clave, nombre, x, z, altura]. */ fauna() { const L = []; if (osa?.g.visible) L.push(['osa', 'La osa', osa.x, osa.z, 2]); if (im?.visible) L.push(['cabra', 'Cabras montesas', REBANO[0], REBANO[1], 2]); if (bu?.visible) for (const n of NIDOS) L.push(['buitre', 'Buitres leonados', n[0], n[1], 34]); return L; }, get sitio() { return sitio; }, quiteria, miel, echaMiel, HU, get tarro() { return tarro; }, cebo,
    tapa: (x, z) => Math.abs(x - GUARDA[0]) < 12 && Math.abs(z - GUARDA[1]) < 10 || Math.hypot(x - COLMENAS[0], z - COLMENAS[1]) < 7,
    antes(dt) {
      if (!(dt > 0)) return; t += dt; const cerca = !S.inside && p.x > 1900 && p.z < -1900; if (est().c === 0 && S.done?.oso1) fin(); if (diaB !== (S.dayN || 0)) carrona();
      if (!cerca) { if (tL !== 1) { tL = 1; for (const o of [osa?.g, cria?.g, im, bu, hu]) if (o) o.visible = false; pMiel.r = 0; } if (!S.mission && jaula) deja(); return; } tL = 0;
      if (!bu) buitres(); bu.visible = Math.hypot(p.x - 5900, p.z + 3300) < 2200 || Math.hypot(p.x - sitio[0], p.z - sitio[1]) < 1300; if (bu.visible) planea(dt); pisa();
      const dC = Math.hypot(p.x - REBANO[0], p.z - REBANO[1]); if (dC < LEJ + 60) { if (!im) rebano(); im.visible = true; pasta(dt); } else if (im) im.visible = false;
      const dO = osa ? Math.hypot(p.x - osa.x, p.z - osa.z) : Math.hypot(p.x - OSERA[0], p.z - OSERA[1]); if (dO < LEJ) { osa ??= haceOso(1.15); osa.g.visible = true; anda(dt); } else if (osa) { osa.g.visible = false; if (Math.hypot(osa.x - OSERA[0], osa.z - OSERA[1]) > 70) { osa.x = OSERA[0]; osa.z = OSERA[1] + 5; osa.e = 'ronda'; } }
      const ok = osa?.g.visible && dO < 32 && est().miel > 0 && !tarro && !p.car; pMiel.r = ok ? 3 : 0; if (ok) { pMiel.x = p.x + .5; pMiel.z = p.z + .5; }
      if (cria?.g.visible) { if (S.mission?.id !== 'oso1') deja(); else { if (cria.con === 1) { const d = Math.hypot(cria.x - p.x, cria.z - p.z); mueve(cria, dt, p.x, p.z, d > 26 ? 0 : d > 2.6 ? Math.min(6.4, d * 1.1) : 0); } else if (cria.con === 2 && osa) mueve(cria, dt, osa.x + 1.6, osa.z + 1, 4); posa(cria, dt); } }
    },
  };
}
