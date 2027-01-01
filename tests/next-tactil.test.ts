import { describe, expect, it } from 'vitest';
// @ts-expect-error los módulos de Next son JavaScript sin tipos
import { estira, palanca, pisa, vuelo } from '../next/tactil.js';
// @ts-expect-error módulo del navegador, sin tipos
import { lugar } from '../next/actua.js';
// @ts-expect-error los módulos de Next son JavaScript sin tipos
import { pesa, vacia, encola } from '../next/subidas.js';

describe('volar con el móvil', () => {
  it('en avión el joystick es la palanca: hacia delante baja el morro, hacia atrás sube', () => {
    expect(vuelo('avion', 1, 0).mando).toBeLessThan(-.9); expect(vuelo('avion', -1, 0).mando).toBeGreaterThan(.9);
    expect(vuelo('avion', 0, 1)).toEqual({ gas: 1, mando: expect.closeTo(0) });
  });
  it('se puede poner al revés en Ajustes', () => { expect(vuelo('avion', 1, 0, true).mando).toBeGreaterThan(.9); });
  it('en helicóptero el joystick avanza y los pedales suben y bajan', () => {
    const v = vuelo('rotor', 1, -1); expect(v.gas).toBeGreaterThan(.9); expect(v.mando).toBe(-1);
  });
  it('el ala delta no tiene motor', () => { expect(vuelo('delta', -1, 1)).toEqual({ gas: 0, mando: expect.closeTo(1) }); });
  it('con el dedo casi quieto no hace nada', () => { expect(palanca(.1)).toBe(0); expect(palanca(-.1)).toBe(0); });
});

describe('pedales', () => {
  const L = [['bBrk', 0, 76], ['bHand', 84, 146], ['bGas', 154, 234]];
  it('del gas al freno de mano no se suelta el gas: eso es derrapar', () => { expect(pisa(L, 110, 'bGas')).toEqual(['bGas', 'bHand']); });
  it('pisando solo el de mano no se acelera', () => { expect(pisa(L, 110, 'bHand')).toEqual(['bHand']); });
  it('en el hueco vale el más cercano y el dedo puede salirse', () => { expect(pisa(L, 78, 'bBrk')).toEqual(['bBrk']); expect(pisa(L, 400, 'bGas')).toEqual(['bGas']); });
});

describe('correr estirando el joystick', () => {
  it('empieza bastante fuera del borde y aguanta hasta volver dentro', () => {
    expect(estira(60, 50, false)).toBe(false); expect(estira(85, 50, false)).toBe(true); expect(estira(65, 50, true)).toBe(true); expect(estira(50, 50, true)).toBe(false);
  });
});

describe('cola de subidas a la gráfica', () => {
  it('una textura pesa más con sus versiones pequeñas y siempre algo', () => { expect(pesa(1024, 1024)).toBeCloseTo(5.33, 1); });
  it('no sube todo de golpe, pero siempre avanza', () => {
    const cola = [1, 2, 3, 4].map((id) => ({ id, mb: 4 })), hechas: number[] = [];
    vacia(cola, { ms: 100, mb: 5 }, (x: { id: number }) => { hechas.push(x.id); }, () => 0);
    expect(hechas.length).toBeGreaterThan(0); expect(hechas.length).toBeLessThan(4); expect(cola.length).toBe(4 - hechas.length);
  });
});

it('una foto recién llegada pasa por delante de las que solo se adelantan, y en su orden', () => {
  const c: { k: string; nueva?: boolean }[] = []; for (const q of [{ k: 'a' }, { k: 'n1', nueva: true }, { k: 'b' }, { k: 'n2', nueva: true }]) encola(c, q);
  expect(c.map((q) => q.k).join()).toBe('n1,n2,a,b');
});

describe('el botón de actuar', () => {
  it('sale sobre el sitio, dentro de la pantalla y lejos de los pulgares', () => {
    const W = 800, H = 360; for (const n of [{ x: -3, y: 2, z: .5 }, { x: 3, y: -4, z: .9 }, { x: 0, y: 0, z: .5 }]) { const [x, y] = lugar(n, W, H, 200, 48, true); expect(x - 100).toBeGreaterThanOrEqual(170 - 1); expect(x + 100).toBeLessThanOrEqual(W - 300 + 1); expect(y - 24).toBeGreaterThan(H * .29); expect(y + 24).toBeLessThan(H * .76); }
    expect(lugar({ x: 0, y: 0, z: 1.4 }, W, H, 200, 48, true)).toEqual([W / 2, H * .68]);
  });
});
