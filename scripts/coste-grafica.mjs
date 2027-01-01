// Qué le pide el juego a la gráfica del móvil, sin necesitar una: dibujos y triángulos por fotograma, y memoria de texturas y mallas.
// Uso: CHROMIUM=/ruta node scripts/coste-grafica.mjs [minimo|bajo|medio] [--quien]   (1 min; sale con error si se pasa del presupuesto)
// --quien: qué línea del código creó lo que más se dibuja
import { chromium } from '@playwright/test'; import { servir, REPO } from './servidor.mjs';
/** Lo más que puede costar cada calidad en el peor de los sitios medidos. */
export const TOPE = { minimo: { dibujos: 240, tri: 220e3, tex: 310, malla: 300 }, bajo: { dibujos: 320, tri: 360e3, tex: 500, malla: 300 }, medio: { dibujos: 700, tri: 1200e3, tex: 700, malla: 330 } };
const quien = process.argv.includes('--quien'), cal = process.argv.slice(2).find((a) => a[0] !== '-') ?? 'minimo', T0 = TOPE[cal]; if (!T0) { console.error('Calidad: ' + Object.keys(TOPE).join(', ')); process.exit(2); }
const { base, server } = await servir(REPO), b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 806, height: 360 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); p.setDefaultTimeout(110000);
await p.addInitScript((quien) => {
  if (quien) { let T; Object.defineProperty(window, 'THREE', { configurable: true, get: () => T, set(v) { T = v; const A = v.Object3D?.prototype; if (!A || A.__p) return; A.__p = 1; const ad = A.add; A.add = function (...o) { for (const x of o) if (x && !x.__de) x.__de = new Error().stack.split('\n').slice(2, 6).map((q) => q.trim().replace(/https?:\/\/[^/]+\//, '').replace(/^at /, '')).filter((q) => !/three-r/.test(q)).slice(0, 2).join(' < '); return ad.apply(this, o); }; } }); }
  const P = WebGL2RenderingContext.prototype, G = window.__G = { on: false, n: 0, t: 0, tex: new Map() }; let act = null;
  // se cuenta lo que se pide y no se dibuja: así la medida no depende de lo lento que vaya este equipo
  for (const [f, ni, ii] of [['drawElements', 1, -1], ['drawArrays', 2, -1], ['drawElementsInstanced', 1, 4], ['drawArraysInstanced', 2, 3]]) P[f] = (...a) => { if (!G.on) return; G.n++; if (a[0] === 4) G.t += a[ni] / 3 * (ii < 0 ? 1 : a[ii]); };
  const bt = P.bindTexture, ts = P.texStorage2D, dt = P.deleteTexture;
  P.bindTexture = function (t, x) { act = x; return bt.call(this, t, x); }; P.deleteTexture = function (t) { G.tex.delete(t); return dt.call(this, t); };
  P.texStorage2D = function (t, l, f, w, h) { if (act) G.tex.set(act, w * h * (f === 0x8229 ? 1 : f === 0x822b ? 2 : f === 0x881a ? 8 : 4) * (l > 1 ? 4 / 3 : 1)); return ts.apply(this, arguments); };
}, quien);
const t0 = Date.now(); await p.goto(base + 'next.html?calidad=' + cal); await p.waitForFunction(() => window.__next?.lista, null, { polling: 300 });
console.log(`calidad ${cal} · preparado en ${((Date.now() - t0) / 1000).toFixed(1)} s`);
await p.evaluate(() => { const g = window.__game; g.S.chap = 3; (g.S.nx ??= {}).inicio = 1; g.S.nx.vitrina = 3; Object.defineProperty(window.__next.op, 'vista', { get: () => 1, set() {} }); document.getElementById('go').click(); }); await p.waitForTimeout(1500);
const peor = { dibujos: 0, tri: 0 };
for (const k of ['corredera', 'ayto', 'mansion']) {
  const r = await p.evaluate(async ([k, quien]) => {
    document.getElementById('cineSkip')?.click(); const g = window.__game, q = g.POI[k], e = g.roadPointNear?.(q) ?? q, G = window.__G; g.player.x = e.x; g.player.z = e.z; g.player.y = g.hgt(e.x, e.z); await new Promise((s) => setTimeout(s, 5000));
    let f = 0; const id = g.renderer.render; g.renderer.render = function (s, c) { if (s === g.scene) f++; return id.call(this, s, c); }; G.n = G.t = 0; G.on = true; await new Promise((s) => setTimeout(s, 1500)); G.on = false; g.renderer.render = id; f ||= 1; const r = { dibujos: Math.round(G.n / f), tri: Math.round(G.t / f) }; if (!quien) return r;
    // onBeforeRender solo salta en lo que se dibuja de verdad
    const o = {}, L = []; g.scene.traverse((m) => { if (!m.isMesh) return; const de = m.onBeforeRender; L.push([m, de]); m.onBeforeRender = function (...a) { const G = m.geometry, c = Math.min(G.drawRange.count, (G.index ?? G.attributes.position)?.count ?? 0) / 3 * (m.isInstancedMesh ? m.count : 1); let y = m; while (!y.__de && y.parent) y = y.parent; const q = o[(m.name ? m.name + ' · ' : '') + (y.__de ?? '?')] ??= [new Set(), 0, 0]; q[0].add(m); if (!q[3]) q[3] = new Set(); if (!q[3].has(m)) { q[3].add(m); q[1] += c; } return de.apply(this, a); }; });
    await new Promise((s) => setTimeout(s, 400)); for (const [m, d] of L) m.onBeforeRender = d; r.L = Object.entries(o).map(([n, q]) => [n, q[0].size, Math.round(q[1])]); return r;
  }, [k, quien]);
  console.log(`  ${k.padEnd(10)} ${String(r.dibujos).padStart(4)} dibujos · ${(r.tri / 1000).toFixed(0).padStart(4)} mil triángulos`); for (const c in peor) peor[c] = Math.max(peor[c], r[c]);
  if (r.L) for (const [n, d, t] of r.L.sort((a, b) => b[2] + b[1] * 800 - a[2] - a[1] * 800).slice(0, 18)) console.log(`      ${String(d).padStart(3)} dib ${String(t).padStart(6)} tri  ${n.slice(0, 150)}`);
}
Object.assign(peor, await p.evaluate(() => {
  let tex = 0, malla = 0; for (const v of window.__G.tex.values()) tex += v; const vistos = new Set();
  window.__game.scene.traverse((o) => { const G = o.geometry; if (!G) return; for (const a of [...Object.values(G.attributes), G.index, o.instanceMatrix]) { if (!a) continue; const d = a.data ?? a; if (vistos.has(d)) continue; vistos.add(d); malla += a.data ? d.count * d.stride * (a.normalized && a === G.attributes.normal ? 1 : 2) : a.count * a.itemSize * (a === G.index && G.attributes.position?.count < 65535 ? 2 : 4); } });
  return { tex: Math.round(tex / 1048576), malla: Math.round(malla / 1048576) };
}));
console.log(`  memoria: texturas ${peor.tex} MB · mallas ${peor.malla} MB`);
const mal = Object.keys(T0).filter((c) => peor[c] > T0[c]); for (const c of mal) console.log(`SE PASA en ${c}: ${peor[c]} (tope ${T0[c]})`); if (!mal.length) console.log('Dentro del presupuesto.');
await b.close(); server.close(); process.exit(mal.length ? 1 : 0);
