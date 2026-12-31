// Animales: qué hace el tuyo, cuándo huye un gato y qué trae cada uno.
import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => { (globalThis as unknown as { window: unknown }).window ??= globalThis; });
describe('animales', async () => {
  // @ts-expect-error módulo de JavaScript sin tipos
  const A = await import('../next/animales.js');
  it('el tuyo te sigue, defiende y obedece', () => { expect(A.plan({ d: 2 })).toBe('sienta'); expect(A.plan({ d: 5 })).toBe('sigue'); expect(A.plan({ d: 15 })).toBe('corre'); expect(A.plan({ d: 60 })).toBe('salta'); expect(A.plan({ d: 60, sienta: true })).toBe('sienta'); expect(A.plan({ d: 5, pelea: true, sienta: true })).toBe('muerde'); expect(A.plan({ d: 5, busca: true })).toBe('busca'); });
  it('un gato huye si corres y se deja si esperas', () => { expect(A.gatuno(8, 5, 0)).toBe('huye'); expect(A.gatuno(8, 1, 0)).toBe('tranquilo'); expect(A.gatuno(2, .2, 2)).toBe('mimo'); });
  it('los regalos no arruinan la economía', () => { for (const t of ['perro', 'gato']) for (let u = 0; u < 1; u += .05) expect(A.regalo(t, u, 10)[1]).toBeLessThanOrEqual(150); expect(A.NOMBRES.perro.length).toBeGreaterThanOrEqual(5); });
});
