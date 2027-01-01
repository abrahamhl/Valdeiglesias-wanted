import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos del juego sin tipos
import { espera, quienDa, TARDA } from '../next/faro.js';

describe('misión principal', () => {
  it('sabe quién la da por su escena, y si no hay nadie lo dice', () => {
    const c = (x: string) => x, ids = new Set(['papi', 'fonsi']);
    expect(quienDa({ intro: () => [c('castillo'), c('fonsi'), c('papi')] }, ids)).toBe('fonsi'); expect(quienDa({ intro: () => [] }, ids)).toBeNull(); expect(quienDa(undefined, ids)).toBeNull();
  });
  it('empieza al quedarte dentro, no al pasar corriendo ni al rozarla', () => {
    const anda = (d: number, v: number) => { let t = 0; for (let i = 0; i < 60; i++) t = espera(t, d, v, 1 / 30); return t; };
    expect(anda(1, 0)).toBe(TARDA); expect(anda(1, 9)).toBe(0); expect(anda(4, 0)).toBe(0); expect(espera(.5, 5, 0, .1)).toBeCloseTo(.3);
  });
  it('en coche basta con parar cerca', () => { let t = 0; for (let i = 0; i < 15; i++) t = espera(t, 4, 3, .1, true); expect(t).toBe(TARDA); expect(espera(0, 4, 0, .1)).toBe(0); expect(espera(0, 4, 9, .1, true)).toBe(0); });
});
