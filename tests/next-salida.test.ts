import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos de Next en JavaScript
import { AGUANTA, encajado } from '../next/salida.js';
const corre = (s: number, f: (t: number) => [number, number, number, number, boolean]) => { const e = {}; for (let t = 0; t < s; t += .1) { const [x, z, v, gas, mano] = f(t); if (encajado(e, x, z, v, gas, mano, .1)) return t; } return -1; };
describe('coche encajado', () => {
  it('pisar contra un muro lo saca al rato, no al instante', () => { const t = corre(20, () => [0, 0, .2, 1, false]); expect(t).toBeGreaterThan(AGUANTA - 1); expect(t).toBeLessThan(AGUANTA + 1); });
  it('no molesta a quien está parado, haciendo rueda o circulando', () => {
    expect(corre(60, () => [0, 0, 0, 0, false])).toBe(-1); expect(corre(60, () => [0, 0, 0, 1, true])).toBe(-1); expect(corre(60, (t) => [t * 9, 0, 9, 1, false])).toBe(-1);
  });
  it('un semáforo de vez en cuando no suma', () => { expect(corre(120, (t) => t % 20 < 2 ? [t * 9, 0, 1, 1, false] : [t * 9, 0, 9, 1, false])).toBe(-1); });
});
describe('vaivén', () => { it('ir y venir en un hueco de siete metros también se nota', () => { const t = corre(60, (q) => [Math.abs((q * 2.5) % 14 - 7), 0, 2.5, q % 5 < 2.5 ? 1 : -1, false]); expect(t).toBeGreaterThan(8); expect(t).toBeLessThan(25); }); });
