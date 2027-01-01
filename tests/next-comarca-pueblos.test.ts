import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo en JavaScript sin tipos
import { GENERO, PUEBLOS, cabe, plazo, precio, rompe } from '../next/pueblos.js';

type Pueblo = [string, number, number, number, string, string, string];
const P = PUEBLOS as Record<string, Pueblo>;

describe('pueblos de al lado', () => {
  it('caben dentro de lo que se puede pisar y no se tocan entre ellos', () => {
    const L = Object.values(P);
    for (const [, x, z] of L) {
      expect(x).toBeGreaterThan(-5100);
      expect(x).toBeLessThan(8800);
      expect(z).toBeGreaterThan(x < -1790 ? -2500 : -6400);
      expect(z).toBeLessThan(2560);
    }
    for (const a of L) for (const b of L) if (a !== b) expect(Math.hypot(a[1] - b[1], a[2] - b[2])).toBeGreaterThan(200);
  });
  it('cada uno vende lo suyo y cuenta dos cosas', () => {
    expect(new Set(Object.values(P).map((p) => p[4])).size).toBe(4);
    for (const p of Object.values(P)) {
      expect(GENERO[p[4]]).toBeTruthy();
      expect(p[5].length).toBeGreaterThan(20);
      expect(p[6].length).toBeGreaterThan(20);
    }
  });
  it('llevarlo lejos se paga mejor y el precio cambia con el día', () => {
    for (const k of Object.keys(GENERO)) expect(precio(k, 'navas', 3, 11)).toBeGreaterThan(precio(k, 'navas', 3, 2));
    expect(new Set([1, 2, 3, 4, 5, 6].map((d) => precio('vidrio', 'navas', d, 8))).size).toBeGreaterThan(2);
  });
  it('el cristal se rompe con los golpes y las castañas no', () => {
    expect(rompe('vidrio', 12, 20)).toBeLessThan(12);
    expect(rompe('vidrio', 12, 90)).toBe(0);
    expect(rompe('castana', 12, 90)).toBe(12);
  });
  it('cabe más cuanto más grande es el vehículo', () => {
    const v = [null, { bici: true, bike: true }, { bike: true }, { vk: 'civil' }, { vk: 'furgo' }].map((c) => cabe(c));
    expect(v).toEqual([...v].sort((a, b) => a - b));
  });
  it('la contrarreloj da más tiempo cuanto más lejos', () => {
    expect(plazo(5000)).toBeGreaterThan(plazo(1500));
  });
});
