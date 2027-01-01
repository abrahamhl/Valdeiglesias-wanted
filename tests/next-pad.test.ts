import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos de Next en JavaScript
import { A_PIE, EN_COCHE, palanca, vecino } from '../next/pad.js';
// @ts-expect-error módulos de Next en JavaScript
import { aHtml, linea } from '../next/creditos.js';

describe('Mando', () => {
  it('no se mueve solo con la palanca en el centro y llega al tope', () => { expect(palanca(.1, .1)).toEqual([0, 0]); expect(palanca(1, 0)[0]).toBeCloseTo(1, 5); expect(palanca(.5, 0)[0]).toBeLessThan(.5); const d = palanca(.8, .8); expect(Math.hypot(d[0], d[1])).toBeLessThanOrEqual(1.0001); });
  it('pasa al botón de al lado, no al que está lejos en diagonal', () => {
    const c = [{ x: 0, y: 0, w: 100, h: 40 }, { x: 0, y: 50, w: 100, h: 40 }, { x: 200, y: 20, w: 100, h: 40 }]; expect(vecino(c, 0, 0, 1)).toBe(1); expect(vecino(c, 0, 1, 0)).toBe(2); expect(vecino(c, 1, 0, -1)).toBe(0); expect(vecino(c, 1, 0, 1)).toBe(1); expect(vecino(c, -1, 0, 1)).toBe(0);
  });
  it('se puede actuar, ver el mapa y cambiar la cámara a pie y en coche', () => { for (const t of [A_PIE, EN_COCHE]) for (const k of ['KeyE', 'KeyM', 'KeyC', 'KeyP']) expect(Object.values(t)).toContain(k); });
});
describe('Créditos', () => {
  it('no deja colar código y solo enlaza a https', () => { expect(linea('<img onerror=x> [a](javascript:alert(1))')).not.toMatch(/<img|<a /); expect(linea('[Uno](https://uno.es/a)')).toBe('<a href="https://uno.es/a" target="_blank" rel="noopener">Uno</a>'); });
  it('enseña el archivo entero, con todos los autores de los coches', () => { const md = readFileSync('CREDITOS.md', 'utf8'), h = aHtml(md); for (const t of ['Tanner Helland', 'OpenStreetMap', 'DanielZhabotinsky', 'mk2design', 'libxenon']) expect(h).toContain(t); expect((h.match(/<h3>/g) ?? []).length).toBe((md.match(/^## /gm) ?? []).length); });
  it('une las frases partidas en varias líneas', () => expect(aHtml('- uno\n  dos\n- tres')).toBe('<ul><li>uno dos</li><li>tres</li></ul>'));
});
