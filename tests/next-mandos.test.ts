import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de JavaScript sin tipos
import { cabeceo, nota } from '../next/iman.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { cae, caida } from '../next/ruedas.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { retomable } from '../next/sigue.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { arrima, asoma, manoAro, volanteDe } from '../next/volante.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { alza } from '../next/vista.js';

describe('conducir y caer', () => {
  it('en la calle las ruedas se agarran más que al salir de una rampa', () => {
    const vuela = (rampa: boolean) => { let y = 0, vy = 7, t = 0, alto = 0; for (let i = 0; i < 120; i++) { const q = cae(y, vy, 0, 1 / 60, 0, 21, rampa); y = q.y; vy = q.vy; alto = Math.max(alto, y); if (q.aire) t++; } return [alto, t]; };
    expect(vuela(false)[0]).toBeLessThan(vuela(true)[0] * .7); expect(vuela(true)[1]).toBeGreaterThan(5);
  });
  it('una caída corta no hace nada; una fuerte castiga más a la chapa que a quien conduce', () => { expect(caida(8)).toEqual([0, 0]); const [chapa, cuerpo] = caida(20); expect(chapa).toBeGreaterThan(20); expect(cuerpo).toBeLessThan(chapa); expect(caida(40)[0]).toBeLessThanOrEqual(90); });
});
describe('apuntar', () => {
  it('el cabeceo deshace la inclinación de la cámara', () => { for (const b of [-.4, 0, .3]) expect(alza(cabeceo(b))).toBeCloseTo(b, 5); });
  it('coge antes a quien está en el centro que a quien está al lado', () => { const a = nota('malo', .03, 15, 40, 1), b = nota('malo', .3, 15, 40, 1); expect(a).not.toBeNull(); expect(b === null || a < b).toBe(true); });
});
describe('volver donde estabas', () => {
  const ya = 1e12;
  it('solo si hace poco y no va en bucle', () => { expect(!!retomable({ t: ya - 60e3, x: 1, z: 2, veces: 0 }, ya)).toBe(true); expect(!!retomable({ t: ya - 3 * 3600e3, x: 1, z: 2, veces: 0 }, ya)).toBe(false); expect(!!retomable({ t: ya - 60e3, x: 1, z: 2, veces: 5 }, ya)).toBe(false); expect(!!retomable(null, ya)).toBe(false); });
});
describe('manos al volante', () => {
  const v = volanteDe('saba', 0, 0, 1.3);
  it('las dos manos caen en el aro y giran con él', () => { for (const g of [0, .5, -.5]) for (const l of [1, -1]) { const m = manoAro(v, l, g); expect(Math.hypot(m[0] - v[0], (m[1] - v[1]) / .9)).toBeCloseTo(v[3], 3); } expect(manoAro(v, 1, 0)[0]).toBeGreaterThan(v[0]); expect(manoAro(v, 1, .5)[1]).toBeLessThan(manoAro(v, 1, 0)[1]); });
  it('el asiento queda siempre a mano del volante', () => { for (const z of [-1, -.2, .4]) { const d = v[2] - arrima(z, v[2]); expect(d).toBeGreaterThan(.2); expect(d).toBeLessThan(.35); } });
  it('a la derecha se dispara por encima del techo, a la izquierda por la ventanilla', () => { expect(asoma(-1.2, 1.7, 1.3, 0)[1]).toBeGreaterThan(1.3); expect(asoma(1, 1.7, 1.3, 0)[1]).toBeLessThan(1.1); });
});
