import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo del juego sin tipos
import * as F from '../next/fortin.js';

const q = (t: string, x: number, z: number, n = 0, d = 0, m = 0) => ({ t, m, x, z, n, d, v: 1 });
describe('bases de guerrilla', () => {
  it('lo que se queda en el aire se cae, y lo que se apoya no', () => {
    const torre = [q('m', 0, 0), q('m', 0, 0, 1), q('s', 0, 0, 2)];
    expect(F.sueltas(torre)).toEqual([]);
    expect(F.sueltas(torre.slice(1))).toHaveLength(2);
    expect(F.sueltas([q('r', 0, 0, 0, 0), q('s', 0, 1, 1)])).toEqual([]);
    expect(F.sueltas([q('r', 0, 0, 0, 2), q('s', 0, 1, 1)])).toHaveLength(1);
  });
  it('no deja poner dos cosas en el mismo sitio ni construir en el aire', () => {
    const L = [q('m', 0, 0)];
    expect(F.estorba(L, F.ajusta(q('m', 0, 1, 0, 2)))).toBe('Ahí ya hay algo');
    expect(F.estorba(L, q('s', 5, 5, 2))).toBe('No se sujeta en nada');
    expect(F.estorba(L, q('z', 0, 0, 1))).toBeTruthy();
    expect(F.estorba(L, q('m', 0, 0, 1))).toBeNull();
  });
  it('una base va y vuelve igual, y un texto malo no cuela nada', () => {
    const B = [{ x: 12.3, z: -45.6, yaw: 1.234, y: 7.8, L: [q('m', 0, 0, 0, 1, 2), q('a', -3, 2)] }];
    expect(F.desempaqueta(F.empaqueta(B))).toEqual(B);
    for (const t of [null, '', 'x', '1,2,3|m0', '1,2,3,4|m9,0,0,0,0,9', '1,2,3,4|constructor', '1,2,3,4|m0,999,0,0,0,9', 'a'.repeat(9000)]) expect(F.desempaqueta(t)).toEqual([]);
    const mucho = [{ x: 0, z: 0, yaw: 0, y: 0, L: Array.from({ length: 300 }, (_, i) => q('m', (i % 20) - 10, (i / 20 | 0) - 7)) }];
    expect(F.desempaqueta(F.empaqueta(mucho).slice(0, 6900))[0].L.length).toBeLessThanOrEqual(F.TOPE_PIEZAS);
  });
  it('la base más grande cabe en la sala', () => {
    const L = Array.from({ length: F.TOPE_PIEZAS }, (_, i) => q('m', -20 + (i % 20), -20 + (i / 20 | 0), 3, 1, 2));
    expect(F.empaqueta([{ x: -9999, z: -9999, yaw: 6.283, y: 999, L }]).length).toBeLessThan(6000);
  });
  it('los daños van y vuelven y no aceptan basura', () => {
    expect([...F.leeDanos(F.pegaDanos(new Map([[3, 40.4], [12, 500]])))]).toEqual([[3, 40], [12, 500]]);
    expect(F.leeDanos('x:1,-1:5,3:9999999').size).toBe(0);
    expect(F.pegaDanos(new Map(Array.from({ length: 400 }, (_, i) => [i, 9999]))).length).toBeLessThanOrEqual(1400);
  });
  it('ni la mochila ni el botín crean material de la nada', () => {
    const a = { madera: 140 }, sobra = F.mete(a, { madera: 30, hierro: 5 }, F.MOCHILA);
    expect(F.suma(a)).toBe(150); expect(F.suma(a) + F.suma(sobra)).toBe(175);
    const b = F.botin({ madera: 101, hierro: 3 }); expect(b.madera).toBe(50); expect(F.botin({ madera: 100 }, true).madera).toBe(75);
    for (const [c, v] of Object.values(F.TRATO) as number[][]) expect(c).toBeGreaterThan(v);
  });
  it('esconderse sirve: con camuflaje te encuentran menos', () => {
    const b = { L: [q('a', 0, 0)] }, c = { L: [q('a', 0, 0), q('c', 0, 0)] };
    expect(F.riesgo(b, 20)).toBe(0); expect(F.riesgo(c, 600)).toBeLessThan(F.riesgo(b, 600)); expect(F.riesgo(b, 900)).toBeLessThanOrEqual(.7);
  });
  it('las vetas del campo salen siempre en el mismo sitio', () => { expect(F.veta(3, -7)).toEqual(F.veta(3, -7)); let n = 0; for (let i = 0; i < 20; i++) for (let j = 0; j < 20; j++) if (F.veta(i, j)) n++; expect(n).toBeGreaterThan(150); });
});

// @ts-expect-error módulo del juego sin tipos
import * as C from '../next/clanes.js';
describe('golpes entre bases de la sala', () => {
  const B = [{ x: 0, z: 0, y: 0, yaw: 0, L: [q('m', 0, 0), q('a', 0, 0)] }, { x: 90, z: 0, y: 0, yaw: 0, L: [q('m', 1, 1)] }];
  it('cada número de pieza cae en su base, aunque después cambien', () => {
    const I = C.indice(B), a = B[0].L[1]; expect(C.pieza(I, 2)?.[0]).toBe(B[1]); expect(C.pieza(I, 3)).toBeNull(); B[0].L.unshift(q('m', 5, 5)); expect(C.pieza(I, 1)?.[1]).toBe(a); B[0].L.shift();
  });
  it('lo publicado en otra sesión se reconoce por su sitio', () => { const I = C.casa(F.empaqueta(B), [B[1], { ...B[0], L: [B[0].L[1]] }]); expect(I[0].L).toEqual([null, B[0].L[1]]); expect(I[1].b).toBe(B[1]); });
  it('solo cuenta el daño que no se había aplicado ya', () => { expect([...C.nuevos(new Map([[0, 5]]), new Map([[0, 8], [1, 2]]))]).toEqual([[0, 3], [1, 2]]); });
  it('la versión cambia si cambia lo publicado', () => { expect(C.huella('a')).toBe(C.huella('a')); expect(C.huella('a')).not.toBe(C.huella('b')); });
});
