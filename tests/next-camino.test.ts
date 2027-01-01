import { expect, it } from 'vitest';
// @ts-expect-error módulos de Next en JavaScript
import { TRAMOS, sigue } from '../next/camino.js';

const nada = { madera: 0, lleva: 0, banco: 0, pico: 0, piezas: 0, trial: 0, viajes: 0, hundidos: 0, cueva: 0, lejos: 5000 };
const fin = { madera: 30, lleva: 30, banco: 2, pico: 3, piezas: 20, trial: 1, viajes: 1, hundidos: 1, cueva: 1, lejos: 0 };

it('en una partida nueva no hay ningún tramo hecho, y con todo hecho se cumplen todos', () => {
  expect(TRAMOS.filter((q: [string, string, string, (e: typeof nada) => boolean]) => q[3](nada))).toEqual([]);
  expect(TRAMOS.every((q: [string, string, string, (e: typeof nada) => boolean]) => q[3](fin))).toBe(true);
});
it('va en orden, sin claves repetidas, y se acaba', () => {
  const H: Record<string, number> = {};
  for (const [k] of TRAMOS) { expect(sigue(H)?.[0]).toBe(k); H[k] = 1; }
  expect(sigue(H)).toBeNull();
  expect(Object.keys(H).length).toBe(TRAMOS.length);
});
