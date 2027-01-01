import { expect, it } from 'vitest';
// @ts-expect-error módulos de Next en JavaScript
import { senda } from '../next/anda.js';

type P = { x: number; z: number };
const muro = (x: number, z: number) => x > 4 && x < 6 && z > -10 && z < 10;
it('en campo abierto va recto', () => { expect(senda({ x: 0, z: 0 }, { x: 12, z: 3 }, () => 0)).toHaveLength(2); });
it('rodea un muro sin atravesarlo', () => {
  const L: P[] = senda({ x: 0, z: 0 }, { x: 12, z: 0 }, (x: number, z: number) => muro(x, z) ? null : 0);
  expect(L.length).toBeGreaterThan(2); expect(L.at(-1)).toEqual({ x: 12, z: 0 });
  for (let i = 1; i < L.length; i++) for (let k = 0; k <= 20; k++) expect(muro(L[i - 1].x + (L[i].x - L[i - 1].x) * k / 20, L[i - 1].z + (L[i].z - L[i - 1].z) * k / 20)).toBe(false);
});
it('si está encerrado o hay un escalón alto, dice que no se llega', () => {
  expect(senda({ x: 0, z: 0 }, { x: 12, z: 0 }, (x: number, z: number) => Math.hypot(x, z) > 4 && Math.hypot(x, z) < 7 ? null : 0)).toBeNull();
  expect(senda({ x: 0, z: 0 }, { x: 12, z: 0 }, (x: number) => x > 5 ? 3 : 0)).toBeNull();
});
