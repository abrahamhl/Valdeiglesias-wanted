import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos del juego sin tipos
import { cuesta, filas, PASO, PERFIL } from '../next/sendas.js';

describe('pistas y trialeras', () => {
  it('reparte el camino en filas iguales aunque gire', () => { const F = filas([0, 0, 50, 0, 50, 70]); for (let i = 1; i < F.length; i++) { const d = Math.hypot(F[i].x - F[i - 1].x, F[i].z - F[i - 1].z); expect(d).toBeLessThanOrEqual(PASO + .01); expect(d).toBeGreaterThan(2.5); } for (const f of F) expect(Math.hypot(f.nx, f.nz)).toBeCloseTo(1); });
  it('elige la cuesta que más sube, de abajo arriba, y descarta los cortados', () => { const F = filas([0, 0, 1000, 0]), m = cuesta(F, (x: number) => x < 500 ? -x * .05 : -25 + (x - 500) * .15, 200); expect(m.sube).toBeCloseTo(30, 0); expect(F[m.j].x).toBeGreaterThan(F[m.i].x); const b = cuesta(F, (x: number) => -x * .1, 200); expect(F[b.i].x).toBeGreaterThan(F[b.j].x); expect(cuesta(F, (x: number) => x * .9, 200)).toBeNull(); });
  it('los bordes de la pista se funden con el monte', () => { for (const P of PERFIL) { expect(P[0][4]).toBe(0); expect(P.at(-1)[4]).toBe(0); } });
});
