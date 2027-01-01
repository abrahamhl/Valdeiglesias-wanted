import { describe, expect, it } from 'vitest';
// @ts-expect-error los módulos de Next son JavaScript sin tipos
import * as F from '../next/forja.js';
// @ts-expect-error los módulos de Next son JavaScript sin tipos
import { PLANOS, corta, lente } from '../next/cine.js';

describe('armas por piezas', () => {
  it('el mismo día no se gana comprando y vendiendo, pero de un día a otro sí', () => {
    let gana = 0; for (const k of Object.keys(F.VALOR)) for (let c = 0; c <= 5; c++) for (let d = 0; d < 60; d++) { expect(F.compra(k, d, c)).toBeGreaterThan(F.vende(k, d, c)); if (F.vende(k, d + 1, c) > F.compra(k, d, c)) gana++; }
    expect(gana).toBeGreaterThan(50);
  });
  it('montar un arma sale más barato que comprarla', () => { for (const k of Object.keys(F.MONTAR)) expect(F.MONTAR[k].reduce((a: number, b: number) => a + b, 0) * F.PIEZA, k).toBeLessThan(F.VALOR[k] * 1.25); });
  it('el vendedor cambia de sitio cada día y pasa por todos', () => { const v = new Set<number>(); for (let d = 0; d < 4; d++) { v.add(F.puesto(d, 4)); expect(F.puesto(d, 4)).not.toBe(F.puesto(d + 1, 4)); } expect(v.size).toBe(4); });
  it('una partida vieja o tocada no rompe nada', () => {
    expect(F.sana(undefined).pz).toEqual({ canon: 0, mecanismo: 0, culata: 0 }); const q = F.sana({ pz: { canon: -4, culata: 1e9 }, al: { fusil: 50, misil: 3 }, niv: { fusil: 9 }, conf: 'x' });
    expect(q.pz).toEqual({ canon: 0, mecanismo: 0, culata: 99 }); expect(q.al).toEqual({ fusil: F.BOLSA }); expect(q.niv).toEqual({ fusil: 3 }); expect(q.conf).toBe(0);
  });
  it('quien va armado suelta más y siempre algo que existe', () => { let a = 0, b = 0; for (let i = 0; i < 4000; i++) { const x = F.suelta(true), y = F.suelta(false); if (x) { a++; expect(F.PIEZAS[x]).toBeTruthy(); } if (y) b++; } expect(a).toBeGreaterThan(b * 2); });
  it('el encargo cabe en la bolsa y paga más que el puesto', () => { for (let d = 0; d < 80; d++) for (let c = 0; c <= 5; c++) { const e = F.encargo(d, c); expect(e.n).toBeLessThanOrEqual(F.BOLSA); expect(e.pago).toBeGreaterThan(F.vende(e.k, d, 5) * e.n); } });
});
describe('la cámara de cine', () => {
  it('cambia de plano al acabar, si algo tapa o si el coche se aleja de la cuneta', () => { const i = PLANOS.findIndex((q: string[]) => q[0] === 'cuneta'); expect(corta(0, 1, 0, 5)).toBe(false); expect(corta(0, 99, 0, 5)).toBe(true); expect(corta(0, 1, .5, 5)).toBe(true); expect(corta(i, 2, 0, 50)).toBe(true); expect(corta(0, 2, 0, 50)).toBe(false); });
  it('cuanto más lejos, más teleobjetivo', () => { expect(lente(40)).toBeLessThan(lente(10)); expect(lente(.1)).toBeLessThanOrEqual(52); });
});
