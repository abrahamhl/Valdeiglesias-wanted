// El decorado de las misiones, los sucesos y la guerrilla: parapetos, mesa de mando, red de camuflaje, bidones con lumbre, mesas de verbena…
// Las piezas se modelan en Blender (scripts/blender/muebles.py) y se cargan solas al empezar a jugar. Cada decorado es una sola malla más la
// lumbre, se apoya en el suelo de cada sitio, tapa las balas y choca. Los cajones se abren cuando has echado a quien los guardaba.
import { aprieta } from './molde.js';
import { contenido } from './rareza.js';
const T = globalThis.window?.THREE, R = Math.random; let D = null; const geos = new Map();
/** Una pieza lista para meter en un molde ({ L, origen }), o null si aún no se ha cargado. Devuelve siempre una copia. */
export function pieza(k) {
  if (!D?.[k]) return null; let G = geos.get(k); if (!G) {
    const by = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer, [p, n, c, i] = D[k]; G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(Float32Array.from(new Int16Array(by(p)), (v) => v / 4000), 3)); G.setAttribute('normal', new T.BufferAttribute(Float32Array.from(new Int8Array(by(n)), (v) => v / 127), 3)); G.setAttribute('color', new T.BufferAttribute(Float32Array.from(new Uint8Array(by(c)), (v) => (v / 255) ** 2.2), 3)); G.setIndex(new T.BufferAttribute(new Uint16Array(by(i)), 1)); geos.set(k, G);
  } return G.index ? G.toNonIndexed() : G.clone();
}
/** Mete la pieza en el molde de una base, un sitio…; false si aún no está. */
export function mete(m, k, x = 0, y = 0, z = 0, ry = 0) { const G = pieza(k); if (!G) return false; m.pon(G, null, x, y, z, ry); return true; }
export const listo = () => !!D;
/** Cada decorado: [pieza, x, z, giro, radio de choque, alto]. El corro y su lumbre van en el centro: a menos de 3 m no se pone nada. */
export const DECORADOS = {
  mando: [['camuflaje', 0, -5.6, 0, 0, 0], ['mapa', 0, -5.6, 0, .85, 1], ['cajon', 2, -6.6, .2, .5, .6], ['foco', 3.8, -3.2, -2.4, .3, 2], ['generador', 4.9, -4.4, .6, .5, .8], ['palet', -4.2, -3.4, .7, .8, 1.1], ['sacos', 0, 5.2, 0, 1.3, .8], ['sacos', 5.4, 2.4, 1.2, 1.3, .8], ['tienda', -5.6, 2.2, 1.9, 1.3, 1.6]],
  barrio: [['sofa', 0, -3.6, 0, .85, .9], ['bidon', 3.3, -2.4, 0, .34, .9], ['cajon', -2.9, -3.1, .5, .5, .6], ['palet', 4.3, 1.8, 1.7, .8, 1.1], ['erizo', -4.3, 2.6, .4, .6, 1.1], ['erizo', -5.5, .8, 1.3, .6, 1.1], ['sacos', 1.2, 5, .1, 1.3, .8]],
  puesto: [['sacos', 0, 4.6, 0, 1.3, .8], ['sacos', -4.6, 0, -1.57, 1.3, .8], ['cajon', 2.9, -2.6, .4, .5, .6], ['foco', -3.4, -3.4, .8, .3, 2], ['alambrada', 4.8, 2.6, 1.9, .9, 1], ['bidon', 3.4, .8, 0, .34, .9]],
  monte: [['tienda', 0, -4.8, 0, 1.3, 1.6], ['cajon', 3.2, -2.4, .7, .5, .6], ['tienda', -4.8, -1.4, 1.2, 1.3, 1.6]],
  verbena: [['banquete', -5.2, 1, 1.57, 1.1, .9], ['banquete', 5.4, 4.2, 1.57, 1.1, .9], ['bidon', -5.4, -3, 0, .34, .9]],
};

