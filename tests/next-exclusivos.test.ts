import { existsSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
(globalThis as Record<string, unknown>).window ??= {};
// @ts-expect-error módulos de Next en JavaScript
const { CAROS, EXCLUSIVOS, NOMBRE, REPARTO, elige } = await import('../next/flota.js');
// @ts-expect-error módulos de Next en JavaScript
import { DE } from '../next/brio.js';
describe('coches exclusivos', () => {
  it('cada uno tiene modelo de ordenador y de móvil que no pesa, nombre y motor', () => { for (const n of EXCLUSIVOS) { for (const [f, kb] of [['', 400], ['-m', 130]] as [string, number][]) { const a = `next/coches/${n}${f}.glb`; expect(existsSync(a), a).toBe(true); expect(statSync(a).size / 1024, a).toBeLessThan(kb); } expect(NOMBRE[n]).toBeTruthy(); expect(DE[n]).toBeTruthy(); expect(CAROS).toContain(n); } });
  it('no andan sueltos por el tráfico del pueblo', () => { for (const tipo of Object.keys(REPARTO)) for (let i = 0; i <= 400; i++) expect(EXCLUSIVOS).not.toContain(elige(tipo, i / 400)); });
});
