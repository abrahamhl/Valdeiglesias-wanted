import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo del juego sin tipos
import { CARGA, abertura, fuerza, reparte } from '../next/cargador.js';

describe('cargadores', () => {
  it('reparte las balas entre el arma y la reserva sin inventarse ninguna', () => {
    expect(reparte(12, 60)).toEqual([12, 48]);
    expect(reparte(12, 5)).toEqual([5, 0]);
    expect(reparte(5, 16, 3)).toEqual([5, 0]);
    expect(reparte(0, 0)).toEqual([0, 0]);
  });
  it('apuntando y quieto se da donde se mira; corriendo y a ráfagas, no', () => {
    for (const k of Object.keys(CARGA)) {
      const bien = abertura(k, { apunta: true }), quieto = abertura(k), mal = abertura(k, { v: 6, bloom: 12 });
      expect(bien).toBeLessThan(quieto);
      expect(quieto).toBeLessThan(mal);
      expect(mal).toBeLessThan(.12);
    }
  });
  it('la bala pierde fuerza lejos, pero nunca más de la mitad', () => {
    for (const k of Object.keys(CARGA)) {
      expect(fuerza(k, 2, 85)).toBe(1);
      expect(fuerza(k, 85, 85)).toBeCloseTo(.5);
      expect(fuerza(k, 900, 85)).toBe(.5);
    }
    expect(fuerza('puno', 50, 40)).toBe(1);
  });
});
