// Los controles: dónde tocan, a quién paran, qué encuentran y por dónde se escapa uno.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => { (globalThis as unknown as { window: unknown }).window ??= globalThis; });
describe('controles', async () => {
  // @ts-expect-error módulo de JavaScript sin tipos
  const C = await import('../next/control.js');
  it('siempre hay entre 4 y 5, sin repetir, y cambian', () => {
    const vistos = new Set<string>(); for (let d = 0; d < 12; d++) for (const h of [2, 8, 14, 22]) { const L = C.montados(d, h); expect(new Set(L).size).toBe(L.length); expect(L.length).toBeGreaterThanOrEqual(4); expect(L.length).toBeLessThanOrEqual(5); expect(L).toEqual(C.montados(d, h)); L.forEach((x: string) => vistos.add(x)); }
    expect(vistos.size).toBe(C.SITIOS.length);
  });
  it('paran más a quien viene deprisa o con mala fama', () => { expect(C.paran({ fama: 60 })).toBeLessThan(C.paran({ fama: -50 })); expect(C.paran({ fama: 0, prisa: true, raro: true, noche: true })).toBeGreaterThan(.9); });
  it('esconder ayuda, menos con el perro', () => {
    const o = { mosqueo: 0 }; expect(C.encuentran('droga', { ...o, escondido: true })).toBeLessThan(C.encuentran('droga', o));
    expect(C.encuentran('droga', { ...o, escondido: true, perro: true })).toBeGreaterThan(C.encuentran('droga', { ...o, escondido: true })); expect(C.encuentran('arma', { ...o, perro: true })).toBe(C.encuentran('arma', o));
  });
  it('el carril vale para los dos sentidos', () => { const ck = { x: 10, z: 0, dx: 1, dz: 0 }; expect(C.carril(ck, 0, 0, 1).l).toBe(-10); expect(C.carril(ck, 20, 0, -1).l).toBe(-10); expect(C.carril(ck, 0, 2, 1).a).toBe(-C.carril(ck, 0, 2, -1).a); });
  it('los pinchos dejan un hueco en la cuneta', () => { expect(C.pisa(-.8, .8, 7)).toBe(true); expect(C.pisa(2.5, 4.1, 7)).toBe(false); });
  it('soplar pide mantener la aguja', () => { let f = 0; for (let i = 0; i < 20; i++) f = C.sopla(f, true, .05); expect(f).toBeGreaterThan(.55); for (let i = 0; i < 60; i++) f = C.sopla(f, false, .05); expect(f).toBe(0); });
});
