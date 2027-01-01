import { describe, expect, it } from 'vitest';
// @ts-expect-error módulos de Next en JavaScript
import { PLANOS, bucle, hz, regimenes } from '../next/cilindros.js';
// @ts-expect-error módulos de Next en JavaScript
import { CORAZONES, GENIO, fuerza, planoDe, sopla } from '../next/brio.js';
// @ts-expect-error módulos de Next en JavaScript
import { MOTORES } from '../next/motor.js';
// @ts-expect-error módulos de Next en JavaScript
import { conduce } from '../next/fisica.js';
const coche = (v = 0) => ({ x: 0, z: 0, vx: 0, vz: v, yaw: 0, steer: 0, slope: 0, fw: v, pat: 0, der: 0, gir: 0 }), base = { gas: 0, giro: 0, mano: false, acc: 18, max: 45, agarre: 1, peso: 1, tira: 1, fuerte: true, rueda: false };
const corre = (c: ReturnType<typeof coche>, m: Partial<typeof base>, t: number) => { for (let i = 0; i < t * 60; i++) conduce(c, { ...base, ...m }, 1 / 60); return c; };
describe('motores calculados', () => {
  it('las explosiones por segundo son las de verdad', () => { expect(hz('v10', 8600)).toBeCloseTo(716.7, 0); expect(hz('v8', 6000)).toBe(400); expect(hz('l4', 3000)).toBe(100); });
  it('los bucles se repiten sin costura y no se pasan de volumen', () => { for (const id of ['v8', 'v10', 'l6t']) { const o = bucle(id, regimenes(id)[4], 1) as Float32Array; let salto = 0; for (let i = 1; i < o.length; i++) salto = Math.max(salto, Math.abs(o[i] - o[i - 1])); expect(Math.abs(o[0] - o[o.length - 1])).toBeLessThanOrEqual(salto); expect(Math.max(...o)).toBeLessThan(1); } });
  it('cada motor tiene plano, carácter y bucles con gas y sin gas', () => { for (const id of Object.keys(PLANOS)) { expect(GENIO[id], id).toBeTruthy(); const b = MOTORES['x' + id].b as number[][]; expect(b.length).toBeGreaterThan(5); for (const q of b) expect(q).toHaveLength(5); } for (const [, id] of CORAZONES as [number, string | null][]) if (id) expect(PLANOS[id]).toBeTruthy(); });
  it('el taller cambia el motor y las motos no lo llevan', () => { expect(planoDe({ nxF: { n: 'zaeta' } }, null)).toBe('l6t'); expect(planoDe({ nxF: { n: 'zaeta' } }, { cor: 5 })).toBe('v10'); expect(planoDe({ bike: 'moto' }, { cor: 5 })).toBe(null); });
  it('el biturbo duda y luego entra de golpe; el atmosférico sube con las vueltas; el V8 está siempre', () => {
    const t = (hasta: number) => { let p = 0, s = 0; while (p < hasta && s < 9) { p = sopla(p, 'l6t', 1, .7, 1 / 60); s += 1 / 60; } return s; };
    expect(t(.15)).toBeGreaterThan(.1); expect(t(.9) - t(.3)).toBeLessThan(t(.3) * 2.5); expect(t(.9)).toBeGreaterThan(.35); expect(t(.9)).toBeLessThan(1.6); expect(fuerza('l6t', .5, 1) / fuerza('l6t', .5, 0)).toBeGreaterThan(2.5);
    expect(fuerza('v8p', 1, 0) / fuerza('v8p', 0, 0)).toBeGreaterThan(1.7); expect(fuerza('v8', 1, 0) / fuerza('v8', 0, 0)).toBeLessThan(1.1);
  });
});
describe('hacer rueda y cruzarse', () => {
  it('haciendo rueda el coche no se va, patina y con el volante gira sobre el morro', () => { const c = corre(coche(), { gas: 1, mano: true, rueda: true, giro: 1, tira: 1.6 }, 1.5); expect(c.pat).toBeGreaterThan(.9); expect(Math.hypot(c.x, c.z)).toBeLessThan(5); expect(Math.abs(c.yaw)).toBeGreaterThan(1.2); });
  it('al soltar sale patinando y se agarra en un par de segundos', () => { const c = corre(coche(), { gas: 1, mano: true, rueda: true, tira: 1.6 }, 1); corre(c, { gas: 1, tira: 1 }, 2.6); expect(c.pat).toBeLessThan(.25); expect(c.fw).toBeGreaterThan(9); });
  it('un coche normal no patina al salir; uno de mil caballos sí', () => { expect(corre(coche(), { gas: 1, acc: 14, tira: 1 }, .6).pat).toBeLessThan(.05); expect(corre(coche(), { gas: 1, acc: 30, tira: 1.5 }, .6).pat).toBeGreaterThan(.6); });
  it('toque de freno entrando en curva y gas: se cruza y el derrape se sostiene sin perder el coche', () => { const c = corre(coche(20), { gas: -1, giro: 1 }, .25); corre(c, { gas: 1, giro: 1 }, 1.4); const lat = Math.abs(-c.vx * Math.cos(c.yaw) + c.vz * Math.sin(c.yaw)), ang = Math.atan2(lat, c.fw); expect(ang).toBeGreaterThan(.3); expect(ang).toBeLessThan(.95); expect(Math.hypot(c.vx, c.vz)).toBeGreaterThan(11); corre(c, { gas: .6, giro: 0 }, 1.4); expect(Math.abs(-c.vx * Math.cos(c.yaw) + c.vz * Math.sin(c.yaw))).toBeLessThan(2.5); });
});
