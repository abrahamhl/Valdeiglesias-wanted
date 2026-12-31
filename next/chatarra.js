// La chatarrería: montones de chasis, bidones, un camión y una grúa que se pueden robar, y el chatarrero, que compra, vende, regatea y
// se va de la lengua si le pagas. Lo que se carga en el camión se gasta después construyendo a su lado.
import { MATS, MOCHILA, NMAT, TRATO, mete, suma } from './fortin.js';
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, R = Math.random;
export const SITIO = [-494, 400], CABE = { camion: 400, grua: 220 }, ROBO = { hierro: 140, gasolina: 70, madera: 30 };
/** Precio de n unidades. trato: −1 te ha salido mal el regateo, 0 normal, 1 bien. */
export const precio = (k, n, compro, trato = 0) => Math.round(n * TRATO[k][compro ? 0 : 1] * (1 + (compro ? -.2 : .2) * trato));

export function creaChatarra(g, op, { obrador, guerrilla, prog, arsenal }) {
  const S = g.S, p = g.player, euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €', geos = {}, L = guerrilla.camiones; let trato = 0, diaT = -1, robado = -1, L0 = [], dia = -1;
  function geo(grua) {
    if (geos[grua]) return geos[grua]; const m = new Molde(), C = grua ? '#d9a520' : '#2f6f8f', N = '#1b1d20', G = '#8d949a'; m.caja(0, .55, -.2, 1.1, .28, 7, '#2b2e32').caja(0, .75, 2.45, 2.3, .75, 1.9, C).caja(0, 1.5, 2.3, 2.2, .95, 1.55, C).caja(0, 1.62, 3.04, 2, .68, .1, '#26323a', 0, -.12); for (const s of [-1, 1]) m.caja(s * 1.11, 1.62, 2.35, .03, .55, 1, '#26323a').caja(s * .82, .85, 3.42, .34, .22, .06, '#fff3cf').caja(s * .9, .8, -3.72, .3, .16, .05, '#b3261e').barra([s * 1.15, 1.7, 3], [s * 1.36, 1.75, 3.05], .03, N).caja(s * 1.4, 1.5, 3.05, .08, .42, .2, N); m.caja(0, 2.45, 2.3, 2.2, .07, 1.55, C).caja(0, .5, 3.42, 2.3, .28, .16, G).caja(0, 1.02, 3.42, 1.2, .3, .04, N);
    m.caja(0, .86, -1.2, 2.4, .1, 5, '#6b4a2c'); if (!grua) { for (const s of [-1, 1]) m.caja(s * 1.18, .96, -1.2, .06, .62, 5, G); m.caja(0, .96, -3.68, 2.4, .62, .06, G).caja(0, .96, 1.28, 2.4, 1.1, .06, G); } else { m.tubo(0, .96, .5, .42, .36, .7, '#3a3e42', 0, 0, 0, 12).caja(0, 1.6, .45, .62, .62, .8, '#d9a520').barra([0, 2, .5], [0, 3.7, -2.6], .15, '#d9a520', 6).barra([0, 3.7, -2.6], [0, 3.55, -4.1], .1, '#e6b93a', 6).barra([0, 3.55, -4.1], [0, 2.1, -4.1], .015, N, 4).caja(0, 1.9, -4.1, .14, .22, .14, '#b3261e').barra([0, 1.7, .1], [0, 2.9, -1.2], .06, G, 6); }
    for (const s of [-1, 1]) for (const z of [2.35, -1.7, -2.75]) m.tubo(s * 1.02 - .16, .48, z, .48, .48, .32, N, 0, 0, -Math.PI / 2, 14).tubo(s * 1.02 + (s > 0 ? .1 : -.24), .48, z, .22, .22, .13, G, 0, 0, -Math.PI / 2, 10); return geos[grua] = m.hecho();
  }
  let gB = null; /** Los bidones que se ven en la caja cuando va cargado. */
  const bidones = () => gB ??= (() => { const m = new Molde(); for (let i = 0; i < 9; i++) m.tubo(-.72 + i % 3 * .72, .96, .7 - (i / 3 | 0) * .8, .31, .31, .9, ['#8f4a32', '#6b7a83', '#a33e24'][i % 3], 0, 0, 0, 10); m.caja(0, .96, -2.5, 1.9, .5, 1.3, '#a29b8d').caja(.2, 1.46, -2.4, 1.3, .3, .9, '#8e887c', .2); return m.hecho(); })();
  function saca(x, z, yaw = 0, grua = false) {
    const c = g.makeCar('civil', '#777777'); for (const h of [...c.mesh.children]) c.mesh.remove(h); c.mesh.geometry = geo(grua); c.mesh.material = g.matCar; c.mesh.userData.nxP = true; c.mesh.layers.mask = 1; const b = new T.Mesh(bidones(), g.matCar); b.visible = false; b.userData.nxP = true; b.castShadow = !op.directo; c.mesh.add(b);
    Object.assign(c, { kind: 'camion', vk: 'camion', camion: true, isTruck: false, grua, motor: 'diesel', acc: 6, max: 25, hp: 260, keep: true, secOk: true, unlocked: true, x, z, yaw, mode: 'parked', driver: false, carga: {}, cabe: CABE[grua ? 'grua' : 'camion'], caja: b }); c.nxF = null; c.real = true; g.placeCar(c); L.push(c); return c;
  }
  guerrilla.saca = saca;
  // ---------- hablar con él ----------
  const e = () => guerrilla.est(), no = ['Hasta luego', () => g.closeDlg()], frase = () => trato > 0 ? 'Hoy te lo dejo barato, que me has caído bien.' : trato < 0 ? 'A ti hoy, ni agua. Precio de turista.' : 'Aquí todo tiene precio. Hasta el perro.';
  function hablar() { if (S.dayN !== diaT) { diaT = S.dayN; trato = 0; e().reg = 0; } g.openDialog({ name: 'Eusebio, el chatarrero', text: frase(), opts: [['Comprar material', () => tienda(true)], ['Vender material', () => tienda(false)], ...(window.__next?.despojo?.vale() ? [[`Vender recambios · ${euros(window.__next.despojo.vale())}`, () => { window.__next.despojo.vende(); hablar(); }]] : []), ['Montar un coche de guerra', guerra], ['Comprar una máquina de obra', () => window.__next.maquinas.tienda(hablar, [SITIO[0] - 3, SITIO[1] + 7, 0])], ...(e().reg ? [] : [['Regatear', regatea]]), ['Un chivatazo · 300 €', chiva], ...(window.__next?.armeria && !window.__next.armeria.sabido ? [['¿Dónde para Fermín hoy? · 40 €', () => window.__next.armeria.pregunta()]] : []), no] }); }
  /** Chapas, ariete y firma: lo mismo que la pestaña Yermo del taller, para el coche que tengas al lado. */
  function guerra() { const c = g.cars.filter((q) => q.nxF && !q.police && (q.mine || q.ownId || q === p.car) && Math.hypot(q.x - p.x, q.z - p.z) < 45).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (!c) return g.openDialog({ name: 'Eusebio, el chatarrero', text: 'Tráeme aquí un coche que sea tuyo y te lo dejo que no lo para ni el tren. De papeles no me hables.', opts: [['Volver', hablar]] }); g.closeDlg(); if (!window.__next.taller.abre(c, false, 'Yermo')) g.hint('Espera a que cargue el coche', 1.6); }
  /** El día de la chatarra pagan la mitad más. */
  const eur = (k, compro) => Math.round(precio(k, 20, compro, trato) * (!compro && window.__next?.hoy?.es('chatarra') ? 1.5 : 1));
  function tienda(compro) { g.openDialog({ name: compro ? 'Comprar' : 'Vender', text: `Llevas ${guerrilla.texto(e().mo)}. ${frase()}`, opts: [...MATS.map((k) => [`20 de ${NMAT[k].toLowerCase()} · ${euros(eur(k, compro))}`, () => cambia(k, compro)]), ['Volver', hablar]] }); }
  function cambia(k, compro) { const n = eur(k, compro), mo = e().mo; if (compro) { if (S.money < n) return g.hint(`Hacen falta ${euros(n)}`, 2); if (suma(mo) + 20 > MOCHILA) return g.hint('No te cabe: vacía la mochila en el camión o en un almacén', 2.6); S.money -= n; mo[k] = (mo[k] || 0) + 20; } else { if ((mo[k] || 0) < 20) return g.hint(`No llevas 20 de ${NMAT[k].toLowerCase()}`, 2); mo[k] -= 20; S.money += n; } g.updMoney(); g.uiSnd('success'); guerrilla.guarda(); tienda(compro); }
  function regatea() { e().reg = 1; const r = R() + Math.min(.15, prog.nivel * .01); trato = r > .5 ? 1 : r > .2 ? 0 : -1; g.uiSnd(trato > 0 ? 'success' : trato < 0 ? 'fail' : 'click'); hablar(); }
  function chiva() { if (S.money < 300) return g.hint('Hacen falta 300 €', 2); g.closeDlg(); const b = guerrilla.chivatazo(); if (!b) return g.hint('«Ahora mismo no sé nada, jefe. Vuelve otro día.»', 2.8); S.money -= 300; g.updMoney(); g.save(); }
  /** Cargar por la cara: el camión tiene que estar dentro, y no les hace gracia. */
  function roba() {
    if (robado === S.dayN) return g.hint('Hoy ya lo has vaciado', 2); const c = L.find((q) => g.cars.includes(q) && Math.hypot(q.x - p.x, q.z - p.z) < 26), a = { ...ROBO }, s = c ? mete(c.carga, a, c.cabe) : mete(e().mo, a, MOCHILA); robado = S.dayN; void s; g.uiSnd('crash'); L0 = g.spawnFoes(SITIO[0] + 6, SITIO[1] + 5, op.directo ? 3 : 4, 'Chatarrero', null, 4); arsenal.arma(L0.slice(0, 1), .3); g.crime(2); prog.da(50, 'golpe'); guerrilla.guarda(); g.banner('¡A POR LOS BIDONES!', c ? `${suma(c.carga)} cargados en el camión. Sal de ahí` : 'Con un camión al lado te habría cabido todo', 3.4);
  }
  obrador.pon({ id: 'chatarra', n: 'La chatarrería', x: SITIO[0], z: SITIO[1], yaw: 0, r: 24, lejos: 420, haz(k) {
    const col = ['#8f4a32', '#5d6b73', '#a8842f', '#42566b', '#7d2f25', '#6f7a5a'], coche = (x, y, z, i, ry) => { const m = k.mol(''); m.base(x, y, z, ry); m.caja(0, .12, 0, 1.6, .5, 3.7, col[i % 6]).caja(0, .62, -.2, 1.42, .42 - (i % 3) * .08, 1.8, col[(i + 2) % 6]).caja(0, .66, -.2, 1.45, .2, 1.5, '#1c2226'); m.base(null); };
    k.mol('').caja(0, .02, 0, 40, .05, 30, '#5a5147'); k.valla([[-5, 15], [-20, 15], [-20, -15], [20, -15], [20, 15], [5, 15]], 2.6, '#6c5a48', true); for (const s of [-1, 1]) k.caja('', s * 5, 0, 15, .5, 3.4, .5, '#4a4f53'); k.cartel('CHATARRAS EUSEBIO', 0, 3.7, 15.1, 9, '#7a1f1a', '#ffe9b0', 0, true);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i % 2); j++) coche(-15 + i * 3, j * 1.05, -10, i * 3 + j, .05 * (i + j) - .1); k.muro(-10.5, -10, 12, 4, 3.1); for (let i = 0; i < 3; i++) for (let j = 0; j < 2 + (i % 2); j++) coche(-16.5, j * 1.05, -3.5 + i * 2.6, i + j * 2, 1.57); k.muro(-16.5, -1, 4, 8, 2.9);
    const m = k.mol(''); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i) * .72; m.caja(12 + Math.sin(a) * r, .1 + Math.max(0, 1.7 - r * .45) * (i % 3) * .5, -9 + Math.cos(a) * r, .5 + (i % 4) * .3, .18 + (i % 3) * .2, .4 + (i % 5) * .22, col[i % 6], a, (i % 5) * .2 - .4, (i % 7) * .15 - .4); } k.muro(12, -9, 6, 6, 1.5);
    for (let i = 0; i < 12; i++) k.tubo('', 13 + (i % 4) * .72, 0, 3 + (i / 4 | 0) * .72, .31, .31, .92, i % 3 ? '#8f4a32' : '#3d5f73', 10, false); for (let i = 0; i < 5; i++) m.tubo(13.3 + (i % 3) * .72, .93, 3.3 + (i / 3 | 0) * .72, .31, .31, .92, '#a33e24', 0, 0, 0, 10); k.muro(14.1, 3.7, 3, 2.3, 1.8); k.caja('', -13, 0, 9, 6, 2.6, 2.5, '#3f6d57'); m.caja(-13, .1, 10.3, 1, 2.1, .08, '#2a3b33').caja(-11, 1.1, 10.28, 1.3, .8, .06, '#cfe3ea'); k.mol('luz').caja(-13, 2.7, 10.4, .5, .16, .2, '#fff0cf');
    k.persona(-10.6, 12.2, .5, 'Hablar', ['#6b5a3a', '#c98e68', '#3a3d40', '#8a8478']); k.puerta(-10.4, 13, 4, 'Hablar con el chatarrero', 'CHATARRA', hablar); k.puerta(12, 4, 4, 'Robar bidones de hierro y gasolina', 'ROBAR', roba);
  } });
  g.POI.chatarra = { id: 'chatarra', name: 'La chatarrería', x: SITIO[0], z: SITIO[1] + 17, kind: 'nx' };
  return {
    saca, roba, hablar, precio, get lista() { return L; }, get trato() { return trato; },
    antes(dt) {
      if (!(dt > 0)) return; for (let i = L.length; i--;) { const c = L[i]; if (!g.cars.includes(c)) { L.splice(i, 1); continue; } c.caja.visible = suma(c.carga) > 0 && !c.grua; if (c.escolta && (!c.escolta.some((b) => b.st !== 'down' && g.brawlers.includes(b)))) { const Q = c.escolta; c.escolta = null; setTimeout(() => g.clearEvtFoes(Q), 4000); } }
      const s = obrador.busca('chatarra'); if (s?.hecho && !S.inside && S.dayN !== dia) { dia = S.dayN; for (const [x, z, y, q] of [[4, -3, Math.PI * .5, false], [4, 4, Math.PI * .5, true]]) { if (L.some((c) => c.grua === q && c.casa && Math.hypot(c.x - s.x, c.z - s.z) < 30)) continue; const [X, Z] = s.k.W(x, z), c = saca(X, Z, y, q); c.casa = true; } }
      if (L0.length && Math.hypot(p.x - s.x, p.z - s.z) > 160) g.clearEvtFoes(L0); const c = p.car; if (c?.camion && !c.visto) { c.visto = true; g.hint(c.grua ? 'CAMIÓN GRÚA · aparcado a menos de 40 m, construir cuesta un 30 % menos' : `CAMIÓN · le caben ${c.cabe}. Cárgalo por detrás, a pie`, 4.5); if (c.casa) { c.casa = false; g.crime(1); } }
    },
  };
}
