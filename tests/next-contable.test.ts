import { expect, it, vi } from 'vitest';
vi.hoisted(() => { (globalThis as Record<string, unknown>).window ??= globalThis; });
// @ts-expect-error módulo en JavaScript
import { vienen } from '../next/contable.js';

it('con más puestos de vigía vienen menos al último ataque, pero nunca nadie', () => {
  const L = Array.from({ length: 10 }, (_, n) => vienen(n, false));
  for (let i = 1; i < 10; i++) expect(L[i]).toBeLessThanOrEqual(L[i - 1]);
  expect(L[0]).toBe(7); expect(L[9]).toBeGreaterThanOrEqual(2); expect(vienen(9, true)).toBe(2);
});
