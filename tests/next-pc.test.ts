import { describe, expect, it } from 'vitest';
// Lo nuevo de ordenador: manos, armas en la mano, calidad Ultra y física de los choques.
class V { constructor(public x = 0, public y = 0, public z = 0, public w = 0) {} set(x = 0, y = 0, z = 0, w = 0) { this.x = x; this.y = y; this.z = z; this.w = w; return this; } }
(globalThis as unknown as { window: unknown }).window ??= { THREE: { Color: class { constructor(public c = '') {} }, Vector3: V, Vector4: V } };
// @ts-expect-error módulo de JavaScript sin tipos: lo usa el navegador tal cual
const { halton, RUGOSO, conRelieve } = await import('../next/ultra.js');
// @ts-expect-error módulo de JavaScript sin tipos
const { frenazo, zona, MUEBLES } = await import('../next/solidos.js');
// @ts-expect-error módulo de JavaScript sin tipos
const { creaLuces } = await import('../next/luces.js');

describe('Ultra', () => {
  it('reparte las muestras del antialias por todo el píxel', () => {
    const L = Array.from({ length: 16 }, (_, i) => [halton(i + 1, 2), halton(i + 1, 3)]);
    for (const [x, y] of L) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(1); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(1); }
    expect(new Set(L.map((p) => p.join())).size).toBe(16); expect(L.reduce((s, p) => s + p[0], 0) / 16).toBeCloseTo(.5, 1);
  });
  it('solo da relieve a lo que lo tiene', () => { expect(conRelieve('asfalto', 'x')).toBe('x'); expect(conRelieve('adoquin', 'vec2 a = q / 2.; y')).toContain('nxPom'); for (const k in RUGOSO) expect(RUGOSO[k]).toBeLessThanOrEqual(1); });
});
describe('Choques', () => {
  it('cuanto más pesa lo que te llevas, más frenas, pero nunca vas hacia atrás', () => { expect(frenazo(20, 4)).toBeGreaterThan(19.9); expect(frenazo(20, 130)).toBeLessThan(frenazo(20, 20)); expect(frenazo(20, 5000)).toBeGreaterThan(0); });
  it('arranca la pieza del lado del golpe, de fuera adentro', () => {
    const q = new Set<string>(); expect(zona(0, 1, 5, q)).toBeNull(); expect(zona(0, 1, 10, q)).toBe('parachoques'); q.add('parachoques'); expect(zona(0, 1, 10, q)).toBeNull(); expect(zona(0, 1, 15, q)).toBe('capo'); q.add('capo'); expect(zona(0, 1, 30, q)).toBeNull();
    expect(zona(0, -1, 10, q)).toBe('trasero'); expect(zona(1, 0, 10, q)).toBe('puertaI'); expect(zona(-1, 0, 10, q)).toBe('puertaD');
  });
  it('una farola aguanta más que una silla', () => { expect(MUEBLES.farola.v).toBeGreaterThan(MUEBLES.silla.v); });
  it('apagar y volver a encender una farola mueve su punto de luz y lo recupera', () => {
    const pts = [[10, 4.2, 20], [50, 4.5, 60]];
    const pos = { count: pts.length, needsUpdate: false, getX: (i: number) => pts[i][0], getY: (i: number) => pts[i][1], getZ: (i: number) => pts[i][2], setY: (i: number, y: number) => { pts[i][1] = y; } };
    const farolas = { isPoints: true, material: { size: 7, sizeAttenuation: true, opacity: 1 }, geometry: { attributes: { position: pos } } };
    const foco = { isSpotLight: true, castShadow: true, shadow: { needsUpdate: false } };
    const L = creaLuces({ scene: { children: [farolas, foco] }, ROOMS: {} });
    expect(L.busca()).toBe(true);
    const id = L.apaga(10.4, 20.3);
    expect(id).toEqual([0, 4.2]); expect(pts[0][1]).toBe(-900); expect(pos.needsUpdate).toBe(true);
    expect(L.apaga(10.4, 20.3)).toBeNull();
    pos.needsUpdate = false;
    L.prende(id);
    expect(pts[0][1]).toBe(4.2); expect(pos.needsUpdate).toBe(true);
  });
});
