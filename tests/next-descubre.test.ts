import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo sin tipos
const D = await import('../next/descubre.js');
describe('la campaña manda', () => {
  it('ofrece menos mientras quede historia y nunca más que antes', () => {
    const antes = D.ritmoOfertas(0, 17, true);
    for (const cap of [0, 1, 4, 16]) { const q = D.ritmoOfertas(cap, 17, false); expect(q.curros).toBeLessThanOrEqual(2); expect(q.llamada[0]).toBeGreaterThan(3 * antes.llamada[0]); }
    expect(D.ritmoOfertas(0, 17, false).curros).toBe(0); expect(D.ritmoOfertas(17, 17, false).curros).toBe(4);
  });
  it('enseña un sitio por capítulo, una sola vez y sin atrasos', () => {
    expect(D.toca(0, undefined)).toBe(-1); expect(D.toca(1, undefined)).toBe(0); expect(D.toca(1, 1)).toBe(-1); expect(D.toca(2, 1)).toBe(1);
    expect(D.toca(9, undefined)).toBe(8); expect(D.toca(99, 3)).toBe(-1); expect(new Set(D.VITRINA.map((q: string[]) => q[0])).size).toBe(D.VITRINA.length);
  });
});
