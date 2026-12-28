// Capturas y vídeo del juego de verdad, fotograma a fotograma: el reloj lo lleva este programa, así que salen fluidos aunque el equipo sea lento.
//   node scripts/captura.mjs --fotos                       una captura por escena
//   node scripts/captura.mjs --video --fps=30              los fotogramas de cada escena (después: scripts/montaje.mjs)
//   Opciones: --solo=a,b  --ancho=1920 --alto=1080  --calidad=rtx  --sal=carpeta  --grafica (usa la tarjeta gráfica del equipo)
// Con --grafica en un PC con RTX 3060 se puede sacar a 3840×2160 y 60 fps en minutos; sin tarjeta tarda segundos por fotograma.
import { chromium } from '@playwright/test';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { REPO, servir } from './servidor.mjs';
import { ESCENAS } from './captura-escenas.mjs';

const arg = (n, d) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d, si = (n) => process.argv.includes('--' + n);
const W = +arg('ancho', 1920), H = +arg('alto', 1080), fps = +arg('fps', 30), solo = arg('solo')?.split(','), sal = resolve(REPO, arg('sal', 'captura')), video = si('video');
mkdirSync(sal, { recursive: true }); const lista = ESCENAS.filter((e) => !solo || solo.includes(e.id));
const { base, server } = await servir(REPO), b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, headless: !si('grafica'), args: si('grafica') ? ['--use-angle=d3d11', '--force_high_performance_gpu'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: W, height: H } }); p.setDefaultTimeout(240_000);
p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => m.type() === 'error' && !/404|ERR_/.test(m.text()) && console.log('CONSOLA', m.text().slice(0, 300)));
await p.addInitScript(() => {
  let s = 4242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const raf = requestAnimationFrame.bind(window), pn = performance.now.bind(performance); let mano = false, t = 0, Q = []; const C = window.__cap = { seco: false, cada: null };
  window.requestAnimationFrame = (f) => mano ? Q.push(f) : raf((x) => mano ? Q.push(f) : f(x)); performance.now = () => mano ? t : pn();
  const P = WebGL2RenderingContext.prototype; for (const f of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = P[f]; P[f] = function (...a) { if (!C.seco) o.apply(this, a); }; }
  C.para = () => { t = pn(); mano = true; };
  C.paso = (ms) => { t += ms; C.cada?.(ms / 1000); const L = Q; Q = []; for (const f of L) f(t); if (!C.seco) { const gl = window.__game.renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); } };
});
const t0 = Date.now(), dice = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0).padStart(5) + ' s', ...a);
await p.goto(base + 'next.html?calidad=' + arg('calidad', 'rtx')); await p.waitForFunction(() => window.__next?.lista, null, { polling: 500 }); dice('juego listo');
await p.addStyleTag({ content: '#cine{display:none!important}body.limpio>*:not(canvas):not(#game):not(#c){visibility:hidden!important}body.limpio canvas{visibility:visible!important}#banner,#feed,#hint,#nxOf{display:none!important}' });
await p.evaluate(() => { const g = window.__game; g.S.chap = 3; g.S.nx ??= {}; g.S.nx.inicio = 1; g.S.nx.vitrina = 3; g.S.money = 48250; document.getElementById('go').click(); }); await p.waitForTimeout(600); await p.evaluate(() => { window.__cap.para(); document.getElementById('cineSkip')?.click(); });
const pasos = async (n, ms, seco) => { for (let i = 0; i < n; i++) { await p.evaluate(([ms, s]) => { window.__cap.seco = s; window.__cap.paso(ms); }, [ms, seco]); if (seco && i % 3 === 0) await new Promise((r) => setTimeout(r, 30)); } };
for (const e of lista) {
  const dir = resolve(sal, e.id); if (video) mkdirSync(dir, { recursive: true });
  await p.evaluate(([prep, cada, cfg]) => {
    const g = window.__game, N = window.__next, T = window.THREE, C = window.__cap, pl = g.player; C.cada = null; document.getElementById('cineSkip')?.click(); if (g.S.inside) g.exitRoom(true);
    if (pl.car) { pl.car.vx = pl.car.vz = 0; pl.car.alto = false; g.enterExit(); } pl.car = null; pl.ocupado = false; g.S.mission = null; g.S.hp = 100; g.setWanted?.(0); g.S.rain = !!cfg.lluvia; if (cfg.lluvia !== undefined) g.setRain?.(!!cfg.lluvia); g.setClock(cfg.hora ?? .5);
    document.body.classList.toggle('limpio', !cfg.hud); const E = C.E = { t: 0 }, toma = { p0: new T.Vector3(), l0: new T.Vector3(), dur: 1e9 };
    E.cam = (x, y, z, a, b2, c, fov = 50) => { if (!g.cine) g.playCine([toma]); toma.p0.set(x, y, z); toma.l0.set(a, b2, c); if (g.camera.fov !== fov) { g.camera.fov = fov; g.camera.updateProjectionMatrix(); } };
    if (cfg.hud) { g.camera.fov = 60; g.camera.updateProjectionMatrix(); }
    const f = new Function('return ' + prep)(), h = new Function('return ' + cada)(); f(g, N, E); const capa = (o, si) => o.traverse((x) => { x.layers.mask = si ? 1 : 0; }), limpia = () => { const si = !!cfg.hud; g.scene.traverse((o) => { if (o.userData.rotulo) o.layers.mask = si ? 1 : 0; }); for (const m of Object.values(g.markers ?? {})) capa(m.g, si); if (g.beam) capa(g.beam, si); }; let nL = 0; limpia();
    C.cada = (dt) => { E.t += dt; if (++nL % 20 === 0) limpia(); g.setClock(cfg.hora ?? .5); h(g, N, E, dt); }; h(g, N, E, 0);
  }, [e.prep.toString(), e.cada.toString(), { hora: e.hora, lluvia: e.lluvia, hud: e.hud }]);
  await pasos(e.previo ?? 60, 33.3, true); await p.waitForTimeout(1500); await pasos(6, 33.3, true);
  for (let i = 0; i < 60 && await p.evaluate(() => window.__next.sube.n.fotos > 0); i++) { await pasos(6, 1, true); await p.waitForTimeout(50); } // que no quede ninguna foto por subir
  if (video) { await p.evaluate(() => { window.__cap.E.t = 0; }); await pasos(6, 1, false); } else await pasos(10, 33.3, false);
  const fin = () => e.fin && p.evaluate((f) => new Function('return ' + f)()(), e.fin);
  if (!video) { await p.screenshot({ path: `${sal}/${e.id}.png`, timeout: 120_000 }); await fin(); dice(e.id); continue; }
  const n = Math.min(+arg('max', 1e9), Math.round(e.dur * fps)); for (let i = 0; i < n; i++) { const f = `${dir}/${String(i).padStart(4, '0')}.jpg`; if (existsSync(f) && si('sigue')) { await pasos(1, 1000 / fps, true); continue; } await pasos(1, 1000 / fps, false); await p.screenshot({ path: f, type: 'jpeg', quality: 96, timeout: 120_000 }); } await fin(); dice(e.id, n + ' fotogramas');
}
await b.close(); server.close(); process.exit(0);
