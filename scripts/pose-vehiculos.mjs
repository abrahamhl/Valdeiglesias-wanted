// ¿Se queda el personaje en cruz al bajarse? Sube y baja de cada vehículo y mide los brazos al cabo de un rato.
// Uso: node scripts/pose-vehiculos.mjs [--movil] [--fotos=carpeta] [--solo=delta,coche]
// Brazos en cruz = los dos separados del cuerpo más de 50° (0° = colgando, 90° = horizontales).
import { chromium } from '@playwright/test';
import { servir } from './servidor.mjs';

const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3), movil = process.argv.includes('--movil'), fotos = arg('fotos'), solo = arg('solo')?.split(',');
const { base, server } = await servir();
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage(movil ? { viewport: { width: 480, height: 240 }, isMobile: true, hasTouch: true } : { viewport: { width: 480, height: 270 } });
page.setDefaultTimeout(180_000);
const errores = []; page.on('pageerror', (e) => errores.push((e.stack || e.message).split('\n').slice(0, 5).join(' | '))); page.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) errores.push(m.text().slice(0, 300)); });
await page.goto(base + 'next.html?calidad=' + (movil ? 'minimo' : 'bajo'));
await page.waitForFunction(() => window.__game && window.__next && document.getElementById('go') && !document.getElementById('go').disabled);
await page.evaluate(() => { window.__game.S.chap = 1; { const u = window.__game.player.g.userData; let v = null; window.__acc = []; Object.defineProperty(u, 'accion', { configurable: true, enumerable: true, get: () => v, set: (x) => { if (x?.n !== v?.n) window.__acc.push((x?.n ?? '-') + ' ← ' + (new Error().stack.split('\n')[2] ?? '').replace(/.*\/([^/]+:\d+):\d+\)?$/, '$1')); v = x; } }); } document.getElementById('go').click(); });
await page.waitForTimeout(2500); await page.evaluate(() => document.getElementById('cineSkip')?.click());
await page.waitForFunction(() => window.__game.player.g.userData.sk?.nxN, null, { timeout: 120_000 });

const mide = () => page.evaluate(() => {
  const g = window.__game, T = window.THREE, G = g.player.g, k = G.userData.sk, B = k.bones, a = new T.Vector3(), b = new T.Vector3(); G.updateWorldMatrix(true, true);
  const ang = (l) => { B['upperarm_' + l].getWorldPosition(a); B['hand_' + l].getWorldPosition(b); b.sub(a).normalize(); return Math.round(Math.acos(-b.y) * 57.3); };
  return { brazos: [ang('l'), ang('r')], accion: G.userData.accion?.n ?? null, pose: G.userData.pose ?? null, pesos: Object.entries(k.act).filter(([, v]) => v.weight > 0).map(([n, v]) => n + ' ' + v.weight.toFixed(2)), giro: [G.rotation.x, G.rotation.z].map((v) => +v.toFixed(2)), orden: G.rotation.order, visible: G.visible, enCoche: !!g.player.car, ocupado: !!g.player.ocupado, dentro: g.S.inside };
});
let mal = 0;
for (const v of ['nada', 'coche', 'moto', 'scooter', 'ciclo', 'delta', 'delta-suelo', 'delta-vuelo', 'traje', 'heli', 'avioneta', 'lancha']) {
  if (solo && !solo.includes(v)) continue;
  const lugar = await page.evaluate(async (v) => {
    const g = window.__game, N = window.__next, p = g.player, q = g.roadPointNear(g.POI.iglesia), espera = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let i = 0; i < 160 && (N.salto.on || N.aereo.cayendo || p.car); i++) await espera(250); if (g.S.inside) g.exitRoom(true); p.car = null; p.ocupado = false; p.g.visible = true; p.g.userData.accion = null; p.g.rotation.set(0, 0, 0); Object.assign(p, { x: q.x, z: q.z, vx: 0, vz: 0, vy: 0 }); p.y = g.hgt(p.x, p.z); g.S.hp = 100; g.S.over = 0;
    if (v === 'nada') return;
    if (v === 'delta-suelo') { const c = N.aereo.monta('delta', p.x, p.z, 0, p.y + 20); await espera(1200); c.vel = c.vx = c.vz = c.vy = 0; c.y = N.aereo.suelo(c) + N.aereo.TIPOS.delta.alto; c.alto = false; g.enterExit(); return; } // posado suave y te bajas tú
    if (v.startsWith('delta')) { const c = N.aereo.monta('delta', p.x, p.z, 0, p.y + (v === 'delta' ? 4 : 30)); await espera(1500); if (v === 'delta-vuelo') { g.enterExit(); return; } for (let i = 0; i < 60 && p.car; i++) await espera(250); void c; return; }
    if (v === 'traje') { p.y += 60; N.salto.cae?.(); return; }
    if (v === 'heli' || v === 'avioneta') { N.aereo.monta(v, p.x, p.z, 0, null); await espera(1500); g.enterExit(); return; }
    let c; if (v === 'lancha') { c = N.lanchas.lista?.[0]; if (!c) return 'no hay'; Object.assign(p, { x: c.x, z: c.z }); } else c = v === 'coche' ? g.makeCar('civil', '#c0392b') : g.makeBike(v);
    if (v !== 'lancha') { Object.assign(c, { x: p.x, z: p.z, yaw: 0, mode: 'parked' }); g.placeCar(c); }
    g.montar(c); await espera(2500); c.vx = c.vz = 0; g.enterExit();
  }, v).catch((e) => 'ERROR ' + e.message.split('\n')[0]);
  await page.waitForTimeout(5000);
  const aire = () => page.evaluate(() => !!(window.__next.salto.on || window.__next.aereo.cayendo || window.__game.player.air));
  let r = await mide(); for (let i = 0; i < 60 && (r.enCoche || r.accion === 'Levanta' || await aire()); i++) { await page.waitForTimeout(500); r = await mide(); }
  if (r.accion) { await page.waitForTimeout(1200); r = await mide(); }
  const cruz = r.brazos.every((a) => a > 50) || !r.pesos.length; if (cruz) mal++;
  console.log(`${cruz ? '✗ EN CRUZ' : '✓ bien   '} ${v.padEnd(12)} ${JSON.stringify(r)} ${lugar ?? ''}`);
  if (process.argv.includes('--rastro')) console.log('     ' + (await page.evaluate(() => window.__acc.splice(0).slice(-9))).join(' · '));
  if (fotos) { await page.evaluate(() => { const g = window.__game; g.camS.yaw = g.player.yaw + Math.PI * .85; g.camS.dist = 4; }); await page.waitForTimeout(900); await page.screenshot({ path: `${fotos}/pose-${v}.png` }); }
}
if (errores.length) console.log('Errores:\n' + [...new Set(errores)].join('\n'));
await browser.close(); server.close(); process.exit(mal || errores.length ? 1 : 0);
