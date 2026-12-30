import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de navegador sin tipos
import { FORMA, ramas } from '../next/pinar.js';
// @ts-expect-error módulo de navegador sin tipos
import { anillo } from '../next/arboleda.js';
// @ts-expect-error módulo de navegador sin tipos
import { bajada, siembra } from '../next/cortafuegos.js';

describe('el monte nuevo', () => {
  it('el pino es alto, con la copa arriba y barato', () => {
    const r = ramas(FORMA.pino); let bajo = 99, alto = 0, ancho = 0;
    for (let i = 0; i < r.P.length; i += 3) { bajo = Math.min(bajo, r.P[i + 1]); alto = Math.max(alto, r.P[i + 1]); ancho = Math.max(ancho, Math.hypot(r.P[i], r.P[i + 2])); }
    expect(bajo).toBeGreaterThan(5); expect(alto).toBeLessThan(12); expect(ancho).toBeGreaterThan(2.5); expect(r.I.length / 3).toBeLessThan(1000);
    for (let i = 0; i < r.N.length; i += 3) expect(Math.hypot(r.N[i], r.N[i + 1], r.N[i + 2])).toBeCloseTo(1, 5);
  });
  it('la arboleda lejana sale solo en el anillo y donde hay copa', () => {
    const L = anillo(0, 0, 400, 900, 50, (x: number) => (x > 0 ? 1 : 0)); expect(L.length).toBeGreaterThan(200);
    for (const [x, z] of L) { expect(x).toBeGreaterThan(0); const d = Math.hypot(x, z); expect(d).toBeGreaterThanOrEqual(400); expect(d).toBeLessThanOrEqual(900); }
    expect(anillo(3, 3, 400, 900, 50, (x: number) => (x > 0 ? 1 : 0))).toEqual(anillo(3, 3, 400, 900, 50, (x: number) => (x > 0 ? 1 : 0)));
  });
  it('se sale del punto más alto y se va hacia el lado largo', () => {
    const r = bajada([0, 0, 1000, 0], (x: number) => -Math.abs(x - 300)); expect(Math.abs(r.s[0] - 300)).toBeLessThan(10); expect(r.f[0]).toBe(1000); expect(r.otro[0]).toBeGreaterThan(r.s[0]); expect(r.largo).toBeGreaterThan(690);
  });
  it('los cortafuegos llevan piedras y saltos, sin cantos grandes en la rodada de un salto', () => {
    const c = siembra([0, 0, 1000, 0], () => 0, 3); expect(c.largo).toBe(1000); expect(c.piedras.length).toBeGreaterThan(300); expect(c.saltos.length).toBeGreaterThan(5);
    for (const q of c.piedras) { expect(Math.abs(q.z)).toBeLessThan(8); if (q.grande) for (const s of c.saltos) expect(Math.hypot(q.x - s.x, q.z - s.z)).toBeGreaterThanOrEqual(14); }
    expect(siembra([0, 0, 1000, 0], (x: number) => x, 3).saltos).toHaveLength(0); // en un cortado no se pone rampa
  });
});
