// La misma cuenta en el móvil y en el ordenador a la vez, de verdad: dos navegadores contra los emuladores de Firebase.
// Uso: npm run test:aparatos (necesita Java 25). Con --viejas prueba contra las reglas anteriores (una sola ficha por cuenta).
import { chromium } from '@playwright/test';
import { servir } from './servidor.mjs';

const { base, server } = await servir(), navegador = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const usuario = 'prueba' + (Date.now() % 1e6), viejas = process.argv.includes('--viejas'); let mal = 0;
const mira = (n, ok, x = '') => { console.log((ok ? 'BIEN  ' : 'MAL   ') + n + (x === '' ? '' : ' · ' + JSON.stringify(x))); if (!ok) mal++; };
const pagina = 'next.html?calidad=minimo';
async function abre(movil) {
  const c = await navegador.newContext(movil ? { viewport: { width: 480, height: 240 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36' } : { viewport: { width: 480, height: 270 } });
  await c.addInitScript(() => localStorage.setItem('vw_emu', '1')); const p = await c.newPage(); p.setDefaultTimeout(120_000); p.on('pageerror', (e) => { console.log('ERROR', e.message); mal++; });
  await p.goto(base + pagina); await lista(p); return p;
}
const lista = (p) => p.waitForFunction(() => window.__game?.ONL && window.__next && window.__acc && !document.getElementById('go').disabled);
const entra = (p, modo) => p.evaluate(([u, m]) => { document.getElementById('mAcc').click(); document.querySelector(`[data-acc=${m}]`).click(); document.getElementById('accU').value = u; document.getElementById('accP').value = document.getElementById('accP2').value = 'secreta1'; document.getElementById('accForm').requestSubmit(); }, [usuario, modo]);
const sube = (p) => p.evaluate(async () => { document.getElementById('accNow').click(); for (let i = 0; i < 80; i++) { await new Promise((r) => setTimeout(r, 100)); const t = document.getElementById('accM').textContent; if (/✓|No |otro/.test(t)) return t; } return 'sin respuesta'; });
const dinero = (p) => p.evaluate(() => window.__game.S.money), gana = (p, n) => p.evaluate((n) => { window.__game.S.money += n; }, n);

const [pc, mo] = await Promise.all([abre(false), abre(true)]);
await pc.evaluate(() => { const g = window.__game; g.S.money = 1000; g.S.chap = 1; g.S.done = { a: 1 }; g.save(); }); await entra(pc, 'up'); await pc.waitForFunction(() => /✓/.test(document.getElementById('accM').textContent));
await entra(mo, 'in'); await mo.waitForTimeout(2500); if (await mo.evaluate(() => document.getElementById('ovAcc').classList.contains('pick')).catch(() => false)) await mo.evaluate(() => document.getElementById('accPickC').click()); await mo.waitForTimeout(2500); await lista(mo);
mira('el móvil recibe la partida del ordenador', await dinero(mo) >= 1000 && await mo.evaluate(() => window.__game.S.done.a === 1), await dinero(mo));
await sube(pc); await sube(mo); await sube(pc); const igual = await dinero(pc); mira('los dos tienen lo mismo', igual === await dinero(mo), [igual, await dinero(mo)]);
await gana(pc, 500); await gana(mo, 70); await pc.evaluate(() => { window.__game.S.done.pc = 1; }); await mo.evaluate(() => { window.__game.S.done.mo = 1; });
await Promise.all([sube(pc), sube(mo)]); await sube(pc); await sube(mo); await sube(pc);
mira('jugando a la vez se suma lo de los dos', await dinero(pc) === igual + 570 && await dinero(mo) === igual + 570, [igual, await dinero(pc), await dinero(mo)]);
mira('y las misiones de los dos', await pc.evaluate(() => !!(window.__game.S.done.pc && window.__game.S.done.mo)) && await mo.evaluate(() => !!(window.__game.S.done.pc && window.__game.S.done.mo)));
// el móvil guarda, llega, pero se queda sin saberlo (se cierra o se corta la red)
await mo.route('**/documents:commit', async (r) => { if (r.request().method() === 'POST') { await r.fetch(); await r.abort(); } else await r.continue(); }); await gana(mo, 100); await sube(mo); await mo.unroute('**/documents:commit'); await gana(mo, 10); await sube(mo); await sube(pc); await sube(mo);
mira('un guardado sin confirmar no se cuenta dos veces', await dinero(mo) === igual + 680 && await dinero(pc) === igual + 680, [igual, await dinero(mo), await dinero(pc)]);
await gana(mo, 5); await mo.evaluate(() => window.__game.save()); await gana(pc, 1); await sube(pc); await mo.reload(); await lista(mo); await mo.waitForTimeout(4000); await lista(mo); await sube(mo); await sube(pc);
mira('al volver a abrir el móvil no se pierde nada', await dinero(mo) === igual + 686 && await dinero(pc) === igual + 686, [igual, await dinero(mo), await dinero(pc)]);

await Promise.all([pc, mo].map((p) => p.evaluate(() => { window.__game.onlSet(true); }))); const ve = (p) => p.waitForFunction(() => Object.keys(window.__game.ONL.others).length > 0, null, { timeout: 15000 }).then(() => p.evaluate(() => Object.keys(window.__game.ONL.others).map((k) => k.slice(-2)))).catch(() => null);
if (viejas) { await pc.waitForTimeout(6000); mira('con las reglas viejas el online sigue entrando (una ficha)', await pc.evaluate(() => window.__game.ONL.ok && !window.__game.ONL.suf)); }
else {
  const [a, b] = await Promise.all([ve(pc), ve(mo)]); mira('el ordenador ve al móvil', a?.[0] === '_m', a); mira('el móvil ve al ordenador', b?.[0] === '_o', b);
  await mo.evaluate(() => { const p = window.__game.player; window.__p0 = [p.x += 6, p.z]; }); await pc.waitForTimeout(2500);
  const d = await Promise.all([pc.evaluate(() => { const o = Object.values(window.__game.ONL.others)[0]; return [o.tx, o.tz]; }), mo.evaluate(() => [window.__game.player.x, window.__game.player.z])]); mira('y le sigue cuando se mueve', Math.hypot(d[0][0] - d[1][0], d[0][1] - d[1][1]) < 1.5, d.flat().map(Math.round));
  const cod = await pc.evaluate(() => { const s = window.__next.salas; s.crea(); return s.codigo; }); await pc.waitForFunction(() => window.__next.salas.estado === 'dentro', null, { timeout: 15000 }).catch(() => { }); await mo.evaluate((c) => window.__next.salas.entra(c), cod);
  const dos = (p) => p.waitForFunction(() => window.__next.salas.gente.length === 2, null, { timeout: 15000 }).then(() => true).catch(() => false); mira('los dos en la misma sala', (await dos(pc)) && (await dos(mo)), [await pc.evaluate(() => window.__next.salas.error), await mo.evaluate(() => window.__next.salas.error)]);
}
console.log(mal ? `${mal} mal` : 'Todo bien'); await navegador.close(); server.close(); process.exit(mal ? 1 : 0);
