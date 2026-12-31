import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo en JavaScript
import { caja } from '../next/sonido.js';
// @ts-expect-error módulo en JavaScript
import { envuelve } from '../next/timbre.js';
// @ts-expect-error módulo en JavaScript
import { golpe } from '../next/choques.js';
// @ts-expect-error módulo en JavaScript
import { COLORES, DIBUJOS, cual } from '../next/icono.js';

describe('Motor preparado', () => {
  it('con freno de mano y gas rebota en el corte; uno de serie, no', () => {
    const e: { r?: number; lim?: boolean } = {}; let cortes = 0, min = 1e9, max = 0;
    for (let i = 0; i < 240; i++) { const r = caja(e, 0, 40, 1, 1 / 60, 1, true); if (i > 120) { min = Math.min(min, r); max = Math.max(max, r); if (e.lim) cortes++; } }
    expect(cortes).toBeGreaterThan(20); expect(max).toBeLessThanOrEqual(5000); expect(min).toBeGreaterThan(4500);
    const s: { lim?: boolean } = {}; for (let i = 0; i < 240; i++) caja(s, 0, 40, 1, 1 / 60, 0, true); expect(s.lim).toBeFalsy();
  });
  it('el turbo aletea a golpes separados, no zumba', () => {
    let n = 0, alto = true; for (let t = 0; t < .6; t += .001) { const v = envuelve('aleteo', t, .8) / (1 - t / .8) ** 1.8; if (alto && v < .2) alto = false; else if (!alto && v > .7) { alto = true; n++; } } expect(n).toBeGreaterThan(5); expect(n).toBeLessThan(12);
  });
});
describe('Choques y botín', () => {
  it('solo se sale despedido de un golpe fuerte', () => { expect(golpe(12).sale).toBe(false); expect(golpe(24).sale).toBe(false); expect(golpe(28).sale).toBe(true); expect(golpe(13, true).sale).toBe(true); });
  it('todos los dibujos son de 12 por 12 y con colores que existen', () => { for (const [k, d] of Object.entries(DIBUJOS as Record<string, string>)) { const f = d.split('|'); expect(f.length, k).toBe(12); for (const l of f) { expect(l.length, k).toBe(12); for (const c of l) expect(c === '.' || c in COLORES, k + c).toBe(true); } } expect(cual('zurron3')).toBe('zurron'); expect(cual('fusil')).toBe('largo'); expect(cual('loquesea')).toBe('carta'); });
});
