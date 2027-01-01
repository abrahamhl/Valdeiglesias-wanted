// Armas por piezas: caen de quien peleas y salen de cajas escondidas; se montan y se mejoran en un banco, y Fermín las compra y las vende
// según lo que se busque ese día. Para en un sitio distinto cada tarde: hay que preguntar dónde. Las cuentas están en forja.js.
import { BOLSA, MONTAR, NIVELES, ORDEN, PIEZA, PIEZAS, VALOR, abierto, compra, cuesta, encargo, fuerza, mejora, puesto, sana, seBusca, suelta, tiene, vende } from './forja.js';
const R = Math.random, LOOK = ['#3a2f28', '#c98e68', '#26282b', '#8a8478'];
/** Dónde puede parar Fermín: [sitio del mapa, cómo te lo cuentan]. */
const PARA = [['chatarra', 'detrás de la chatarrería'], ['castillo', 'por debajo del castillo'], ['mecanico', 'por el polígono, cerca de El Chispas'], ['estacion', 'por la vía vieja, cerca de La Estación']];
const CAJAS = ['chatarra', 'castillo', 'guarro', 'estacion', 'bola2', 'cantera', 'mecanico', 'monasterio'];

export function creaArmeria(g, op, { arsenal, prog, obrador, guion: G, guia, suelto, oscuro, ley, comarca }) {
  const S = g.S, p = g.player, W = arsenal.W, euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €', no = ['Hasta luego', () => g.closeDlg()], BASE = {}, U = [], K = []; let ref = null, E = sana(), t = 0, listo = 0, puestoYa = false, aviso = -1;
  const est = () => { const n = prog.nx(); if (n.arm !== ref || !ref) ref = E = n.arm = sana(n.arm); return E; }, dia = () => S.dayN || 0, hoy = () => U[puesto(dia(), U.length || 1)], nom = (k) => (W[k]?.n ?? k), cuantas = () => Object.values(est().al).reduce((a, b) => a + b, 0);
  const lista = (c) => ORDEN.filter((k) => c[k]).map((k) => `${c[k]} ${PIEZAS[k].toLowerCase()}${c[k] > 1 ? k === 'canon' ? 'es' : 's' : ''}`).join(', ').replace(/cañónes/g, 'cañones'), llevo = () => lista(est().pz) || 'ninguna pieza';
  /** El daño del arma según su nivel. */
  function calibra() { for (const k in VALOR) { const w = W[k]; if (!w || !(w.dmg > 0)) continue; BASE[k] ??= w.dmg; w.dmg = Math.round(BASE[k] * fuerza(est().niv[k]) * (api.extra?.(k) ?? 1)); } }
  function pieza(k, n = 1) { est().pz[k] = Math.min(99, E.pz[k] + n); g.hint(`+${n} ${PIEZAS[k].toLowerCase()} · llevas ${llevo()}`, 2.2); if (!E.leido && ORDEN.every((q) => E.pz[q] > 0)) { E.leido = 1; setTimeout(() => g.hint('Ya tienes para montar un revólver: busca un banco de armero', 4), 2600); } g.save(); }
  for (const k of ORDEN) suelto.propio[k] = (n) => pieza(k, n);

  // ---------- el banco ----------
  function monta(k) {
    const c = cuesta(k); if (!tiene(est().pz, c)) return g.hint('Te falta: ' + lista(Object.fromEntries(ORDEN.map((q) => [q, Math.max(0, c[q] - E.pz[q])]))), 2.6), false; if (S.weap[k] && cuantas() >= BOLSA) return g.hint('La bolsa está llena: vende algo antes', 2.4), false;
    for (const q of ORDEN) E.pz[q] -= c[q]; E.hechas++; if (S.weap[k]) { E.al[k] = (E.al[k] || 0) + 1; g.hint(`${nom(k)} montada y a la bolsa: Fermín la compra`, 3); } else { arsenal.da(k, 24); g.banner(nom(k).toUpperCase(), 'Montada con tus manos', 2.6); } g.uiSnd('success'); prog.da(25, 'armero'); g.save(); return true;
  }
  function sube(k) { const n = est().niv[k] || 1, c = mejora(n); if (n >= NIVELES || !tiene(E.pz, c)) return g.hint('Te falta: ' + lista(Object.fromEntries(ORDEN.map((q) => [q, Math.max(0, c[q] - E.pz[q])]))), 2.6), false; for (const q of ORDEN) E.pz[q] -= c[q]; E.niv[k] = n + 1; calibra(); g.uiSnd('success'); prog.da(40, 'armero'); g.banner(`${nom(k).toUpperCase()} · NIVEL ${n + 1}`, 'Pega un 15 % más', 2.6); g.save(); return true; }
  const mejoras = () => { const L = Object.keys(VALOR).filter((k) => S.weap[k] && W[k]?.dmg > 0 && (est().niv[k] || 1) < NIVELES); g.openDialog({ name: 'Mejorar un arma', text: L.length ? `Llevas ${llevo()}.` : 'No llevas ninguna que se pueda mejorar.', opts: [...L.slice(0, 5).map((k) => [`${nom(k)} a nivel ${(E.niv[k] || 1) + 1} — ${lista(mejora(E.niv[k] || 1))}`, () => { sube(k); mejoras(); }]), ['Volver', banco]] }); };
  function banco() { est(); g.openDialog({ name: 'Banco de armero', text: `Llevas ${llevo()}. Salen de la gente con la que peleas y de las cajas verdes que hay escondidas por el pueblo.`, opts: [...Object.keys(MONTAR).map((k) => [`${nom(k)} — ${lista(cuesta(k))}${tiene(E.pz, cuesta(k)) ? '' : ' (te falta)'}`, () => { if (monta(k)) g.closeDlg(); }]), ['Mejorar un arma', mejoras], no] }); }

  // ---------- Fermín ----------
  const sube1 = (n) => { E.pts += n; while (E.conf < 5 && E.pts >= 3 + E.conf * 2) { E.pts -= 3 + E.conf * 2; E.conf++; g.hint(E.conf === 2 ? 'Fermín se fía de ti: ahora te avisa él de dónde para' : 'Fermín se fía un poco más de ti: mejores precios', 3.4); } };
  function hablar() {
    est(); sabe(); if (!abierto(g.hora)) return g.openDialog({ name: 'Una furgoneta cerrada', text: 'Por el cristal se ve a alguien roncando. Un cartón dice: «De cuatro de la tarde a seis de la mañana».', opts: [['Vale', () => g.closeDlg()]] });
    const enc = oscuro.on && E.conf >= 1 && E.enc !== dia() && !S.mission ? encargo(dia(), E.conf) : null; g.openDialog({ name: 'Fermín, el de la furgoneta', text: E.conf < 1 ? 'No te conozco. Pero el dinero sí. Mira sin tocar.' : E.conf < 3 ? 'Hombre, tú otra vez. ¿Traes o llevas?' : 'Para ti, precio de la casa. Y no se lo digas a Eusebio.', opts: [['Comprar armas', tienda], ['Vender lo que llevo', puja], [`Piezas sueltas · ${euros(PIEZA)}`, piezas], ['Usar su banco', banco], ...(enc ? [[`Un encargo: ${enc.n} de ${nom(enc.k).toLowerCase()} · ${euros(enc.pago)}`, () => porte(enc)]] : []), no] });
  }
  const tienda = () => g.openDialog({ name: 'Fermín · comprar', text: `Tienes ${euros(S.money)}. Los precios cambian cada día.`, opts: [...Object.keys(VALOR).map((k) => { const v = compra(k, dia(), est().conf); return [`${nom(k)} · ${euros(v)} · ${seBusca(k, dia())}`, () => { if (S.money < v) return g.hint(`Te faltan ${euros(v - S.money)}`, 2); if (S.weap[k] && cuantas() >= BOLSA) return g.hint(`En la bolsa no caben más de ${BOLSA}`, 2.4); S.money -= v; g.updMoney(); if (S.weap[k]) E.al[k] = (E.al[k] || 0) + 1; else arsenal.da(k, 24); sube1(1); g.uiSnd('cash'); g.save(); tienda(); }]; }), ['Volver', hablar]] });
  const puja = () => { const L = Object.keys(est().al); g.openDialog({ name: 'Fermín · vender', text: L.length ? 'A ver qué traes. Si un día lo pago mal, guárdalo y vuelve otro.' : 'No llevas nada en la bolsa. Lo que montas teniendo ya una igual va ahí.', opts: [...L.map((k) => { const v = vende(k, dia(), E.conf); return [`${nom(k)} (${E.al[k]}) · ${euros(v)} · ${seBusca(k, dia())}`, () => { if (!(E.al[k] > 0)) return; if (--E.al[k] <= 0) delete E.al[k]; S.money += v; g.updMoney(); sube1(1); prog.da(15, 'trato'); g.uiSnd('cash'); g.save(); puja(); }]; }), ['Volver', hablar]] }); };
  const piezas = () => g.openDialog({ name: 'Fermín · piezas', text: `Llevas ${lista(est().pz) || 'ninguna pieza'}.`, opts: [...ORDEN.map((k) => [`${PIEZAS[k]} · ${euros(PIEZA)}`, () => { if (S.money < PIEZA) return g.hint('No te llega', 1.8); S.money -= PIEZA; g.updMoney(); pieza(k); g.uiSnd('cash'); piezas(); }]), ['Volver', hablar]] });
  /** Llevar un encargo: solo en el lado oscuro. Si te paran por el camino, lo pierdes. */
  function porte(e) {
    if ((est().al[e.k] || 0) < e.n) return g.hint(`Hacen falta ${e.n} de ${nom(e.k).toLowerCase()} en la bolsa y llevas ${E.al[e.k] || 0}`, 3); const L = U.filter((u) => u !== hoy()), a = L[dia() % L.length]; g.closeDlg(); let mal = false;
    g.startMission2({ id: 'porte-armas', hidden: 1, name: 'El encargo de Fermín', pay: e.pago, steps: [G.ve(() => ({ x: a.x, z: a.z }), 'Lleva la bolsa sin que te paren', { r: 13, charla: [['Fermín', 'Despacio, con las luces puestas y sin tonterías.'], ['Tú', '¿Y si me paran?'], ['Fermín', 'Entonces no me conoces.']], falla: () => (est().al[e.k] || 0) < e.n }),
      G.haz('Entrega la bolsa', () => { E.al[e.k] -= e.n; if (E.al[e.k] <= 0) delete E.al[e.k]; E.enc = dia(); sube1(3); mal = R() < .35; g.save(); }, () => { if (mal) { g.hint('Había un coche camuflado mirando. ¡Fuera de aquí!', 3.4); g.setWanted(Math.max(S.wanted, 2)); } return true; })] });
  }
  /** Ya sabes dónde para hoy: sale en el mapa. */
  function sabe(ir = false) { const u = hoy(); if (!u) return; est().sabe = dia(); const q = g.POI.fermin ??= { id: 'fermin', name: 'La furgoneta de Fermín', kind: 'nx' }; q.x = u.x; q.z = u.z; if (ir) guia.ve({ x: u.x, z: u.z, n: 'La furgoneta de Fermín' }); }
  function pregunta() { if (S.money < 40) return g.hint('Por menos de 40 € Eusebio no se acuerda de nadie', 2.4); S.money -= 40; g.updMoney(); g.closeDlg(); sabe(true); g.hint(`Eusebio: «¿Fermín? Hoy para ${hoy().d}. Pero desde las cuatro»`, 4.5); g.save(); }

  // ---------- cajas escondidas ----------
  function caja(c) { est(); if (E.caj[c.id] === dia()) return g.hint('Ya la has vaciado. Mañana habrá algo', 2.2); E.caj[c.id] = dia(); g.uiSnd('pickup'); const n = 2 + (R() < .4 ? 1 : 0), X = c.x + Math.sin(c.yaw) * .7, Z = c.z + Math.cos(c.yaw) * .7, y = g.hgt(c.x, c.z) + .7; for (let i = 0; i < n; i++) suelto.tira(ORDEN[Math.floor(R() * 3)], 1, X, y, Z, Math.sin(c.yaw), Math.cos(c.yaw), 1.4, 1); suelto.tira('balas', 12, X, y, Z, Math.sin(c.yaw), Math.cos(c.yaw), 1.4, 1); g.save(); }
  /** Un hueco llano, sin calle ni casas, cerca de un sitio. Siempre el mismo. */
  function hueco(a, r0, r1, libre) { for (let r = r0; r <= r1; r += 4) for (let i = 0; i < 16; i++) { const n = i * 2.4 + r, x = a.x + Math.sin(n) * r, z = a.z + Math.cos(n) * r, o = { x, z }; g.collideCircle(o, libre, 0); if (Math.hypot(o.x - x, o.z - z) > .02 || g.nearSeg(x, z, libre + 3, (e) => e.drive) || comarca.enLago?.(x, z)) continue; const q = libre * .8; if (Math.max(Math.abs(g.hgt(x + q, z) - g.hgt(x - q, z)), Math.abs(g.hgt(x, z + q) - g.hgt(x, z - q))) > q * .3) continue; return { x, z, yaw: Math.atan2(a.x - x, a.z - z) }; } return null; }
  const cajon = (k, y = 0, muro = true) => { const V = '#4b5a38', N = '#2c2f24'; k.caja('', 0, y, 0, 1.15, .5, .6, V, { ch: false }).caja('', 0, y + .5, 0, 1.2, .09, .66, '#5a6b43', { ch: false }); for (const s of [-1, 1]) k.caja('', s * .4, y - .01, 0, .07, .62, .68, N, { ch: false }); k.caja('', 0, y + .36, .32, .16, .16, .05, '#c9a04a', { ch: false }).caja('', 0, y + .16, .31, .5, .1, .02, '#d8d2b0', { ch: false }); if (muro) k.muro(0, 0, 1.2, .66, y + .6); };
  function prepara() { // uno por fotograma: buscar sitio cuesta
    const i = listo++; if (i < PARA.length) { const [id, d] = PARA[i], a = g.POI[id], h = a && hueco(a, 34, 110, 5.5); if (!h) return true; const u = { ...h, d }; U.push(u); u.s = obrador.pon({ id: 'fermin' + i, n: '', x: h.x, z: h.z, yaw: h.yaw, r: 5, lejos: 150, haz(k) {
      const C = '#8a8f86', O = '#7a4a2f', N = '#17181a', m = k.mol(''); m.caja(0, .42, -1.2, 5, 1.75, 1.95, C).caja(0, 2.17, -1.2, 4.9, .08, 1.85, '#a5a9a0').caja(2.85, .42, -1.2, .8, .85, 1.85, C).caja(2.55, 1.2, -1.2, .5, .85, 1.75, '#1d252b', 0, 0, .35).caja(0, .55, -.21, 4.9, .3, .03, O); for (const s of [-1.7, 2.1]) for (const z of [-2.1, -.4]) m.tubo(s, .4, z, .38, .38, .24, N, Math.PI / 2, 0, 0, 14).tubo(s, .4, z + (z > -1 ? .13 : -.13), .2, .2, .06, '#8d949a', Math.PI / 2, 0, 0, 10);
      k.muro(.2, -1.2, 6.2, 2, 2.3); m.caja(-.6, 1.05, -.2, 2.2, 1.1, .03, '#241c16').caja(-.6, 2.2, .55, 2.6, .05, 1.5, '#7d2f25', 0, .12); for (const s of [-1.8, .6]) m.barra([s, 1.05, -.18], [s, 2.13, 1.2], .025, '#5a5f63', 6); k.caja('', -.6, .72, .75, 2.4, .06, .8, '#6b4a2c', { ch: false }); for (const s of [-1.6, .4]) m.caja(s, 0, .75, .07, .72, .6, '#3a3d40'); k.muro(-.6, .75, 2.4, .8, .8);
      m.caja(-1.3, .78, .75, .7, .05, .18, '#2a2d30', .3).caja(-.5, .78, .8, .5, .06, .12, '#5a3418', -.2).caja(.2, .78, .7, .3, .14, .22, '#4b5a38'); k.mol('luz').caja(-.6, 2.02, .5, .9, .05, .1, '#ffd9a0'); k.halo(-.6, .04, 1.6, 3, '#ffb35c'); k.foco(-.6, 1.9, .8, 7, '#ffb35c', 3);
      k.persona(-.6, .1, 0, 'Hablar', LOOK); k.puerta(-.6, 1.9, 2.4, 'Hablar con Fermín', 'FERMÍN', () => (hoy() === u ? hablar() : g.hint('Una furgoneta vieja con el motor frío. Hoy no para aquí', 2.6)));
    } }); return true; }
    const j = i - PARA.length, id = CAJAS[j], a = g.POI[id]; if (j >= CAJAS.length) return false; const h = a && hueco(a, 22, 90, 1.6); if (!h) return true; const c = { id, ...h }; K.push(c); c.s = obrador.pon({ id: 'caja-' + id, n: '', x: h.x, z: h.z, yaw: h.yaw, r: 1, lejos: 90, haz(k) { cajon(k, 0, false); k.puerta(0, .9, 1.9, 'Abrir la caja', 'CAJA', () => caja(c)); } }); return true;
  }
  const api = {
    /** Calidad del arma y pólvora (botin.js). */ extra: null,
    banco, monta, sube, hablar, sabe, pregunta, pieza, caja, porte, calibra, cajon, est, get puestos() { return U; }, get cajas() { return K; }, get hoy() { return hoy(); }, get sabido() { return est().sabe === dia(); }, get hechas() { return est().hechas; },
    /** Lo del teléfono. */
    ficha() { est(); const s = api.sabido; return { piezas: llevo(), bolsa: Object.entries(E.al).map(([k, n]) => `${n} de ${nom(k).toLowerCase()}`).join(', '), conf: E.conf, donde: s ? hoy()?.d : null, abierto: abierto(g.hora), armas: Object.keys(VALOR).map((k) => ({ k, n: nom(k), niv: S.weap[k] ? E.niv[k] || 1 : 0, vende: vende(k, dia(), E.conf), busca: seBusca(k, dia()), pide: MONTAR[k] ? lista(cuesta(k)) : '', puede: !!MONTAR[k] && tiene(E.pz, cuesta(k)) })), cajas: K.filter((c) => E.caj[c.id] !== dia()).length }; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; if (!puestoYa) { if (prepara()) return; puestoYa = true; calibra(); const v = ley.detenido; ley.detenido = (...a) => { if (cuantas()) { E.al = {}; setTimeout(() => g.hint('Se han quedado con la bolsa de armas', 3.4), 2500); } return v?.(...a); }; }
      if ((t -= dt) > 0) return; t = .4; if (ref !== prog.nx().arm) { est(); calibra(); }
      for (const c of K) if (c.s?.hecho) c.s.oculto = E.caj[c.id] === dia();
      for (const u of U) if (u.s.hecho) u.s.vacio = u !== hoy() || !abierto(g.hora);
      if (aviso !== dia()) { aviso = dia(); if (E.conf >= 2) { sabe(); if (E.sabe >= 0) g.hint(`Mensaje de Fermín: «Hoy, ${hoy()?.d}»`, 3.6); } else if (E.sabe !== dia() && g.POI.fermin) delete g.POI.fermin; else if (E.sabe === dia()) sabe(); }
      const u = hoy(); if (u && E.sabe !== dia() && Math.hypot(u.x - p.x, u.z - p.z) < 26 && !S.inside && abierto(g.hora)) { sabe(); g.hint('Una furgoneta con la luz encendida. Alguien vende algo', 3.2); }
      for (const b of g.brawlers) { if (b.st !== 'down' || b.nxPz) continue; b.nxPz = 1; if (b.cop || b.ara || b.juego || Math.hypot(b.x - p.x, b.z - p.z) > 45) continue; const k = suelta(b.armed); if (!k) continue; if (S.inside) pieza(k); else suelto.tira(k, 1, b.x, g.groundAt(b.x, b.z, 1e9) + .9, b.z, 0, 0, 1.6, 1); }
    },
  };
  return api;
}
