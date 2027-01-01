// Un jugador automático que empieza de cero y solo usa los mandos: nada de teletransportes ni de saltarse pasos. Cuenta dónde se atasca.
//   node scripts/juega.mjs [minutos de juego=10] [--seg=170] [--semilla=1] [--fotos=carpeta]     (CHROMIUM=/ruta/al/chromium)
// El tiempo es simulado: cada paso del juego son 50 ms aunque el equipo vaya lento. Casi no se dibuja; solo se pinta entero para las fotos.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { servir } from './servidor.mjs';

const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d, minutos = +(process.argv[2] ?? 10) || 10, limite = +arg('seg', 170) * 1000, fotos = arg('fotos', '');
if (fotos) mkdirSync(fotos, { recursive: true });
const { base, server } = await servir(), b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-gpu-watchdog', '--disable-hang-monitor'] });
const page = await b.newPage({ viewport: { width: 640, height: 360 } }), errores = []; page.setDefaultTimeout(90000);
page.on('pageerror', (e) => errores.push((e.stack || e.message).slice(0, 400))); page.on('console', (m) => { if (/Next se ha desactivado/.test(m.text())) errores.push(m.text().slice(0, 300)); });
await page.addInitScript((sem) => {
  let s = sem >>> 0; Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (const P of [WebGL2RenderingContext.prototype]) for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = P[k]; P[k] = function (...a) { if (!window.__ciego) o.apply(this, a); }; }
}, +arg('semilla', 1));
await page.clock.install(); await page.goto(base + 'next.html?calidad=minimo'); await page.waitForFunction(() => window.__game && window.__next && document.getElementById('go') && !document.getElementById('go').disabled);
await page.evaluate(() => { document.getElementById('go').click(); }); await page.waitForFunction(() => document.getElementById('start').style.display === 'none');
await page.waitForTimeout(3000);
await page.evaluate(() => {
  const g = window.__game, n = window.__next, S = g.S, p = g.player, D = document, $ = (i) => D.getElementById(i), vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden', tecla = {}; let t = 0;
  const pon = (c, on) => { if (!!tecla[c] === on) return; tecla[c] = on; dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c, bubbles: true, cancelable: true })); }, toca = (c) => { pon(c, true); pon(c, false); }, suelta = () => { for (const c in tecla) pon(c, false); };
  const diario = [], di = (x) => diario.push(`${(t / 60 | 0)}:${String(t % 60 | 0).padStart(2, '0')} ${x}`), ult = {}; const cambia = (k, v) => { if (ult[k] === v) return; ult[k] = v; if (v) di(`${k}: ${v}`); };
  let quieto = { x: p.x, z: p.z, t: 0 }, rodeo = 0, lado = 1, esp = 0, marcha = 0, atascos = [], ciclo = 0;
  const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  function meta() { const R = p.car && g.recorrido?.length > 1 ? g.recorrido : n.facil.camino(); if (R && R.length > 1) { ult.meta = R[R.length - 1]; let k = 1; const lejos = p.car ? 9 + Math.hypot(p.car.vx, p.car.vz) * .7 : 2.5; for (let i = 1; i < R.length; i++) { k = i; if (Math.hypot(R[i].x - p.x, R[i].z - p.z) > lejos) break; } return R[k]; } const q = g.gpsGoal?.(); if (q) return { x: q.x, z: q.z }; const H = S.mission ? null : n.guia?.puntos?.filter((o) => o.tipo === 'historia').sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[0]; if (H && Math.hypot(H.x - p.x, H.z - p.z) < 90) return { x: H.x, z: H.z }; const u = ult.meta; return u && Math.hypot(u.x - p.x, u.z - p.z) < 60 ? { x: u.x, z: u.z } : null; } // cerca del final ya no hay línea: se ve el círculo
  window.__jugador = {
    diario, atascos, tecla, get t() { return t; },
    paso(dt) {
      t += dt; cambia('misión', S.mission ? `${S.mission.id ?? '?'} paso ${S.step}: ${S.mission.steps?.[S.step]?.txt ?? ''}` : ''); cambia('capítulo', String(S.chap || 0)); cambia('aviso', vis($('banner')) ? $('banner').innerText.replace(/\s+/g, ' ').slice(0, 110) : ''); cambia('pista', $('hint')?.classList.contains('on') ? $('hint').innerText.slice(0, 120) : ''); cambia('aprender', $('nxPa')?.classList.contains('on') ? $('nxPa').innerText.replace(/\s+/g, ' ').slice(0, 90) : ''); cambia('policía', S.wanted > 0 ? String(S.wanted) : ''); cambia('coche', p.car ? 'dentro' : 'a pie'); cambia('muerto', S.over > 0 ? 'sí' : ''); cambia('dentro', S.inside ? String(S.inside.id ?? S.inside) : '');
      if ((esp -= dt) > 0) return; const sk = $('cineSkip'); if (g.cine || vis(sk)) { suelta(); esp = 2.5; sk?.click(); return; }
      if ($('dlg').classList.contains('on')) { suelta(); const B = [...D.querySelectorAll('#dlgO button')].filter(vis); cambia('diálogo', $('dlg').innerText.replace(/\s+/g, ' ').slice(0, 130)); B[0]?.click(); esp = 1.2; quieto.t = 0; return; } ult['diálogo'] = '';
      const q = $('nxQh'); if (vis(q)) { suelta(); di('tarjeta: ' + q.innerText.replace(/\s+/g, ' ').slice(0, 160)); q.querySelector('button')?.click(); esp = 1; return; }
      for (const id of ['ovMis', 'ovInv', 'ovMap', 'ovShop', 'phone']) if ($(id)?.classList.contains('on')) { di('ventana abierta: ' + id); toca('Escape'); esp = 1; return; }
      if (S.over > 0) return suelta(); const pas = n.facil.paso;
      if (pas === 1) { g.camS.yaw += 1.1 * dt; return; } if (pas === 2) { toca('Space'); esp = 1; return; }
      const F = g.brawlers.filter((o) => o.st === 'fight' && !o.ally && Math.hypot(o.x - p.x, o.z - p.z) < 24).sort((a, c) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(c.x - p.x, c.z - p.z))[0];
      if (F && p.car && (F.mission || F.gate)) { pon('KeyW', false); pon('KeyS', Math.hypot(p.car.vx, p.car.vz) > 2); if (Math.hypot(p.car.vx, p.car.vz) < 2) { suelta(); toca('KeyF'); esp = 1.5; } return; } // los de la misión se pelean a pie
      if (F && !p.car) { const w = Math.hypot(F.x - p.x, F.z - p.z) > 1.9 && g.rodea(p, F), a = w ? Math.atan2(w.x - p.x, w.z - p.z) : Math.atan2(F.x - p.x, F.z - p.z), d = Math.hypot(F.x - p.x, F.z - p.z); if (Math.hypot(p.x - quieto.x, p.z - quieto.z) > 1.5) quieto = { x: p.x, z: p.z, t: 0, n: 0 }; else quieto.t += dt; if (d > 1.9 && quieto.t > 1.5) { rodeo = 1.6; lado = -lado; quieto.t = 0; toca('Space'); } if (rodeo > 0) rodeo -= dt; g.camS.yaw = a + (rodeo > 0 && d > 2 ? 1.25 * lado : 0); pon('KeyW', d > 1.5); pon('ShiftLeft', d > 5); if (d < 2.1 && (ciclo += dt) > .35) { ciclo = 0; toca('KeyV'); } if (d <= 1.9) quieto.t = 0; return; }
      // a por el coche de la lección, o a por uno cercano si queda lejos
      if (S.mission?.steps?.[S.step]?.wanted && S.wanted > 0) { if (!ult.huye || Math.hypot(ult.huye.x - p.x, ult.huye.z - p.z) < 18) { const a = Math.random() * 6.28; ult.huye = g.roadPointNear({ x: p.x + Math.cos(a) * 220, z: p.z + Math.sin(a) * 220 }); } g.ruta = ult.huye; } else if (ult.huye) { ult.huye = null; if (S.mission) g.ruta = null; } // huir es correr lejos por la calle
      let M = meta(); const r = g.ruta, lec = n.facil.coche; if (pas === 3) { if (lec && Math.hypot(lec.x - p.x, lec.z - p.z) < 3.4) { suelta(); toca('KeyF'); esp = 1.5; return; } }
      else if (!p.car && r && Math.hypot(r.x - p.x, r.z - p.z) > 180) { let m = null, md = 45; for (const c of g.cars) { if (c.driver || c.burnt || c.police || c.hidden || c.aire || c.agua || c.tren || c.tanque || (c.mode !== 'parked' && c.mode !== 'free')) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < md && !(c.__no > t)) { md = d; m = c; } } if (m) { M = m; if (md < 3.4) { suelta(); toca('KeyF'); m.__no = t + 20; esp = 2; return; } } }
      if (pas === 0) M = { x: p.x + Math.sin(g.camS.yaw) * 9, z: p.z + Math.cos(g.camS.yaw) * 9 };
      cambia('sin rumbo', !M && !S.mission ? 'no sé a dónde ir' : ''); if (!M) { suelta(); quieto.t += dt; if (quieto.t > 20) { quieto.t = 0; atascos.push([t | 0, 'sin rumbo', p.x | 0, p.z | 0]); di('ATASCO sin rumbo'); } return; }
      const d = Math.hypot(M.x - p.x, M.z - p.z), R = g.ruta, fin = R ? Math.hypot(R.x - p.x, R.z - p.z) : 999, a = Math.atan2(M.x - p.x, M.z - p.z);
      if (Math.hypot(p.x - quieto.x, p.z - quieto.z) > 3) quieto = { x: p.x, z: p.z, t: 0, n: 0 }; else quieto.t += dt;
      if (p.car) {
        const c = p.car, v = Math.hypot(c.vx, c.vz), e = gira(a - c.yaw); if (marcha > 0) { marcha -= dt; pon('KeyW', false); pon('KeyS', true); pon('KeyA', e < 0); pon('KeyD', e > 0); return; }
        const K = S.mission ? null : g.storyMk; if (K && Math.hypot(K.x - p.x, K.z - p.z) < 4.6) { pon('KeyW', false); pon('KeyS', v > 1.5); pon('KeyA', false); pon('KeyD', false); quieto.t = 0; return; } // el círculo de la misión: se para dentro
        const tope = Math.abs(e) > .9 ? 4 : Math.abs(e) > .35 ? 9 : 17; if (fin < 9 && v < 2) { suelta(); if (fin < 9 && quieto.t > 4) { toca('KeyF'); esp = 2; quieto.t = 0; } return; }
        pon('KeyS', v > tope + 3 || fin < 12 && v > 4); pon('KeyW', !tecla.KeyS && v < (fin < 20 ? 5 : tope)); pon('KeyA', e > .06); pon('KeyD', e < -.06);
        if (quieto.t > 4) { marcha = 1.8; quieto.t = 0; quieto.n = (quieto.n || 0) + 1; if (quieto.n === 4) { atascos.push([t | 0, 'coche', p.x | 0, p.z | 0, fin | 0]); di(`ATASCO en coche en ${p.x | 0},${p.z | 0}, a ${fin | 0} m`); } if (quieto.n > 5) { toca('KeyF'); esp = 2; quieto.n = 0; } }
        return;
      }
      if (rodeo > 0) rodeo -= dt; g.camS.yaw = a + (rodeo > 0 ? 1.25 * lado : 0); pon('KeyW', d > .6); pon('ShiftLeft', d > 8 || fin > 15); if (quieto.t > 2.5) { toca('Space'); rodeo = 1.6; lado = -lado; quieto.t = 0; quieto.n = (quieto.n || 0) + 1; if (quieto.n === 5) { atascos.push([t | 0, 'a pie', p.x | 0, p.z | 0, fin | 0]); di(`ATASCO a pie en ${p.x | 0},${p.z | 0}, a ${fin | 0} m de la meta`); } }
    },
  };
});
if (+arg('cap', 0)) await page.evaluate((c) => { const g = window.__game, n = window.__next; n.prog.nx().ense = 1; n.facil.cierra(); g.S.chap = c; document.querySelector('#nxPa button')?.click(); }, +arg('cap', 0)); // --cap=2: empieza en el capítulo 3
await page.clock.pauseAt(Date.now() + 1000); const t0 = Date.now(); let foto = 0, visto = 0, j = 0;
const E = () => page.evaluate(() => { const q = window.__jugador, p = window.__game.player; return { t: q.t, d: q.diario, a: q.atascos, x: p.x | 0, z: p.z | 0, hp: window.__game.S.hp, cap: window.__game.S.chap || 0, est: [p.ocupado && 'ocupado', window.__game.S.inside && 'dentro', window.__game.uiOpen() && 'ventana', (window.__game.isPaused?.() || window.__game.pausado) && 'PAUSA', document.querySelector('.ov.on,.gta.on,#dlg.on')?.id, p.vy && 'vy' + p.vy.toFixed(1), 'y' + (p.y - window.__game.hgt(p.x, p.z)).toFixed(1), window.__game.brawlers.filter((o) => o.mission && o.st !== 'down').map((o) => o.st + Math.hypot(o.x - p.x, o.z - p.z).toFixed(0)).join()].filter(Boolean).join(' '), car: !!p.car }; });
while (j < minutos * 60 && Date.now() - t0 < limite) {
  await page.evaluate(() => { window.__ciego = true; }); for (let i = 0; i < 20; i++) { await page.evaluate(() => window.__jugador.paso(.25)); await page.clock.runFor(250); } const e = await E(); j = e.t;
  if (process.argv.includes('--rastro') && (e.t | 0) % 10 < 5) console.log(`   ${e.t | 0} s · ${e.x},${e.z} ${e.car ? 'coche' : 'pie'} · vida ${e.hp | 0} · cap ${e.cap} · ${e.est}`);
  for (; visto < e.d.length; visto++) { console.log(e.d[visto]); if (fotos && /ATASCO|tarjeta|aprender|misión|muerto/.test(e.d[visto]) && foto < 24) { await page.evaluate(() => { window.__ciego = false; }); await page.clock.runFor(60); await page.screenshot({ path: `${fotos}/${String(++foto).padStart(2, '0')}-${e.t | 0}.png` }); } }
}
const e = await E(); console.log(`\n${(e.t / 60).toFixed(1)} min de juego en ${((Date.now() - t0) / 1000).toFixed(0)} s · acaba en ${e.x},${e.z} ${e.car ? 'en coche' : 'a pie'} · atascos ${e.a.length} · errores ${errores.length}`); for (const x of errores.slice(0, 5)) console.log('ERROR', x);
await b.close(); server.close(); process.exit(errores.length ? 1 : 0);
