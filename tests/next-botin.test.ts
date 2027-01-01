import { describe, it, expect } from 'vitest';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as B from '../next/rareza.js';

const dado = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
describe('botín por rarezas', () => {
  it('lo básico abunda, lo legendario es raro y la suerte ayuda sin regalarlo', () => {
    const cuenta = (su: number) => { const n = [0, 0, 0, 0, 0]; for (let i = 0; i < 20000; i++) n[B.rareza((i + .5) / 20000, su)]++; return n.map((v) => v / 200); }; const a = cuenta(0), b = cuenta(100);
    expect(a[0]).toBeGreaterThan(50); expect(a[4]).toBeLessThan(2.5); for (let i = 1; i < 5; i++) expect(a[i]).toBeLessThan(a[i - 1]); expect(b[4]).toBeGreaterThan(a[4]); expect(b[4]).toBeLessThan(6); expect(B.rareza(0, 0, 3)).toBe(3); expect(B.rareza(1, 0)).toBe(4); expect(B.rareza(-5)).toBe(0);
  });
  it('cuanto más raro, más vale; un legendario nunca viene pelado', () => {
    const media = [0, 1, 2, 3, 4].map((q) => { const R = dado(q + 9); let e = 0; for (let i = 0; i < 400; i++) { const c = B.contenido(q, R); e += c.euros; expect(c.arma || c.objeto || q < 4).toBeTruthy(); if (c.objeto) expect(B.parte(c.objeto.join(''))).not.toBeNull(); } return e / 400; }); for (let i = 1; i < 5; i++) expect(media[i]).toBeGreaterThan(media[i - 1]);
  });
  it('tres puestos como mucho, uno de cada tipo, y lo que sale vuelve al arcón', () => {
    const E = B.sana({ al: ['zurron1', 'zurron3', 'peto0', 'cinto2', 'polvora4'] }); B.equipa(E, 'zurron1'); expect(B.equipa(E, 'zurron3')).toBe('zurron1'); B.equipa(E, 'peto0'); B.equipa(E, 'cinto2'); expect(B.equipa(E, 'polvora4')).toBe('peto0'); expect(E.on).toEqual(['zurron3', 'cinto2', 'polvora4']); expect(E.al).toEqual(['zurron1', 'peto0']); expect(B.puesto(E)).toEqual({ zurron: 105, cinto: 50, polvora: 28 }); expect(B.equipa(E, 'nada9')).toBeNull();
  });
  it('una partida rota no rompe el botín', () => {
    for (const v of [null, 4, 'x', { al: 'no', on: ['zurron9', 'peto1', 'peto2'], ar: { fusil: 99, pistola: 2 }, ab: [1, 'ok'] }]) { const E = B.sana(v); expect(E.on.length).toBeLessThanOrEqual(3); expect(E.ar.fusil).toBeUndefined(); } expect(B.sana({ on: ['peto1', 'peto2'] }).on).toEqual(['peto1']); expect(B.azar(1, 2, 3)).toBe(B.azar(1, 2, 3)); expect(B.parte('constructor1')).toBeNull();
  });
  it('cada objeto y cada calidad mejoran a la anterior', () => { for (const k of Object.keys(B.OBJETOS)) for (let i = 1; i < 5; i++) expect(B.OBJETOS[k][2][i]).toBeGreaterThan(B.OBJETOS[k][2][i - 1]); for (let i = 1; i < 5; i++) expect(B.PEGA[i]).toBeGreaterThan(B.PEGA[i - 1]); });
});
