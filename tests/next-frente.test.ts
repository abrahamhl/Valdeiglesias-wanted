// La guerra de barrios: cómo deciden, cómo se toma un barrio y los avisos que viajan por la sala.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => { (globalThis as unknown as { window: unknown }).window ??= globalThis; });
describe('guerra de barrios', async () => {
  // @ts-expect-error módulo de JavaScript sin tipos
  const F = await import('../next/frente.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const T = await import('../next/tropa.js');
  const B = [['castillo', 'El Castillo'], ['cristo', 'El Cristo']], medio = () => .5;

  it('van a por lo flojo y aprenden de los fallos', () => {
    const L = [{ id: 'a', def: 0, renta: 100, lejos: 100, suyos: 0 }, { id: 'b', def: 6, renta: 100, lejos: 100, suyos: 0 }];
    expect(F.objetivo(L, {}, medio).id).toBe('a'); expect(F.objetivo(L, { a: { n: 3 } }, medio).id).toBe('b');
    expect(F.tactica(0)).toBe('frente'); expect(F.tactica(3)).toBe('pinza'); expect(F.tactica(6)).toBe('zapa'); expect(F.tactica(0, { frente: 1 })).toBe('pinza');
    expect(F.fuerza(5, 9, true)).toBe(7); expect(F.fuerza(3, 0, false)).toBe(6);
  });
  const lucha = (n: number, o: string, ay = 0) => { const X = { n, m: F.milicia(o), p: 0 }; for (let t = 1; t < 900; t++) { F.sola(X, o, 1, ay); if (F.huyen(X.n, n)) return ['aguanta', t]; if (X.p >= 100) return ['cae', t]; } return ['nada', 900]; };
  it('sin nadie delante cae lo que no está defendido, con tiempo de llegar', () => {
    const [q, t] = lucha(7, '0'); expect(q).toBe('cae'); expect(t).toBeGreaterThan(60); expect(t).toBeLessThan(240);
    expect(lucha(7, '3stf')[0]).toBe('aguanta'); expect(lucha(6, '0', 6)[0]).toBe('aguanta');
  });
  it('si no queda nadie dentro, el barrio se recupera', () => { expect(F.pulso(0, 0)).toBeLessThan(0); expect(F.pulso(6, 1)).toBeGreaterThan(0); expect(F.pulso(2, 6)).toBeLessThan(0); });
  it('el aviso va y vuelve por la sala y cabe en un mensaje', () => {
    const t = F.parte('pelayos', 'El Castillo', 91.4); expect(t.length).toBeLessThanOrEqual(90); expect(F.leeParte(t, B)).toEqual({ k: 'ya', p: 'pelayos', b: 'castillo', t: 91 });
    expect(F.leeParte(F.cierre('El Cristo', true), B)).toEqual({ k: 'fin', b: 'cristo', si: true }); expect(F.leeParte(F.cierre('El Cristo', false), B)).toMatchObject({ si: false });
    for (const m of ['hola', 'ALERTA: Toledo va a por El Castillo. Llegan en 3 s', 'ALERTA: Pelayos va a por <b>. Llegan en 3 s', '']) expect(F.leeParte(m, B)).toBeNull();
  });
  it('el convoy sigue el camino', () => { const P = [{ x: 0, z: 0 }, { x: 0, z: 10 }, { x: 10, z: 10 }]; expect(F.largo(P)).toBe(20); expect(F.enCamino(P, 15)).toMatchObject({ x: 5, z: 10 }); expect(F.enCamino(P, 99)).toMatchObject({ x: 10, z: 10 }); });
  it('papeles, flanco y moral', () => {
    expect(T.papeles(6, 2)).toEqual(['d', 'd', 't', 'c', 'f', 't']); expect(T.papeles(2, 5)).toEqual(['d', 't']);
    const f = T.flanco(0, 0, 0, 5, 5, 10); expect(f.z).toBeLessThan(0); expect(f.x).toBeGreaterThan(0);
    expect(T.seRompen(1, 6, false)).toBe(true); expect(T.seRompen(2, 6, true)).toBe(false); expect(T.seRompen(5, 6, false)).toBe(false); expect(T.seRompen(0, 6)).toBe(false);
    expect(T.guarda(5, true)).toBe(-1); expect(T.guarda(20, true)).toBe(0); expect(T.guarda(20, false)).toBe(1);
  });
});
