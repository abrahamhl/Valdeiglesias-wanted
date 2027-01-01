// El tanque: está en la base de los pinos, sin las llaves echadas. Gira sobre sí mismo, aplasta coches, echa abajo casas y el cañón
// apunta adonde miras. Robarlo son cuatro estrellas. Con el gas y el volante de siempre: vale para teclado, mando y móvil.
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, lim = (v, a, b) => Math.max(a, Math.min(b, v)), dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
/** Dónde está, en metros desde el centro de la base. */
export const SITIO = [-160, 4];
export const TANQUE = { max: 13.5, acc: 4.2, giro: .85, hp: 700, cadencia: 2.4, bala: 105 };
/** Un paso de orugas: gira parado, arranca despacio y no resbala de lado. */
export function orugas(c, gas, giro, mano, dt, D = TANQUE) {
  const f0 = Math.sin(c.yaw), f1 = Math.cos(c.yaw); let fw = c.vx * f0 + c.vz * f1; const vivo = c.hp > 0 ? 1 : 0;
  if (gas > 0) fw += (fw < -.3 ? 9 : D.acc * Math.max(0, 1 - (Math.max(0, fw) / D.max) ** 2)) * gas * vivo * dt; else if (gas < 0) fw = fw > .3 ? Math.max(0, fw + gas * 9 * dt) : Math.max(fw + gas * 3 * dt * vivo, -5);
  fw -= (c.slope || 0) * 9.8 * .4 * dt; fw *= Math.exp(-((gas === 0 ? 1.1 : .05) + (mano ? 3 : 0)) * dt); if (gas === 0 && Math.abs(fw) < .2) fw = 0;
  c.gir = (c.gir ?? 0) + (giro * D.giro * vivo * (1 - .45 * Math.min(1, Math.abs(fw) / D.max)) * (fw < -.3 ? -1 : 1) - (c.gir ?? 0)) * (1 - Math.exp(-5 * dt)); c.yaw = dif(c.yaw + c.gir * dt, 0);
  c.vx = Math.sin(c.yaw) * fw; c.vz = Math.cos(c.yaw) * fw; c.fw = fw; c.steer = 0; c.x += c.vx * dt; c.z += c.vz * dt;
}
function casco() {
  const m = new Molde(), V = '#5b6440', O = '#454d31', N = '#1c1e1a'; m.caja(0, .55, 0, 2.5, .75, 6.2, V).caja(0, 1.3, -.4, 3.3, .32, 5.4, V).caja(0, .8, 2.95, 2.5, .5, .9, V, 0, -.5).caja(0, 1.62, -2.3, 2.4, .12, 1.5, O);
  for (const s of [-1, 1]) { m.caja(s * 1.52, .12, 0, .56, .95, 6.1, N).caja(s * 1.52, 1.06, 0, .7, .1, 6.5, O).caja(s * 1.84, .62, -.2, .05, .5, 5.2, V); for (let i = 0; i < 6; i++) m.tubo(s * 1.52 - .3, .42, -2.35 + i * .94, .38, .38, .6, '#33382a', 0, 0, -Math.PI / 2, 12); for (let i = 0; i < 16; i++) m.caja(s * 1.52, 1.0, -2.9 + i * .385, .58, .06, .14, '#2b2e26').caja(s * 1.52, .08, -2.9 + i * .385, .58, .06, .14, '#2b2e26'); m.caja(s * 1.0, 1.25, 3.05, .22, .2, .12, '#efe9c8').caja(s * 1.2, 1.35, -3.12, .2, .12, .06, '#a5231c'); }
  m.tubo(.9, 1.62, -3.1, .12, .12, .5, N, 0, 0, 0, 8); return m.hecho();
}
function torre() { const m = new Molde(), V = '#5b6440', O = '#454d31'; m.tubo(0, 0, 0, 1.3, 1.25, .2, O, 0, 0, 0, 16).caja(0, .2, -.15, 2.3, .62, 2.7, V).caja(0, .24, 1.3, 1.7, .5, .7, V, 0, -.35).caja(0, .26, -1.8, 1.8, .46, .8, O).tubo(-.55, .82, -.3, .42, .4, .16, O, 0, 0, 0, 14).tubo(.6, .82, -.5, .34, .32, .12, O, 0, 0, 0, 14).barra([.6, .95, -.2], [.6, 1.05, .9], .035, '#1c1e1a').barra([-.95, .8, -1.5], [-.95, 2.6, -1.7], .012, '#1c1e1a', 4); return m.hecho(); }
function canon() { const m = new Molde(); m.caja(0, -.24, .1, .7, .48, .6, '#454d31').barra([0, 0, .2], [0, 0, 4.1], .1, '#4f5738', 12).barra([0, 0, 2.2], [0, 0, 2.7], .15, '#454d31', 12).barra([0, 0, 3.95], [0, 0, 4.35], .16, '#33382a', 12); return m.hecho(); }

