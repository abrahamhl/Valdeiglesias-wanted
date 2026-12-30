import { describe, it, expect } from 'vitest';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as F from '../next/fortin.js';
// @ts-expect-error módulo de la capa Next, sin tipos
import { PLANOS, piezas, total } from '../next/planos.js';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as RI from '../next/rincones.js';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as B from '../next/banco.js';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as H from '../next/hoy.js';
// @ts-expect-error módulo de la capa Next, sin tipos
import { golpe } from '../next/choques.js';

describe('planos: edificios hechos con las piezas de construir', () => {
  for (const k of Object.keys(PLANOS)) it(`${k}: cada pieza cabe, se sujeta y se guarda`, () => {
    for (const m of [0, 1, 2]) {
      const L: { t: string }[] = []; let F0 = piezas(k, m); expect(F0.length).toBeGreaterThan(5);
      for (let v = 0; v < 5 && F0.length; v++) F0 = F0.filter((q: { t: string }) => { if (F.estorba(L, q)) return true; L.push(q); return false; });
      expect(F0.map((q: object) => JSON.stringify(q) + F.estorba(L, q))).toEqual([]); expect(F.sueltas(L)).toEqual([]); expect(Object.values(total(L)).every((n) => (n as number) > 0)).toBe(true);
      expect(F.desempaqueta(F.empaqueta([{ x: 1, z: 2, y: 3, yaw: .5, L }]))[0].L.length).toBe(L.length);
    }
  });
});
describe('rincones del pueblo', () => {
  it('lo guardado roto vuelve al principio y nada se sale de su sitio', () => {
    for (const v of [null, 5, '99', '4444440', '3333333', {}]) expect(RI.lee(v, 0)).toMatch(/^[0-3]{6}[0-2]$/);
    expect(RI.lee('3333332', 0)).toBe('3333332'); expect(RI.cambia('3000000', 0, 1)).toBe('3000000'); expect(RI.cambia('3000000', 1, -3)).toBe('3000000'); expect(RI.cambia('0000002', 6, 1)).toBe('0000002');
  });
  it('cuidarlo compensa, y una noche no castiga a quien no entra', () => {
    expect(RI.estado('0000000')).toBe(0); expect(RI.estado('3333330')).toBe(100); expect(RI.renta('1111112')).toBe(0); expect(RI.renta('3333332')).toBeGreaterThan(RI.renta('3333330'));
    let v = '3333332'; for (let i = 0; i < 9; i++) v = RI.noche(v); expect(v).toBe('2222222'); expect(RI.noche('0101010')).toBe('0101010');
  });
});
describe('La Caja', () => {
  it('la cuenta crece poco y con tope', () => { expect(B.interes(1000)).toBe(4); expect(B.interes(1e8)).toBe(400); expect(B.interes(-5)).toBe(0); });
  it('el préstamo se paga solo en diez noches, primero de la cuenta', () => {
    const [d, q] = B.cuota(2000); let b = { s: 500, d, q, m: 0, a: -9 }, bol = 3000; for (let i = 0; i < 10; i++) { const r = B.noche(b, bol); b = r.b; bol = r.bolsillo; expect(r.mora).toBe(false); }
    expect(b.d).toBe(0); expect(b.s + bol).toBeGreaterThanOrEqual(3500 - 2300); expect(B.cuota(2000, true)[0]).toBe(2000);
  });
  it('sin dinero hay impago, nunca saldo negativo', () => { const r = B.noche({ s: 10, d: 2300, q: 230, m: 0, a: 0 }, 50); expect(r.mora).toBe(true); expect(r.bolsillo).toBe(50); expect(r.b.m).toBe(1); });
  it('una partida rota no rompe la cuenta', () => { expect(B.sana({ s: 'x', d: -4, q: NaN })).toEqual({ s: 0, d: 0, q: 0, m: 0, a: -9 }); });
});
describe('motivos para ir y choques', () => {
  it('cada día uno, y salen todos', () => { expect(new Set(Array.from({ length: H.DIAS.length }, (_, i) => H.deHoy(i)[0])).size).toBe(H.DIAS.length); expect(H.deHoy(-3)).toBeTruthy(); });
  it('el motor se cansa, pero nunca deja tirado; vender nunca da más que comprar', () => { expect(H.motor(0)).toBeGreaterThan(1); expect(H.motor(1e6)).toBe(.9); expect(H.tasacion(10000, 100)).toBeLessThan(10000 * .8 * .9); });
  it('aparcar rozando no hace nada; en moto se sale antes', () => { expect(golpe(3)).toBeNull(); expect(golpe(8).vida).toBe(0); expect(golpe(12, true).sale).toBe(true); expect(golpe(12).sale).toBe(false); expect(golpe(26).sale).toBe(true); expect(golpe(26, false, 6)).toBeNull(); });
});
