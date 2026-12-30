// Las casas de fuera del pueblo (Pelayos, el poniente, el monte) hechas con las piezas de construir: se rompen a golpes, a tiros o con el
// coche, se arreglan y se amplían, y se quedan como las dejes. En una sala, las ve igual todo el grupo. Los planos y los textos, en vivienda.js.
import { coste, hueco, LADO } from './fortin.js';
import { EXTRA, TOPE_CASAS, aplica, cambios, casa, entera } from './vivienda.js';
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, CAL = ['#ece4d2', '#e4dac4', '#f1ebdd', '#e8d9b8'];

export function creaCaserio(g, op, { guerrilla: G, salas, prog, ley }) {
  const p = g.player, S = g.S, H = (g.COM?.caserio ?? []).map((c, i) => ({ ...c, i, sem: i * 13 + 7, r: Math.hypot(c.w, c.f) * LADO / 2 })), LEJOS = op.directo ? 75 : 140, CABEN = { minimo: 7, bajo: 12, medio: 22 }[op.nivel] ?? 34;
  let muro = null, tejado = null, t = 0, listo = 0, sala = false, ref = null, tA = 0; const O = T && new T.Object3D(), manda = new Map(), dentro = () => salas.estado === 'dentro', montadas = new Set();
  const est = () => { const n = prog.nx(); return n.cas && typeof n.cas === 'object' ? n.cas : (n.cas = {}); }, texto = (h) => (dentro() ? salas.casas?.[h.id]?.v : est()[h.id]) || '';
  const lib = (x, z, m) => { const s = g.nearSeg(x, z, 14, (e) => e.drive || e.name); return !s || s.d > s.s.w / 2 + m; };
  /** Hacia dónde mira: la fachada a la calle y en el lado alto del terreno, para que la puerta no quede en el aire. */
  function planta(h) {
    if (h.y !== undefined) return h; const Y = (a, b) => g.hgt(a, b), s = g.nearSeg(h.x, h.z, 70, (e) => e.drive); let mejor = null;
    for (let k = 0; k < 4; k++) { const yaw = h.yaw + k * Math.PI / 2, w = k % 2 ? h.f : h.w, f = k % 2 ? h.w : h.f, c = Math.cos(yaw), n = Math.sin(yaw), W = (x, z) => [h.x + x * c + z * n, h.z - x * n + z * c], hw = w * LADO / 2, hf = f * LADO / 2; let mx = -1e9, mn = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0], [0, 1], [0, -1]]) { const y = Y(...W(a * hw, b * hf)); mx = Math.max(mx, y); mn = Math.min(mn, y); } const [px, pz] = W(0, hf + 1.2), yp = Y(px, pz); let nota = (mx - yp) * 5; if (s) { const q = s.s, qx = q.ax + q.dx * s.t, qz = q.az + q.dz * s.t; nota += Math.hypot(px - qx, pz - qz) * .25; } if (!mejor || nota < mejor.nota) mejor = { nota, yaw, w, f, y: Math.max(mx + .04, yp), mn, mx, puerta: [px, pz], o: W(-hw, -hf), dentro: W(hw - 1.5, -hf + 1.5), c, n }; }
    Object.assign(h, { ang: mejor.yaw, W: mejor.w, F: mejor.f, y: mejor.y, puerta: mejor.puerta, o: mejor.o, cofre: mejor.dentro, no: mejor.mx - mejor.mn > 3.4 }); // en una cuesta así no se sostiene una casa de casillas
    for (let a = -h.W / 2 + .5; a < h.W / 2 && !h.no; a++) for (let b = -h.F / 2 + .5; b < h.F / 2; b++) if (!lib(h.x + (a * mejor.c + b * mejor.n) * LADO, h.z + (b * mejor.c - a * mejor.n) * LADO, 1.2)) { h.no = true; break; } return h;
  }
  const base = (h) => h.base ??= casa(h.W, h.F, h.fl, h.sem, h.sem % 5 === 0 ? 1 : 3);
  /** Los muebles: una mesa con sus bancos, la cama, la chimenea y una alacena. Se dibujan con la casa y no estorban. */
  function muebles(m, h) { const w = h.W * LADO, f = h.F * LADO; m.base(0, 0, 0, 0); m.caja(w * .55, .85, f * .5, 1.7, .08, .9, '#7a5534'); for (const s of [-1, 1]) m.caja(w * .55 + s * .7, .1, f * .5, .1, .75, .7, '#5d4028').caja(w * .55, .5, f * .5 + s * .8, 1.6, .07, .32, '#6b4a2c').caja(w * .55, .1, f * .5 + s * .8, 1.3, .4, .1, '#5d4028'); m.caja(w - 1, .1, f - 1.5, 1.4, .4, 2, '#6b4a2c').caja(w - 1, .5, f - 1.5, 1.34, .16, 1.95, h.sem % 2 ? '#a3261c' : '#35608a').caja(w - 1, .5, f - .75, 1.1, .3, .4, '#f1ebdd'); m.caja(w * .5, .1, .5, 1.5, 1.1, .6, '#8e887c').caja(w * .5, .1, .62, .8, .75, .45, '#1b1512').caja(w * .5, 1.2, .42, .8, 1.7, .45, '#a29b8d').caja(w * .5, .15, .8, .5, .14, .16, '#c8551f'); m.caja(.5, .1, f - 1.2, .5, 1.9, 1.3, '#7a5534').caja(.77, .3, f - 1.2, .03, 1.5, 1.15, '#5d4028'); m.base(null); }
  function monta(h) {
    planta(h); if (h.no) return; const [x, z] = h.o, b = h.b = G.nueva({ x, z, yaw: h.ang, y: h.y, de: 'casa', casa: h.id, n: 'Casa', cx: h.x, cz: h.z, rad: h.r, L: aplica(base(h), h.t = texto(h)) }); b.tope = base(h).length + EXTRA; b.deco = (m) => muebles(m, h);
    b.pega = () => { h.toca = 1.2; }; b.alPoner = (q) => { q.mia = 1; h.toca = .3; }; b.alRomper = (quien) => { h.toca = .3; if (quien === 'yo') { ley.mueve(-1); g.crime(1); prog.da(1, 'derribo'); } }; G.casas.push(b); G.monta(b); montadas.add(h); lejana(h);
  }
  function quita(h) { if (h.toca) guarda(h); const i = G.casas.indexOf(h.b); if (i >= 0) G.casas.splice(i, 1); G.desmonta(h.b); h.b = null; montadas.delete(h); lejana(h); }
  function guarda(h) {
    h.toca = 0; const v = cambios(base(h), h.b.L); if (v === h.t) return; h.t = v; if (dentro()) { if (salas.casas) salas.casas[h.id] = { ...salas.casas[h.id], v }; manda.set(h.id, v); return; }
    const e = est(); delete e[h.id]; if (v) e[h.id] = v; const K = Object.keys(e); if (K.length > TOPE_CASAS) delete e[K[0]]; g.save();
  }
  /** De lejos, una caja encalada con su tejado: una sola orden de dibujo para todas. */
  function lejana(h, junto = false) {
    if (!muro) return; const v = h.t ?? texto(h), nada = !!h.b || h.no || v && entera(base(h), aplica(base(h), v)) < 25; O.position.set(h.x, h.y - .6, h.z); O.rotation.set(0, h.ang, 0); O.scale.set(...(nada ? [0, 0, 0] : [h.W * LADO, h.fl * LADO + .6, h.F * LADO])); O.updateMatrix(); muro.setMatrixAt(h.i, O.matrix); O.position.y = h.y + h.fl * LADO; O.scale.y = nada ? 0 : 1.3; O.updateMatrix(); tejado.setMatrixAt(h.i, O.matrix); if (!junto) muro.instanceMatrix.needsUpdate = tejado.instanceMatrix.needsUpdate = true;
  }
  function levanta() {
    const m = new Molde(), k = new Molde(), hue = '#3a4046'; m.caja(0, 0, 0, 1, 1, 1, '#ffffff'); for (const s of [-1, 1]) for (const x of [-.33, 0, .33]) m.pon(new T.PlaneGeometry(.1, .3), hue, x, .45, s * .506, s > 0 ? 0 : Math.PI).pon(new T.PlaneGeometry(.1, .3), hue, s * .506, .45, x, s * Math.PI / 2); for (const s of [-1, 1]) { const G_ = new T.BufferGeometry(); G_.setAttribute('position', new T.Float32BufferAttribute(s > 0 ? [-.52, 0, .53, .52, 0, .53, .52, 1, 0, -.52, 0, .53, .52, 1, 0, -.52, 1, 0] : [.52, 0, -.53, -.52, 0, -.53, -.52, 1, 0, .52, 0, -.53, -.52, 1, 0, .52, 1, 0], 3)); G_.computeVertexNormals(); k.pon(G_, '#9c5a3e'); const Q = new T.BufferGeometry(); Q.setAttribute('position', new T.Float32BufferAttribute(s > 0 ? [.5, 0, .5, .5, 0, -.5, .5, 1, 0] : [-.5, 0, -.5, -.5, 0, .5, -.5, 1, 0], 3)); Q.computeVertexNormals(); k.pon(Q, '#e4dac4'); }
    muro = new T.InstancedMesh(m.hecho(), g.matCar, H.length); tejado = new T.InstancedMesh(k.hecho(), g.matCar, H.length); const c = new T.Color(); for (const h of H) { muro.setColorAt(h.i, c.set(CAL[h.sem % 4])); lejana(h, true); } for (const o of [muro, tejado]) { o.frustumCulled = false; o.userData.nxP = true; o.castShadow = false; o.name = 'caserio'; g.scene.add(o); }
    const M = g.mapa; if (M?.img?.getContext) { const X = M.img.getContext('2d'); X.save(); X.fillStyle = '#c9b48f'; X.strokeStyle = '#7d6a4c'; X.lineWidth = .7; for (const h of H) { if (h.no) continue; X.save(); X.translate((h.x - M.bounds.ox) * M.MS, (h.z - M.bounds.oz) * M.MS); X.rotate(-h.ang); const w = h.W * LADO * M.MS, f = h.F * LADO * M.MS; X.fillRect(-w / 2, -f / 2, w, f); X.strokeRect(-w / 2, -f / 2, w, f); X.restore(); } X.restore(); }
  }
  // ---------- arreglarla ----------
  const falta = (h) => { const Q = new Set(h.b.L.map(hueco)), c = {}; for (const q of base(h)) { const a = Q.has(hueco(q)) ? 0 : 1; if (a) for (const [k, n] of Object.entries(coste(q.t, q.m))) c[k] = (c[k] || 0) + n; } for (const k in c) c[k] = Math.ceil(c[k] / 3); return c; };
  function arregla(h) { const c = falta(h), n = Object.values(c).reduce((a, b) => a + b, 0); if (n && !G.gasta(c, null)) return g.hint('Te falta: ' + G.texto(c), 3), false; const v = entera(base(h), h.b.L); G.casas.splice(G.casas.indexOf(h.b), 1); G.desmonta(h.b); const mias = h.b.L.filter((q) => q.mia), Q = new Set(base(h).map(hueco)); h.b.L = [...base(h).map((q) => ({ ...q })), ...mias.filter((q) => !Q.has(hueco(q))).map((q) => ({ ...q, v: 1, f: null }))]; G.casas.push(h.b); G.monta(h.b); h.toca = .1; prog.da(20 + Math.round((100 - v) * .6), 'albañil'); ley.mueve(4); g.uiSnd('success'); g.banner('COMO NUEVA', 'La casa vuelve a estar entera', 2.8); return true; }
  let cerca = null; g.DOORS.push({ get x() { return cerca ? cerca.puerta[0] : 1e6; }, get z() { return cerca ? cerca.puerta[1] : 1e6; }, r: 2.6, get label() { return cerca ? `Casa al ${entera(base(cerca), cerca.b.L)} %: arreglarla` : ''; }, short: 'ARREGLAR', act() { const h = cerca; if (!h) return; const c = falta(h); g.openDialog({ name: 'Una casa a medio caer', text: `Está al ${entera(base(h), h.b.L)} %. ${Object.keys(c).length ? `Para dejarla como estaba hace falta ${G.texto(c)}.` : 'Con un poco de maña queda como nueva.'}`, opts: [['Arreglarla', () => { g.closeDlg(); arregla(h); }], ['Dejarla así', () => g.closeDlg()]] }); } });

  return {
    H, montadas, arregla, texto, entera: (h) => entera(base(h), h.b?.L ?? aplica(base(h), texto(h))), get listo() { return listo >= H.length; },
    /** Aquí no crece hierba: es el suelo de una casa. */ tapa: (x, z) => { for (const h of montadas) { const dx = x - h.x, dz = z - h.z; if (dx * dx + dz * dz > h.r * h.r) continue; const c = Math.cos(h.ang), n = Math.sin(h.ang); if (Math.abs(dx * c - dz * n) < h.W * LADO / 2 + .3 && Math.abs(dx * n + dz * c) < h.F * LADO / 2 + .3) return true; } return false; },
    antes(dt) {
      if (!(dt > 0) || !H.length || g.running === false) return; if (listo < H.length) { for (let k = 0; k < 6 && listo < H.length; k++) planta(H[listo++]); if (listo >= H.length) levanta(); return; }
      for (const h of montadas) if (h.toca > 0 && (h.toca -= dt) <= 0) guarda(h); if (manda.size && (tA -= dt) <= 0) { tA = .5; const [id, v] = manda.entries().next().value; manda.delete(id); salas.casa?.(id, v)?.catch?.(() => { /* sin las reglas nuevas, cada uno ve las suyas */ }); }
      if ((t -= dt) > 0) return; t = .15; if (S.inside) return; if (sala !== dentro() || ref !== prog.nx()) { sala = dentro(); ref = prog.nx(); manda.clear(); for (const h of [...montadas]) { h.toca = 0; quita(h); } for (const h of H) { h.t = texto(h); lejana(h, true); } muro.instanceMatrix.needsUpdate = tejado.instanceMatrix.needsUpdate = true; }
      let m = null, md = LEJOS; cerca = null; const alto = p.car?.aire && p.y > g.hgt(p.x, p.z) + 60;
      for (const h of H) { const dx = h.x - p.x, dz = h.z - p.z; if (Math.abs(dx) > 400 || Math.abs(dz) > 400) { if (h.b) quita(h); continue; } const d = Math.hypot(dx, dz) - h.r; h.d = d; if (h.b) { if (d > LEJOS + 35 || h.no) { quita(h); continue; } if (sala && !h.toca && !manda.has(h.id) && texto(h) !== h.t) { quita(h); monta(h); continue; } if (d < 6 && h.t && !p.car && !G.C.on && Math.hypot(h.puerta[0] - p.x, h.puerta[1] - p.z) < 3 && entera(base(h), h.b.L) < 97) cerca = h; } else if (!h.no && d < md && !alto) { md = d; m = h; } }
      if (m) { if (montadas.size >= CABEN) { let u = null; for (const h of montadas) if (!u || h.d > u.d) u = h; if (u.d <= md + 12) return; quita(u); } monta(m); if (md < 30) t = 0; }
    },
  };
}
