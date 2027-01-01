import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo en JavaScript
import { L1, L2, MAQUINAS, aprieta, dobla, filon, muerde, nivelDe, trozos } from '../next/brazo.js';

describe('Brazo de las máquinas', () => {
  it('la punta va donde se le pide, y si no llega se queda lo más cerca posible', () => {
    for (const [r, h] of [[2.7, .9], [4, -1.5], [1.6, 3], [5, .2]]) { const q = dobla(r, h); expect(L1 * Math.cos(q.pluma) + L2 * Math.cos(q.balancin)).toBeCloseTo(r, 5); expect(L1 * Math.sin(q.pluma) + L2 * Math.sin(q.balancin)).toBeCloseTo(h, 5); }
    const q = dobla(20, 0); expect(q.r).toBeLessThan(L1 + L2); expect(Number.isFinite(q.pluma + q.balancin)).toBe(true); expect(Number.isFinite(dobla(0, 0).pluma)).toBe(true);
  });
  it('la presión rinde en verde y salta si te pasas', () => {
    const e: { p?: number; sal?: number } = {}; let verde = 0, salto = 0; for (let i = 0; i < 60; i++) { const r = aprieta(e, true, 1 / 30); if (r === 1) verde++; if ((e.sal ?? 0) > 0) salto++; } expect(verde).toBeGreaterThan(10); expect(salto).toBeGreaterThan(0);
    const f: { p?: number; sal?: number } = {}; for (let i = 0; i < 300; i++) aprieta(f, (f.p ?? 0) < .8, 1 / 30); expect(f.sal).toBe(0);
  });
  it('cada roca pide su nivel', () => { expect(muerde(1, 2, 1)).toBe(0); expect(muerde(3, 3, 1)).toBeGreaterThan(0); expect(muerde(3, 1, 1)).toBeGreaterThan(muerde(1, 1, 1)); expect(nivelDe('gira', true)).toBe(3); expect(nivelDe('mini', false)).toBe(1); expect(Object.keys(MAQUINAS)).toHaveLength(3); });
  it('las rocas salen siempre en el mismo sitio y las hay de los tres niveles', () => {
    const N = [0, 0, 0, 0]; for (let i = -9; i < 15; i++) for (let j = -11; j < 5; j++) { const q = filon(i, j, 150, 120); expect(q).toEqual(filon(i, j, 150, 120)); if (q) { N[q.nivel]++; const L = trozos(q); expect(L).toHaveLength(6 + q.nivel); expect(L.filter((o: { nucleo?: boolean }) => o.nucleo)).toHaveLength(1); } } expect(Math.min(...N.slice(1))).toBeGreaterThan(5);
  });
});
