// Que los enemigos sean gente y no salgan de una fábrica: cada uno con su ropa, su altura y su cuerpo; si están esperando, hacen corro alrededor
// de una lumbre en vez de pasear como peonzas; y si vienen a por ti, llegan corriendo desde donde no los estás viendo, nunca de la nada.
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, R = Math.random;
/** ¿Lo está viendo la cámara? (dx, dz) desde ella; yaw hacia dónde mira; medio = medio ángulo en radianes. */
export const aLaVista = (dx, dz, yaw, medio = 1.15) => { const d = Math.hypot(dx, dz) || 1; return (dx * Math.sin(yaw) + dz * Math.cos(yaw)) / d > Math.cos(medio); };
/** Por dónde entran: a `lejos` metros de ti, fuera de cámara y lo más cerca posible de donde iban a aparecer. */
export function porDonde(px, pz, yaw, x, z, lejos, vale = () => true) { let m = null, md = 1e9; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, X = px + Math.sin(a) * lejos, Z = pz + Math.cos(a) * lejos; if (aLaVista(X - px, Z - pz, yaw)) continue; const d = Math.hypot(X - x, Z - z); if (d < md && vale(X, Z)) { md = d; m = { x: X, z: Z }; } } return m; }
const ROPA = ['#2f3b2c', '#5a4632', '#7a2f28', '#27364a', '#8a8272', '#1d1f23', '#6b5b3a', '#43546b', '#a3412f', '#c9b48a'], PANT = ['#2b3442', '#3a3128', '#1b1d21', '#4a4a3a', '#5c5348'], PELO = ['#1b120d', '#3a2616', '#0d0b0b', '#6b4a2a', '#8d8a86'], GESTO = ['Hablar', 'Bebe', 'Telefono', 'Hablar', 'Brazos', 'Hablar'];

export function creaCuadrilla(g, op) {
  const S = g.S, p = g.player, lumbres = [], O = {}; let t = 0;
  /** Le cambia el cuerpo a uno recién creado: el del juego era el mismo muñeco morado para todos. */
  function viste(b) {
    const v = g.personMesh(g.pickM(ROPA), g.pickM(g.SKINS), g.pickM(PANT), g.pickM(PELO), { mujer: R() < .25, cap: R() < .3 ? g.pickM(ROPA) : null }); for (const c of [...b.g.children]) if (c.isSprite) { b.g.remove(c); v.add(c); b.rot = c; }
    v.position.copy(b.g.position); v.rotation.copy(b.g.rotation); const e = .93 + R() * .13; v.scale.set(e * (.95 + R() * .12), e, e * (.95 + R() * .12)); g.scene.remove(b.g); g.scene.add(v); b.g = v;
  }
  function lumbre(x, z) {
    const m = new Molde(), l = new Molde(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; m.pon(new T.DodecahedronGeometry(.17, 0), i % 2 ? '#7d776c' : '#8f897d', Math.sin(a) * .62, .08, Math.cos(a) * .62, a, a * 2); } for (let i = 0; i < 4; i++) m.barra([Math.sin(i * 1.57) * .45, .06, Math.cos(i * 1.57) * .45], [-Math.sin(i * 1.57) * .1, .4, -Math.cos(i * 1.57) * .1], .06, '#3a271a', 5);
    for (let i = 0; i < 3; i++) m.caja(Math.sin(i * 2.1 + .5) * 2.7, 0, Math.cos(i * 2.1 + .5) * 2.7, .42, .3, .32, ['#a97b4c', '#3f5b48', '#6d3a2a'][i], i); for (const [r, h, c, y] of [[.26, .85, '#ff7a1a', .1], [.15, .6, '#ffd257', .12]]) l.pon(new T.ConeGeometry(r, h, 6), c, 0, y + h / 2, 0);
    const o = new T.Group(), a = new T.Mesh(m.hecho(), g.matCar), f = new T.Mesh(l.hecho(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .9 })); a.castShadow = !op.directo; a.userData.nxP = f.userData.nxP = true; o.add(a, f); o.position.set(x, g.hgt(x, z), z); g.scene.add(o); return { o, f, x, z };
  }
  /** Los que esperan: sentados a su aire alrededor de la lumbre, mirando al centro. */
  function corro(L, x, z, tipo) {
    if (!L.length || S.inside) return L; const tmp = { x, z }; g.collideCircle(tmp, 3, 0); x = tmp.x; z = tmp.z; L.forEach((b, i) => { const a = i / L.length * 6.283 + .3, r = 1.7 + (i % 2) * .35; b.x = b.hx = x + Math.sin(a) * r; b.z = b.hz = z + Math.cos(a) * r; b.yaw = a + Math.PI; b.st = 'idle'; b.corro = true; b.g.userData.accion = { n: GESTO[i % GESTO.length], bucle: true, t: R() * 3, v: .85 + R() * .3 }; }); const q = lumbre(x, z); q.L = L; q.de = [...L]; lumbres.push(q); const at = window.__next?.atrezo; at?.levanta(tipo ?? at.segun(x, z, L.length), x, z, { de: q.de, calidad: L.length > 4 ? 2 : 1 }); return L;
  }
  const ant = g.spawnFoes; g.spawnFoes = (x, z, n, label, room, r) => {
    const L = ant(x, z, n, label, room, r); for (const b of L) viste(b); if (room || S.inside || p.car?.aire) return L; const yaw = g.camS.yaw, d = Math.hypot(x - p.x, z - p.z);
    if (d < 70 && aLaVista(x - p.x, z - p.z, yaw) || d < 14) { const q = porDonde(p.x, p.z, yaw, x, z, 34, (X, Z) => { O.x = X; O.z = Z; g.collideCircle(O, 1.2, 0); return Math.hypot(O.x - X, O.z - Z) < .05 && !g.COM?.enLago?.(X, Z); }); if (q) for (const b of L) { b.x = q.x + (R() - .5) * 5; b.z = q.z + (R() - .5) * 5; b.llega = 1; b.g.position.set(b.x, g.hgt(b.x, b.z), b.z); } }
    return L;
  };
  return {
    corro, viste, get lumbres() { return lumbres.length; },
    antes(dt) {
      if (!(dt > 0)) return; for (const q of lumbres) if (q.o.visible) { const s = 1 + Math.sin(performance.now() / 70 + q.x) * .13; q.f.scale.set(1 / s, s, 1 / s); q.f.rotation.y += dt * 2; }
      if ((t -= dt) > 0) return; t = .3;
      for (const b of g.brawlers) { if (b.rot) b.rot.visible = b.st === 'fight' && Math.hypot(b.x - p.x, b.z - p.z) < 16; if (b.corro && b.st !== 'idle') { b.corro = false; b.g.userData.accion = null; for (const o of g.brawlers) if (o.corro && Math.hypot(o.x - b.x, o.z - b.z) < 8) { o.corro = false; o.st = 'fight'; o.g.userData.accion = null; } } }
      for (let i = lumbres.length - 1; i >= 0; i--) { const q = lumbres[i], d = Math.hypot(q.x - p.x, q.z - p.z); q.o.visible = !S.inside && d < 220; if (!q.de.some((b) => g.brawlers.includes(b)) && d > 40 || d > 400) { g.scene.remove(q.o); q.o.traverse((o) => o.geometry?.dispose()); lumbres.splice(i, 1); } }
    },
  };
}
