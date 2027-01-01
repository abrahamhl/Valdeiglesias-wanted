import { describe, expect, it } from 'vitest';
// @ts-expect-error los módulos de Next son JavaScript sin tipos
import { FACIL, PASOS, despierta, migas, perdona } from '../next/facil.js';
// @ts-expect-error los módulos de Next son JavaScript sin tipos
import { muda } from '../next/ultimo.js';
// @ts-expect-error los módulos de Next son JavaScript sin tipos
import { IMAN, vuelo } from '../next/suelto.js';

describe('pantalla sencilla', () => {
  it('ningún botón pisa a otro, caben en un móvil pequeño y todos se aciertan con el pulgar', () => {
    const L = Object.entries(FACIL) as [string, number[]][];
    for (const [a, [x, y, w]] of L) { expect(w, a).toBeGreaterThanOrEqual(48); expect(x + w / 2, a).toBeLessThan(260); expect(y + w / 2, a).toBeLessThan(200); for (const [b, [x2, y2, w2]] of L) if (a < b) expect(Math.hypot(x - x2, y - y2), `${a} y ${b}`).toBeGreaterThan((w + w2) / 2); }
  });
  it('saltar es el botón grande y disparar queda aparte', () => { for (const [k, v] of Object.entries(FACIL) as [string, number[]][]) if (k !== 'bJump') expect(FACIL.bJump[2]).toBeGreaterThan(v[2] * 1.3); });
  it('se aprende de uno en uno, con texto para el móvil y para el ordenador', () => { expect(PASOS.map((q: string[]) => q[0])).toEqual(['anda', 'mira', 'salta', 'coche', 'conduce']); for (const q of PASOS) { expect(q[1].length).toBeLessThan(75); expect(q[2].length).toBeGreaterThan(5); } });
});

describe('reaparecer', () => {
  const L = [{ id: 'salud', x: -180, z: -240 }, { id: 'mansion', x: 490, z: 1690 }];
  it('en el sitio de confianza más cercano', () => { expect(despierta(0, 0, L).id).toBe('salud'); expect(despierta(500, 1500, L).id).toBe('mansion'); });
  it('si todo queda lejos, no te manda a la otra punta del mapa', () => { expect(despierta(5200, -140, L)).toBeNull(); });
});

describe('flechas del suelo', () => {
  it('van cada pocos metros, siguen las esquinas y no se pasan del destino', () => {
    const L = migas([{ x: 0, z: 0 }, { x: 0, z: 10 }, { x: 10, z: 10 }], 2, 3, 20); expect(L[0]).toEqual([0, 2, 0]); expect(L.length).toBe(7);
    for (let i = 1; i < L.length; i++) expect(Math.abs(L[i][0] - L[i - 1][0]) + Math.abs(L[i][1] - L[i - 1][1])).toBeCloseTo(3); expect(L[6][2]).toBeCloseTo(Math.PI / 2); expect(L[6][0]).toBeLessThanOrEqual(10);
  });
  it('sin camino, sin flechas', () => { expect(migas(null, 1, 2, 5)).toEqual([]); expect(migas([{ x: 1, z: 1 }], 1, 2, 5)).toEqual([]); });
});

describe('la casa, cerca del pueblo', () => {
  it('quien guardó junto a la mansión vieja aparece junto a la nueva, y los demás donde estaban', () => { expect(muda({ x: 450, z: 1698, yaw: 1 })).toEqual({ x: 220, z: 488, yaw: 1 }); expect(muda({ x: 0, z: 0, yaw: 0 })).toEqual({ x: 0, z: 0, yaw: 0 }); expect(muda(null)).toBeNull(); });
});

describe('el botín viene hacia ti', () => {
  it('de cerca, no desde la otra acera', () => { expect(IMAN.pie).toBeGreaterThan(2.5); expect(IMAN.coche).toBeLessThan(6); });
  it('sale de donde está, hace un arco y acaba en la mano sin dar marcha atrás', () => { expect(vuelo(0)).toEqual([0, 0]); const [a, s] = vuelo(1); expect(a).toBeCloseTo(1); expect(s).toBeCloseTo(0); expect(vuelo(.5)[1]).toBeGreaterThan(.5); for (let u = 0, q = -1; u <= 1; u += .05) { const v = vuelo(u)[0]; expect(v).toBeGreaterThan(q); q = v; } });
  it('al empezar se perdona parte del daño y luego ya no', () => { expect([0, 2, 3, 4, 5, 20].map(perdona)).toEqual([.5, .5, .33, .33, 0, 0]); });
});
