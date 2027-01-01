// Animales de compañía: en la protectora se adopta un perro o un gato y te acompaña. El perro gruñe si hay alguien escondido cerca, muerde a
// quien te ataca y desentierra cosas; el gato pasa desapercibido y trae regalos. Y por las calles hay gatos que se dejan acariciar si vas despacio.
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, R = Math.random, TAU = Math.PI * 2, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** [nombre, para qué vale, lomo, detalle, tamaño, patas] */
export const RAZAS = {
  mastin: ['Mastín', 'perro', '#c9a877', '#4a3527', 1.05, 1], podenco: ['Podenco', 'perro', '#c4763b', '#f0e6d6', .82, 1.15], pastor: ['Carea', 'perro', '#2b2724', '#c98f52', .8, .95], raton: ['Ratonero', 'perro', '#f1ede4', '#5b3a22', .56, .9],
  atigrado: ['Gato atigrado', 'gato', '#8a7a66', '#4f4437', 1, 1], naranja: ['Gato naranja', 'gato', '#d98a3d', '#f3e3cb', 1, 1], negro: ['Gato negro', 'gato', '#1f1e20', '#2c2b2e', 1, 1],
};
export const NOMBRES = { perro: ['Canela', 'Trufa', 'Rufo', 'Rayo', 'Lolo', 'Bruma'], gato: ['Michi', 'Garbanzo', 'Sombra', 'Mora', 'Tomás', 'Nube'] };
/** Qué hace tu animal. q: { d: metros a ti, corre, pelea, sienta, busca } */
export function plan(q) { if (q.busca) return 'busca'; if (q.pelea) return 'muerde'; if (q.sienta) return 'sienta'; if (q.d > 45) return 'salta'; if (q.d > 3.2) return q.d > 9 || q.corre ? 'corre' : 'sigue'; return 'sienta'; }
/** Un gato de la calle: si vas despacio se queda; si corres, se va. */
export const gatuno = (d, v, calma) => d < 11 && v > 3.4 || d < 4 && v > 2.1 ? 'huye' : d < 3 && calma > 1.2 ? 'mimo' : 'tranquilo';
/** Lo que trae cada día. u: azar 0..1; m: mimos que le has dado (hasta 10). */
export function regalo(t, u, m = 0) { const q = u + m * .02; if (t === 'gato') return q > .93 ? ['Un anillo de oro. A saber de quién', 120] : q > .5 ? ['Unas monedas de debajo de un sofá', 12] : ['Un ratón de goma. Todo un detalle', 0]; return q > .92 ? ['Una caja con billetes viejos', 150] : q > .45 ? ['Una cartera con algo suelto', 25] : ['Un hueso. Está muy orgulloso', 0]; }

const geos = {};
/** Dibujo de un animal: pose 0 y 1 trote, 2 sentado. */
export function dibuja(raza, pose) {
  const id = raza + pose; if (geos[id]) return geos[id]; const [, t, c, d, , pa] = RAZAS[raza], m = new Molde();
  if (t === 'perro') {
    const h = .42 * pa, si = pose === 2, r = si ? -.62 : 0; m.caja(0, h - (si ? .24 : 0), si ? -.12 : 0, .27, .3, .8, c, 0, r).caja(0, h + .04 + (si ? .12 : 0), .27, .3, .33, .3, c, 0, r / 2).caja(0, h + .28 + (si ? .14 : 0), .46, .2, .26, .24, c, 0, .35); const y = h + .44 + (si ? .16 : 0);
    m.caja(0, y, .6, .23, .22, .26, c).caja(0, y - .01, .78, .13, .12, .2, d).bola(0, y + .09, .89, .032, '#0d0d0d', 1, 6).caja(0, si ? .04 : h + .22, -.5, .06, .06, .34, d, 0, si ? .1 : .8);
    for (const s of [-1, 1]) { if (raza === 'podenco' || raza === 'raton') m.caja(s * .08, y + .19, .55, .07, .19, .03, d, 0, 0, -s * .2); else m.caja(s * .135, y + .02, .56, .04, .19, .12, d); m.bola(s * .07, y + .15, .725, .022, '#0d0d0d', 1, 5); if (si) m.caja(s * .1, 0, .3, .085, h + .06, .09, c).caja(s * .13, 0, -.22, .11, .13, .34, c); else for (const [z, q] of [[.29, s], [-.3, -s]]) m.caja(s * .095, 0, z + q * (pose ? .11 : -.11), .085, h + .05, .1, c, 0, q * (pose ? .26 : -.26)); }
    m.caja(0, h + .3 + (si ? .16 : 0), .42, .25, .06, .23, '#c5362b', 0, .35);
  } else {
    const si = pose === 2; if (si) { m.caja(0, .02, -.04, .17, .3, .22, c).caja(0, .04, .02, .13, .26, .16, d).caja(.1, .01, -.02, .05, .05, .32, d, .5); for (const s of [-1, 1]) m.caja(s * .045, 0, .1, .045, .16, .05, c); } else { m.caja(0, .19, 0, .13, .15, .44, c).caja(0, .3, -.3, .045, .34, .045, d, 0, -.35); for (const s of [-1, 1]) for (const [z, q] of [[.16, s], [-.17, -s]]) m.caja(s * .045, 0, z + q * (pose ? .06 : -.06), .04, .22, .045, c, 0, q * (pose ? .28 : -.28)); for (const z of [-.12, 0, .12]) m.caja(0, .335, z, .135, .012, .045, d); }
    const y = si ? .32 : .31, z = si ? .06 : .27; m.caja(0, y, z, .16, .14, .14, c).caja(0, y + .01, z + .07, .08, .06, .04, d); for (const s of [-1, 1]) m.tubo(s * .055, y + .13, z, .034, .003, .075, c, 0, 0, 0, 4).bola(s * .04, y + .085, z + .068, .016, '#b7d33c', 1, 5);
  }
  return geos[id] = m.hecho();
}

