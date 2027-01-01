import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos del juego sin tipos
import { RECUERDA, SALUDO, hilos, mete } from '../next/mensajes.js';

describe('mensajes', () => {
  it('el buzón no crece sin fin ni repite', () => { const L: { de: string; t: string }[] = []; expect(mete(L, { de: 'a', t: 'x' })).toBe(true); expect(mete(L, { de: 'a', t: 'x' })).toBe(false); for (let i = 0; i < 90; i++) mete(L, { de: 'b', t: 'm' + i }, 40); expect(L.length).toBe(40); expect(L[39].t).toBe('m89'); });
  it('junta por persona, lo último arriba, y cuenta lo no leído', () => { const H = hilos([{ de: 'a', t: '1', v: 1 }, { de: 'b', t: '2' }, { de: 'a', t: '3' }]); expect(H.map((h: { de: string; sin: number }) => [h.de, h.sin])).toEqual([['a', 1], ['b', 1]]); });
  it('nadie mete prisa ni habla mal', () => { for (const t of [...RECUERDA, ...Object.values(SALUDO as Record<string, string[]>).map((s) => s[1])]) { expect(t).not.toMatch(/o qué\?|ya mismo|joder|negro/i); expect(t.length).toBeLessThan(190); } });
});
