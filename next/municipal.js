// La cochera municipal: excavadora, camión de brigada, grúa y camión de riego. Los usa gratis quien es del pueblo que manda en más barrios; a
// los demás no se los dejan, pero están ahí. Con ellos se derriban obras ilegales y se cuidan los rincones. La nave está hecha con las mismas piezas
// que se construyen en la calle (planos.js).
import { claro } from './claro.js';
import { piezas } from './planos.js';
import { dibuja } from './muros.js';
import { Molde } from './molde.js';
const R = Math.random;
/** clave → [nombre, para qué, capacidad] */
export const FLOTA = { pala: ['Excavadora', 'Embiste muros: los derriba y el material va a su cazo', 260], brigada: ['Camión de brigada', 'Le caben 600. Lo que recojas cerca va a la caja', 600], grua: ['Grúa', 'Aparcada al lado, construir cuesta un 30 % menos', 220], riego: ['Camión de riego', 'Pasa despacio junto a un rincón y lo va cuidando', 120] };
/** Qué pueblo manda: el de más barrios; si empatan, San Martín, que es el dueño de la casa. */
export function manda(L) { const n = {}; for (const k of L) n[k] = (n[k] || 0) + 1; let b = 'sanmartin', m = n.sanmartin || 0; for (const k in n) if (n[k] > m) { m = n[k]; b = k; } return b; }
/** El jornal: por pieza derribada y por enser cuidado, con tope. */
export const jornal = (piezasN, cuidados, doble) => Math.min(1500, piezasN * 30 + cuidados * 45) * (doble ? 2 : 1);

