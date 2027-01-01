import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
// @ts-expect-error módulos de Next en JavaScript
import { LISTA, elige } from '../next/consejos.js';

const calma = { estrellas: 0, coche: false, chapa: 100, vida: 100, nada: false, todo: false, monte: false, via: 1e9, cofre: 1e9, material: 0, obra: false, noche: 0, dinero: 0, rato: 0, amigos: 5 };

describe('consejos durante el juego', () => {
  it('callan si no pasa nada', () => expect(elige(calma, {})).toBeNull());
  it('hablan de lo que te pasa, y una sola vez', () => {
    const e = { ...calma, estrellas: 1, cofre: 20 };
    expect(elige(e, {})?.[0]).toBe('alto');
    expect(elige(e, { alto: 1 })?.[0]).toBe('cofre');
    expect(elige(e, { alto: 1, cofre: 1 })).toBeNull();
  });
  it('no hay claves repetidas', () => expect(new Set(LISTA.map((q: unknown[]) => q[0])).size).toBe(LISTA.length));
});

it('la pantalla de carga tiene todas sus láminas', () => {
  const s = readFileSync('next/carga.js', 'utf8'), L = [...s.matchAll(/\['(\w+)', '(\w*)', '[^']+'\]/g)];
  expect(L.length).toBeGreaterThan(9);
  for (const [, f, r] of L) for (const n of [f, r]) if (n) expect(existsSync(`next/carga/${n}.webp`), n).toBe(true);
});
