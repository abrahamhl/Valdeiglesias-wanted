import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de JavaScript sin tipos
import { cubierta, deLado } from '../next/cubiertas.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { ladoMax, ladoModelo } from '../next/subidas.js';

describe('tejados que se ven y chocan', () => {
  it('conoce el de la iglesia y no inventa nada fuera', () => {
    let n = 0, max = 0; for (let x = -1100; x < 900; x += 2) for (let z = -900; z < 1100; z += 2) { const h = cubierta(x, z); if (h) { n++; max = Math.max(max, h); expect(h).toBeGreaterThan(2.5); } }
    expect(n).toBeGreaterThan(200); expect(max).toBeLessThan(45); expect(cubierta(5000, 5000)).toBe(0); expect(cubierta(-9000, 0)).toBe(0);
  });
  it('de lado choca y por arriba se posa', () => { expect(deLado(20, 12)).toBe(true); expect(deLado(20, 20.1)).toBe(false); expect(deLado(20, 19.5)).toBe(false); });
});
describe('fotos a medida del móvil', () => {
  it('las fotos de los modelos se encogen de la calidad media para abajo', () => { expect(ladoModelo('medio', false)).toBe(512); expect(ladoModelo('alto', false)).toBe(Infinity); expect(ladoModelo('alto', true)).toBe(1024); });
  it('en ordenador no se recorta nada', () => { expect(ladoMax('minimo', false)).toBe(Infinity); expect(ladoMax('minimo', true)).toBe(512); expect(ladoMax('bajo', true)).toBe(1024); });
});
