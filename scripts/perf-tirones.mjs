// Busca tirones en Next: mide cada fotograma por separado (no la media) andando, conduciendo, volando y en la mansión.
// Uso: node scripts/perf-tirones.mjs [--calidad=medio] [--movil] [--raiz=/otra/copia] [--solo=vuela,mansion] [--json=salida.json]
// Dice cuánto tardan los fotogramas, cuáles pasan de 33 ms y qué los causa: sistema, sombreadores nuevos y datos subidos a la gráfica.
// Aquí no hay tarjeta gráfica: se preparan todas las órdenes de dibujo pero no se pintan, así que mide procesador y subidas, no la GPU.
import { chromium } from '@playwright/test';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
import { servir, REPO } from './servidor.mjs';

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const movil = process.argv.includes('--movil'), calidad = arg('calidad') ?? (movil ? 'medio' : 'rtx'), solo = arg('solo')?.split(',');
const { base, server } = await servir(resolve(arg('raiz') ?? REPO));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', '--js-flags=--expose-gc'] });
const page = await browser.newPage(movil ? { viewport: { width: 480, height: 240 }, isMobile: true, hasTouch: true } : { viewport: { width: 480, height: 270 } });
page.setDefaultTimeout(180_000);
const errores = []; page.on('pageerror', (e) => errores.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) errores.push(m.text().slice(0, 300)); });
await page.addInitScript(() => {
  let s = 12345; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const P = WebGL2RenderingContext.prototype, G = window.__gl = { prog: 0, tex: 0, buf: 0, draw: 0 }, H = window.__sub = {}, apunta = (k, b) => { if (!window.__F?.on || b < 60000) return; (H[k] ??= [0, 0])[0]++; H[k][1] += b; };
  for (const f of ['generateMipmap', 'drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) P[f] = () => { G.draw++; };
  const link = P.linkProgram; P.linkProgram = function (p) { G.prog++; return link.call(this, p); };
  for (const f of ['texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D', 'compressedTexImage2D', 'compressedTexSubImage2D']) { const o = P[f]; P[f] = function (...a) { const d = a[a.length - 1] ?? a[a.length - 2]; if (d && typeof d === 'object') { const b = d.byteLength ?? (d.width ?? 0) * (d.height ?? 0) * 4; G.tex += b; apunta(`textura ${d.width ?? a[3]}x${d.height ?? a[4]} ${d.src ?? d.constructor.name}`, b); } return o.apply(this, a); }; }
  for (const f of ['bufferData', 'bufferSubData']) { const o = P[f]; P[f] = function (...a) { const d = a.find((x) => x?.byteLength); if (d) { const n = f === 'bufferSubData' && a[4] ? a[4] * (d.BYTES_PER_ELEMENT ?? 1) : d.byteLength; G.buf += n; apunta(`malla ${f === 'bufferSubData' ? 'cambia' : 'nueva'} ${(n / 1024).toFixed(0)} KB`, n); } return o.apply(this, a); }; }
  // cada fotograma: antes corre el piloto (si lo hay) y se apunta cuánto ha durado y qué ha pasado dentro
  const raf = window.requestAnimationFrame.bind(window), F = window.__F = { on: false, L: [], sis: {}, piloto: null }; let act = null, tAnt = 0;
  window.requestAnimationFrame = (cb) => raf((t) => {
    if (!F.on) return cb(t); if (!act || act.t !== t) { act = { t, dt: tAnt ? t - tAnt : 0, ms: 0, prog: 0, tex: 0, buf: 0, draw: 0, sis: {} }; tAnt = t; F.L.push(act); F.sis = act.sis; F.piloto?.(Math.min(.05, act.dt / 1000)); }
    const a = { ...G }, t0 = performance.now(); try { cb(t); } finally { act.ms += performance.now() - t0; for (const k in a) act[k] += G[k] - a[k]; }
  });
});
const t0 = Date.now();
await page.goto(base + 'next.html?calidad=' + calidad);
await page.waitForFunction(() => window.__game && window.__next && document.getElementById('go') && !document.getElementById('go').disabled);
const listo = (Date.now() - t0) / 1000;
await page.waitForTimeout(+(arg('portada') ?? 6) * 1000); // lo que tarda alguien en mirar la portada
const preparado = await page.evaluate(async () => { const t = performance.now(); while (window.__next.lista === false && performance.now() - t < 12000) await new Promise((s) => setTimeout(s, 100)); return performance.now(); }); console.log(`portada lista a los ${(preparado / 1000).toFixed(1)} s`);
await page.evaluate(() => { window.__game.S.chap = 1; document.getElementById('go').click(); });
await page.waitForTimeout(2500);
await page.evaluate(() => {
  document.getElementById('cineSkip')?.click(); const N = window.__next, g = window.__game, F = window.__F; N.trucos?.L; g.S.money = 1e6;
  const mide = (o, k, f) => { const v = o?.[f]; if (typeof v !== 'function') return; try { o[f] = function (...a) { const t = performance.now(); try { return v.apply(this, a); } finally { F.sis[k] = (F.sis[k] ?? 0) + performance.now() - t; } }; } catch { /* de solo lectura */ } };
  for (const k of Object.keys(N)) { let o; try { o = N[k]; } catch { continue; } if (o && typeof o === 'object') { mide(o, k, 'antes'); mide(o, k, 'actualiza'); mide(o, k, 'dibuja'); } }
});
await page.waitForTimeout(3000);

const p95 = (L, q) => { const s = [...L].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * q))] ?? 0; }, MB = (b) => (b / 1048576).toFixed(1), todo = {};
async function tramo(nombre, segundos, prep, extra) {
  if (solo && !solo.includes(nombre)) return;
  await page.evaluate(prep, extra); await page.evaluate(() => { const F = window.__F; F.L = []; F.on = true; for (const k in window.__sub) delete window.__sub[k]; });
  await page.waitForTimeout(segundos * 1000);
  const r = await page.evaluate(() => { const F = window.__F; F.on = false; F.piloto = null; return { L: F.L.map((f) => ({ ...f, sis: Object.entries(f.sis).sort((a, b) => b[1] - a[1]).slice(0, 3) })), roto: window.__next.roto, sub: Object.entries(window.__sub).sort((a, b) => b[1][1] - a[1][1]).slice(0, 12), mem: performance.memory.usedJSHeapSize, info: { ...window.__game.renderer.info.memory }, dentro: window.__game.S.inside }; });
  const L = r.L.slice(1), ms = L.map((f) => f.ms), malos = L.filter((f) => f.ms > 33), s = (k) => L.reduce((a, f) => a + f[k], 0);
  todo[nombre] = { n: L.length, media: s('ms') / L.length, p95: p95(ms, .95), p99: p95(ms, .99), max: Math.max(...ms), malos: malos.length, perdidos: malos.reduce((a, f) => a + f.ms - 16.7, 0), prog: s('prog'), tex: s('tex'), buf: s('buf'), draw: s('draw') / L.length };
  const q = todo[nombre];
  console.log(`\n${nombre.padEnd(10)} ${q.n} fot. | media ${q.media.toFixed(1)} · p95 ${q.p95.toFixed(1)} · p99 ${q.p99.toFixed(1)} · peor ${q.max.toFixed(0)} ms | tirones >33 ms: ${q.malos} (${q.perdidos.toFixed(0)} ms) | sombreadores ${q.prog} · texturas ${MB(q.tex)} MB · mallas ${MB(q.buf)} MB | ${q.draw.toFixed(0)} dibujos | memoria ${MB(r.mem)} MB, ${r.info.geometries} geom, ${r.info.textures} tex${r.dentro ? ' | dentro: ' + r.dentro : ''}${r.roto ? ' | NEXT ROTO' : ''}`);
  for (const f of [...malos].sort((a, b) => b.ms - a.ms).slice(0, 5)) console.log(`    ${f.ms.toFixed(0).padStart(5)} ms · somb. ${f.prog} · tex ${MB(f.tex)} · mallas ${MB(f.buf)} · ${f.sis.map(([k, v]) => k + ' ' + v.toFixed(0)).join(', ')}`);
  if (process.argv.includes('--subidas')) for (const [k, [n, b]] of r.sub) console.log(`      ${MB(b).padStart(7)} MB en ${n} veces · ${k}`);
}
console.log(`calidad ${calidad}${movil ? ' (móvil)' : ''} · se puede jugar a los ${listo.toFixed(1)} s`);

