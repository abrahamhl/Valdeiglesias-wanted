// Seguridad de verdad en los sitios que la tendrían: la central, la base aérea y las urbanizaciones. Hay garita, rondas, cámaras que barren y
// linternas de noche. Primero sospechan, luego te hablan, y si no te vas dan la alarma: vienen los suyos en coche y, mientras, uno llama a la
// Guardia Civil. Si nadie llega a llamar, no hay sirenas. Lo mueve la misma cabeza que las cuadrillas (tropa.js).
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, R = Math.random, lim = (v, a, b) => Math.max(a, Math.min(b, v)), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;
/** Cuánto te ve alguien que mira hacia yaw: 0 nada, 1 de lleno. o: { noche, luz (linterna), lento, limpio (sin paredes por medio) } */
export function ve(dx, dz, yaw, o = {}) {
  const d = Math.hypot(dx, dz), a = Math.abs(gira(Math.atan2(dx, dz) - yaw)), al = o.noche ? (o.luz ? 24 : 13) : 36; if (d < 2.6) return 1; if (!o.limpio || d > al || a > (o.noche ? .62 : .95)) return 0;
  return lim(1.25 - d / al, .12, 1) * (o.lento ? .55 : 1);
}
/** La sospecha sube con lo que ven y baja sola. Devuelve la nueva, de 0 a 100. */
export const sospecha = (s, visto, dt, arma = false) => lim(s + (visto > 0 ? visto * (arma ? 95 : 42) : -9) * dt, 0, 100);
/** Cuántos vienen de refuerzo y cuántas estrellas te caen si llaman. */
export const REFUERZO = { cerrado: [4, 3], urba: [3, 2] };
/** Segundos desde la alarma hasta que descuelgan, y lo que tardan en darte por perdido. */
export const PLAZOS = { llama: 14, olvida: 28 };
/** [clave, nombre, tipo, x, z, medio ancho, medio fondo, gente, cuerpo]. Los de tipo urba no prohíben el paso: miran que nadie la líe. */
export const RECINTOS = [
  ['central', 'la central', 'cerrado', 3340, 302, 231, 149, 6, 'Vigilante'], ['base', 'la base aérea', 'cerrado', 2901, -1167, 189, 58, 6, 'Centinela'],
  ['costa', 'Costa de Madrid', 'urba', 1500, -3300, 900, 900, 3, 'Vigilante'], ['sanramon', 'San Ramón', 'urba', 4050, -2250, 620, 700, 3, 'Vigilante'], ['pelayos', 'Pelayos', 'urba', 5450, 330, 480, 360, 3, 'Vigilante'],
];
/** Rondas de los recintos cerrados, en metros desde el centro. La primera de cada uno es la de la garita: no se mueve. */
const RONDAS = {
  central: [[[-13, 147]], [[-4, 149]], [[-200, 112], [-60, 92], [30, 90], [200, 112]], [[215, 100], [215, -20], [215, -135], [120, -135]], [[-215, 110], [-215, -20], [-215, -138], [-90, -138]], [[70, 60], [70, -10], [20, -10], [20, 60]]],
  base: [[[-184, 50]], [[-184, 30]], [[-170, 40], [0, 44], [160, 40], [0, 44]], [[170, -30], [170, 30], [120, 44]], [[-150, -50], [0, -52], [150, -50]], [[-60, 20], [60, 20]]],
};
const CAMARAS = { central: [[-90, 71, 0], [128, 47, 0], [58, -24, Math.PI], [-172, 76, .4]], base: [[-188, 44, -1.6], [0, -40, 0], [150, 40, 2.6]] };