export function creaTanque(g, op, { arsenal, extra, obrador }) {
  const p = g.player, S = g.S, lista = []; let geos = null, listo = false, ant = null, dia = -1;
  function saca(x, z, yaw = 0) {
    geos ??= [casco(), torre(), canon()]; const c = g.makeCar('civil', '#5b6440'); for (const h of [...c.mesh.children]) c.mesh.remove(h); c.mesh.geometry = geos[0]; c.mesh.material = g.matCar; c.mesh.userData.nxP = true; c.mesh.layers.mask = 1;
    const to = new T.Mesh(geos[1], g.matCar), ca = new T.Mesh(geos[2], g.matCar); to.position.set(0, 1.62, .1); ca.position.set(0, .52, 1.5); to.castShadow = ca.castShadow = !op.recorta; to.userData.nxP = ca.userData.nxP = true; to.add(ca); c.mesh.add(to);
    Object.assign(c, { kind: 'tanque', vk: 'tanque', tanque: true, motor: 'diesel', acc: TANQUE.acc, max: TANQUE.max, hp: TANQUE.hp, keep: true, secOk: true, unlocked: true, to, ca, retro: 0, x, z, yaw, mode: 'parked', driver: false }); c.nxF = null; g.placeCar(c); lista.push(c); return c;
  }
  function aplasta(c) { // lo que pille por debajo
    const v = Math.hypot(c.vx, c.vz); if (v < 1.2) return; const f0 = Math.sin(c.yaw), f1 = Math.cos(c.yaw), s = Math.sign(c.fw) || 1;
    for (const o of g.cars) { if (o === c || o.tanque || o.aire || o.agua || o.tren || o.aplastado || !o.mesh) continue; const dx = o.x - c.x, dz = o.z - c.z, a = (dx * f0 + dz * f1) * s, l = Math.abs(dx * f1 - dz * f0); if (a < 0 || a > 4.4 || l > 2.3) continue; o.aplastado = true; o.mode = 'parked'; o.driver = false; o.vx = o.vz = 0; o.alto = true; /* deja de estorbar */ o.hp = Math.min(o.hp, 0); o.mesh.scale.y = .42; window.__next?.golpe?.(15, o.x, o.z); g.sacude(.35); window.__next?.solidos?.restos?.(o.x, o.mesh.position.y + .6, o.z, 0, 0, 8, o.col ?? '#777777'); g.crime(1); }
  }
  const api = {
    lista, saca, conduce(c, gas, giro, mano, dt) { orugas(c, gas, giro, mano, dt); aplasta(c); },
    monta(x, z, yaw) { if (p.car) { p.car.vx = p.car.vz = 0; g.enterExit(); } const c = saca(x, z, yaw); g.montar(c); return c; },
    dispara() {
      const c = p.car; if (!c?.tanque) return false; if (c.hp <= 0) return true; p.punchCd = TANQUE.cadencia; c.mesh.updateWorldMatrix(true, true); const o = new T.Vector3(0, 0, 4.6).applyMatrix4(c.ca.matrixWorld), f = new T.Vector3(0, 0, 1).transformDirection(c.ca.matrixWorld);
      arsenal.misil({ x: o.x, y: o.y, z: o.z }, { x: f.x * TANQUE.bala, y: f.y * TANQUE.bala, z: f.z * TANQUE.bala }); arsenal.fogonazo?.(o.x, o.y, o.z, 5); g.puff(g.smokeMat, o.x, o.y, o.z, op.directo ? 4 : 9, { s0: .5, s1: 1.4, vy0: .2, vy1: 1.2, life: 1.1, spread: 2.5 }); c.retro = 1; c.vx -= f.x * 1.3; c.vz -= f.z * 1.3; g.sacude(.6); g.crime(3); return true;
    },
    antes(dt) {
      if (!(dt > 0)) return; const b = obrador.busca('base'); if (b && !g.POI.tanque) { const c = Math.cos(b.yaw), n = Math.sin(b.yaw), x = b.x + SITIO[0] * c + SITIO[1] * n, z = b.z - SITIO[0] * n + SITIO[1] * c; g.POI.tanque = { id: 'tanque', name: 'El tanque de la base', x, z, kind: 'nx', rp: { x: x + 5, z } }; } if (b?.hecho && S.dayN !== dia && !S.inside) { dia = S.dayN; if (!lista.some((c) => c.hp > 0 && g.cars.includes(c))) { const [x, z] = b.k.W(...SITIO), c = saca(x, z, b.yaw + Math.PI); void c; } } listo = true;
      const pc = p.car?.tanque ? p.car : null; if (pc !== ant) { document.body.classList.toggle('nxTanque', !!pc); if (pc) { g.hint(op.recorta ? 'TANQUE · mira para apuntar, el botón grande dispara' : 'TANQUE · el ratón apunta, clic dispara. Gira sobre sí mismo', 4); if (!pc.visto) { pc.visto = true; g.setWanted(Math.max(S.wanted, 4)); } } ant = pc; }
      for (let i = lista.length - 1; i >= 0; i--) {
        const c = lista[i]; if (!g.cars.includes(c)) { lista.splice(i, 1); continue; } c.retro = Math.max(0, c.retro - dt * 1.6); c.ca.position.z = 1.5 - .55 * c.retro ** 2;
        if (c === pc) { const m = dif(g.camS.yaw, c.yaw); c.to.rotation.y += lim(dif(m, c.to.rotation.y), -1.5 * dt, 1.5 * dt); const e = lim(.13 - g.camS.pitch * .8, -.12, .32); c.ca.rotation.x += (-e - c.ca.rotation.x) * (1 - Math.exp(-5 * dt)); }
      }
    }, get listo() { return listo; },
  };
  extra.tanque = api; return api;
}