export function creaAtrezo(g, op, { suelto, prog }) {
  const p = g.player, S = g.S, vivos = [], O = {}; let pide = null, t = 0, fuego = null, cerca = null;
  // con la dirección calculada para que el empaquetador de la app no lo meta en main.js (scripts/next-navegador.mjs lo deja suelto)
  const carga = () => pide ??= import(new URL('./atrezo-datos.js', import.meta.url).href).then((m) => { D = m.MUEBLES; }).catch((e) => { pide = null; console.error('atrezo', e); });
  const firme = (x, z) => g.hgt(x, z) + (g.firme?.(x, z) || 0);
  const cabe = (x, z, r) => { O.x = x; O.z = z; g.collideCircle(O, Math.max(.5, r), 0); return Math.hypot(O.x - x, O.z - z) < .06 && !g.roadHitEx?.(x, z, r * .5) && Math.abs(g.hgt(x + r, z) - g.hgt(x - r, z)) < .3 + r * .5 && Math.abs(g.hgt(x, z + r) - g.hgt(x, z - r)) < .3 + r * .5 && !g.DOORS.some((d) => Math.hypot(d.x - x, d.z - z) < r + 1.4); };
  const mallaDe = (k) => { const G = pieza(k); const o = new T.Mesh(G, g.matCar); o.castShadow = !op.directo; o.userData.nxP = true; G.computeBoundingSphere(); return o; };
  const llama = () => { fuego ??= (() => { const L = [[.2, .62, '#ff7a1a'], [.11, .45, '#ffd257']].map(([r, h, c]) => { const G = new T.ConeGeometry(r, h, 6).toNonIndexed().translate(0, h / 2, 0), n = G.attributes.position.count, k = new T.Color(c), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); G.setAttribute('color', new T.BufferAttribute(a, 3)); return G; }); return [L, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .9 })]; })(); const o = new T.Group(); for (const G of fuego[0]) { const m = new T.Mesh(G, fuego[1]); m.userData.nxP = true; o.add(m); } return o; };
  /** Levanta un decorado alrededor de (x, z). de: quienes lo guardan (los cajones se abren cuando no queda nadie). Devuelve { fuera() }. */
  function levanta(tipo, x, z, { yaw = R() * 6.283, de = null, calidad = 1, sin = null, fijo = false } = {}) {
    const q = { tipo, x, z, cir: [], caj: [], fue: [], de, calidad, fijo, o: null, muerto: false, fuera() { quita(q); } }; vivos.push(q);
    q.hace = () => {
      const s = Math.sin(yaw), c = Math.cos(yaw), G = q.o = new T.Group(), P = [], M = new T.Matrix4();
      for (const [k, a, b, ry, r, alto] of DECORADOS[tipo]) {
        if (k === sin || op.directo && /camuflaje|foco|generador|palet/.test(k)) continue; const X = x + a * c + b * s, Z = z - a * s + b * c; if (!cabe(X, Z, Math.max(.45, r)) || Math.hypot(X - p.x, Z - p.z) < 1.6) continue; const y = firme(X, Z);
        if (k === 'cajon') { const o = mallaDe(k); o.position.set(X, y, Z); o.rotation.y = yaw + ry; G.add(o); q.caj.push({ o, x: X, z: Z, y, a: yaw + ry }); } else { const e = pieza(k); if (!e) continue; e.applyMatrix4(M.makeRotationY(yaw + ry).setPosition(X, y, Z)); P.push(e); }
        if (k === 'bidon') { const o = llama(); o.position.set(X, y + .75, Z); G.add(o); q.fue.push(o); } if (r) { if (k === 'sacos' || k === 'alambrada' || k === 'banquete') for (const u of [-1, 0, 1]) { const A = yaw + ry; q.cir.push(g.addCirc(X + Math.cos(A) * u * r * .85, Z - Math.sin(A) * u * r * .85, r * .42, y + alto)); } else q.cir.push(g.addCirc(X, Z, r, y + alto)); }
      }
      if (P.length) { const n = P.reduce((a, e) => a + e.attributes.position.count, 0), J = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const A = new Float32Array(n * 3); let i = 0; for (const e of P) { A.set(e.attributes[k].array, i); i += e.attributes[k].array.length; } J.setAttribute(k, new T.BufferAttribute(A, 3)); } J.computeBoundingSphere(); const o = new T.Mesh(aprieta(J), g.matCar); o.castShadow = !op.directo; o.receiveShadow = true; o.userData.nxP = true; G.add(o); }
      g.scene.add(G);
    };
    if (D) { if (Math.hypot(x - p.x, z - p.z) < 260) q.hace(); } else carga(); return q;
  }
  function quita(q) { if (q.muerto) return; q.muerto = true; const i = vivos.indexOf(q); if (i >= 0) vivos.splice(i, 1); baja(q); }
  function baja(q) { for (const c of q.cir.splice(0)) if (c) { c.r = 0; window.__next?.solidos?.quitaCirc?.(c); } if (q.o) { for (const o of q.o.children) if (o.isMesh) o.geometry.dispose(); g.scene.remove(q.o); q.o = null; } if (cerca && q.caj.includes(cerca[1])) cerca = null; q.caj = []; q.fue = []; }
  const solo = (q) => { const L = typeof q.de === 'function' ? q.de() : q.de; return q.de ? !!L && !L.some((b) => b.st !== 'down' && g.brawlers.includes(b)) : true; };
  /** Abre un cajón: material, balas y, a veces, algo mejor. Se queda abierto a la vista. */
  function abre(q, c) {
    if (c.ab) return; c.ab = true; const G = pieza('cajonab'); if (G) { c.o.geometry.dispose(); c.o.geometry = G; G.computeBoundingSphere(); } const o = contenido(q.calidad), dx = Math.sin(c.a), dz = Math.cos(c.a), X = c.x + dx * .5, Z = c.z + dz * .5;
    if (o.euros) suelto.tira('euros', Math.round(o.euros * .6), X, c.y + .8, Z, dx, dz, 1.6, 3); for (const [k, n] of Object.entries(o.mat)) suelto.tira(k, n, X, c.y + .8, Z, dx, dz, 1.4); if (o.pieza) suelto.tira(o.pieza[0], o.pieza[1], X, c.y + .8, Z, dx, dz, 1.4, 1);
    S.ammo += 24 + q.calidad * 12; g.updWeapHUD(); g.puff(g.sparkMat, c.x, c.y + .7, c.z, 8, { s0: .06, s1: .02, vy0: 1.5, vy1: 3.5, life: .7, spread: 1.6 }); g.uiSnd('pickup'); g.hint(`Suministros: +${24 + q.calidad * 12} balas y lo que hay en el suelo`, 3); prog.da(12, 'suministros'); g.save();
  }
  g.DOORS.push({ get x() { return cerca ? cerca[1].x : 1e6; }, get z() { return cerca ? cerca[1].z : 1e6; }, r: 1.9, label: 'Abrir los suministros', short: 'ABRIR', act: () => { const c = cerca; cerca = null; if (c) abre(...c); } });
  /** El sitio de la próxima pelea de la misión se monta antes de que llegues: que esté allí, no que aparezca delante de ti. */
  let hecho = null;
  function mision() {
    const m = S.mission; if (!m) { hecho = null; return; } const L = m.steps; for (let i = S.step; i < Math.min(L.length, S.step + 4); i++) { const st = L[i], c = st.custom; if (!c?.n0 || c.sala || !c.donde || hecho === st) continue; const q = c.donde(); if (!q || !(Math.hypot(q.x - p.x, q.z - p.z) > 55)) return; hecho = st; if (i > S.step) st.L = null; levanta(api.segun(q.x, q.z, c.n0), q.x, q.z, { de: () => st.L?.length ? st.L : null, calidad: 1 + (c.n0 > 5) }).lejos = 9000; return; }
  }
  const api = {
    carga, levanta, vivos, abre,
    /** El decorado que pega con el sitio: en el pueblo, el de barrio; en el campo, campamento o puesto de mando si son muchos. */
    segun(x, z, n) { const i = g.POI.iglesia; return Math.hypot(x - i.x, z - i.z) < 900 ? 'barrio' : n > 4 ? 'mando' : 'monte'; },
    antes(dt) {
      if (!(dt > 0)) return; const h = performance.now() / 70; for (const q of vivos) for (const o of q.fue) { const s = 1 + Math.sin(h + o.position.x) * .15; o.scale.set(1 / s, s, 1 / s); }
      if ((t -= dt) > 0) return; t = .25; if (!D && !pide) carga(); cerca = null; mision(); if (S.inside) { for (const q of vivos) if (q.o) q.o.visible = false; return; }
      for (let i = vivos.length; i--;) { const q = vivos[i], d = Math.hypot(q.x - p.x, q.z - p.z); if (q.o) q.o.visible = d < (op.directo ? 130 : 240); if (q.fijo && q.o && d > 420) { baja(q); continue; } if (!q.fijo && (d > (q.lejos ?? 420) || q.de && d > 90 && solo(q))) { quita(q); continue; } if (!q.o) { if (D && d < 230) q.hace(); continue; } if (d < 14 && !p.car && solo(q)) for (const c of q.caj) if (!c.ab && Math.hypot(c.x - p.x, c.z - p.z) < 2.2) cerca = [q, c]; }
    },
  };
  return api;
}
