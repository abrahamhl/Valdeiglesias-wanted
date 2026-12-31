// Los guardas: lo que ven, cómo sospechan y dónde están.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => { (globalThis as unknown as { window: unknown }).window ??= globalThis; });
describe('seguridad', async () => {
  // @ts-expect-error módulo de JavaScript sin tipos
  const G = await import('../next/guardas.js');
  it('ven lo que tienen delante y sin paredes', () => {
    expect(G.ve(0, 15, 0, { limpio: true })).toBeGreaterThan(.5); expect(G.ve(0, -15, 0, { limpio: true })).toBe(0); expect(G.ve(0, 15, 0, { limpio: false })).toBe(0); expect(G.ve(0, -2, 0, {})).toBe(1);
    expect(G.ve(0, 20, 0, { limpio: true, noche: true })).toBe(0); expect(G.ve(0, 20, 0, { limpio: true, noche: true, luz: true })).toBeGreaterThan(0); expect(G.ve(0, 15, 0, { limpio: true, lento: true })).toBeLessThan(G.ve(0, 15, 0, { limpio: true }));
  });
  it('la sospecha sube si te ven, más si vas armado, y baja sola', () => { expect(G.sospecha(0, 1, 1)).toBeGreaterThan(20); expect(G.sospecha(0, 1, 1, true)).toBeGreaterThan(G.sospecha(0, 1, 1)); expect(G.sospecha(20, 0, 1)).toBeLessThan(20); expect(G.sospecha(99, 1, 9)).toBe(100); });
  it('hay tiempo de reacción antes de la llamada', () => { expect(G.PLAZOS.llama).toBeGreaterThanOrEqual(10); expect(new Set(G.RECINTOS.map((r: unknown[]) => r[0])).size).toBe(5); });
});
