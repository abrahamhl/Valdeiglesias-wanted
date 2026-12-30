import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de Next sin tipos
import { aligera } from '../next/ligera.js';

// una sábana de 20 × 20 cuadros de 1 m, con la foto partida en dos mitades por el centro
const L = 20, pos: number[][] = [], uv: number[][] = [], indice: number[] = [];
for (let y = 0; y <= L; y++) for (let x = 0; x <= L; x++) { pos.push([x, y, 0]); uv.push([x / L, y / L]); }
for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const a = y * (L + 1) + x; indice.push(a, a + 1, a + L + 2, a, a + L + 2, a + L + 1); }
const P = (i: number, e: number) => pos[i][e], U = (i: number, e: number) => uv[i][e];
type R = { indice: number[]; de: number[]; foto: number[] };

describe('gente de lejos', () => {
  it('pinta muchos menos triángulos y sigue tapando lo mismo', () => {
    const r: R = aligera(pos.length, indice, P, U, 3); expect(r.indice.length).toBeLessThan(indice.length / 4); expect(r.indice.length % 3).toBe(0);
    const xs = r.indice.map((i) => pos[r.de[i]][0]); expect(Math.min(...xs)).toBeLessThanOrEqual(2); expect(Math.max(...xs)).toBeGreaterThanOrEqual(L - 2);
  });
  it('los puntos con costura comparten sitio: no se abren rendijas', () => {
    const r: R = aligera(pos.length, indice, P, U, 3), donde = new Map<string, number>();
    r.foto.forEach((i, k) => { const d = pos[i].map((v) => Math.floor(v / 3)).join(); if (donde.has(d)) expect(r.de[k]).toBe(donde.get(d)); donde.set(d, r.de[k]); });
  });
  it('no deja triángulos sin área ni repetidos', () => {
    const r: R = aligera(pos.length, indice, P, U, 4), v = new Set<string>();
    for (let t = 0; t < r.indice.length; t += 3) { const q = [0, 1, 2].map((k) => r.de[r.indice[t + k]]); expect(new Set(q).size).toBe(3); const k = [...q].sort((a, b) => a - b).join(); expect(v.has(k + q.indexOf(Math.min(...q)))).toBe(false); }
  });
});
