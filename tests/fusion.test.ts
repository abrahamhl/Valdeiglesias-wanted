// Dos aparatos con la misma cuenta: lo que hace cada uno desde la última partida conocida se junta, no se pisa.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const js = readFileSync('game.js', 'utf8'), trozo = js.slice(js.indexOf('/* fusion:inicio'), js.indexOf('/* fusion:fin'));
interface Partida { money: number; ammo: number; chap: number; done: object; inv: object; cars: object; nx: { xp: number; sitio: object; coop: { skins: string[] } } }
type F = (base: unknown, aqui: unknown, nube: unknown) => Partida;
const fusiona = new Function(trozo + '; return fusiona;')() as F;
const base = { money: 1000, ammo: 60, chap: 2, done: { a: 1 }, inv: { agua: 2 }, cars: { seat: { n: 'Seat' } }, nx: { xp: 100, sitio: { x: 10, z: 20, yaw: 0 }, coop: { skins: ['rojo'] } } };
const con = (c: object) => ({ ...structuredClone(base), ...c });

describe('misma cuenta en el móvil y el ordenador', () => {
  it('suma el dinero que gana cada uno', () => expect(fusiona(base, con({ money: 1500 }), con({ money: 900 })).money).toBe(1400));
  it('nadie se queda en negativo si los dos gastan lo mismo', () => expect(fusiona(base, con({ money: 0 }), con({ money: 0 })).money).toBeGreaterThanOrEqual(0));
  it('se quedan las misiones y los coches de los dos', () => {
    const r = fusiona(base, con({ done: { a: 1, b: 1 }, cars: { seat: { n: 'Seat' }, moto: {} } }), con({ done: { a: 1, c: 1 }, chap: 3 }));
    expect(r.done).toEqual({ a: 1, b: 1, c: 1 }); expect(Object.keys(r.cars).sort()).toEqual(['moto', 'seat']); expect(r.chap).toBe(3);
  });
  it('un coche vendido en un sitio no vuelve', () => expect(fusiona(base, con({ cars: {} }), con({ money: 5 })).cars).toEqual({}));
  it('el sitio donde estabas no se mezcla ni se suma', () => {
    const n = (x: number) => con({ nx: { ...base.nx, sitio: { x, z: x, yaw: 1 } } });
    expect(fusiona(base, n(200), n(300)).nx.sitio).toEqual({ x: 200, z: 200, yaw: 1 });
  });
  it('experiencia, objetos y aspectos', () => {
    const r = fusiona(base, con({ inv: { agua: 5 }, nx: { ...base.nx, xp: 150, coop: { skins: ['rojo', 'oro'] } } }), con({ inv: { agua: 1, pan: 1 }, nx: { ...base.nx, xp: 130, coop: { skins: ['rojo', 'azul'] } } }));
    expect(r.nx.xp).toBe(180); expect(r.inv).toEqual({ agua: 4, pan: 1 }); expect(r.nx.coop.skins.sort()).toEqual(['azul', 'oro', 'rojo']);
  });
  it('da igual quién junte: los dos acaban con lo mismo', () => {
    const a = con({ money: 1700, done: { a: 1, x: 1 } }), b = con({ money: 400, done: { a: 1, y: 1 } });
    expect(fusiona(base, a, b)).toEqual(fusiona(base, b, a));
  });
});
