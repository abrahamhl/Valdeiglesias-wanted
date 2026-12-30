import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de Next sin tipos
import { MEJORAS, pideDe, sospecha } from '../next/bancal.js';
// @ts-expect-error módulo de Next sin tipos
import { marcha } from '../next/bici.js';
// @ts-expect-error módulo de Next sin tipos
import { funde } from '../next/aligera.js';

describe('Aligerar geometrías', () => {
  it('funde lo que está pegado, tira lo aplastado y no repite caras', () => {
    const pos = [0, 0, 0, 1, 0, 0, 0, 1, 0, 0.001, 0, 0, 1.001, 0, 0, 0, 1.001, 0, 0, 0, 0.002, 0.002, 0, 0, 0, 1, 0];
    const { L, rep } = funde(pos, null, 0.05);
    expect(L).toEqual([0, 1, 2]);
    expect(rep[3]).toBe(0);
  });
});

describe('La Ladera', () => {
  it('entre las jaras y quieto no te ven; al descubierto y cerca, sí', () => {
    expect(sospecha(10, true, 0, false)).toBe(0);
    expect(sospecha(10, true, 3, false)).toBeGreaterThan(0);
    expect(sospecha(8, false, 0, false)).toBeGreaterThan(sospecha(20, false, 0, false));
    expect(sospecha(40, false, 6, true)).toBe(0);
  });
  it('el perro huele aunque estés escondido, pero solo si te pisa', () => {
    expect(sospecha(2, true, 0, true)).toBeGreaterThan(0);
    expect(sospecha(6, true, 0, true)).toBe(0);
  });
  it('con una excavadora, el búnker gasta la mitad de piedra y lo demás no cambia', () => {
    expect(pideDe('bunker', true).piedra).toBe(MEJORAS.bunker[2].piedra / 2);
    expect(pideDe('taller', true)).toEqual(MEJORAS.taller[2]);
    pideDe('bunker', true); expect(MEJORAS.bunker[2].piedra).toBe(200);
  });
  it('la bici va más despacio cansado y cuesta arriba, y nunca se para del todo', () => {
    expect(marcha(1, 0)).toBeGreaterThan(marcha(0, 0));
    expect(marcha(1, 0.3)).toBeLessThan(marcha(1, 0));
    expect(marcha(0, 9)).toBeGreaterThanOrEqual(4.5);
  });
});
