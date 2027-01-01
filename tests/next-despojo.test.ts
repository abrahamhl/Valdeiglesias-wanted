import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de JavaScript sin tipos
import { RECAMBIOS, clase, deja } from '../next/despojo.js';
// @ts-expect-error módulo de JavaScript sin tipos
import { DIBUJOS } from '../next/icono.js';

describe('lo que suelta cada coche', () => {
  it('cada modelo es de su clase', () => { expect(clase({ nxF: { n: 'saba' } })).toBe('lujo'); expect(clase({ nxF: { n: 'conquer' } })).toBe('campo'); expect(clase({ bike: 'cross' })).toBe('moto'); expect(clase({ police: true, nxF: { n: 'conquer' } })).toBe('policia'); expect(clase({ vk: 'van' })).toBe('carga'); expect(clase({})).toBe('util'); });
  it('uno caro deja más valor que un utilitario, y cada clase su recambio', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const vale = (k: string) => deja(k, .5).reduce((a: number, [q, n]: any) => a + (q === 'euros' ? n : (RECAMBIOS[q]?.[2] ?? 0) * n), 0);
    expect(vale('lujo')).toBeGreaterThan(vale('deporte')); expect(vale('deporte')).toBeGreaterThan(vale('util') * 3);
    const L = ['util', 'campo', 'carga', 'deporte', 'lujo', 'moto', 'policia'].map((k) => deja(k, 0).find(([q]: [string]) => RECAMBIOS[q])[0]); expect(new Set(L).size).toBe(7);
  });
  it('todo lo que cae tiene dibujo de 12 por 12', () => { for (const k of [...Object.keys(RECAMBIOS), 'euros', 'balas', 'hierro', 'cuero', 'gasolina', 'pistola', 'taser', 'porra']) { const F = DIBUJOS[k].split('|'); expect(F.length).toBe(12); for (const f of F) expect(f.length).toBe(12); } });
});
