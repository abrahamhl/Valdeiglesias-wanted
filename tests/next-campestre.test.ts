import { describe, expect, it, vi } from 'vitest';
vi.hoisted(() => { (globalThis as Record<string, unknown>).window ??= globalThis; });
// @ts-expect-error módulo en JavaScript
import { CORRO, enHora, PISTAS, picaEn, PUESTOS } from '../next/campestre.js';
// @ts-expect-error módulo en JavaScript
import { PECES } from '../next/caza.js';

describe('campo: puestos de pesca y rincones', () => {
  it('las horas que pasan de medianoche cuentan como seguidas', () => {
    expect([enHora(22, 21, 30), enHora(3, 21, 30), enHora(12, 21, 30), enHora(6, 6, 10), enHora(10, 6, 10)]).toEqual([true, true, false, true, false]);
  });
  it('a su hora entra casi siempre el pez del puesto y pesa más', () => {
    for (const q of PUESTOS) {
      const buena = (q[6] + 1) % 24, mala = (q[6] + 14) % 24, f = PECES[q[5]];
      expect(picaEn(q, buena, .5, .9).i).toBe(q[5]);
      expect(picaEn(q, buena, .1, .9).kg).toBeGreaterThan(picaEn(q, mala, .1, .9).kg);
      for (const v of [0, .5, 1]) { const z = picaEn(q, buena, .1, v); expect(z.kg).toBeGreaterThanOrEqual(f[1]); expect(z.kg).toBeLessThanOrEqual(f[2] + .1); }
    }
  });
  it('el corro usa las cinco velas una vez y hay cinco pistas distintas', () => {
    expect([...CORRO].sort()).toEqual([0, 1, 2, 3, 4]);
    expect(new Set(PISTAS.map((p: string[]) => p[0])).size).toBe(5);
  });
});
