// La plaza, los penaltis y los puestos de vigía: puntos, tandas y ventajas.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => { (globalThis as unknown as { window: unknown }).window ??= globalThis; });
describe('plaza y deporte', async () => {
  // @ts-expect-error módulo de JavaScript sin tipos
  const P = await import('../next/plaza.js');
  it('cuanto más cerca pasa el toro, más puntos', () => { const v = [1.5, 2.2, 3.5, 6].map((d) => P.pase(d)[0]); expect(v).toEqual([...v].sort((a, b) => b - a)); expect(v[3]).toBe(0); });
  it('lanzado casi no gira', () => { expect(P.quiebro(0)).toBeGreaterThan(P.quiebro(10)); expect(P.quiebro(13)).toBeGreaterThan(0); });
  it('los penaltis se deciden bien', () => { expect(P.penalti(.8, .5, -.8, .4)).toBe('gol'); expect(P.penalti(.5, .1, .5, .4)).toBe('para'); expect(P.penalti(1, .5, 0, .4)).toBe('fuera'); expect(P.penalti(.5, .99, 0, .4)).toBe('fuera'); });
  it('la tanda acaba cuando ya no hay remedio', () => { expect(P.tanda(0, 0, 0, 0)).toBeNull(); expect(P.tanda(3, 3, 0, 3)).toBe('a'); expect(P.tanda(2, 3, 0, 3)).toBeNull(); expect(P.tanda(3, 5, 3, 5)).toBeNull(); expect(P.tanda(4, 6, 3, 6)).toBe('a'); expect(P.tanda(4, 6, 3, 5)).toBeNull(); expect(P.tanda(0, 3, 3, 3)).toBe('b'); });
  it('los puestos dan más aviso', () => { expect(P.ventaja(0)).toEqual({ aviso: 0, gente: 0 }); expect(P.ventaja(9).gente).toBe(3); expect(P.OBRA.length).toBe(P.NIVELES.length); });
});
