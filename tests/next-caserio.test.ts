import { describe, it, expect } from 'vitest';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as V from '../next/vivienda.js';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as F from '../next/fortin.js';

type P = { t: string; m: number; x: number; z: number; n: number; d: number; v: number };
describe('casas del mapa hechas con piezas', () => {
  it('todas las medidas dan una casa que se sostiene, con puerta y sin dos piezas en el mismo sitio', () => {
    for (let w = 2; w < 8; w++) for (let f = 2; f < 8; f++) for (const fl of [1, 2]) {
      if (w * f > 24) continue; const L: P[] = V.casa(w, f, fl, w * 31 + f); expect(new Set(L.map(F.hueco)).size).toBe(L.length); expect(F.sueltas(L)).toEqual([]); expect(L.filter((q) => q.t === 'p').length).toBe(1); expect(L.length).toBeLessThan(200);
      expect(L.filter((q) => q.t === 'r').length).toBe(fl - 1); expect(JSON.stringify(V.casa(w, f, fl, w * 31 + f))).toBe(JSON.stringify(L));
    }
  });
  it('la planta medida se respeta: centro, giro y tamaño', () => {
    const a = .4, c = Math.cos(a), s = Math.sin(a), P = [[-6, -4.5], [6, -4.5], [6, 4.5], [-6, 4.5]].map(([x, z]) => [100 + x * c - z * s, 50 + x * s + z * c]), r = V.desdePlanta(P, 2);
    expect([r.w * r.f, r.fl]).toEqual([12, 2]); expect(r.x).toBeCloseTo(100, 3); expect(r.z).toBeCloseTo(50, 3); expect(Math.abs(Math.sin(2 * (r.yaw + a)))).toBeLessThan(1e-6);
    expect(V.desdePlanta([[0, 0], [2, 0], [2, 2], [0, 2]])).toBeNull(); expect(V.desdePlanta([[0, 0], [90, 0], [90, 60], [0, 60]])).toBeNull();
  });
  it('lo que cambias se guarda y vuelve igual: quitar, dañar y añadir', () => {
    const B: P[] = V.casa(4, 3, 2, 5); expect(V.cambios(B, B)).toBe(''); const muro = B.find((q) => q.t === 'm' && q.n === 1)!; let L = B.filter((q) => q !== muro).map((q) => ({ ...q })); L[3].v = .5; L.push({ t: 'j', m: 0, x: 1, z: 4, n: 0, d: 0, v: 1 });
    L = L.filter((q) => !F.sueltas(L).includes(q)); const t = V.cambios(B, L); expect(t.length).toBeLessThan(80); const R: P[] = V.aplica(B, t); expect(R.map(F.hueco).sort()).toEqual(L.map(F.hueco).sort()); expect(R.find((q) => F.hueco(q) === F.hueco(L[3]))!.v).toBeCloseTo(5 / 9, 5); expect(V.cambios(B, R)).toBe(t); expect(V.entera(B, R)).toBeLessThan(100);
    const nada = V.cambios(B, []); expect(V.aplica(B, nada)).toEqual([]); expect(nada.length).toBeLessThanOrEqual(V.LARGO);
  });
  it('un texto manipulado no rompe nada ni deja piezas en el aire', () => {
    const B: P[] = V.casa(3, 2, 1, 1); for (const t of [null, 7, 'zz.zz~~', '~~m9,0,0,0,0,9', '~~m0,99,0,0,0,9', '~~m0,5,5,3,0,9', 'x'.repeat(5000), '~a:0~', '~~;;;', '~~constructor0,0,0,0,0,9']) { const R = V.aplica(B, t); expect(F.sueltas(R)).toEqual([]); expect(R.length).toBe(B.length); }
  });
  it('el encalado se paga con piedra y viaja a la sala como los demás', () => {
    expect(F.coste('m', 3)).toEqual({ piedra: 10 }); const q = { t: 'm', m: 3, x: 0, z: 0, n: 0, d: 0, v: 1 }; expect(F.vidaDe(q)).toBe(240); expect(F.desempaqueta(F.empaqueta([{ x: 0, z: 0, y: 0, yaw: 0, L: [q] }]))[0].L[0].m).toBe(3);
  });
});
