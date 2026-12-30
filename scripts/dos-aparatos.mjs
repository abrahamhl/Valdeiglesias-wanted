// La misma cuenta en el móvil y en el ordenador a la vez, de verdad: dos navegadores contra los emuladores de Firebase.
// Uso: npm run test:aparatos (necesita Java 25). Con --viejas prueba contra las reglas anteriores (una sola ficha por cuenta).
import { chromium } from '@playwright/test';
import { servir } from './servidor.mjs';

const { base, server } = await servir(), navegador = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const usuario = 'prueba' + (Date.now() % 1e6), viejas = process.argv.includes('--viejas'); let mal = 0;
const mira = (n, ok, x = '') => { console.log((ok ? 'BIEN  ' : 'MAL   ') + n + (x === '' ? '' : ' · ' + JSON.stringify(x))); if (!ok) mal++; };
const pagina = 'next.html?calidad=minimo';
async function abre(movil) {
  const c = await navegador.newContext(movil ? { viewport: { width: 480, height: 240 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36' } : { viewport: { width: 480, height: 270 } });
  await c.addInitScript(() => localStorage.setItem('vw_emu', '1')); const p = await c.newPage(); p.setDefaultTimeout(120_000); p.on('pageerror', (e) => { console.log('ERROR', e.message); mal++; });
  await p.goto(base + pagina); await lista(p); return p;
}
const lista = (p) => p.waitForFunction(() => window.__game?.ONL && window.__next && window.__acc && !document.getElementById('go').disabled);
const entra = (p, modo, quien = usuario) => p.evaluate(([u, m]) => { document.getElementById('mAcc').click(); document.querySelector(`[data-acc=${m}]`).click(); document.getElementById('accU').value = u; document.getElementById('accP').value = document.getElementById('accP2').value = 'secreta1'; document.getElementById('accForm').requestSubmit(); }, [quien, modo]);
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
  // dos personas distintas: solo, con amigos y pueblo abierto
  await mo.context().close(); const am = await abre(true); await entra(am, 'up', usuario + 'b'); await am.waitForFunction(() => /✓/.test(document.getElementById('accM').textContent)); await lista(am);
  const modo = (p, m) => p.evaluate((m) => window.__next.partida.pon(m), m), otros = (p) => p.evaluate(() => Object.keys(window.__game.ONL.others).filter((k) => !k.startsWith(window.__game.nube.uid.slice(0, -2))).length), espera = (p, n) => p.waitForFunction((n) => Object.keys(window.__game.ONL.others).filter((k) => !k.startsWith(window.__game.nube.uid.slice(0, -2))).length === n, n, { timeout: 15000 }).then(() => true).catch(() => false), nadie = async (p) => { await p.waitForTimeout(4500); return await otros(p) === 0; };
  await pc.evaluate(() => window.__next.salas.sal()); await modo(pc, 'abierto'); await modo(am, 'abierto'); mira('en el pueblo abierto se ven', (await espera(pc, 1)) && (await espera(am, 1)));
  const c2 = await pc.evaluate(() => { window.__next.partida.crea(); return window.__next.salas.codigo; }); mira('al abrir partida privada, el de fuera deja de verte', (await espera(am, 0)) && (await nadie(am))); mira('y tú a él', await nadie(pc));
  await am.evaluate((c) => window.__next.partida.une(c.toLowerCase()), c2); mira('con el código entra y os veis los dos', (await espera(pc, 1)) && (await espera(am, 1)), [await am.evaluate(() => window.__next.salas.error)]);
  mira('el cartel dice en qué partida estás', (await pc.evaluate(() => document.getElementById('onlBadge').textContent)).includes(c2));
  await Promise.all([pc, am].map((p) => p.evaluate(() => { document.getElementById('go').click(); }))); await pc.waitForTimeout(6000); await Promise.all([pc, am].map((p) => p.evaluate(() => window.__next.voz.entra())));
  const cable = (p) => p.waitForFunction(() => [...window.__next.voz.pares.values()].some((q) => q.estado === 'dentro' && q.vi), null, { timeout: 45000 }).then(() => true).catch(() => false); mira('la voz conecta entre los dos y la posición va directa', (await cable(pc)) && (await cable(am)), await pc.evaluate(() => [window.__next.voz.error, [...window.__next.voz.pares.values()].map((q) => q.estado)]));
  // una casa del mapa, rota por uno y vista por el otro, que además le pone una pieza; y el coche de peña del que conduce
  const casa = await pc.evaluate(async () => { const n = window.__next, g = window.__game, D = (t) => new Promise((r) => setTimeout(r, t)); for (let i = 0; i < 80 && !n.caserio.listo; i++) await D(250); const h = n.caserio.H.find((q) => !q.no && Math.hypot(q.x, q.z) > 300), p = g.player; p.x = h.puerta[0]; p.z = h.puerta[1]; for (let i = 0; i < 60 && !h.b; i++) await D(250); if (!h.b) return null; const m = h.b.L.filter((q) => q.t !== 's' && q.n === 0 && (q.t === 'm' || q.t === 'w'))[1], k = h.b.L.length; n.guerrilla.golpea(h.b, m, 9999, 'yo'); await D(2500); return { id: h.id, k, l: h.b.L.length, x: h.puerta[0], z: h.puerta[1], v: n.salas.casas?.[h.id]?.v }; });
  const otra = await am.evaluate(async (c) => { const n = window.__next, g = window.__game, D = (t) => new Promise((r) => setTimeout(r, t)); for (let i = 0; i < 80 && !n.caserio.listo; i++) await D(250); const h = n.caserio.H.find((q) => q.id === c.id); g.player.x = c.x; g.player.z = c.z; for (let i = 0; i < 80 && !(h.b && h.b.L.length === c.l); i++) await D(250); const r = h.b?.L.length; for (let k = 0; k < 2; k++) n.guerrilla.golpea(h.b, h.b.L.filter((q) => q.t !== 's' && q.n === 0 && (q.t === 'm' || q.t === 'w'))[0], 9999, 'yo'); await D(300); return { r, l: h.b.L.length }; }, casa ?? {}).catch((e) => ({ e: String(e).slice(0, 200) }));
  mira('el servidor acepta casas, rincones y zonas compartidas', await pc.evaluate(async () => { const s = window.__next.salas, F = []; for (const [n, f] of [['casa', () => s.casa('c140', 'l~~')], ['rincon', () => s.rincon('r7', '0000000')], ['zona', () => s.zona('castillo', { p: 'sanmartin', o: '0' })]]) await f().catch((e) => F.push(n + ' ' + e.status)); return F; }).then((F) => { if (F.length) console.log(F); return !F.length; }));
  mira('la casa que rompe uno la ve rota el otro', !!casa && casa.l < casa.k && otra.r === casa.l, [casa, otra]);
  mira('y al revés', await pc.waitForFunction(([id, l]) => window.__next.caserio.H.find((q) => q.id === id)?.b?.L.length === l, [casa?.id, otra.l], { timeout: 20000 }).then(() => true).catch(() => false));
  await pc.evaluate(async () => { const n = window.__next, D = (t) => new Promise((r) => setTimeout(r, t)); for (let i = 0; i < 80 && !n.flota.M.conquer; i++) await D(250); const c = n.flota.saca('conquer', '#3a3d40'); c.mods = { nx: { pint: '#3a3d40', blin: 3, arie: 3, jaula: 2, chim: 2, firma: 'LOBOS' } }; for (let i = 0; i < 60 && !c.nxF; i++) await D(200); n.flota.monta(c, c.mods.nx); });
  mira('el coche de peña llega con su blindaje y su firma', await am.waitForFunction(() => { const n = window.__next, o = Object.values(window.__game.ONL.others).find((q) => q.car); const q = o && n.flota.quien(o.car); return q?.mods?.firma === 'LOBOS' && q.mods.blin === 3 && q.mods.arie === 3; }, null, { timeout: 25000 }).then(() => true).catch(() => false), await am.evaluate(() => Object.values(window.__game.ONL.others).map((o) => [!!o.car, o.car && window.__next.flota.quien(o.car)])));
  await modo(pc, 'solo'); mira('en solitario no ves a nadie ni te ven', (await espera(pc, 0)) && (await espera(am, 0)) && (await nadie(am)) && await pc.evaluate(() => !window.__game.ONL.on && !window.__next.salas.codigo && !window.__next.voz.on));
}
console.log(mal ? `${mal} mal` : 'Todo bien'); await navegador.close(); server.close(); process.exit(mal ? 1 : 0);
