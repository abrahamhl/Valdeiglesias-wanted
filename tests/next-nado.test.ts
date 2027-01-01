import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos del juego sin tipos
import { hunde, respira, hundidos } from '../next/nado.js';
// @ts-expect-error módulos del juego sin tipos
import { NUDOS, TRAMOS, RELIQUIAS, BOLSAS, hueco } from '../next/cueva.js';

describe('nadar y bucear', () => {
  it('no se atraviesa el fondo ni se sale del agua volando', () => {
    let h = 0; for (let i = 0; i < 600; i++) h = hunde(h, -1, 9, 1 / 30); expect(h).toBe(9);
    for (let i = 0; i < 600; i++) h = hunde(h, 1, 9, 1 / 30); expect(h).toBe(0);
    expect(hunde(5, 0, 2, 1 / 30)).toBe(2); expect(hunde(0, -1, -1, 1)).toBe(0);
  });
  it('da aire para bajar y volver del sitio más hondo', () => {
    let a = 60, h = 0, t = 0; while (h < 23) { h = hunde(h, -1, 23, .1); a = respira(a, true, 0, .1); t += .1; } while (h > 0) { h = hunde(h, 1, 23, .1); a = respira(a, true, 0, .1); t += .1; }
    expect(a).toBeGreaterThan(30); expect(t).toBeLessThan(25); expect(respira(0, false, 0, 3)).toBe(60); expect(respira(1, true, 3, 5)).toBe(0);
  });
  it('los cofres salen siempre en el mismo sitio, hondos y separados', () => {
    const hondo = (x: number, z: number) => 9 + Math.sin(x / 90) * 6 + Math.cos(z / 70) * 4, a = hundidos(10, hondo, 0, 0, 3000, 3000) as number[][];
    expect(a).toEqual(hundidos(10, hondo, 0, 0, 3000, 3000)); expect(a.length).toBe(10); for (const [x, z] of a) { expect(hondo(x, z)).toBeGreaterThan(4.7); expect(hondo(x, z)).toBeLessThan(13.3); }
  });
  it('por la cueva se cabe de punta a punta y se llega a todo', () => {
    const cabe = (x: number, z: number) => { const [a, b] = hueco(x, z); return b - a > 1.7; };
    for (const [a, b] of TRAMOS) for (let u = 0; u <= 1; u += .05) expect(cabe(NUDOS[a][0] + (NUDOS[b][0] - NUDOS[a][0]) * u, NUDOS[a][1] + (NUDOS[b][1] - NUDOS[a][1]) * u), `tramo ${a}-${b} en ${u}`).toBe(true);
    for (const [n, x, z] of RELIQUIAS) expect(cabe(x, z), n).toBe(true); for (const [x, z] of BOLSAS) expect(cabe(x, z)).toBe(true); expect(cabe(-50, -40)).toBe(false);
  });
});
