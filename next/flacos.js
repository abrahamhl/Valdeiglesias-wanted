// Puntos débiles del casco: puertas tapiadas, cegadas o soldadas que se pueden forzar con el pico, el coche o explosivos del nivel que
// pone en ellas. Lo demás del centro no se rompe. Dentro queda un cofre; a los tres días alguien la vuelve a cerrar. Cuentas, en recio.js.
import { FLACOS, NIVEL, elige, entra, fuerza, nivelPico, pide } from './recio.js';
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, DIAS = 3;

export function creaFlacos(g, op, { guerrilla: G, prog, botin, delantera }) {
  const p = g.player, S = g.S; let L = null, malla = null, t = 0, cerca = null, vAnt = 0, ref = null, cd = 0; const est = () => { const n = prog.nx(); return n.fla && typeof n.fla === 'object' ? n.fla : (n.fla = {}); };
  const roto = (q) => { const d = est()[q.id]; return d !== undefined && (S.dayN || 0) - d < DIAS && (S.dayN || 0) >= d; };
  function pinta() {
    if (malla) { malla.geometry.dispose(); g.scene.remove(malla); } const m = new Molde(), F = op.recorta ? 6 : 11, C = op.recorta ? 2 : 4; /* a calidad baja, ladrillos más grandes */
    for (const q of L) {
      const a = Math.atan2(q.nx, q.nz), h = Math.max(2.1, Math.min(3.4, q.y1 - q.y0)); m.base(q.x + q.nx * .05, q.y0, q.z + q.nz * .05, a); m.caja(0, 0, -.03, 1.2, h, .05, '#14110e');
      if (roto(q)) { for (const [x, w, c, r] of [[-.62, .3, '#8f8272', .3], [.55, .36, '#a06a4c', -.4], [.1, .24, '#b9ad98', .8], [-.3, .2, '#7d4a33', 1.1]]) m.caja(x, 0, .22, w, .14, .24, c, r); if (q.nivel < 2) m.caja(.45, .1, .05, .16, 1.5, .04, '#6b4a2c', 0, 0, .35); }
      else if (q.nivel === 1) { m.caja(0, 0, 0, 1.14, h - .02, .05, '#5b3f27'); for (let i = 0; i < 4; i++) m.caja(0, .3 + i * .52, .05, 1.42, .2, .045, i % 2 ? '#a07a4b' : '#8a6539', 0, 0, [.05, -.06, .03, -.04][i]); m.caja(0, .2, .1, .16, h * .92, .04, '#94703f', 0, 0, .62); }
      else if (q.nivel === 2) for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) m.caja((c - (C - 1) / 2) * 1.2 / C + (f % 2 ? .06 : -.06), f * h / F + .01, .01, 1.2 / C - .03, h / F - .03, .07, ['#a4573a', '#8f4a31', '#b36a48'][(f * 3 + c * 5) % 3]);
      else { m.caja(0, 0, 0, 1.2, h, .07, '#59636b'); for (const x of [-.52, 0, .52]) m.caja(x, 0, .05, .09, h, .05, '#424a51'); for (const y of [.35, h * .5, h - .4]) m.caja(0, y, .07, 1.2, .1, .04, '#7b4a2c'); }
      if (!roto(q)) { m.caja(.86, 1.35, .02, .3, .3, .03, '#f1ead8'); for (let i = 0; i < q.nivel; i++) m.caja(.86 + (i - (q.nivel - 1) / 2) * .08, 1.42, .04, .045, .16, .02, '#b3261c'); } m.base(null);
    }
    malla = new T.Mesh(m.hecho(), g.matCar); malla.name = 'flacos'; malla.userData.nxP = true; malla.receiveShadow = true; g.scene.add(malla);
  }
  const cofre = (q) => ({ id: `fla:${q.id}:${est()[q.id]}`, x: q.x + q.nx * .75, z: q.z + q.nz * .75, y: q.y0 + .02, a: Math.atan2(q.nx, q.nz), u: (Math.abs(Math.sin(q.x * 3.1 + q.z)) * 97) % 1, min: FLACOS[q.nivel][2] });
  function abre(q) {
    est()[q.id] = S.dayN || 0; q.v = 0; for (let i = 0; i < 3; i++) g.puff(g.smokeMat, q.x + q.nx * .6, q.y0 + .5 + i * .6, q.z + q.nz * .6, op.directo ? 2 : 5, { s0: .4, s1: 1.4, vy0: .2, vy1: 1, life: 1.2, spread: 1.6 }); window.__next?.solidos?.restos?.(q.x + q.nx * .5, q.y0 + 1.2, q.z + q.nz * .5, q.nx * 3, q.nz * 3, op.directo ? 3 : 8, ['#8a6539', '#a4573a', '#59636b'][q.nivel - 1]);
    g.sfxShot?.('explosion', q.x, q.z); g.sacude(.5); g.crime(1); prog.da(12 * q.nivel, 'puerta forzada'); g.banner('PUERTA ABIERTA', 'Lo que había dentro, para quien llegue primero', 2.8); botin.fijos.push(cofre(q)); pinta(); g.save();
  }
  /** Un golpe con fuerza de nivel n. Devuelve si la ha notado. */
  function golpe(q, n, dano) {
    if (roto(q)) return false; const e = entra(n, q.nivel, dano); g.beep(e ? 110 : 420, .08, e ? 'square' : 'triangle', .2); g.puff(e ? g.smokeMat : g.sparkMat, q.x + q.nx * .3, p.y + 1.1, q.z + q.nz * .3, 3, { s0: .08, s1: .3, vy0: .4, vy1: 1.6, life: .4, spread: 1.4 });
    if (!e) { g.hint(`${FLACOS[q.nivel][0]}. ${pide(q.nivel)}`, 3.4); return false; } q.v = (q.v ?? FLACOS[q.nivel][1]) - e; g.sacude(.15); if (q.v <= 0) abre(q); else g.hint(`Cede: ${Math.round((1 - q.v / FLACOS[q.nivel][1]) * 100)} %`, 1); return true;
  }
  const pega = (q) => { if (p.punchCd > 0) return; p.punchCd = .42; p.punchT = .3; p.yaw = Math.atan2(-q.nx, -q.nz); golpe(q, nivelPico(G.est().h), 22); };
  g.DOORS.push({ get x() { return cerca ? cerca.x + cerca.nx * .8 : 1e6; }, get z() { return cerca ? cerca.z + cerca.nz * .8 : 1e6; }, r: 2.2, get label() { const q = cerca; if (!q) return ''; const n = nivelPico(G.est().h); return n >= q.nivel ? `Forzar: ${FLACOS[q.nivel][0].toLowerCase()}` : `${FLACOS[q.nivel][0]} · ${NIVEL[q.nivel]}`; }, short: 'FORZAR', act() { if (cerca) pega(cerca); } });
  return {
    get L() { return L; }, golpe, roto, abre,
    /** Las explosiones pueden con todas. */ onda(x, y, z, r, dano) { for (const q of L ?? []) { const d = Math.hypot(q.x - x, q.z - z); if (d < r && Math.abs(q.y0 + 1 - y) < r) golpe(q, 9, dano * 1.3 * (1 - d / r * .6)); } },
    antes(dt) {
      if (!(dt > 0) || S.inside) return; if (!L) { if (!g.PORTALES?.length || !g.POI.castillo) return; L = elige(g.PORTALES, { x: (g.POI.castillo.x + g.POI.iglesia.x) / 2, z: (g.POI.castillo.z + g.POI.iglesia.z) / 2 }, g.DOORS.filter((d) => !d.room && Math.abs(d.x) < 1e5)); pinta(); }
      if (ref !== prog.nx()) { ref = prog.nx(); for (const q of L) { q.v = undefined; if (roto(q) && !botin.fijos.some((o) => o.id === cofre(q).id)) botin.fijos.push(cofre(q)); } pinta(); }
      cd -= dt; const c = p.car; if (c && !c.aire && !c.agua) { const v = Math.max(vAnt, Math.hypot(c.vx, c.vz)); vAnt = Math.hypot(c.vx, c.vz); if (v > (c.pala ? 2 : 5.5) && cd <= 0) for (const q of L) { const f = Math.sign(c.fw || 1), x = c.x + Math.sin(c.yaw) * 2.6 * f, z = c.z + Math.cos(c.yaw) * 2.6 * f; if (Math.hypot(q.x - x, q.z - z) < 1.7 && !roto(q)) { cd = .6; golpe(q, fuerza(c, delantera(c)), v * 11); break; } } } else vAnt = 0;
      if ((t -= dt) > 0) return; t = .25; cerca = null; if (!c) for (const q of L) if (Math.abs(q.x - p.x) < 4 && Math.abs(q.z - p.z) < 4 && Math.abs(q.y0 - p.y) < 2 && !roto(q)) cerca = q;
    },
  };
}
