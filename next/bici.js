// La bicicleta: cuadro de monte, pedales que giran y las piernas que los siguen. Anda como una moto muy floja, sin motor que suene.
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, PED = [0, .4, .08], BIELA = .17;
/** Metros por segundo que da pedalear: con aliento, más; cuesta arriba, menos. */
export const marcha = (aliento, cuesta) => Math.max(4.5, (aliento > .1 ? 14.5 : 9) * (1 - Math.max(-.35, Math.min(.5, cuesta)) * 1.1));
export function creaBici(g, op, { postura }) {
  const p = g.player, L = []; let gC = null, gR = null, gP = null, aliento = 1, v3 = T && new T.Vector3();
  const aro = (m, x, y, z, r, t, c) => { const G = new T.TorusGeometry(r, t, 6, op.directo ? 14 : 22); m.pon(G, c, x, y, z, Math.PI / 2); return m; };
  function geos() {
    if (gC) return; const m = new Molde(), c = '#c5362b', n = '#17191b', h = '#aeb6bc', b = (a, d, r, k) => m.barra(a, d, r, k, 7);
    b([0, .42, -.02], [0, .92, -.2], .024, c); b([0, .42, -.02], [0, .82, .42], .028, c); b([0, .84, -.17], [0, .9, .4], .024, c); b([0, .92, -.2], [0, 1, -.23], .016, h); m.caja(0, 1, -.25, .15, .06, .28, n).caja(0, 1.01, -.13, .07, .05, .14, n);
    for (const s of [-1, 1]) { b([s * .05, .42, -.04], [s * .06, .36, -.55], .013, c); b([s * .03, .84, -.18], [s * .06, .36, -.55], .013, c); b([s * .06, .84, .43], [s * .06, .36, .58], .018, n); b([0, 1.05, .37], [s * .34, 1.07, .33], .015, h); b([s * .23, 1.065, .345], [s * .36, 1.07, .33], .022, n); m.caja(s * .24, 1.05, .4, .02, .03, .1, h); }
    b([0, .82, .42], [0, 1.05, .37], .02, h); m.caja(0, .78, -.42, .16, .02, .3, h).caja(0, .8, -.42, .3, .2, .26, '#7a5a35'); aro(m, 0, .42, 0, .085, .012, h); gC = m.hecho();
    const r = new Molde(); aro(r, 0, 0, 0, .33, .032, n); aro(r, 0, 0, 0, .3, .012, h); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; r.barra([0, Math.sin(a) * .3, Math.cos(a) * .3], [0, -Math.sin(a) * .3, -Math.cos(a) * .3], .004, h, 3); } gR = r.hecho();
    const q = new Molde(); for (const s of [-1, 1]) { q.barra([s * .09, 0, 0], [s * .11, s * BIELA, 0], .013, h, 5); q.caja(s * .16, s * BIELA - .012, 0, .1, .024, .09, n); } gP = q.hecho();
  }
  function saca(x, z, yaw = 0) {
    geos(); const c = g.makeBike('cross'), M = (G, y, z1) => { const o = new T.Mesh(G, g.matCar); o.position.set(0, y, z1); o.userData.nxP = true; o.castShadow = !op.directo; c.mesh.add(o); return o; };
    c.mesh.geometry = gC; c.mesh.material = g.matCar; c.mesh.scale.setScalar(1); Object.assign(c, { bici: true, big: 1, bikeName: 'Bicicleta', acc: 5.5, max: 13, hp: 60, x, z, yaw, mode: 'parked', keep: true, unlocked: true, noFuel: true }); c.ru = [M(gR, .36, .58), M(gR, .36, -.55)]; c.pe = M(gP, PED[1] + .02, 0); c.pa = 0; g.placeCar(c); L.push(c); return c;
  }
  postura?.mete((dt) => { // los pies en los pedales
    const c = p.car; if (!c?.bici || !c.pe) return; const sk = postura.lista(p.g); if (!sk) return; c.mesh.updateWorldMatrix(true, true); void dt; const f = [Math.sin(p.g.rotation.y), 0, Math.cos(p.g.rotation.y)];
    for (const [q, s] of [['pi', 1], ['pd', -1]]) { v3.set(s * .16, s * BIELA + .07, -.03).applyMatrix4(c.pe.matrixWorld); postura.lleva(sk, q, v3.x, v3.y, v3.z, f[0], .5, f[2]); }
  });
  return {
    saca, L, get aliento() { return aliento; },
    antes(dt) {
      if (!(dt > 0)) return; for (let i = L.length; i--;) if (!g.cars.includes(L[i])) L.splice(i, 1); const c = p.car?.bici ? p.car : null; if (!c) { aliento = Math.min(1, aliento + dt * .25); return; }
      const v = Math.hypot(c.vx, c.vz), gas = Math.max(0, g.inp.y), a = Math.sin(c.yaw), b = Math.cos(c.yaw), cu = (g.hgt(c.x + a * 3, c.z + b * 3) - g.hgt(c.x, c.z)) / 3; aliento = Math.max(0, Math.min(1, aliento + dt * (gas > .8 ? -.045 - Math.max(0, cu) * .25 : .14))); c.max = marcha(aliento, cu); c.hp = 60; if (c.fw < -1.4) { const k = Math.exp(-dt * 9); c.vx *= k; c.vz *= k; } // hacia atrás, a pie
      const gi = v * dt / .36 * Math.sign(c.fw || 1); for (const o of c.ru) o.rotation.x += gi; if (gas > .05) c.pa += Math.max(1.5, Math.min(9, v * .75)) * dt; c.pe.rotation.x = c.pa;
    },
  };
}
