import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de Next sin tipos
import { devuelve, enfoca, GENTE, NIVEL, pideHoyo, tarda, visita } from '../next/acampada.js';
// @ts-expect-error módulo de Next sin tipos
import { MATS } from '../next/fortin.js';

describe('Acampar', () => {
  it('cada nivel cuesta más, cabe en la mochila de 150 y usa materiales que existen', () => {
    const suma = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
    for (let i = 1; i < 4; i++) {
      expect(suma(NIVEL[i][1])).toBeGreaterThan(i > 1 ? suma(NIVEL[i - 1][1]) : 0);
      for (const k in NIVEL[i][1]) expect(MATS).toContain(k);
    }
    expect(suma(NIVEL[1][1])).toBeLessThanOrEqual(150);
    for (const k in GENTE) for (const m in GENTE[k].pide) expect(MATS).toContain(m);
  });
  it('con el camión al lado se tarda la mitad y con una máquina el hoyo no cuesta', () => {
    expect(tarda(1, true)).toBe(tarda(1, false) / 2);
    expect(pideHoyo(true)).toEqual({});
    expect(pideHoyo(false).madera).toBeGreaterThan(0);
  });
  it('al recoger nunca sale más de lo que costó', () => {
    for (let n = 1; n < 4; n++) {
      const o = devuelve(n, true), c: Record<string, number> = { ...pideHoyo(false) };
      for (let i = 1; i <= n; i++) for (const k in NIVEL[i][1]) c[k] = (c[k] || 0) + NIVEL[i][1][k];
      for (const k in o) expect(o[k]).toBeLessThan(c[k]);
    }
  });
  it('la lumbre tapada casi no trae visitas y mejorar el sitio las espanta', () => {
    for (let n = 1; n < 4; n++) expect(visita(0, n)).toBeLessThan(visita(1, n) / 5);
    expect(visita(1, 3)).toBeLessThan(visita(1, 1));
  });
  it('los prismáticos solo leen lo que está en el centro', () => {
    expect(enfoca(0, 300, 0)).toBe(true);
    expect(enfoca(300, 0, 0)).toBe(false);
    expect(enfoca(0, -300, 0)).toBe(false);
    expect(enfoca(-1, -300, Math.PI)).toBe(true);
  });
});
