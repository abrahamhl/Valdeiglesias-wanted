import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as L from '../next/leyendas.js';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as Y from '../next/yermo.js';
// @ts-expect-error módulo de la capa Next, sin tipos
import * as B from '../next/batalla.js';

describe('historias de la comarca', () => {
  it('cada parte dice si es documentada, leyenda o del juego, y cabe en un diálogo', () => {
    for (const k of L.CLAVES) { const [id, n, P] = L.HISTORIAS[k]; expect(id).toBeTruthy(); expect(n).toBeTruthy(); expect(P.length).toBeGreaterThan(0); for (const [t, tx] of P) { expect(L.TIPO[t]).toBeTruthy(); expect(tx.length).toBeGreaterThan(30); expect(tx.length).toBeLessThan(420); } }
  });
  it('tomar en peso: siempre se puede acertar, y cada tirón cuesta más', () => {
    let antes = 1; for (let n = 0; n < L.PESO; n++) { let si = 0; for (let i = 0; i < 4000; i++) si += L.acierta(i * .01, n) ? 1 : 0; const u = si / 4000; expect(u).toBeGreaterThan(.08); expect(u).toBeLessThan(antes); antes = u; }
  });
  it('las cabras huyen juntas: empujándolas por detrás llegan las ocho, y si las dejas en paz se paran', () => {
    const M = [78, -6], R: { x: number; z: number; vx: number; vz: number; a: number; f: number }[] = []; for (let i = 0; i < 8; i++) R.push({ x: -2 + (i % 4) * 2.2, z: 14 + (i >> 2) * 2.4, vx: 0, vz: 0, a: 0, f: i }); const P = { x: -10, z: 20 }; let t = 0, cerca = 0;
    for (; t < 60 && cerca < 8; t += .05) { const cx = R.reduce((a, q) => a + q.x / 8, 0), cz = R.reduce((a, q) => a + q.z / 8, 0), d = Math.hypot(cx - M[0], cz - M[1]) || 1, X = cx + (cx - M[0]) / d * 5, Z = cz + (cz - M[1]) / d * 5, e = Math.hypot(X - P.x, Z - P.z) || 1, s = Math.min(.25, e); P.x += (X - P.x) / e * s; P.z += (Z - P.z) / e * s; for (const o of R) L.cabra(o, R, P, .05); cerca = R.filter((q) => Math.hypot(q.x - M[0], q.z - M[1]) < 12).length; }
    expect(cerca).toBe(8); for (let i = 0; i < 200; i++) for (const o of R) L.cabra(o, R, { x: 1e6, z: 0 }, .05); for (const o of R) expect(Math.hypot(o.vx, o.vz)).toBeLessThan(1.2);
  });
  it('la laguna sale del relieve de verdad y queda cerrada', () => {
    const b = readFileSync('next/comarca/gredos.bin'), C = L.prepara(L.leeCirco(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))); expect(C.nx * C.nz).toBe(C.h.length); let agua = 0, hondo = 0; for (let j = L.LAGO.j0; j <= L.LAGO.j1; j++) for (let i = L.LAGO.i0; i <= L.LAGO.i1; i++) { const h = C.h[j * C.nx + i]; if (h < L.AGUA) { agua++; hondo = Math.max(hondo, L.AGUA - h); } } expect(agua).toBeGreaterThan(80); expect(hondo).toBeLessThan(8); for (let i = L.LAGO.i0; i <= L.LAGO.i1; i++) expect(C.h[(L.LAGO.j0 - 1) * C.nx + i]).toBeGreaterThan(L.AGUA);
  });
});
describe('coches de clan', () => {
  it('blindar aguanta más y corre menos; el ariete rompe más', () => {
    expect(Y.coraza(null)).toBe(1); expect(Y.ariete({})).toBe(1); for (let n = 1; n < 4; n++) { expect(Y.coraza({ blin: n })).toBeGreaterThan(Y.coraza({ blin: n - 1 })); expect(Y.lastre({ blin: n }).acc).toBeLessThan(Y.lastre({ blin: n - 1 }).acc); expect(Y.ariete({ arie: n })).toBeGreaterThan(Y.ariete({ arie: n - 1 })); } expect(Y.lastre({ blin: 3, arie: 3, jaula: 2 }).acc).toBeGreaterThan(.75);
  });
});
describe('Último en pie: escenarios', () => {
  it('la misma semilla da el mismo sitio en todos los móviles, y salen los dos', () => {
    const n: Record<string, number> = {}; for (let s = 1; s < 400; s++) { const e = B.escenario(s); expect(B.escenario(s)).toBe(e); n[e.id] = (n[e.id] ?? 0) + 1; } expect(n.pueblo).toBeGreaterThan(n.guisando!); expect(n.guisando).toBeGreaterThan(60);
  });
});
