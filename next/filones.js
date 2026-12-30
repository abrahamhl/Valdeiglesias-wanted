// Las rocas grandes con mineral repartidas por el monte. Se parten trozo a trozo, a pico o con máquina, y dentro está lo bueno. A los tres
// días vuelven a dar. Dónde salen y qué nivel piden, en brazo.js.
import { DIAS, LADO, TIPOS, filon, muerde, trozos } from './brazo.js';
import { nivelPico, pide } from './recio.js';
import { canto, granito } from './granito.js';
const T = globalThis.window?.THREE, CENTRO = [150, 120], VE = 260, MAX = 120;

export function creaFilones(g, op, { guerrilla: G, suelto, prog, botin, comarca }) {
  const p = g.player, S = g.S, C = new Map(), M = T && new T.Object3D(), K = T && new T.Color(); let I = null, V = [], t = 0, aviso = 0;
  const est = () => { const n = prog.nx(); return n.fil && typeof n.fil === 'object' ? n.fil : (n.fil = {}); }, hoy = () => S.dayN || 0, gastado = (q) => { const d = est()[q.id]; return d !== undefined && hoy() - d < DIAS && hoy() >= d; };
  const casas = (x, z) => { const B = g.bGrid, c = B.cs; for (let i = Math.floor((x - 38) / c); i <= Math.floor((x + 38) / c); i++) for (let j = Math.floor((z - 38) / c); j <= Math.floor((z + 38) / c); j++) if (B.m.get(i * 65536 + j)?.some((b) => b.hw > 3 && !b.nx && Math.hypot(b.x - x, b.z - z) < 38)) return true; return false; };
  /** La roca de una parcela, si el sitio vale: monte, sin casas, caminos ni agua, y con un camino cerca para llegar. */
  function celda(i, j) {
    const k = i + ',' + j; if (C.has(k)) return C.get(k); let q = filon(i, j, ...CENTRO); if (q) {
      let ok = false; for (let n = 0; n < 9 && !ok; n++) { const a = n * 2.4, r = n * 26, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r, o = { x, z }; if (Math.hypot(x - CENTRO[0], z - CENTRO[1]) < 1150) continue; g.collideCircle(o, 4.5, 0); if (casas(x, z)) continue; const s = g.nearSeg(x, z, 120, () => true); if (Math.hypot(o.x - x, o.z - z) > .02 || !s || s.d < 9 || comarca?.enLago?.(x, z) || g.roadHitEx?.(x, z, 6)) continue; const h = g.hgt(x, z); if (Math.max(Math.abs(g.hgt(x + 4, z) - h), Math.abs(g.hgt(x, z + 4) - h)) > 2.2) continue; if (Object.values(g.POI).some((e) => e && Math.hypot(e.x - x, e.z - z) < 45)) continue; q.x = x; q.z = z; ok = true; }
      if (ok) q.L = trozos(q); else q = null;
    } C.set(k, q); return q;
  }
  function cerca(r) { const L = [], a = Math.floor((p.x - r) / LADO), b = Math.floor((p.x + r) / LADO), c = Math.floor((p.z - r) / LADO), d = Math.floor((p.z + r) / LADO); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const q = celda(i, j); if (q && !gastado(q)) { q.d = Math.hypot(q.x - p.x, q.z - p.z); if (q.d < r) L.push(q); } } return L; }
  const quita = (q) => { const o = q.caja; if (!o) return; const B = g.bGrid, c = B.cs; for (let i = Math.floor((o.x - 6) / c); i <= Math.floor((o.x + 6) / c); i++) for (let j = Math.floor((o.z - 6) / c); j <= Math.floor((o.z + 6) / c); j++) { const a = B.m.get(i * 65536 + j), k = a ? a.indexOf(o) : -1; if (k >= 0) a.splice(k, 1); } q.caja = null; };
  function pon(q) { quita(q); const L = q.L.filter((o) => o.v > 0); if (!L.length) return; let r = 0; for (const o of L) r = Math.max(r, Math.hypot(o.x - q.x, o.z - q.z) + o.e * .62); const o = { x: q.x, z: q.z, hw: r * .8, hd: r * .8, c: Math.cos(q.a), s: Math.sin(q.a), top: g.hgt(q.x, q.z) + 1.6 + q.nivel * .4, nx: 1 }; q.caja = o; g.bGrid.add(q.x - r, q.z - r, q.x + r, q.z + r, o); }
  const TINTE = [null, ['#e6e0d4', '#d8bfa0'], ['#ddd5c8', '#d08a5c'], ['#e9e4e0', '#f2dce0']];
  function pinta() {
    if (!I) { I = new T.InstancedMesh(canto(1, .86, .94, 5.3, op.directo ? 1 : 2, false), granito(op), MAX); I.name = 'filones'; I.frustumCulled = false; I.castShadow = I.receiveShadow = !op.directo; I.userData.nxP = true; g.scene.add(I); }
    let n = 0; for (const q of V) { const h = g.hgt(q.x, q.z); for (const o of q.L) { if (o.v <= 0 || n >= MAX) continue; M.position.set(o.x, Math.min(h, g.hgt(o.x, o.z)) + o.y, o.z); M.rotation.set(o.a * .7, o.a, o.a * .3); M.scale.set(1 + .22 * Math.sin(o.a * 5), 1 + .2 * Math.sin(o.a * 3 + 1), 1 + .22 * Math.cos(o.a * 4)).multiplyScalar(o.e * (.9 + .1 * o.v)); M.updateMatrix(); I.setMatrixAt(n, M.matrix); I.setColorAt(n++, K.set(TINTE[q.nivel][o.nucleo ? 1 : 0]).multiplyScalar(1.05 + .3 * o.v)); } } I.count = n; I.visible = n > 0; I.instanceMatrix.needsUpdate = true; if (I.instanceColor) I.instanceColor.needsUpdate = true;
  }
  function premio(q) {
    est()[q.id] = hoy(); for (const k of Object.keys(est())) if (hoy() - est()[k] >= DIAS) delete est()[k]; quita(q); const y = g.hgt(q.x, q.z); prog.da(15 * q.nivel, 'filón'); S.stats && (S.stats.filon = (S.stats.filon || 0) + 1);
    if (q.nivel > 1) suelto.tira(['mecanismo', 'canon', 'culata'][Math.random() * 3 | 0], q.nivel - 1, q.x, y + 1, q.z, 0, 0, 2, 1); if (q.nivel > 2) { suelto.tira('cuarzo', 4, q.x, y + 1.2, q.z, 0, 0, 3, 4); botin.fijos.push({ id: `fil:${q.id}:${hoy()}`, x: q.x, z: q.z, y: y + .05, a: q.a, u: .5, min: 2 }); }
    g.banner(TIPOS[q.nivel][0].toUpperCase() + ', ABIERTO', q.nivel > 2 ? 'Cuarzo y un cofre debajo. En tres días vuelve a dar' : 'En tres días vuelve a dar', 3); g.save(); q.L = trozos(q); V = V.filter((o) => o !== q); pinta();
  }
  /** Golpea la roca que haya en (x, y, z). n: nivel de la herramienta; f: lo que quita (1 = un trozo blando entero). Devuelve null si ahí no hay, o { mal } o { roto }. */
  function golpe(x, y, z, n, f, r = 1.1) {
    let q = null, m = null, md = 1e9; for (const v of V) { if (Math.hypot(v.x - x, v.z - z) > 6) continue; const vivos = v.L.filter((o) => o.v > 0), solo = vivos.length === 1; for (const o of vivos) { if (o.nucleo && !solo) continue; const d = Math.hypot(o.x - x, o.z - z) - o.e; if (d < r && d < md && y < g.hgt(v.x, v.z) + 4.4) { md = d; m = o; q = v; } } } if (!m) return null;
    const e = muerde(n, q.nivel, f); if (!e) { if (aviso <= 0) { aviso = 2.5; g.hint(`${TIPOS[q.nivel][0]}. ${TIPOS[q.nivel][1]}`, 2.6); } return { mal: true, q }; } m.v -= e; const h = g.hgt(m.x, m.z); if (m.v > 0) { pinta(); return { q, k: q.nivel > 1 ? 'hierro' : 'piedra' }; }
    const dx = p.x - m.x, dz = p.z - m.z, l = Math.hypot(dx, dz) || 1; suelto.tira(m.nucleo && q.nivel > 1 ? 'hierro' : 'piedra', (m.nucleo ? 14 : 7) * q.nivel, m.x, h + m.y + .4, m.z, dx / l, dz / l, 2.6, 3); if (!m.nucleo && q.nivel > 1) suelto.tira('hierro', 4 * q.nivel, m.x, h + m.y + .4, m.z, dx / l, dz / l, 2.2, 1);
    g.puff(g.smokeMat, m.x, h + m.y, m.z, op.directo ? 2 : 5, { s0: .6, s1: 2, vy0: .3, vy1: 1.4, life: 1.3, spread: 2.4 }); window.__next?.solidos?.restos?.(m.x, h + m.y, m.z, dx / l * 2, dz / l * 2, op.directo ? 3 : 7, '#b5ada0'); g.beep(58, .16, 'sine', .3); g.sacude(.22); if (q.L.every((o) => o.v <= 0)) premio(q); else { pon(q); pinta(); } return { roto: true, q, k: 'piedra' };
  }
  G.fuentes.push(() => { for (const q of V) { if (q.d > 9) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d > 6.5) continue; let m = null, md = 2.3; const L = q.L.filter((o) => o.v > 0); for (const o of L) { if (o.nucleo && L.length > 1) continue; const e = Math.hypot(o.x - p.x, o.z - p.z) - o.e; if (e < md) { md = e; m = o; } } if (!m) continue; const dx = p.x - m.x, dz = p.z - m.z, l = Math.hypot(dx, dz) || 1; return { t: q.nivel > 1 ? 'hierro' : 'piedra', x: m.x + dx / l * m.e * .9, z: m.z + dz / l * m.e * .9, id: 'f' + q.id, golpe() { const h = G.est().h, n = h.neuma ? 3 : nivelPico(h); if (n < q.nivel) { g.hint(`${TIPOS[q.nivel][0]}. ${pide(q.nivel).replace(/^Solo cae con /, 'Pide ').replace(/, coche.*$/, ', martillo neumático o máquina')}`, 3); return null; } const r = golpe(m.x, h.y ?? 0, m.z, n, h.neuma ? .45 : .24); return r && !r.mal ? r.k : null; } }; } return null; });
  return {
    golpe, get V() { return V; }, celda,
    /** Las que quedan más a mano, para el teléfono. */ lista: (n = 5) => cerca(2600).sort((a, b) => a.d - b.d).slice(0, n).map((q) => ({ n: TIPOS[q.nivel][0], txt: TIPOS[q.nivel][1], nivel: q.nivel, d: q.d, ir: () => g.routeTo({ x: q.x, z: q.z }) })),
    antes(dt) { if (!(dt > 0) || S.inside) return; aviso -= dt; if ((t -= dt) > 0) return; t = .8; const L = cerca(VE), k = L.map((q) => q.id).join(' '); if (k === V.map((q) => q.id).join(' ')) return; for (const q of V) if (!L.includes(q)) quita(q); for (const q of L) if (!q.caja) pon(q); V = L; pinta(); },
  };
}
