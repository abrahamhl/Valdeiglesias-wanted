import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => { (globalThis as Record<string, unknown>).window ??= globalThis; });
// @ts-expect-error módulo del navegador, sin tipos
import { huellas } from '../next/cabreras.js';
// @ts-expect-error módulo del navegador, sin tipos
import { CIELO, HITOS, noche, plano, une } from '../next/estrellas.js';
// @ts-expect-error módulo del navegador, sin tipos
import { paso } from '../next/ovni.js';
// @ts-expect-error módulo del navegador, sin tipos
import { BATIDA, BIDONES, RANGOS, RETEN, cobra, paga, rango } from '../next/reten.js';
// @ts-expect-error módulo del navegador, sin tipos
import { AROS, CAMPO, MEDALLAS, foco, medalla, vistoEn } from '../next/maniobras.js';
// @ts-expect-error módulo del navegador, sin tipos
import { BARRENOS, CADALSO, PANTANO } from '../next/cantera.js';

const jugable = ([x, z]: number[]) => x > -1690 && x < 8750 && z > -6350 && z < 2500;

describe('el pantano', () => {
  it('las huellas siguen el camino a paso regular', () => {
    const h = huellas([0, 0, 0, 100], 4) as number[][];
    expect(h.length).toBeGreaterThan(15);
    for (const [x, z] of h) { expect(Math.abs(x)).toBeLessThan(1); expect(z).toBeGreaterThanOrEqual(-1); expect(z).toBeLessThanOrEqual(101); }
  });
  it('las constelaciones caben en el papel y se completan uniendo estrellas', () => {
    for (const [n, , E, U] of CIELO as [string, string, unknown[], number[][]][]) {
      for (const [x, y] of plano(E) as number[][]) { expect(Math.abs(x), n).toBeLessThanOrEqual(1.001); expect(Math.abs(y), n).toBeLessThanOrEqual(1.001); }
      const hechas = new Set<number>(); for (const [a, b] of U) expect(une(U, hechas, b, a)).toBeTruthy();
      expect(hechas.size).toBe(U.length); expect(une(U, hechas, U[0][0], U[0][1])).toBe('ya');
    }
    expect(noche(23)).toBe(true); expect(noche(12)).toBe(false);
    expect(new Set((HITOS as string[][]).map((q) => q[0])).size).toBe(HITOS.length);
  });
  it('la luz corre más si la sigues en coche y se deja alcanzar si vas lejos', () => {
    expect(paso(200, true)).toBe(0); expect(paso(20, true)).toBeGreaterThan(paso(20, false));
  });
  it('en el retén se sube de rango y el ensayo paga más cuanto más rápido', () => {
    expect(rango(0).i).toBe(0); expect(rango(1).faltan).toBe(1); expect(rango(99)).toMatchObject({ i: RANGOS.length - 1, faltan: 0 });
    expect(paga(20)).toBeGreaterThan(paga(30)); expect(paga(30)).toBeGreaterThan(paga(90)); expect(BIDONES.length).toBe(6);
  });
  it('en la batida cobrar protegidos sale mal', () => {
    expect(cobra(5)).toBeGreaterThan(cobra(4) + 130); expect(cobra(3, 1)).toBeLessThan(cobra(3)); expect(cobra(0, 4)).toBe(0);
  });
  it('la pista tiene medallas en orden, aros dentro del campo y focos que se pueden esquivar', () => {
    expect([medalla(1), medalla(MEDALLAS[1][1]), medalla(MEDALLAS[2][1]), medalla(999)]).toEqual([3, 2, 1, 0]);
    for (const [x, , z] of AROS) { expect(Math.abs(x)).toBeLessThan(41); expect(Math.abs(z)).toBeLessThan(28); }
    for (let t = 0; t < 120; t += .5) { expect(vistoEn(-34, 22, t), `salida en ${t}`).toBe(false); const [a, b] = foco(0, t); expect(vistoEn(a, b, t)).toBe(true); }
  });
  it('los sitios están dentro del mapa y cada cantera guarda lo suyo', () => {
    for (const q of [RETEN, BATIDA, CAMPO, [PANTANO.x, PANTANO.z], [CADALSO.x, CADALSO.z]]) expect(jugable(q), String(q)).toBe(true);
    expect(PANTANO.est).not.toBe(CADALSO.est); expect(BARRENOS.length).toBe(4);
  });
});