export function creaGuardas(g, op, { ley, tropa, arsenal, prog, extra }) {
  const S = g.S, p = g.player, V = new Map(); let t = 0, tS = 0, balas = S.ammo, oido = 0; const noche = () => { const h = g.hora ?? 12; return h < 7 || h >= 21; }, vivo = (b) => b.st !== 'down' && g.brawlers.includes(b), alto = () => p.car?.aire || p.car?.alto || p.y > g.hgt(p.x, p.z) + 14;
  const H = document.createElement('div'); H.id = 'nxVi'; H.innerHTML = '<i><u></u></i><span></span>'; document.body.append(H); const hU = H.firstChild.firstChild, hS = H.lastChild;
  const dentro = (r) => Math.abs(p.x - r[3]) < r[5] && Math.abs(p.z - r[4]) < r[6], armado = () => S.eq && S.eq !== 'puno' && g.WEAP[S.eq]?.gun, ropa = (r) => r[0] === 'base' ? ['#4d5a3c', '#3b4530'] : ['#262b33', '#1a1d22'];

  function guarda(r, x, z) {
    const [c, q] = ropa(r), m = g.personMesh(c, g.pickM(g.SKINS), q, '#1b130d', { cap: q, belt: '#111' }), b = { g: m, x, z, yaw: R() * TAU, hp: 95, st: 'flee2', cd: 1, ph: R() * 6, punchT: 0, vx: 0, vz: 0, y: 0, vy: 0, tm: 0, armed: false, hx: x, hz: z, guarda: r[0], nx: { tN: R(), esq: null, ato: 0, des: 0, lado: R() < .5 ? 1 : -1 } };
    const n = g.textSprite(r[8], .22, '#fff', 'rgba(20,24,30,.7)'); n.position.y = 2.15; m.add(n); m.position.set(x, g.hgt(x, z), z); g.scene.add(m); g.brawlers.push(b); return b;
  }
  const luzG = T && new T.ConeGeometry(2.6, 11, 14, 1, true).translate(0, -5.5, 0).rotateX(-Math.PI / 2 - .12), luzM = T && new T.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .1, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  let camG = null; const camara = () => camG ??= new Molde().barra([0, 0, -.5], [0, 0, 0], .05, '#4a5057', 6).caja(0, -.14, .1, .2, .22, .5, '#e9e9e4').caja(0, -.1, .36, .14, .14, .04, '#111').hecho();

  function monta(r) {
    const id = r[0], n = op.directo ? Math.min(4, r[7]) : r[7], v = { r, L: [], cam: [], s: 0, f: 'calma', t: 0, vis: 0, ref: [], aviso: 0, sin: 0, G: new T.Group() };
    if (r[2] === 'cerrado') { const Q = RONDAS[id]; for (let i = 0; i < n; i++) { const o = Q[i % Q.length].map(([x, z]) => ({ x: r[3] + x, z: r[4] + z })), b = guarda(r, o[0].x, o[0].z); b.ruta = o; b.paso = 0; b.para = 1; b.yaw0 = i < 2 ? 0 : null; if (id === 'base' && i < 2) b.yaw0 = -Math.PI / 2; v.L.push(b); }
      if (!op.directo) for (const b of v.L.slice(2)) { const l = b.luz = new T.Mesh(luzG, luzM); l.position.set(0, 1.25, .3); l.visible = false; b.g.add(l); }
      for (const [x, z, a] of CAMARAS[id]) { const m = new T.Mesh(camara(), g.matCar), X = r[3] + x, Z = r[4] + z; m.position.set(X, g.hgt(X, Z) + 4.6, Z); v.G.add(m); v.cam.push({ m, x: X, z: Z, a, y: a }); } }
    g.scene.add(v.G); V.set(id, v); return v;
  }
  function quita(id) { const v = V.get(id); if (!v) return; if (v.T) tropa.quita(v.T); for (const b of [...v.L, ...v.ref]) { const i = g.brawlers.indexOf(b); if (i >= 0) { g.brawlers.splice(i, 1); g.scene.remove(b.g); } } if (v.coche && g.cars.includes(v.coche) && v.coche !== p.car) g.removeCar(v.coche); g.scene.remove(v.G); V.delete(id); }
  /** En las urbanizaciones van en coche rotulado y aparecen por donde andas: nunca delante de tus ojos. */
  function rondan(v) {
    const r = v.r; v.L = v.L.filter((b) => { if (vivo(b) && Math.hypot(b.x - p.x, b.z - p.z) < 130) return true; const i = g.brawlers.indexOf(b); if (i >= 0) { g.brawlers.splice(i, 1); g.scene.remove(b.g); } return false; });
    if (v.L.length >= (op.directo ? 1 : 2) || p.car && Math.hypot(p.car.vx, p.car.vz) > 14) return; const a = g.camS.yaw + Math.PI + (R() - .5) * 2, q = g.nearSeg(p.x + Math.sin(a) * 58, p.z + Math.cos(a) * 58, 45, (s) => s.drive); if (!q) return; const s = q.s, w = s.w / 2 + .5, x = s.ax + s.dx * q.t - s.dz * w, z = s.az + s.dz * q.t + s.dx * w; if (Math.hypot(x - p.x, z - p.z) < 34) return;
    const b = guarda(r, x, z); b.ruta = [{ x, z }, { x: s.ax - s.dz * w, z: s.az + s.dx * w }, { x: s.ax + s.dx * s.len - s.dz * w, z: s.az + s.dz * s.len + s.dx * w }]; b.paso = 1; b.para = 0; v.L.push(b);
  }

  // ---------- de la calma a la alarma ----------
  function charla(v, b) {
    v.f = 'aviso'; v.t = 0; v.quien = b; b.nx.viene = true; g.hint(v.r[2] === 'cerrado' ? `${v.r[8]}: «¡Eh! Aquí no se puede estar. Por donde has venido»` : `${v.r[8]}: «Guarda eso ahora mismo, que llamo»`, 3.2);
  }
  function alarma(v, por) {
    if (v.f === 'alarma') return; v.f = 'alarma'; v.t = 0; v.sin = 0; v.llamado = false; v.ult = { x: p.x, z: p.z }; const cer = v.r[2] === 'cerrado', L = v.L.filter(vivo); v.T = tropa.forma(L, { c: v.ult, r: 16, armados: cer ? 2 : 0, punt: v.r[0] === 'base' ? .34 : .24, arma: v.r[0] === 'base' ? 'fusil' : 'pistola', moral: false });
    for (const b of L) if (b.luz) b.luz.visible = noche(); prog.nx().gua ??= {}; const q = prog.nx().gua; q[v.r[0]] = (q[v.r[0]] ?? 0) + 1; g.banner('¡ALARMA!', `${por ?? 'Te han visto'}. Si llegan a llamar, viene la Guardia Civil`, 3.2); ley.mueve?.(-2); extra.alAlarma?.(v.r[0]);
  }
  function refuerzos(v) {
    const [n0] = REFUERZO[v.r[2]], n = op.directo ? n0 - 1 : n0; let e; if (v.r[2] === 'cerrado') { const q = RONDAS[v.r[0]][0][0]; e = { x: v.r[3] + q[0], z: v.r[4] + q[1] }; } else { const a = g.camS.yaw + Math.PI, s = g.nearSeg(p.x + Math.sin(a) * 55, p.z + Math.cos(a) * 55, 60, (k) => k.drive); if (!s) return; e = { x: s.s.ax + s.s.dx * s.t, z: s.s.az + s.s.dz * s.t }; }
    if (Math.hypot(e.x - p.x, e.z - p.z) < 25) { e.x += (e.x - p.x) || 20; e.z += (e.z - p.z) || 20; } const c = v.coche = g.makeCar('civil', v.r[0] === 'base' ? '#4d5a3c' : '#e8e8e4'); c.x = e.x; c.z = e.z; c.yaw = Math.atan2(p.x - e.x, p.z - e.z); c.mode = 'parked'; c.keep = true; c.noSteal = false; g.placeCar(c);
    for (let i = 0; i < n; i++) { const a = i / n * TAU; v.ref.push(guarda(v.r, e.x + Math.sin(a) * 2.6, e.z + Math.cos(a) * 2.6)); } const T2 = tropa.forma(v.ref, { c: v.ult, r: 16, armados: 1, punt: .28, arma: v.r[0] === 'base' ? 'fusil' : 'pistola', moral: false }); v.T2 = T2; g.uiSnd('door'); g.hint('Llegan refuerzos de seguridad', 2.4);
  }
  function calma(v) {
    v.f = 'calma'; v.s = 0; v.t = 0; for (const T2 of [v.T, v.T2]) if (T2) { tropa.todas.delete(T2); for (const b of T2.L) if (vivo(b)) { b.st = 'flee2'; b.tira = null; b.nx.viene = false; } } v.T = v.T2 = null; const F = v.ref; v.ref = []; for (const b of F) { const i = g.brawlers.indexOf(b); if (i >= 0) { g.brawlers.splice(i, 1); g.scene.remove(b.g); } } if (v.coche && v.coche !== p.car && g.cars.includes(v.coche)) g.removeCar(v.coche); v.coche = null; g.hint('Han dejado de buscarte. Seguridad vuelve a lo suyo', 2.6);
  }
  const permiso = (v) => (v.r[2] === 'cerrado' ? S.pase || extra.alarma?.() || S.mission && extra.guardaDuerme : false) && !armado();
  /** ¿Estás haciendo algo que a esta gente le importe? */
  const canta = (v) => v.r[2] === 'cerrado' ? dentro(v.r) && !permiso(v) : S.wanted > 0 || armado() || oido > 0;

  function vigila(v, dt) {
    const N = noche(), cer = v.r[2] === 'cerrado', malo = !S.inside && !alto() && S.over <= 0 && canta(v), lento = !p.car && Math.hypot(p.vx, p.vz) < 2.6; let vis = 0, quien = null;
    if (malo) { for (const b of v.L) if (vivo(b)) { const dx = p.x - b.x, dz = p.z - b.z; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) continue; const w = ve(dx, dz, b.yaw, { noche: N, luz: cer, lento, limpio: g.clearLine(b.x, b.z, p.x, p.z) }); if (w > vis) { vis = w; quien = b; } } for (const c of v.cam) if (c.m.visible && !(v.corte > 0)) { const w = ve(p.x - c.x, p.z - c.z, c.y, { limpio: g.clearLine(c.x, c.z, p.x, p.z), noche: false, lento }) * .6; if (w > vis) { vis = w; quien = null; } } if (oido > 0 && v.L.some((b) => vivo(b) && Math.hypot(b.x - p.x, b.z - p.z) < 95)) vis = Math.max(vis, .9); }
    v.vis = vis; if (v.corte > 0) v.corte -= dt; if (v.L.some((b) => b.hp < b.hp0)) { for (const b of v.L) b.hp0 = b.hp; if (v.f !== 'alarma') return alarma(v, 'Has atacado a un guarda'); } for (const b of v.L) b.hp0 ??= b.hp;
    if (v.f === 'calma' || v.f === 'aviso') {
      v.s = sospecha(v.s, vis, dt * (v.f === 'aviso' && vis > 0 && !armado() && oido <= 0 ? .3 : 1), armado() || oido > 0); v.t += dt; if (v.f === 'calma' && v.s > 45) charla(v, quien ?? v.L.find(vivo)); if (v.f === 'aviso' && v.s < 5) { v.f = 'calma'; if (v.quien) v.quien.nx.viene = false; g.hint('Se da la vuelta: no eras nadie', 2); } if (v.s >= 100) alarma(v, quien ? 'Te han visto' : 'Te ha pillado una cámara'); return;
    }
    v.t += dt; const L = [...v.L, ...v.ref].filter(vivo); if (vis > 0 || L.some((b) => Math.hypot(b.x - p.x, b.z - p.z) < 14)) { v.sin = 0; v.ult.x = p.x; v.ult.z = p.z; } else v.sin += dt;
    if (!v.llamado && v.t > PLAZOS.llama) { v.llamado = true; if (L.length) { const [, w] = REFUERZO[v.r[2]]; g.setWanted(Math.max(S.wanted, w)); g.banner('HAN LLAMADO', 'La Guardia Civil viene de camino', 2.8); } else { g.hint('No ha quedado nadie para llamar. Tienes un rato', 3); v.s = 0; } } if (!v.vino && v.t > 7 && L.length) { v.vino = true; refuerzos(v); }
    if ((v.sin > PLAZOS.olvida || S.over > 0 || S.inside && v.sin > 8) && (S.wanted === 0 || v.sin > 50)) { v.vino = false; calma(v); }
  }
  /** Rondas: andar de punto en punto, pararse a mirar y, si hay sospecha, ir a ver. */
  function anda(v, dt) {
    const N = noche(); for (const b of v.L) {
      if (!vivo(b) || b.st !== 'flee2') continue; b.evt = false; const d = Math.hypot(b.x - p.x, b.z - p.z); b.g.visible = d < 240; if (d > 150) continue; if (b.luz) b.luz.visible = N;
      if (b.nx.viene || v.s > 25 && v.vis > 0 && d < 34) { if (d > 3.2 && b.nx.viene) tropa.anda(b, p.x, p.z, 3.1, dt); else { tropa.mira(b, p); tropa.quieto(b); tropa.gesto(b, 'Hablar'); } }
      else { const o = b.ruta[b.paso]; if (b.para > 0) { b.para -= dt; tropa.quieto(b); if (b.yaw0 !== null && b.yaw0 !== undefined) { b.yaw = b.yaw0; tropa.gesto(b, 'Guardia'); } else b.yaw += Math.sin(performance.now() / 900 + b.ph) * dt * .7; } else if (tropa.anda(b, o.x, o.z, 1.7, dt) < 1.2) { b.para = b.ruta.length > 1 ? 1.5 + R() * 3 : 6; b.paso = (b.paso + 1) % b.ruta.length; } }
      b.x += b.vx * dt; b.z += b.vz * dt; b.vx *= .85; b.vz *= .85; b.g.position.set(b.x, g.hgt(b.x, b.z) + .06, b.z); b.g.rotation.y = b.yaw;
    }
    for (const c of v.cam) { c.y = c.a + Math.sin(performance.now() / 2600 + c.x) * .95 * (v.corte > 0 ? 0 : 1); c.m.rotation.set(v.corte > 0 ? .6 : .28, c.y, 0, 'YXZ'); }
  }
  // el cuadro de la luz, detrás de la garita: sin cámaras durante minuto y medio
  { const r = RECINTOS[0]; g.DOORS.push({ x: r[3] - 27.4, z: r[4] + 141.6, r: 2.2, label: 'Cortar las cámaras de la central', short: 'CORTAR CÁMARAS', act: () => { const v = V.get('central'); if (!v) return; v.corte = 90; g.uiSnd('click'); g.hint('Cámaras fuera durante minuto y medio. Las rondas siguen', 3.4); } }); }

  const api = {
    V, RECINTOS, dentro: (id) => dentro(RECINTOS.find((r) => r[0] === id)), alarma: (id, por) => { const v = V.get(id); if (v) alarma(v, por); }, estado: (id) => V.get(id)?.f ?? 'lejos', get sirena() { for (const v of V.values()) if (v.f === 'alarma') return v; return null; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; if (S.ammo < balas) oido = 1.6; balas = S.ammo; oido = Math.max(0, oido - dt);
      for (const v of V.values()) { anda(v, dt); if (v.f === 'alarma' && v.r[2] === 'cerrado' && (tS -= dt) <= 0 && Math.hypot(p.x - v.r[3], p.z - v.r[4]) < 420) { tS = .62; v.son = !v.son; g.beep(v.son ? 620 : 470, .5, 'sawtooth', .035); } }
      if ((t -= dt) > 0) return; const q = .15 - t; t = .15; let a = null;
      for (const r of RECINTOS) { const dx = Math.max(0, Math.abs(p.x - r[3]) - r[5]), dz = Math.max(0, Math.abs(p.z - r[4]) - r[6]), d = Math.hypot(dx, dz), v = V.get(r[0]); if (!v) { if (d < (r[2] === 'cerrado' ? 170 : 1) && !S.inside) monta(r); continue; } if (d > (r[2] === 'cerrado' ? 260 : 90) && v.f !== 'alarma' || d > 600) { quita(r[0]); continue; } if (r[2] === 'urba' && v.f !== 'alarma' && (v.tr = (v.tr ?? 0) - q) <= 0) { v.tr = 3; rondan(v); } vigila(v, q); if (v.s > 3 && v.f !== 'alarma' || v.f === 'alarma') a = v; }
      const on = !!a && !S.inside && !g.cine && S.over <= 0; H.classList.toggle('on', on); if (on) { const al = a.f === 'alarma', f = al ? (a.llamado ? 1 : 1 - lim(a.t / PLAZOS.llama, 0, 1)) : a.s / 100, tx = al ? (a.llamado ? a.sin > 3 ? `Te buscan · ${Math.max(0, Math.ceil(PLAZOS.olvida - a.sin))} s` : 'Escóndete o vete' : 'Están llamando a la Guardia Civil') : a.vis > 0 ? 'Te están viendo' : 'Sospechan'; hU.style.width = (f * 100).toFixed(0) + '%'; H.classList.toggle('al', al); if (hS.textContent !== tx) hS.textContent = tx; }
    },
  };
  return api;
}