export function creaMunicipal(g, op, { obrador, guerrilla, conquista, rincones, hoy, prog, ley }) {
  let piso = null; const poco = () => op.nivel === 'minimo';
  const S = g.S, p = g.player, movil = op.recorta, V = {}, G = {}; let s = null, t = 2, dia = -1, turno = null, guardias = [], intento = 0, tOb = 25;
  const manda_ = () => manda(conquista.BARRIOS.map(([id]) => conquista.de(id).p)), mio = () => conquista.mio(), puede = () => !!mio() && mio() === manda_(), euros = (n) => n.toLocaleString('es-ES') + ' €';
  // ---------- los vehículos ----------
  function geo(k) {
    if (G[k]) return G[k]; const m = new Molde(), N = '#1b1d20', A = '#e0a81e', C = '#24303a'; if (k === 'pala') {
      m.caja(0, .75, -.7, 2, .95, 3.2, A).caja(0, 1.7, -.9, 1.75, .12, 1.9, '#c08c12').caja(0, 1.72, -.35, 1.5, 1.25, 1.35, C).caja(0, 2.95, -.35, 1.7, .12, 1.6, A); for (const x of [-1, 1]) for (const z of [-1.05, .35]) m.caja(x * .74, 1.7, z - .02, .09, 1.28, .09, A); m.tubo(.55, 1.7, -1.8, .07, .07, .8, N, 0, 0, 0, 7).caja(0, .85, -2.32, 1.7, .7, .06, N); for (let i = 0; i < 4; i++) m.caja(0, .95 + i * .14, -2.36, 1.4, .05, .05, '#8a6a10');
      for (const x of [-.82, .82]) m.barra([x, 1.5, .4], [x, 1.05, 2.5], .1, '#c08c12', 6).barra([x, .95, .7], [x, .75, 2.4], .055, '#aab2b8', 6); m.caja(0, .22, 2.95, 2.5, .1, .95, '#5b6166').caja(0, .22, 2.5, 2.5, .95, .1, '#5b6166', 0, -.18).caja(-1.22, .25, 2.9, .07, .6, .9, '#4c5257').caja(1.22, .25, 2.9, .07, .6, .9, '#4c5257'); for (let i = 0; i < 7; i++) m.caja(-1.08 + i * .36, .2, 3.5, .13, .09, .26, '#d5dade');
      for (const x of [-1, 1]) for (const [z, r] of [[-1.55, .72], [1.05, .66]]) m.tubo(x * 1.06 - .2, r, z, r, r, .4, N, 0, 0, -Math.PI / 2, 16).tubo(x * 1.06 + (x > 0 ? .13 : -.27), r, z, .34, .34, .14, A, 0, 0, -Math.PI / 2, 10); for (const x of [-.6, .6]) m.caja(x, 2.78, .4, .26, .18, .1, '#fff3cf');
    } else { const W = '#e9ecea', T = '#2f7f5f'; m.caja(0, .55, -.2, 1.1, .28, 6.6, '#2b2e32').caja(0, .75, 2.45, 2.2, .75, 1.7, W).caja(0, 1.5, 2.35, 2.1, .95, 1.4, W).caja(0, 1.62, 3.02, 1.9, .68, .1, C, 0, -.12).caja(0, .98, 3.31, 2.2, .16, .04, T).caja(0, 2.45, 2.3, .9, .16, .3, '#ff9d1e'); for (const x of [-1, 1]) m.caja(x * 1.06, 1.62, 2.4, .03, .55, .9, C).caja(x * .8, .85, 3.32, .32, .2, .06, '#fff3cf').caja(x * .9, .8, -3.5, .3, .16, .05, '#b3261e'); m.tubo(0, 1.75, -3.35, 1.02, 1.02, 4.7, T, 0, Math.PI / 2, 0, 18).tubo(0, 1.75, -3.42, .8, .8, .1, W, 0, Math.PI / 2, 0, 16); for (let i = 0; i < 3; i++) m.tubo(0, 1.75, -2.7 + i * 1.7, 1.05, 1.05, .12, W, 0, Math.PI / 2, 0, 18); m.caja(0, .5, -3.55, 2.3, .16, .3, '#8d949a'); for (let i = 0; i < 7; i++) m.tubo(-.96 + i * .32, .32, -3.55, .05, .07, .2, N, 0, 0, 0, 6); for (const x of [-1, 1]) for (const z of [2.35, -1.7, -2.65]) m.tubo(x * 1 - .16, .48, z, .48, .48, .32, N, 0, 0, -Math.PI / 2, 14).tubo(x * 1 + (x > 0 ? .1 : -.24), .48, z, .22, .22, .13, '#8d949a', 0, 0, -Math.PI / 2, 10); }
    return G[k] = m.hecho();
  }
  function pon(k, i) {
    const [x, z] = s.k.W(2 + i * 3.7, 9.2), c = k === 'pala' && api.fabrica ? api.fabrica(x, z, s.yaw) : guerrilla.saca(x, z, s.yaw, k === 'grua'); if (k === 'pala' && !c.maq || k === 'riego') { c.mesh.geometry = geo(k); c.mesh.remove(c.caja); c.caja = { visible: false }; } if (k === 'pala') Object.assign(c, { pala: true, acc: 5, max: 9.5, hp: 600 }); if (k === 'riego') c.riega = true; if (k === 'brigada') c.max = 27; c.cabe = FLOTA[k][2]; c.visto = true; c.muni = k; c.enCasa = true; c.casa = false; return V[k] = c;
  }
  /** Una excavadora suelta (la de la cantera). */
  const nuevaPala = (x, z, yaw) => { if (api.fabrica) return api.fabrica(x, z, yaw); const c = guerrilla.saca(x, z, yaw, false); c.mesh.geometry = geo('pala'); c.mesh.remove(c.caja); c.caja = { visible: false }; return Object.assign(c, { pala: true, acc: 5, max: 9.5, hp: 600, visto: true }); };
  // ---------- la nave ----------
  function monta() {
    const q = g.POI.deposito, c = q && claro(g, q, { obrador, conquista, w: 8.2, d: 7.2, desde: 14, hasta: 260, paso: 6, desnivel: 1.6 }); if (!c) { intento++; return; } const co = Math.cos(c.yaw), se = Math.sin(c.yaw), X = c.x - 7.5 * co - 6 * se, Z = c.z + 7.5 * se - 6 * co;
    piso = c; window.__next?.hierba?.limpia(); s = obrador.pon({ id: 'cochera', n: 'Cochera municipal', x: X, z: Z, y: c.y, yaw: c.yaw, r: 17, lejos: poco() ? 120 : movil ? 220 : 420, haz(k) {
      const m = k.mol(''), P = (t, x, z, n, d) => dibuja(m, { t, m: 1, x, z, n, d, v: 1 }); k.mol('empedrado').caja(7.5, -c.hondo, 6.2, 16.4, c.hondo + .02, 14.6, '#a79f90'); k.suelo(7.5, .02, 6.2, 16.4, 14.6);
      for (let x = 0; x < 5; x++) { P(x % 2 ? 'w' : 'm', x, -1, 0, 0); P('t', x, 0, 1, 0); P('t', x, 1, 1, 2); } for (let z = 0; z < 2; z++) { P(z ? 'w' : 'm', -1, z, 0, 1); P(z ? 'w' : 'm', 4, z, 0, 1); } k.muro(7.5, 0, 15, .5, 4); k.muro(0, 3, .5, 6, 4); k.muro(15, 3, .5, 6, 4);
      for (let i = 1; i < 5; i++) k.tubo('', i * 3, 0, 5.9, .16, .14, 3, '#5f4122', 8); m.caja(7.5, 2.85, 5.95, 15.2, .28, .3, '#5f4122'); k.cartel('COCHERA MUNICIPAL', 7.5, 3.5, 6.2, 7, '#1d4f3b', '#f3ead2'); for (let i = 0; i < 5; i++) { m.caja(.15 + i * 3.7, .03, 9.2, .12, .02, 7, '#e8e2d2'); k.mol(poco() ? '' : 'luz').caja(1.5 + i * 3, 2.68, 3, .9, .08, .2, '#ffe6b0'); } if (!poco()) k.halo(7.5, .06, 4, 6, '#ffcf8a');
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) m.tubo(1 + j * .72 + i * .36, i * .62, 1, .31, .31, .6, ['#3d5f73', '#a33e24', '#2f7f5f'][(i + j) % 3], 0, 0, 0, 10); k.caja('', 12.6, 0, 1.1, 3, .95, .8, '#8f6434'); m.caja(12.6, .95, 1.1, 3.1, .06, .9, '#5f4122'); for (let i = 0; i < 5; i++) m.barra([11.5 + i * .5, 1.5, .3], [11.5 + i * .5, 2.4, .3], .03, i % 2 ? '#8f6434' : '#8d949a', 5);
      const B = conquista.PUEBLOS[manda_()]; m.tubo(-.9, 0, 12.6, .09, .05, 7, '#d9dde0', 0, 0, 0, 8).caja(-.05, 5.6, 12.6, 1.6, 1.1, .04, B.c).caja(-.05, 6.05, 12.63, 1.6, .2, .02, '#f3ead2'); k.persona(13, 12.2, .2, 'Hablar', ['#2f7f5f', '#c98e68', '#2b3b45', '#4a4038']); k.puerta(13, 13, 3, 'Hablar con el encargado', 'COCHERA', habla);
    } }); g.POI.cochera = { id: 'cochera', name: 'Cochera municipal', x: c.x, z: c.z, kind: 'nx' };
  }
  function habla() {
    const M = conquista.PUEBLOS[manda_()].n, c = Object.values(V).find((q) => q && !q.enCasa && g.cars.includes(q) && Math.hypot(q.x - p.x, q.z - p.z) < 24), L = [], no = ['Hasta luego', () => g.closeDlg()];
    if (c && turno) { const n = jornal(turno.n, turno.c, hoy.es('cochera')); L.push([n ? `Devolver ${FLOTA[c.muni][0].toLowerCase()} y cobrar ${euros(n)}` : `Devolver ${FLOTA[c.muni][0].toLowerCase()}`, () => { S.money += n; g.updMoney(); if (n) { prog.da(20 + turno.n * 2 + turno.c * 3, 'jornal'); ley.mueve(3); } turno = null; g.removeCar(c); V[c.muni] = null; g.closeDlg(); g.uiSnd('cash'); g.save(); }]); }
    if (!mio()) L.push(['Soy de San Martín', () => { g.closeDlg(); conquista.elige('sanmartin'); }]); const I = guerrilla.ilegales.find((b) => b.L.length), peor = rincones.lista().filter((r) => !r.no).sort((a, b) => a.e - b.e)[0];
    if (I) L.push(['Hay una obra ilegal: llévame', () => { g.closeDlg(); I.visto = true; g.routeTo({ x: I.x, z: I.z }); }]); if (peor && peor.e < 85) L.push([`${peor.n} está al ${peor.e} %: llévame`, () => { g.closeDlg(); peor.ir(); }]); L.push(['Para qué sirve cada uno', () => g.openDialog({ name: 'Cochera municipal', text: Object.values(FLOTA).map(([n, d]) => `${n}: ${d}.`).join('\n'), opts: [['Volver', habla]] })], no);
    g.openDialog({ name: 'Paulino, el encargado', text: puede() ? 'Coge el que te haga falta, las llaves están puestas. Lo que derribes y lo que arregles se apunta en el jornal.' : mio() ? `Aquí manda ${M} y tú no eres de ${M}. Quita la bandera y hablamos. Y no toques las llaves.` : 'Los vehículos son del pueblo que manda. ¿Tú de quién eres?', opts: L });
  }
  function sube(c) {
    c.enCasa = false; const [n, d] = FLOTA[c.muni]; if (puede()) { turno = { n: 0, c: 0 }; g.hint(`${n.toUpperCase()} · ${d}. Devuélvela aquí para cobrar`, 5); return; }
    c.robada = true; g.banner(n.toUpperCase() + ', ROBADA', 'Los de la brigada salen detrás', 2.6); g.crime(2); ley.mueve(-5); prog.da(30, 'municipal robado'); if (!guardias.length) { const [x, z] = s.k.W(7.5, 3); guardias = g.spawnFoes(x, z, movil ? 2 : 3, 'De la brigada', undefined, 4); }
  }
  // ---------- obras ilegales: de quien construye donde no debe ----------
  function obra() {
    const L = guerrilla.ilegales; if (L.length || S.mission || S.inside) return; const C = Object.values(conquista.E).filter((e) => e.c && Math.hypot(e.c.x - p.x, e.c.z - p.z) > 60); if (!C.length) return; const q = C[R() * C.length | 0].c, k = ['puesto', 'cochera', 'patio', 'casa'][(S.dayN + (R() * 2 | 0)) % (movil ? 3 : 4)], w = { puesto: 2.5, cochera: 4.6, patio: 6.4, casa: 5 }[k], c = claro(g, q, { obrador, conquista, w, d: w, desde: 22, hasta: 170, paso: 8, desnivel: 1.4 }); if (!c) return;
    const b = guerrilla.nueva({ de: 'npc', n: 'Obra ilegal', x: c.x - w * .7 * Math.cos(c.yaw), z: c.z + w * .7 * Math.sin(c.yaw), y: c.y, yaw: c.yaw, L: piezas(k, k === 'puesto' ? 0 : 1).filter((z) => z.t !== 'a') }); let n = b.L.length, eur = 0;
    b.alRomper = () => { const m = n - b.L.length; if (!m) return; n = b.L.length; eur += m * 20; if (turno) turno.n += m; if (n) return; L.splice(L.indexOf(b), 1); guerrilla.desmonta(b); S.money += eur; g.updMoney(); prog.da(60, 'obra ilegal'); ley.mueve(4); g.banner('OBRA ILEGAL DERRIBADA', `El ayuntamiento paga ${euros(eur)}`, 3.4); g.save(); }; guerrilla.monta(b); L.push(b);
  }
  /** Aquí no crece hierba: es suelo empedrado. */
  const tapa = (x, z) => { if (!piso) return false; const dx = x - piso.x, dz = z - piso.z; return Math.abs(dx * Math.cos(piso.yaw) - dz * Math.sin(piso.yaw)) < 8.5 && Math.abs(dx * Math.sin(piso.yaw) + dz * Math.cos(piso.yaw)) < 7.6; };
  const api = { fabrica: null, tapa,
    FLOTA, V, nuevaPala, obra, habla, pon, puede, manda: manda_, get sitio() { return s; }, get turno() { return turno; }, cuido() { if (turno) turno.c++; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; const c = p.car; if (c?.muni && c.enCasa) sube(c);
      if ((t -= dt) > 0) return; t = 1; if (!s) { if (g.POI.deposito && rincones.listo && intento < 4) monta(); return; }
      if (s.hecho && !S.inside) { if (dia !== S.dayN) { dia = S.dayN; for (const k in V) if (V[k] && !g.cars.includes(V[k])) V[k] = null; } if (Math.hypot(s.x - p.x, s.z - p.z) < (movil ? 160 : 260)) { let i = 0; for (const k in FLOTA) { if (!V[k] || !g.cars.includes(V[k])) { V[k] = null; if (V['d' + k] !== S.dayN) { V['d' + k] = S.dayN; pon(k, i); } } i++; } } }
      if (guardias.length && (Math.hypot(s.x - p.x, s.z - p.z) > 170 || !guardias.some((b) => b.st !== 'down'))) { const L = guardias; guardias = []; setTimeout(() => g.clearEvtFoes(L), 3000); }
      if ((tOb -= 1) <= 0) { tOb = 30; if (prog.nx().obd !== S.dayN) { obra(); if (guerrilla.ilegales.length) prog.nx().obd = S.dayN; } }
    },
  };
  return api;
}