export function creaAnimales(g, op, { prog, obrador, claro, extra, conquista }) {
  const S = g.S, p = g.player, est = () => { const n = prog.nx(); const q = n.ani && typeof n.ani === 'object' ? n.ani : (n.ani = {}); q.m ??= []; q.v ??= -1; return q; }; extra.perro = (k) => dibuja('pastor', k); const NC = op.directo ? 2 : 5;
  const malla = (raza) => { const o = new T.Mesh(dibuja(raza, 2), g.matCar); o.scale.setScalar(RAZAS[raza][4]); o.castShadow = !op.directo; o.userData.nxP = true; g.scene.add(o); return o; }, dlg = (name, text, opts) => g.openDialog({ name, text, opts: [...opts, ['Hasta luego', () => g.closeDlg()]] });
  let A = null, listo = false, t = 0, busca = 0, gru = 0; const calle = [], ladra = (x, z) => { if (!extra.suenaEn?.('perro' + (1 + (R() * 3 | 0)), x, z)) { g.beep(330, .07, 'square', .05); setTimeout(() => g.beep(250, .09, 'square', .05), 90); } }, maulla = () => { g.beep(720, .12, 'triangle', .04); setTimeout(() => g.beep(560, .2, 'triangle', .035), 110); };
  const pose = (o, raza, k) => { const G2 = dibuja(raza, k); if (o.geometry !== G2) o.geometry = G2; };

  // ---------- la protectora ----------
  const quien = 'Nela, de la protectora';
  function adopta(raza) { const q = est(), [n, t2] = RAZAS[raza], ya = new Set(q.m.map((a) => a.n)), L = NOMBRES[t2].filter((x) => !ya.has(x)).slice(0, 4); if (q.m.length >= 4) return g.dlgText(quien, 'Con cuatro ya tienes la casa llena. Cuida bien de esos.'); g.openDialog({ name: quien, text: `${n}: buena elección. ¿Cómo se va a llamar?`, opts: L.map((x) => [x, () => { q.m.push({ r: raza, n: x, m: 0, d: -1 }); q.v = q.m.length - 1; g.save(); g.closeDlg(); g.uiSnd('succ'); g.banner(x.toUpperCase(), t2 === 'perro' ? 'Ya tienes perro. Acércate para darle órdenes' : 'Ya tienes gato. O él te tiene a ti', 3.4); prog.da(40, 'animal'); saca(); }]) }); }
  function protectora() {
    const q = est(), op1 = [['Quiero un perro', () => { g.openDialog({ name: quien, text: 'Todos están vacunados. No se compran: se adoptan. ¿Cuál te mira?', opts: Object.keys(RAZAS).filter((k) => RAZAS[k][1] === 'perro').map((k) => [RAZAS[k][0], () => adopta(k)]) }); }], ['Quiero un gato', () => { g.openDialog({ name: quien, text: 'Ellos te eligen a ti, pero tú señala.', opts: Object.keys(RAZAS).filter((k) => RAZAS[k][1] === 'gato').map((k) => [RAZAS[k][0], () => adopta(k)]) }); }]];
    if (q.m.length) op1.push(['¿Quién viene conmigo hoy?', () => g.openDialog({ name: quien, text: 'Los demás se quedan aquí, bien cuidados.', opts: [...q.m.map((a, i) => [`${a.n} · ${RAZAS[a.r][0]}`, () => { q.v = i; g.save(); g.closeDlg(); saca(); }]), ['Ninguno', () => { q.v = -1; g.save(); g.closeDlg(); saca(); }]] })]); dlg(quien, q.m.length ? `¿Cómo está ${q.m[Math.max(0, q.v)].n}? Aquí siempre hay sitio y siempre falta gente.` : 'Aquí llegan los que otros dejan tirados. Si te llevas uno, es para siempre, ¿eh?', op1);
  }
  function monta() {
    listo = true; const c = claro(g, { x: -331, z: 165 }, { obrador, conquista, w: 4.6, d: 4, desde: 4, hasta: 190 }); if (!c) return; g.POI.protectora = { id: 'protectora', name: 'La protectora', x: c.x, z: c.z, kind: 'nx' }; api.sitio = c;
    obrador.pon({ id: 'protectora', n: 'La protectora', x: c.x, z: c.z, y: c.y, yaw: c.yaw, r: 7, lejos: 320, haz(k) {
      k.caja('acera', 0, -c.hondo, 0, 9.2, c.hondo + .04, 8, '#b9b2a4').caja('revoco', -1.6, 0, -1.6, 5.4, 3, 4, '#f1e6cf').caja('tejado', -1.6, 3, -1.6, 6, .3, 4.6, '#b5603a'); k.mol('').caja(-2.6, .04, .43, 1.1, 2.1, .06, '#2f6f57').caja(-.4, 1, .43, 1.4, 1, .06, '#9ecbe0'); k.cartel('LA PROTECTORA', -1.6, 2.5, .47, 3.6, '#2f6f57', '#fff');
      for (const [x, z, w, r] of [[2.9, -3.6, 2.8, 0], [2.9, 1.2, 2.8, 0], [4.3, -1.2, 4.8, Math.PI / 2]]) { k.mol('').caja(x, 1.35, z, w, .06, .06, '#5d6a6e', r); for (let i = 0; i <= w / .28; i++) { const u = -w / 2 + i * .28; k.mol('').caja(x + Math.cos(r) * u, .02, z - Math.sin(r) * u, .025, 1.35, .025, '#7d898d'); } } k.caja('', 3.3, .02, -2.7, 1, .7, 1.2, '#b9763f').caja('', 3.3, .72, -2.7, 1.2, .1, 1.4, '#8f3b2c').tubo('', 2.2, .02, .4, .2, .24, .12, '#c5362b', 12);
      const cam = (raza, x, z, ry) => { const s2 = RAZAS[raza][4], G2 = dibuja(raza, 2).clone().scale(s2, s2, s2); k.mol('').pon(G2, null, x, .03, z, ry); }; cam('podenco', 2.5, -1.4, .3); cam('raton', 3.4, .1, -.5); cam('naranja', -4.9 + 1, .02, .6); k.persona(.9, .9, 0, 'Guardia', ['#2f8f6a', '#d9a27c', '#3b4a63', '#3a2418'], .04, { mujer: true }); k.puerta(.9, 2, 2.4, 'Hablar con Nela, de la protectora', 'ANIMALES', protectora);
    } });
  }

  // ---------- el tuyo ----------
  const D = { x: 0, z: 0, r: 0, label: '', short: 'TU ANIMAL', act: () => ordenes() }; g.DOORS.push(D);
  function saca() { if (A) { g.scene.remove(A.o); A = null; D.r = 0; } const q = est(), a = q.m[q.v]; if (!a || !RAZAS[a.r]) return; A = { a, t: RAZAS[a.r][1], o: malla(a.r), x: p.x + 1.4, z: p.z + 1, vx: 0, vz: 0, yaw: 0, f: 0, quieto: 0, cd: 0, sienta: false }; D.label = `${a.n}: órdenes`; }
  function ordenes() {
    if (!A) return; const { a } = A, perro = A.t === 'perro', L = [['Acariciar', () => { g.closeDlg(); a.m = Math.min(10, (a.m || 0) + 1); A.salto = .8; (perro ? () => ladra(A.x, A.z) : maulla)(); g.hint(perro ? `${a.n} mueve la cola tan fuerte que se tuerce` : `${a.n} ronronea`, 2); g.save(); }], [A.sienta ? 'Ven conmigo' : 'Quédate aquí', () => { g.closeDlg(); A.sienta = !A.sienta; }]];
    if (a.d !== S.dayN) L.push([perro ? '¡Busca!' : '¿Me has traído algo?', () => { g.closeDlg(); a.d = S.dayN; if (perro) { busca = 9; const an = R() * TAU; A.bx = p.x + Math.sin(an) * 9; A.bz = p.z + Math.cos(an) * 9; ladra(A.x, A.z); } else da(); g.save(); }]); L.push(['Vete a la protectora', () => { g.closeDlg(); est().v = -1; g.save(); saca(); }]); dlg(a.n, perro ? 'Te mira con la cabeza ladeada.' : 'Te mira como si le debieras dinero.', L);
  }
  function da() { const [tx, e] = regalo(A.t, R(), A.a.m); S.money += e; g.updMoney(); g.hint(`${A.a.n}: ${tx}${e ? ` (+${e} €)` : ''}`, 3.4); g.uiSnd('pickup'); g.save(); }
  const anda = (o, x, z, v, dt) => { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz) || 1, w = Math.min(v, d * 3); o.x += dx / d * w * dt; o.z += dz / d * w * dt; const a0 = o.x, b0 = o.z; o.vx = o.vz = 0; g.collideCircle(o, .25, 0, g.hgt(o.x, o.z) + .8); if (Math.hypot(o.x - a0, o.z - b0) > .01) { const s = o.lado ??= R() < .5 ? 1 : -1; o.x += dz / d * s * v * dt * .7; o.z -= dx / d * s * v * dt * .7; } o.yaw += gira(Math.atan2(dx, dz) - o.yaw) * Math.min(1, dt * 9); o.f += dt * w; return d; };
  function enemigo() { let m = null, d0 = 13; for (const b of g.brawlers) { if (b.st !== 'fight' || b.room) continue; const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < d0) { d0 = d; m = b; } } return m; }
  function mio(dt) {
    const fuera = !S.inside && !p.car && S.over <= 0; A.o.visible = fuera; D.r = fuera ? 1.7 : 0; if (!fuera) { A.x = p.x + 1.3; A.z = p.z + 1; return; } const d = Math.hypot(p.x - A.x, p.z - A.z), v = Math.hypot(p.vx, p.vz), e = A.t === 'perro' ? enemigo() : null, q = plan({ d, corre: v > 4, pelea: !!e, sienta: A.sienta, busca: busca > 0 }); let k = 2; A.cd -= dt;
    if (q === 'salta') { const a = g.camS.yaw + Math.PI; A.x = p.x + Math.sin(a) * 7; A.z = p.z + Math.cos(a) * 7; } else if (q === 'busca') { busca -= dt; if (anda(A, A.bx, A.bz, 6.5, dt) < 1 || busca < 3) { busca = Math.min(busca, 3); k = A.cava = busca * 9 % 2 | 0; if (busca <= 0) da(); } else k = A.f * 3 % 2 | 0; }
    else if (q === 'muerde') { k = A.f * 3 % 2 | 0; if (anda(A, e.x, e.z, 7.5, dt) < 1.3 && A.cd <= 0) { A.cd = 1.7; ladra(A.x, A.z); g.hitPerson(e, A.x, A.z, 7); } } else if (q !== 'sienta') { anda(A, p.x - Math.sin(p.yaw) * 1.2 + Math.cos(p.yaw), p.z - Math.cos(p.yaw) * 1.2 - Math.sin(p.yaw), q === 'corre' ? Math.max(6.5, v + 1.5) : Math.max(2.4, v + .4), dt); k = A.f * 3 % 2 | 0; } else if (d < 3) A.yaw += gira(Math.atan2(p.x - A.x, p.z - A.z) - A.yaw) * Math.min(1, dt * 4);
    A.salto = Math.max(0, (A.salto ?? 0) - dt); pose(A.o, A.a.r, k); A.o.position.set(A.x, g.groundAt(A.x, A.z, p.y + .6) + .03 + Math.abs(Math.sin(A.salto * 12)) * .18 * (A.salto > 0 ? 1 : 0), A.z); A.o.rotation.y = A.yaw; D.x = A.x; D.z = A.z;
    if (A.t === 'perro' && (gru -= dt) < 0) { gru = 1; if (!e) for (const b of g.brawlers) if (b.st !== 'down' && !b.room && !b.guarda && b.armed && Math.hypot(b.x - p.x, b.z - p.z) < 38) { gru = 45; ladra(A.x, A.z); A.yaw = Math.atan2(b.x - A.x, b.z - A.z); g.hint(`${A.a.n} gruñe: hay alguien armado cerca`, 2.6); break; } }
  }

  // ---------- gatos de la calle ----------
  function gatos(dt) {
    const ok = !S.inside && !p.car && Math.hypot(p.x, p.z) < 950 || Math.hypot(p.x - 5450, p.z - 330) < 420; if ((t -= dt) < 0) { t = 1.1; for (let i = calle.length - 1; i >= 0; i--) { const c = calle[i]; if (!ok || Math.hypot(c.x - p.x, c.z - p.z) > 75) { g.scene.remove(c.o); if (D2.c === c) { D2.r = 0; D2.c = null; } calle.splice(i, 1); } }
      if (ok && calle.length < NC && R() < .6) { const a = g.camS.yaw + Math.PI + (R() - .5) * 3, q = g.nearSeg(p.x + Math.sin(a) * 40, p.z + Math.cos(a) * 40, 30, (s) => s.drive); if (q) { const s = q.s, l = (R() < .5 ? 1 : -1) * (s.w / 2 + 1), c = { x: s.ax + s.dx * q.t - s.dz * l, z: s.az + s.dz * q.t + s.dx * l, vx: 0, vz: 0, yaw: R() * TAU, f: 0, r: ['atigrado', 'naranja', 'negro'][R() * 3 | 0], calma: 0, h: 0, mi: 0 }; if (Math.hypot(c.x - p.x, c.z - p.z) > 24) { c.o = malla(c.r); calle.push(c); } } } }
    const v = Math.hypot(p.vx, p.vz); let cerca = null; for (const c of calle) { const d = Math.hypot(p.x - c.x, p.z - c.z); c.calma = d < 6 && v < 2 ? c.calma + dt : 0; if (c.h > 0) { c.h -= dt; anda(c, c.hx, c.hz, 6.5, dt); pose(c.o, c.r, c.f * 4 % 2 | 0); } else { const q = gatuno(d, p.car ? 9 : v, c.calma); if (q === 'huye') { c.h = 2.4; c.hx = c.x + (c.x - p.x) / d * 20; c.hz = c.z + (c.z - p.z) / d * 20; } else { pose(c.o, c.r, 2); if (d < 6) c.yaw += gira(Math.atan2(p.x - c.x, p.z - c.z) - c.yaw) * Math.min(1, dt * 3); if (q === 'mimo' && !c.mi) cerca = c; } } c.o.position.set(c.x, g.hgt(c.x, c.z) + .06, c.z); c.o.rotation.y = c.yaw; } D2.c = cerca; D2.r = cerca ? 2.6 : 0; if (cerca) { D2.x = cerca.x; D2.z = cerca.z; }
  }
  const D2 = { x: 0, z: 0, r: 0, c: null, label: 'Acariciar al gato', short: 'ACARICIAR', act: () => { const c = D2.c; if (!c) return; c.mi = 1; const q = est(); q.g = (q.g || 0) + 1; maulla(); g.hint(q.g === 1 ? 'Ronronea. Hay más por el pueblo: ve despacio y no huirán' : `Ronronea. Llevas ${q.g} gatos`, 2.4); if (q.g % 5 === 0) prog.da(25, 'animal'); g.save(); } }; g.DOORS.push(D2);

  const api = { dibuja, protectora, adopta, saca, get mio() { return A; }, calle, sitio: null, ordenes, est,
    antes(dt) { if (!(dt > 0) || g.running === false) return; if (!listo) { monta(); saca(); } if (A) mio(dt); gatos(dt); } };
  return api;
}
