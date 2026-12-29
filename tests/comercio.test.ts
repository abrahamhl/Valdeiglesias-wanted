import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos de Next en JavaScript
import { VALLAS, LOCALES, SUELTOS, ficha, vigente, seVe, clase, CLASES } from '../next/comercio.js';
// @ts-expect-error módulos de Next en JavaScript
import { aguante, embestida, cae, pared } from '../next/ruinas.js';
// @ts-expect-error módulos de Next en JavaScript
import { esSuyo, lejosDe } from '../next/derribo.js';
// @ts-expect-error módulos de Next en JavaScript
import { orugas, TANQUE } from '../next/tanque.js';
// @ts-expect-error módulos de Next en JavaScript
import { vale } from '../next/ultimo.js';
// @ts-expect-error módulos de Next en JavaScript
import { COZ, hacia } from '../next/porte.js';
// @ts-expect-error módulos de Next en JavaScript
import { adelanta } from '../next/subidas.js';
// @ts-expect-error módulos de Next en JavaScript
import { mismaCuenta } from '../next/voz.js';

describe('patrocinio', () => {
  const j = JSON.parse(readFileSync('next/patrocinios.json', 'utf8'));
  it('cada hueco del archivo existe en el juego y al revés', () => {
    expect(Object.keys(j.vallas).sort()).toEqual(VALLAS.map((v: string[]) => v[0]).sort()); expect(Object.keys(j.locales).sort()).toEqual(Object.keys(LOCALES).sort()); expect(Object.keys(j.sueltos).sort()).toEqual(Object.keys(SUELTOS).sort());
  });
  it('una ficha mala no pinta nada raro', () => {
    expect(ficha(null)).toBeNull(); expect(ficha({ nombre: '' })).toBeNull();
    const f = ficha({ nombre: '<b>Bar</b>', web: 'javascript:alert(1)', fondo: 'url(x)' }); expect(f.nombre).not.toMatch(/[<>]/); expect(f.web).toBe(''); expect(f.fondo).toBe('#14213d');
  });
  it('se quita sola al acabar el contrato', () => { const f = ficha({ nombre: 'Bar', hasta: '2027-01-31' }); expect(vigente(f, '2027-01-31')).toBe(true); expect(vigente(f, '2027-02-01')).toBe(false); });
  it('solo cuenta si la valla está delante y de cara', () => { const v = { x: 0, z: 0, yaw: 0 }; expect(seVe(v, 0, 20, 0, -1)).toBe(true); expect(seVe(v, 0, 20, 0, 1)).toBe(false); expect(seVe(v, 0, -20, 0, 1)).toBe(false); expect(seVe(v, 0, 90, 0, -1)).toBe(false); });
  it('cada sitio cae en su clase', () => { const c = (id: string, n: string) => CLASES[clase(id, n)]?.[0]; expect(c('pc_super', 'Súper')).toBe('Supermercados'); expect(c('d_lillos', "Pub Lillo's")).toBe('Clubes y pubs'); expect(c('d_pl4', 'Bar La Plaza')).toBe('Bares y restaurantes'); expect(clase('iglesia', 'Iglesia')).toBe(-1); });
});
describe('romper casas', () => {
  it('una casa grande aguanta más y rozarla no le hace nada', () => { expect(aguante(400, 5)).toBeGreaterThan(aguante(40, 1)); expect(embestida(5)).toBe(0); expect(embestida(10, 26)).toBeGreaterThan(embestida(10, 1.3) * 10); });
  it('un turismo a tope no tira una casa normal de un golpe, y el tanque sí con pocos tiros', () => { expect(embestida(26, 1.3)).toBeLessThan(aguante(100, 2)); expect(TANQUE.bala * 3).toBeGreaterThan(aguante(100, 2)); });
  it('las casas con puerta del juego no se caen', () => { const b = { x: 0, z: 0, c: 1, s: 0, hw: 5, hd: 5, real: [[-5, -5], [5, -5], [5, 5], [-5, 5]] }; expect(cae(b, [])).toBe(true); expect(cae(b, [{ x: 6, z: 0 }])).toBe(false); expect(cae({ ...b, real: null }, [])).toBe(false); });
  it('al caer una casa no se lleva la pared ni el balcón de la de al lado', () => {
    const A = [[0, 0], [5, 0], [5, 8], [0, 8]], B = [[5, 0], [10, 0], [10, 8], [5, 8]];
    expect(esSuyo(A, [B], 2.5, 0, 0, 0, -1, true)).toBe(true); expect(esSuyo(A, [B], 7.5, 0, 0, 0, -1, true)).toBe(false);
    expect(esSuyo(A, [B], 5, 4, 1, 0, 0, true)).toBe(true); expect(esSuyo(A, [B], 5, 4, -1, 0, 0, true)).toBe(false); // la medianera de cada una
    expect(esSuyo(A, [B], 3, -.6, 0, 0, -1, false)).toBe(true); expect(esSuyo(A, [B], 5.4, -.6, 0, 0, -1, false)).toBe(false); expect(lejosDe(A, 2, -3)).toBeCloseTo(3);
  });
  it('el boquete sale en la pared que toca y mirando hacia fuera', () => { const w = pared([[-5, -5], [5, -5], [5, 5], [-5, 5]], 6, 0); expect(w.x).toBeCloseTo(5); expect(w.nx).toBeCloseTo(1); });
});
describe('tanque, sitio, apuntado, voz y fotos', () => {
  it('el tanque gira parado y no pasa de su punta', () => { const c = { yaw: 0, vx: 0, vz: 0, hp: 700 }; for (let i = 0; i < 900; i++) orugas(c, 1, 0, false, 1 / 60); expect(Math.hypot(c.vx, c.vz)).toBeLessThanOrEqual(TANQUE.max + .01); });
  it('solo se vuelve a un sitio con números de verdad', () => { expect(vale({ x: 10, z: 20, yaw: 0 })).toBeTruthy(); expect(vale({ x: NaN, z: 0 })).toBeFalsy(); expect(vale(undefined)).toBeFalsy(); });
  it('la transición de apuntar dura lo mismo a 30 que a 120', () => { let a = 0, b = 0; for (let i = 0; i < 6; i++) a = hacia(a, 1, 15, 1 / 30); for (let i = 0; i < 24; i++) b = hacia(b, 1, 15, 1 / 120); expect(a).toBeCloseTo(b, 6); expect(COZ.escopeta[1]).toBeGreaterThan(COZ.fusil[1]); });
  it('no se llama por voz al otro aparato de tu cuenta', () => { expect(mismaCuenta('ana_m', 'ana_o')).toBe(true); expect(mismaCuenta('ana', 'ana_o')).toBe(true); expect(mismaCuenta('ana_m', 'luis_m')).toBe(false); });
  it('tu cara pasa delante de las fachadas', () => { const L = [{ t: 'a' }, { t: 'b' }, { t: 'cara' }]; adelanta(L, new Set(['cara'])); expect(L.map((q) => q.t)).toEqual(['cara', 'a', 'b']); });
});
