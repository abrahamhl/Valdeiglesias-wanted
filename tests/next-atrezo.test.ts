import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de JavaScript
import { DECORADOS } from '../next/atrezo.js';
// @ts-expect-error módulo de JavaScript
import { MUEBLES } from '../next/atrezo-datos.js';

describe('decorados de misiones, sucesos y guerrilla', () => {
  const L = Object.entries(DECORADOS as Record<string, [string, number, number, number, number, number][]>);
  it('todas las piezas existen en el archivo de Blender', () => { for (const [n, P] of L) for (const [k] of P) expect(MUEBLES[k], `${n}: ${k}`).toBeTruthy(); });
  it('nada se planta en el corro ni en la lumbre', () => { for (const [n, P] of L) for (const [k, x, z, , r] of P) expect(Math.hypot(x, z) - r, `${n}: ${k}`).toBeGreaterThan(2.6); });
  it('están las piezas sueltas que usan cofres, bases y cajones', () => { for (const k of ['cofrec', 'cofret', 'cofref', 'taller', 'almacen', 'barriles', 'cajonab']) expect(MUEBLES[k], k).toBeTruthy(); });
});
