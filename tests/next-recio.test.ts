import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de JavaScript sin tipos
import * as R from '../next/recio.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { RECETAS } from '../next/fortin.js';

describe('qué se rompe y con qué', () => {
  it('sin el nivel que pide no entra nada, y con más entra más', () => { expect(R.entra(0, 1, 50)).toBe(0); expect(R.entra(1, 1, 50)).toBe(50); expect(R.entra(3, 1, 50)).toBeGreaterThan(50); });
  it('cada vehículo empuja lo suyo', () => { expect(R.fuerza({ bike: 1 }, 3)).toBe(0); expect(R.fuerza({}, 0)).toBe(0); expect(R.fuerza({}, 2)).toBe(2); expect(R.fuerza({ camion: 1 }, 0)).toBe(1); expect(R.fuerza({ tanque: 1 })).toBe(9); });
  it('el pico sube de uno en uno y se puede fabricar', () => { expect(R.nivelPico({})).toBe(0); expect(R.nivelPico({ pico: 1 })).toBe(1); expect(R.nivelPico({ pico: 9 })).toBe(3); expect(RECETAS.pico2 && RECETAS.pico3).toBeTruthy(); });
  it('el cartel dice con qué', () => { expect(R.pide(2)).toBe('Solo cae con pico de nivel 2, coche con cuña (delantera 2) o explosivos'); });
  it('elige puertas repartidas, dentro del casco y lejos de los negocios', () => {
    const P = Array.from({ length: 900 }, (_, i) => [(i % 30) * 40 - 600, (i / 30 | 0) * 40 - 600, 1, 0, 0, 2]), tienda = { x: 0, z: 0 }, L = R.elige(P, { x: 0, z: 0 }, [tienda]);
    expect(L.length).toBe(26); expect(L).toEqual(R.elige(P, { x: 0, z: 0 }, [tienda])); expect(new Set(L.map((q: { nivel: number }) => q.nivel)).size).toBe(3);
    for (const q of L) { expect(Math.hypot(q.x, q.z)).toBeLessThan(R.CASCO); expect(Math.hypot(q.x, q.z)).toBeGreaterThan(7); for (const o of L) if (o !== q) expect(Math.hypot(q.x - o.x, q.z - o.z)).toBeGreaterThanOrEqual(42); }
  });
  it('una barricada se agarra a la fachada pero no va dentro de la casa', () => { expect(R.agarra(true, false, false)).toBe(true); expect(R.agarra(true, true, false)).toBe(true); expect(R.agarra(true, true, true)).toBe(false); });
});
