// Guerra de los pueblos, fincas de la sala y sucesos: las cuentas que no necesitan navegador.
import { describe, expect, it } from 'vitest';

(globalThis as unknown as { window: unknown }).window ??= {};
describe('pueblos, fincas de amigos y sucesos', async () => {
  // @ts-expect-error módulo de JavaScript sin tipos
  const C = await import('../next/conquista.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const V = await import('../next/vecinos.js');
  // @ts-expect-error módulo de JavaScript sin tipos
  const S = await import('../next/sucesos.js');

  it('lo que llega de la sala se limpia', () => {
    expect(C.lee({ p: 'pelayos', o: '3stf' })).toEqual({ p: 'pelayos', o: '3stf' });
    for (const o of ['4', '1fs', '1<b>', 3, null]) expect(C.lee({ p: 'cadalso', o }).o).toBe('0');
    expect(C.lee({ p: 'toledo', o: '1' }).p).toBe('sanmartin'); expect(C.lee(null)).toEqual({ p: 'sanmartin', o: '0' });
  });
  it('las obras se montan una vez, y las barricadas hasta tres', () => {
    let o = '0'; for (const k of ['b', 'f', 'b', 's', 'b', 't']) o = C.monta(o, k); expect(o).toBe('3stf'); expect(C.defensa(o)).toBe(7);
    expect(C.monta(o, 'b')).toBeNull(); expect(C.monta(o, 's')).toBeNull(); expect(C.monta('0', 'x')).toBeNull();
  });
  it('San Martín es más duro, pero cualquiera puede con él', () => {
    expect(C.asalto('sanmartin', '0').olas).toBeGreaterThan(C.asalto('pelayos', '0').olas);
    expect(C.asalto('sanmartin', '3stf').n(9)).toBe(8); expect(C.asalto('sanmartin', '3stf', true).n(9)).toBe(6);
    expect(C.aguanta('3stf', 'pelayos', .6)).toBe(true); expect(C.aguanta('0', 'pelayos', .6)).toBe(false); expect(C.ingresos(['0', '1sf'])).toBe(340);
  });
  it('una finca va y vuelve igual, y lo raro no entra', () => {
    const f = { casa: 1, suelo: 0, cosas: [{ t: 'bancal', x: 3.5, z: -4, r: 1, p: 'maria', h: 10 }, { t: 'sofa', x: -2, z: 2, r: 0 }] }, t = V.empaqueta(f, 14), v = V.desempaqueta(t, 100);
    expect(v.casa).toBe(1); expect(v.cosas.map((c: { t: string }) => c.t)).toEqual(['bancal', 'sofa']); expect(v.cosas[0]).toMatchObject({ x: 3.5, z: -4, r: 1, p: 'maria', h: 96 });
    for (const m of ['', '1.0|<img>', '1.0|' + '1,'.repeat(4000), null, 7]) expect(V.desempaqueta(m)).toBeNull();
    expect(V.desempaqueta('1.0|999,0,0,0')?.cosas).toEqual([]);
  });
  it('una plantación pide más seguridad que una casa en el campo', () => {
    expect(V.recomienda({ casa: 0, cosas: [{ t: 'bancal', p: 'maria' }] })).toBe(3); expect(V.recomienda({ casa: 1, cosas: [] })).toBe(1); expect(V.recomienda({ casa: 0, cosas: [] })).toBe(0);
    for (const t of ['piscina', 'sofa', 'nada']) { const d = V.destrozo(t); expect(d.arreglo).toBeLessThanOrEqual(900); expect(d.botin).toBeLessThanOrEqual(d.arreglo); }
  });
  it('los sucesos no se repiten seguidos y en el campo hay más', () => {
    for (const a of [0, .4, .99]) expect(S.elige(['a', 'b', 'c'], 'b', a)).not.toBe('b'); expect(S.elige(['a'], 'a', .5)).toBe('a'); expect(S.elige([], '', .5)).toBeNull();
    expect(S.PAUSA.campo[0]).toBeLessThan(S.PAUSA.pueblo[0]); expect(S.enCampo(-80, 60)).toBe(false); expect(S.enCampo(1500, 0)).toBe(true);
  });
});
