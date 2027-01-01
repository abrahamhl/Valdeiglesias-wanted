// Lo que queda después de romper: cada coche suelta lo suyo según lo que era (chapa, gasolina y un recambio que vale lo que el coche), y quien cae
// deja la cartera en el suelo. Los recambios se guardan, se venden en la chatarrería y pagan un arreglo en El Chispas.
const R = Math.random;
/** clave → [nombre, plural, lo que paga Eusebio (€)] */
export const RECAMBIOS = { radio: ['Autorradio', 'autorradios', 60], carburador: ['Carburador', 'carburadores', 90], herramienta: ['Caja de herramientas', 'cajas de herramientas', 130], reductora: ['Reductora 4x4', 'reductoras', 190], emisora: ['Emisora', 'emisoras', 260], turbo: ['Turbo', 'turbos', 340], llanta: ['Llanta forjada', 'llantas forjadas', 480] };
const CLASE = {};
for (const [k, L] of Object.entries({ util: 'milano ace sigil compact riverside urban', campo: 'conquer suvx bokaroo eugene lifted', carga: 'furgon lct', deporte: 'asti lasley roadster kiri86 kiri10 pleya horiz zaeta padel bav2', lujo: 'saba gourami libeccio titan bav3 exter trasgo cierzo morlaco avispa granito coloso bravia' })) for (const n of L.split(' ')) CLASE[n] = k;
/** Por clase: hierro, cuero, gasolina, euros que había en la guantera [de, a], recambio y cuántos. */
const SUELTA = {
  util: [12, 2, 3, [20, 70], 'radio', 1], campo: [20, 4, 5, [40, 120], 'reductora', 1], carga: [26, 2, 6, [60, 180], 'herramienta', 2], deporte: [14, 5, 4, [80, 220], 'turbo', 1], lujo: [16, 9, 4, [180, 420], 'llanta', 2], moto: [6, 1, 2, [10, 40], 'carburador', 1], policia: [18, 3, 5, [0, 0], 'emisora', 1], guerra: [34, 2, 8, [40, 160], 'reductora', 2],
};
/** De qué clase es un coche, por lo que lleva puesto. */
export function clase(c) { return c.police ? 'policia' : c.bike ? 'moto' : c.camion || c.isTruck || c.maq ? 'carga' : globalThis.window?.__next?.coraza?.(c) > 1.05 ? 'guerra' : CLASE[c.nxF?.n ?? c.nxQ?.[0]] ?? ({ suv: 'campo', van: 'carga' })[c.vk ?? c.kind] ?? 'util'; }
/** Lo que deja un coche al reventar: [[qué, cuántos], …]. a: azar de 0 a 1. */
export function deja(k, a = R()) { const [h, c, g, [e0, e1], r, n] = SUELTA[k] ?? SUELTA.util, L = [['hierro', Math.round(h * (.8 + a * .4))], ['cuero', c], ['gasolina', g], ['euros', Math.round(e0 + (e1 - e0) * a)], [r, n]]; if (k === 'policia') L.push(['balas', 24]); return L.filter((q) => q[1] > 0); }

export function creaDespojo(g, op, { suelto, prog, arsenal }) {
  const S = g.S, p = g.player; let t = 0;
  const est = () => prog.nx().rec ??= {}, eur = (n) => Math.round(n).toLocaleString('es-ES') + ' €', nombre = (k, n) => `${n} ${n === 1 ? RECAMBIOS[k][0].toLowerCase() : RECAMBIOS[k][1]}`;
  suelto.propio.euros = (n) => { S.money += n; g.updMoney(); };
  suelto.propio.balas = (n) => { S.ammo += n; g.updWeapHUD(); };
  for (const k in RECAMBIOS) suelto.propio[k] = (n) => { const e = est(); e[k] = Math.min(99, (e[k] || 0) + n); if (!e.leido) { e.leido = 1; g.hint(`${RECAMBIOS[k][0]}: Eusebio lo compra en la chatarrería y El Chispas lo cambia por un arreglo`, 4.5); } };
  for (const k of ['pistola', 'taser', 'porra']) suelto.propio[k] = () => { if (k === 'pistola') { S.weap.pistola ? S.ammo += 12 : arsenal.da('pistola', 12); } else S.weap[k] = true; if (S.eq === 'puno') g.equip(k); else g.updWeapHUD(); };
  const tira = (L, x, y, z, f) => { for (const [k, n] of L) suelto.tira(k, n, x, y, z, 0, 0, f, k === 'euros' ? 3 : k === 'hierro' ? 4 : 1); };
  const lista = () => Object.keys(RECAMBIOS).filter((k) => est()[k] > 0), vale = () => lista().reduce((a, k) => a + est()[k] * RECAMBIOS[k][2], 0);
  const api = {
    est, lista, vale, /** «2 turbos, 1 autorradio» */ texto: () => lista().map((k) => nombre(k, est()[k])).join(', '),
    /** Un coche acaba de reventar. */
    revienta(c) { if (S.inside || c.nxDesp || c.agua || c.aire || c.tren || Math.hypot(c.x - p.x, c.z - p.z) > 90) return; c.nxDesp = true; tira(deja(clase(c)), c.x, (c.mesh?.position.y ?? g.hgt(c.x, c.z)) + 1, c.z, 4.2); },
    /** Lo que se le cae a un agente o a un matón (game.js). true: ya está en el suelo. */
    cae(x, z, k) { if (S.inside) return false; const y = g.groundAt(x, z, p.y + 3) + .9; if (k === 'money') tira([['euros', 15 + (R() * 45 | 0)]], x, y, z, 1.4); else { suelto.tira(k, 1, x, y, z, 0, 0, 1.2, 1); if (k === 'pistola') suelto.tira('balas', 12, x, y, z, 0, 0, 1.6, 1); } return true; },
    vende() { const v = vale(); if (!v) return 0; const e = est(); for (const k in RECAMBIOS) delete e[k]; S.money += v; g.updMoney(); g.uiSnd('cash'); g.hint(`Recambios vendidos: +${eur(v)}`, 2.6); g.save(); return v; },
    /** Paga un arreglo con el recambio más barato que lleves. */ gasta() { const k = lista()[0]; if (!k) return null; est()[k]--; g.save(); return RECAMBIOS[k][0]; },
    antes(dt) {
      if (!(dt > 0) || (t -= dt) > 0 || S.inside) return; t = .35;
      for (const o of g.peds) { if (o.st !== 'down') { if (o.nxCar) o.nxCar = 0; continue; } if (o.nxCar || Math.hypot(o.x - p.x, o.z - p.z) > 45) continue; o.nxCar = 1; if (R() < .7) tira([['euros', 5 + (R() * 35 | 0)]], o.x, g.groundAt(o.x, o.z, 1e9) + .8, o.z, 1.3); }
    },
  };
  return api;
}
