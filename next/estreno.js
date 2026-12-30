// La zona del primer día: junto a tu primera parcela, saliendo de casa, está todo lo que se aprende al empezar (piedra, madera, coche,
// taller y banco de armero). No corta el paso ni obliga a nada: cada cosa lleva su cartel y se hace en el orden que apetezca.
import { PARCELAS } from './obra.js';
import { Molde } from './molde.js';
const T = globalThis.window?.THREE;
export const PRIMERA = PARCELAS.find((q) => q.id === 'primera');
/** Lo que queda en un montón: 120 al día, de 20 en 20. */
export const queda = (e, dia, k, tope = 120) => tope - (e?.d === dia ? e[k] || 0 : 0);

export function creaEstreno(g, op, { obrador, suelto, prog, taller, armeria, rumores }) {
  const S = g.S, p = g.player, Q = PRIMERA, c0 = Math.cos(Q.yaw), s0 = Math.sin(Q.yaw), X = Q.x - c0 * 27, Z = Q.z + s0 * 27; let t = 0, dentro = false, s = null;
  const nx = () => { const n = prog.nx(); return n.mont ??= { d: -1 }; };
  function saca(k, x, z) {
    const e = nx(), d = S.dayN || 0; if (e.d !== d) { e.d = d; e.piedra = e.madera = 0; } if (queda(e, d, k) <= 0) return g.hint(k === 'piedra' ? 'Aquí ya no queda piedra buena. En la cantera hay toda la que quieras' : 'No quedan troncos. En el monte, pega a los pinos', 3); if (p.punchCd > 0) return;
    e[k] = (e[k] || 0) + 20; p.punchCd = .45; p.punchT = .3; const [a, b] = s.k.W(x, z), dx = p.x - a, dz = p.z - b, l = Math.hypot(dx, dz) || 1; suelto.tira(k, 20, a + dx / l * 1.4, g.hgt(a, b) + 1, b + dz / l * 1.4, dx / l, dz / l, 1.5, 4); g.beep(k === 'piedra' ? 180 : 120, .07, 'square', .16); g.sacude(.12); g.save();
  }
  function pinta() { const c = p.car; if (!c || !c.nxF && !c.ownId) return g.hint('Trae un coche tuyo, móntate y para aquí al lado', 2.8); if (Math.hypot(c.vx || 0, c.vz || 0) > 2) return g.hint('Para el coche', 1.8); taller.abre(c); }
  s = obrador.pon({ id: 'estreno', n: 'Tu primera parcela', x: X, z: Z, yaw: Q.yaw, r: 20, lejos: 260, haz(k) {
    const h = (x, z) => { const [a, b] = k.W(x, z); return g.hgt(a, b) - k.Y0; }, m = k.mol(''), PI = ['#a9a295', '#bdb6a8', '#8f887b', '#c9c3b6'], cartel = (txt, x, z, col) => { const y = h(x, z); for (const e of [-1, 1]) m.caja(x + e * 1.35, y, z, .09, 2.1, .09, '#5a3c22'); k.cartel(txt, x, y + 1.72, z + .06, 3, col, '#fff4dc', 0, true); };
    // el montón de piedra
    { const [x, z] = [-9, -2], y = h(x, z); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i) * .42, e = .34 + (i % 4) * .09; m.pon(new T.DodecahedronGeometry(e, 0), PI[i % 4], x + Math.sin(a) * r, y + Math.max(0, 1.35 - r * .55) * ((i % 3) / 2) + e * .5, z + Math.cos(a) * r, i, i * .7); } k.muro(x, z, 3.6, 3.6, y + 1.2); cartel('PIEDRA', x, z + 3, '#5b5f62'); k.puerta(x, z, 4, 'Coger piedra del montón', 'PIEDRA', () => saca('piedra', x, z)); }
    // la leña
    { const [x, z] = [-1.5, -2], y = h(x, z); for (let f = 0; f < 4; f++) for (let i = 0; i < 6 - f; i++) { const w = (i - (5 - f) / 2) * .46, v = y + .2 + f * .4; m.tubo(x - 1.6, v, z + w, .23, .21, 3.2, i % 2 ? '#6d4a2b' : '#7d5733', 0, 0, -Math.PI / 2, 9).tubo(x - 1.62, v, z + w, .19, .19, 3.24, '#d8ad73', 0, 0, -Math.PI / 2, 9); } k.muro(x, z, 3.3, 2.8, y + 1.5); cartel('MADERA', x, z + 3, '#6d4a2b'); k.puerta(x, z, 3.8, 'Coger troncos', 'MADERA', () => saca('madera', x, z)); }
    // la furgoneta-taller
    { const [x, z] = [7, -3], y = h(x, z), C = '#c8511f', N = '#17181a'; m.caja(x - .5, y + .4, z, 4.2, 1.9, 1.95, C).caja(x - .5, y + 2.3, z, 4.1, .08, 1.85, '#e9e2d2').caja(x + 2.05, y + .4, z, 1, .95, 1.9, C).caja(x + 1.75, y + 1.25, z, .6, .95, 1.75, '#1d252b', 0, 0, .35).caja(x - .7, y + 1.05, z + .97, 2.6, 1.1, .04, '#241c16').caja(x - .7, y + 2.25, z + 1.6, 2.8, .05, 1.35, '#e9e2d2', 0, .1).caja(x - .5, y + .55, z + .985, 4, .22, .02, '#ffd23f');
      for (const a of [-1.8, 1.8]) for (const b of [-.85, .85]) m.tubo(x + a, y + .38, z + b, .37, .37, .24, N, Math.PI / 2, 0, 0, 14).tubo(x + a, y + .38, z + b + Math.sign(b) * .13, .2, .2, .06, '#b9bec4', Math.PI / 2, 0, 0, 10); for (let i = 0; i < 4; i++) m.tubo(x - 3.6, y + i * .24, z + .6, .36, .36, .22, N, 0, 0, 0, 14); m.caja(x + .2, y, z + 1.7, .7, .9, .45, '#a3261c').caja(x + .2, y + .9, z + 1.7, .74, .05, .5, '#2a2d30'); k.muro(x, z, 5.4, 2, y + 2.3).muro(x + .2, z + 1.7, .7, .45, y + .9);
      k.cartel('PINTURA Y RUEDAS', x - .6, y + 2.62, z + 1, 3.6, '#7a2f12', '#fff4dc', 0, true); k.puerta(x - .5, z + 5, 4.6, 'Cambiarle algo al coche', 'TALLER', pinta); k.persona(x - 1.6, z + 2.2, .3, 'Hablar', ['#c8511f', '#d9a77f', '#2b2f36', '#15181d'], y); }
    // el banco de armero
    { const [x, z] = [14.5, -2.5], y = h(x, z); m.caja(x, y + .82, z, 2.6, .1, 1, '#7a5534').caja(x, y + .2, z, 2.4, .07, .8, '#5d4028'); for (const a of [-1.15, 1.15]) for (const b of [-.4, .4]) m.caja(x + a, y, z + b, .1, .82, .1, '#4b3320'); m.caja(x, y + .92, z - .46, 2.6, .9, .06, '#6b4a2c'); for (let i = 0; i < 6; i++) m.caja(x - 1 + i * .4, y + 1.15 + (i % 2) * .12, z - .41, .06, .34, .04, i % 2 ? '#8d949a' : '#a3261c'); m.caja(x - .8, y + .92, z + .1, .3, .2, .2, '#3a4045').caja(x + .3, y + .92, z + .15, .7, .06, .14, '#2a2d30', .2).tubo(x + 1, y + .92, z, .08, .08, .22, '#c79a3a', 0, 0, 0, 12); k.muro(x, z, 2.7, 1.1, y + 1.2); k.cartel('BANCO DE ARMERO', x, y + 2.05, z - .42, 2.7, '#4b5a38', '#fff4dc', 0, true); k.puerta(x, z + 1, 2.4, 'Usar el banco de armero', 'BANCO', () => armeria.banco());
      const q = new Molde(); q.caja(0, 0, 0, 1.1, .5, .6, '#4b5a38').caja(0, .5, 0, 1.16, .09, .66, '#5a6b43').caja(0, .36, .32, .16, .16, .05, '#c9a04a'); k.suelto(q, '', x + 2.6, y, z + .4); k.muro(x + 2.6, z + .4, 1.2, .7, y + .6); k.puerta(x + 2.6, z + 1.3, 1.6, 'Abrir la caja', 'CAJA', regalo); }
  } });
  /** La primera caja trae justo lo que pide un revólver. */
  function regalo() { const n = prog.nx(); if (n.caja1) return g.hint('Está vacía. Hay más cajas como esta escondidas por el pueblo', 3); n.caja1 = 1; for (const k of ['canon', 'mecanismo', 'culata']) armeria.pieza(k); g.uiSnd('pickup'); g.hint('Cañón, mecanismo y culata: justo lo que pide un revólver. Móntalo en el banco', 4.5); }
  return {
    X, Z, saca, regalo, pinta, get sitio() { return s; },
    antes(dt) {
      if (!(dt > 0) || (t -= dt) > 0 || S.inside) return; t = .5; const d = Math.hypot(p.x - (X + Q.x) / 2, p.z - (Z + Q.z) / 2); if (!dentro && d < 34) { dentro = true; if (rumores.paso() && !prog.nx().zona1) { prog.nx().zona1 = 1; g.banner('TU PRIMERA PARCELA', 'Piedra, madera, taller y armas: todo aquí al lado, y en el orden que quieras', 5); g.save(); } } else if (dentro && d > 60) dentro = false;
    },
  };
}
