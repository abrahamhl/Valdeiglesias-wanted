// El genio de cada motor: no es lo mismo pisar un biturbo (no pasa nada… y de golpe pasa todo) que un atmosférico (sube y sube) o un V8 (está
// siempre ahí). De aquí salen las vueltas, la carga del turbo, la fuerza que llega a las ruedas y si patinan; el sonido y la conducción leen lo mismo.
import { caja } from './sonido.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (x) => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };
/** El motor que lleva cada modelo de fábrica. */
export const DE = { zaeta: 'l6t', kiri10: 'l6t', horiz: 'l6t', bav2: 'l6', bav3: 'l6', roadster: 'l6', libeccio: 'v6', pleya: 'h4', padel: 'l4t', sigil: 'l4t', asti: 'l4t', kiri86: 'l4', suvx: 'v8m', titan: 'v8', exter: 'v8', lifted: 'v8', bokaroo: 'v8', eugene: 'v8', riverside: 'v8', gourami: 'v8p', saba: 'v12', trasgo: 'v12', cierzo: 'v8p', morlaco: 'v10', avispa: 'l6t', granito: 'v8', coloso: 'v8m', bravia: 'v8', conquer: 'dsl', furgon: 'dsl', lct: 'dsl' };
/** Motores que monta el taller: [lo que se guarda, motor, nombre, precio, fuerza, punta]. */
export const CORAZONES = [[0, null, 'De serie', 0, 1, 1], [1, 'l4t', 'Dos litros turbo', 2800, 1.1, 1.04], [2, 'l6t', 'Seis biturbo', 6200, 1.28, 1.1], [3, 'v8', 'V8 americano', 5600, 1.26, 1.05], [4, 'v8p', 'V8 italiano', 9800, 1.32, 1.14], [5, 'v10', 'V10', 12500, 1.4, 1.17], [6, 'v12', 'V12', 15000, 1.42, 1.2]];
/** Motor calculado que lleva un vehículo, o null si no tiene (motos, lanchas, tren…). */
export const planoDe = (c, m) => c.agua || c.aire || c.tren || c.tanque || c.bike || c.maq || c.bici ? null : CORAZONES[m?.cor ?? 0]?.[1] ?? (c.isTruck ? 'dsl' : DE[c.nxF?.n] ?? (c.vk === 'van' ? 'dsl' : 'l4'));
/** Carácter: [fuerza sin turbo ni vueltas, lo que añaden las vueltas, lo que añade el turbo, vueltas (0 a 1) donde despierta el turbo, lo rápido que entra]. */
export const GENIO = {
  l4: [.7, .5, 0, 0, 0], l6: [.9, .32, 0, 0, 0], v6: [.78, .44, 0, 0, 0], v8: [1.12, .06, 0, 0, 0], v8m: [.98, .24, 0, 0, 0], v8p: [.66, .66, 0, 0, 0], v10: [.76, .58, 0, 0, 0], v12: [.82, .5, 0, 0, 0],
  l6t: [.46, .1, 1.1, .32, .85], l4t: [.56, .1, .66, .24, 1.5], h4: [.54, .1, .74, .26, 1.25], dsl: [.95, -.3, .4, .12, 1.6],
};
/** Fuerza (1 = la de la ficha) con estas vueltas (0 a 1) y esta carga de turbo (0 a 1). */
export const fuerza = (id, r, p) => { const G = GENIO[id]; return G[0] + G[1] * lim(r, 0, 1) + G[2] * p ** 1.4; };
/** El turbo: lo que lleva cargado tira de sí mismo, así que tarda en arrancar y luego entra de golpe. `grande`: nivel de turbo del taller. */
export function sopla(p, id, gas, r, dt, grande = 0) { const G = GENIO[id]; if (!G[2]) return 0; const meta = gas > .25 ? suave((r - G[3] * .45) / (G[3] + .06 * grande)) * lim(gas * 1.15, 0, 1) : 0; return lim(p + (meta - p) * (1 - Math.exp(-(meta > p ? G[4] * (.9 + 7 * p * p + 2.2 * p) / (1 + .22 * grande) : 7) * dt)), 0, 1); }
/** ¿Puede hacer rueda? Los de calle flojos, los camiones y las motos no. */
export const puede = (acc) => acc >= 11;

export function creaBrio(g, { nx, punta }) {
  return {
    /** Un paso del coche del jugador. Devuelve lo que necesita la conducción: { tira, rueda, gas, mano }. */
    paso(c, gas, mano, dt, acc) {
      const m = nx(c), id = planoDe(c, m), v = Math.abs(c.fw || 0), e = c.mo ??= { p: 0 }; if (!id || !(dt > 0)) return { tira: 1, rueda: false, gas, mano };
      const fuerte = puede(acc) && !c.isTruck && !c.camion, dos = g.inp.dos && v < 5; if (dos && fuerte) { gas = 1; mano = true; }
      const rueda = fuerte && mano && gas > .5 && v < 5 && !c.vuela, afin = lim(((m?.turbo ?? 0) + (m?.esc ?? 0) + (m?.libre ? 2 : 0)) / 4 + (fuerte ? .4 : 0), 0, 1);
      e.id = id; e.gas = gas; if (rueda) e.m = 0; caja(e, rueda ? 0 : v + (c.pat ?? 0) * 7 * (v > 4 ? 1 : 0), Math.max(16, punta(c.max || 30)), gas, dt, c.isTruck || c.camion ? 0 : afin, rueda || mano && (c.der ?? 0) > 0);
      const r = lim((e.r - 900) / 5400, 0, 1); e.p = sopla(e.p, id, e.corte > 0 ? gas * .6 : gas, rueda ? 1 : r, dt, m?.turbo ?? 0); e.tira = fuerza(id, r, e.p) * (e.corte > 0 ? .35 : 1); e.rueda = rueda; return { tira: gas > 0 ? e.tira : 1, rueda, gas, mano, fuerte };
    },
  };
}
const NOMBRES = { l4: 'Cuatro en línea', l4t: 'Dos litros turbo', l6: 'Seis en línea atmosférico', l6t: 'Seis en línea biturbo', h4: 'Bóxer turbo', v6: 'V6', v8: 'V8 americano', v8m: 'V8 europeo', v8p: 'V8 de cigüeñal plano', v10: 'V10', v12: 'V12', dsl: 'Diésel' };
export const nombreMotor = (id) => NOMBRES[id] ?? 'Motor';