await tramo('anda', 8, () => { const g = window.__game, p = g.player, q = g.POI.iglesia; Object.assign(p, { x: q.x, z: q.z }); p.y = g.hgt(p.x, p.z); let i = 0; window.__F.piloto = (dt) => { i += dt; p.x += Math.sin(i * .3) * 3 * dt; p.z += Math.cos(i * .3) * 3 * dt; g.camS.yaw += dt * .6; }; });
await tramo('conduce', 15, () => { // por calles y carretera de verdad, de la plaza a la mansión, a 90 km/h
  const g = window.__game, N = window.__next, q = g.POI.iglesia, m = g.POI.mansion, R = g.findRoute(q.x, q.z, m.x, m.z), P = (R ?? [q, m]).map((a) => Array.isArray(a) ? { x: a[0], z: a[1] } : a); const c = N.trucos.pon('deportivo', 'saba', P[0].x, P[0].z, 0, '#c0392b'); g.montar(c); let i = 0; const v = 25;
  window.__F.piloto = (dt) => { let r = v * dt; while (r > 0 && i + 1 < P.length) { const b = P[i + 1], dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz); if (d < 1) { i++; continue; } const k = Math.min(1, r / d); c.x += dx * k; c.z += dz * k; c.yaw = Math.atan2(dx, dz); if (k < 1) break; r -= d; i++; } c.vx = Math.sin(c.yaw) * v; c.vz = Math.cos(c.yaw) * v; g.player.x = c.x; g.player.z = c.z; };
});
await tramo('mansion', 14, () => { // se llega andando deprisa a la mansión, se cruza y se gira la cámara
  const g = window.__game, p = g.player, m = g.POI.mansion; if (p.car) { p.car.vx = p.car.vz = 0; g.enterExit(); } p.car = null; p.ocupado = false; let u = 0; Object.assign(p, { x: m.x - 250, z: m.z }); window.__F.piloto = (dt) => { u += dt * 25; if (u < 290) { p.x = m.x - 250 + u; p.y = g.hgt(p.x, p.z); } g.camS.yaw += dt * .8; };
});
await tramo('interior', 12, () => { const g = window.__game, ids = Object.keys(g.ROOMS).filter((k) => !/reactor|cripta/.test(k)); let t = 0, i = 0; const q = ['mansion', 'mansionS', ...ids].filter((k) => g.ROOMS[k]).slice(0, 6); window.__F.piloto = (dt) => { t -= dt; if (t <= 0) { t = 1; if (g.S.inside) g.exitRoom(true); else if (q[i]) g.enterRoom(q[i++]); } }; });
const vuelo = ([tipo, alto, v]) => { const g = window.__game, N = window.__next; if (g.S.inside) g.exitRoom(true); const q = g.POI.iglesia; window.__F.piloto = null; g.player.ocupado = false; const c = N.aereo.monta(tipo, q.x, q.z, 0, g.hgt(q.x, q.z) + alto), R = [g.POI.mansion, { x: 3300, z: 300 }, { x: 6050, z: -2950 }, { x: 1546, z: -4880 }, q]; let i = 0; window.__F.piloto = (dt) => { const b = R[i % R.length], dx = b.x - c.x, dz = b.z - c.z, d = Math.hypot(dx, dz); if (d < v * .5) i++; c.yaw = Math.atan2(dx, dz); c.x += dx / d * v * dt; c.z += dz / d * v * dt; c.y = Math.max(c.y, g.hgt(c.x, c.z) + alto); c.vx = c.vz = c.vy = 0; c.vel = 40; c.hp = 200; g.player.x = c.x; g.player.z = c.z; g.player.y = c.y; }; };
await tramo('vuela', 15, vuelo, ['avioneta', 110, 58]);
await tramo('caza', 15, vuelo, ['caza', 180, 165]);
if (arg('json')) writeFileSync(arg('json'), JSON.stringify({ calidad, movil, listo, todo }, null, 1));
if (errores.length) console.log('\nERRORES:\n' + [...new Set(errores)].join('\n'));
await browser.close(); server.close(); process.exit(0);
