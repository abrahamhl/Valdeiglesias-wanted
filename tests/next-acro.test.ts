import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos de Next en JavaScript
import { empieza, paso, veto } from '../next/acro.js';
const BI = { min: 13, max: 46, acc: 9 }, UL = { min: 9, max: 31, acc: 7 };
const vuela = (tipo: string, D: typeof BI, k: string, v: number, pot = 1) => { const c = { tipo, vel: v, cab: 0, ala: 0, yaw: 0, pot, x: 0, y: 200, z: 0, alta: 0 }; empieza(c, k, 1); let r = null, t = 0, top = 200, bajo = 200; while (!r && t < 20) { r = paso(c, D, 1 / 60); c.y += Math.sin(c.cab) * c.vel / 60; top = Math.max(top, c.y); bajo = Math.min(bajo, c.y); t += 1 / 60; } return { r, t, top, bajo, c }; };
describe('acrobacias', () => {
  it('el biplano clava el rizo a buena velocidad y acaba derecho, más o menos donde empezó', () => { const q = vuela('biplano', BI, 'rizo', 42); expect(q.r).toBe('bien'); expect(q.top - 200).toBeGreaterThan(35); expect(Math.abs(q.c.y - 200)).toBeLessThan(45); expect(q.c.cab).toBe(0); expect(q.t).toBeLessThan(9); });
  it('despacio, el rizo se queda sin aire arriba', () => { const q = vuela('ultra', UL, 'rizo', 12, .2); expect(q.r).toBe('perdida'); });
  it('el tonel da una vuelta entera y no pierde apenas altura', () => { const q = vuela('biplano', BI, 'tonel', 35); expect(q.r).toBe('bien'); expect(q.c.ala).toBe(0); expect(Math.abs(q.c.y - 200)).toBeLessThan(14); });
  it('la media vuelta en picado gasta altura, gana velocidad y te deja mirando atrás', () => { const q = vuela('biplano', BI, 'picado', 25); expect(q.r).toBe('bien'); expect(200 - q.bajo).toBeGreaterThan(25); expect(q.c.vel).toBeGreaterThan(25); expect(Math.abs(q.c.yaw)).toBeCloseTo(Math.PI, 2); });
  it('avisa antes de matarte', () => { expect(veto('biplano', 'picado', 40, 13, 30)).toBe('Más altura'); expect(veto('biplano', 'rizo', 14, 13, 200)).toBe('Más velocidad'); expect(veto('hidro', 'rizo', 60, 21, 200)).toMatch(/toneles/); expect(veto('biplano', 'rizo', 40, 13, 200)).toBe(null); });
});
