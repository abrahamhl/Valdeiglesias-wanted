import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos del juego sin tipos
import { ancho, culpables, dicho, enigma } from '../next/vagon.js';
// @ts-expect-error módulos del juego sin tipos
import { PARADAS, creaVia, sDe } from '../next/via.js';

describe('el tren por dentro', () => {
  it('se anda por el pasillo, se sale por las puntas y no se atraviesan los bancos', () => { const LV = 15.2; expect(ancho(LV, LV)).toBeLessThan(.5); expect(ancho(LV + 6, LV)).toBeGreaterThan(.9); expect(ancho(LV * 1.5, LV)).toBeLessThan(.5); });
  it('el maletín siempre tiene una sola respuesta', () => { const V = new Set(); for (let i = 0; i < 400; i++) { const e = enigma(); expect(culpables(e.L)).toEqual([e.c]); V.add(e.c); for (const q of e.L) expect(dicho(q).length).toBeGreaterThan(20); } expect(V.size).toBe(4); expect(culpables(enigma(() => 0).L)).toEqual([enigma(() => 0).c]); });
  it('las paradas van en orden y todas están en la vía', () => { const V = creaVia(() => 0), s = PARADAS.map((q: number[]) => sDe(V, q[2], q[3])); s.forEach((q: { s: number; d: number }, i: number) => { expect(q.d).toBeLessThan(4); if (i) expect(q.s).toBeGreaterThan(s[i - 1].s + 300); }); });
});
