import { describe, expect, it, vi } from 'vitest';

vi.hoisted(() => { (globalThis as Record<string, unknown>).window ??= globalThis; });
// @ts-expect-error módulo del navegador, sin tipos
import { TRATOS, enHora, paga, posibles, punto } from '../next/tratos.js';
// @ts-expect-error módulo del navegador, sin tipos
import { aguanta, alcance, creaLey, fama, ronda, sana, unidades, zonaDe } from '../next/ley.js';
// @ts-expect-error módulo del navegador, sin tipos
import { creen, culpa, fueraDe, hablan, multa } from '../next/patrulla.js';
// @ts-expect-error módulo del navegador, sin tipos
import { PUESTOS, ROLES, abierto, gentio, trafico } from '../next/vecindad.js';
// @ts-expect-error módulo del navegador, sin tipos
import { CADENAS, fuerza, reaccion, sigue } from '../next/golpeo.js';
// @ts-expect-error módulo del navegador, sin tipos
import { NEGOCIOS, quedan } from '../next/sabotaje.js';
// @ts-expect-error módulo del navegador, sin tipos
import { saluda } from '../next/charla.js';

function pueblo(x: number, z: number, peds: Record<string, unknown>[] = []) {
  const avisos: string[] = [];
  const g = { S: { wanted: 0, ammo: 10, dayN: 0, nx: {} } as Record<string, unknown>, player: { x, z, g: { userData: {} } }, hora: 12, cars: [], peds, brawlers: [], hint: (t: string) => avisos.push(t), uiSnd() {}, save() {}, scene: { remove() {} }, nearSeg: () => null, setWanted(n: number) { g.S.wanted = n; } };
  const ley = creaLey(g, { recorta: false }, { prog: { nx: () => g.S.nx } }); return { g, ley, avisos };
}
const vecino = (x: number, z: number) => ({ x, z, st: 'walk', g: { userData: {} } });
const pasa = (ley: { antes(dt: number): void }, s: number) => { (globalThis as Record<string, unknown>).window ??= {}; for (let i = 0; i < s * 10; i++) ley.antes(.1); };

describe('los trabajillos tienen dueño, sitio y hora', () => {
  it('cada uno tiene cinco frases que avanzan y paga más con la confianza', () => {
    for (const k in TRATOS) { expect(TRATOS[k].hilo.length, k).toBe(5); expect(new Set(TRATOS[k].hilo).size, k).toBe(5); }
    expect([0, 1, 2, 3, 6, 10, 50].map(punto)).toEqual([0, 1, 1, 2, 3, 4, 4]); expect(paga(100, 0)).toBe(100); expect(paga(100, 5)).toBe(130); expect(paga(100, 99)).toBe(160);
  });
  it('solo sale lo que toca a esa hora y cerca', () => {
    expect(enHora([19, 30], 2)).toBe(true); expect(enHora([19, 30], 12)).toBe(false);
    const P = { cubil: { x: 0, z: 0 }, gc: { x: 50, z: 0 } }; expect(posibles(P, 0, 0, 12).map((o: unknown[]) => o[0])).toEqual(['fugitivo']); expect(posibles(P, 0, 0, 22).map((o: unknown[]) => o[0])).toContain('banda'); expect(posibles(P, 5000, 0, 22)).toEqual([]);
  });
});

describe('la ley necesita que alguien lo vea', () => {
  it('disparar en el monte no trae a nadie', () => { const { g, ley } = pueblo(-3000, 3000); g.S.ammo = 9; ley.antes(.1); ley.delito(1); pasa(ley, 30); expect(zonaDe(-3000, 3000)).toBe(null); expect(g.S.wanted).toBe(0); expect(ley.llamada).toBe(null); });
  it('un golpe con un vecino delante: tarda en llamar y entonces vienen', () => { const { g, ley } = pueblo(-50, 125, [vecino(-40, 125)]); ley.delito(1); expect(g.S.wanted).toBe(0); expect(ley.llamada).toBeTruthy(); pasa(ley, 12); expect(g.S.wanted).toBe(1); expect(ley.est.z.centro).toBeGreaterThan(0); expect(ley.est.a).toBeLessThan(0); });
  it('si te vas antes, el aviso se queda en el sitio', () => { const { g, ley } = pueblo(-50, 125, [vecino(-40, 125)]); ley.delito(1); g.player.x = 400; pasa(ley, 12); expect(g.S.wanted).toBe(0); });
  it('si el testigo cae, no hay llamada', () => { const q = vecino(-40, 125), { g, ley } = pueblo(-50, 125, [q]); ley.delito(1); q.st = 'down'; pasa(ley, 12); expect(g.S.wanted).toBe(0); });
  it('pegar a un agente es inmediato', () => { const { g, ley } = pueblo(-3000, 3000); ley.delito(1, 1); expect(g.S.wanted).toBe(1); });
  it('la zona se enfría con el tiempo', () => { const { ley } = pueblo(-50, 125, [vecino(-40, 125)]); ley.delito(1); pasa(ley, 12); const v = ley.est.z.centro; pasa(ley, 60); expect(ley.est.z.centro).toBeLessThan(v); });
  it('más estrellas, más medios y más insistencia; de noche se oye más', () => { for (let w = 1; w < 5; w++) { expect(aguanta(w + 1)).toBeGreaterThan(aguanta(w)); expect(unidades(w + 1, false)).toBeGreaterThanOrEqual(unidades(w, false)); } expect(alcance(true, 1, true)).toBeGreaterThan(alcance(true, 1, false)); expect(alcance(false, 1, false)).toBeLessThan(alcance(true, 1, false)); expect(ronda(60, 'toros', false)).toBeGreaterThan(ronda(0, 'toros', false)); expect(ronda(100, undefined, true)).toBe(0); });
  it('una partida rota no estropea la fama', () => { expect(sana(null)).toEqual({ a: 0, ant: 0, z: {}, L: [] }); expect(sana({ a: 999, z: { nada: 4, centro: 400 }, L: [1, { q: 'x' }] })).toEqual({ a: 100, ant: 0, z: { centro: 100 }, L: [] }); expect([-90, -30, 0, 30, 90].map(fama)).toEqual(['Te temen', 'Mala fama', 'Uno más', 'Buena gente', 'Te quieren']); });
});

describe('vecinos con vida', () => {
  it('hay más gente a mediodía que de madrugada, y siesta en medio', () => { expect(gentio(13)).toBeGreaterThan(gentio(4) * 5); expect(gentio(15.5)).toBeLessThan(gentio(13)); expect(gentio(23, true)).toBeGreaterThan(gentio(23, false)); for (let h = 0; h < 24; h += .5) for (const f of [gentio, trafico]) { expect(f(h)).toBeGreaterThan(0); expect(f(h)).toBeLessThanOrEqual(1); } });
  it('todo puesto tiene un oficio que existe', () => { for (const [, rol, n, h] of PUESTOS) { expect(ROLES[rol], rol).toBeTruthy(); expect(n).toBeGreaterThan(0); expect(h[1]).toBeGreaterThan(h[0]); } expect(abierto([22, 27.5], 2)).toBe(true); expect(abierto([8.4, 9.2], 12)).toBe(false); });
  it('te reciben según lo vivido y lo oído', () => { expect(saluda({ v: -4 }, 90)).not.toBe(saluda({ v: 0 }, 90)); expect(saluda(null, 0)).toBe(''); expect(saluda(null, -80)).toMatch(/líos/); });
});

describe('pelea y sabotaje', () => {
  it('la cadena acaba en remate, y si paras empieza otra', () => { let e = null; const L = []; for (let i = 0; i < 3; i++) { e = sigue(e, i * .4); L.push(e.k); } expect(L).toEqual(CADENAS[0]); expect(e!.remate).toBe(true); expect(fuerza(e)).toBeGreaterThan(1.7); expect(sigue(e, 9)).toMatchObject({ i: 0, c: 1, seguidos: 1 }); });
  it('no todos corren', () => { expect(new Set([.1, .7, .95].map((r) => reaccion(r))).size).toBe(3); expect(reaccion(.6, -90)).toBe('huye'); });
  it('el cierre caduca, y un reloj raro no lo hace eterno', () => { expect(quedan({ h: 107 }, 100)).toBe(7); expect(quedan({ h: 99 }, 100)).toBe(0); expect(quedan({ h: 9999 }, 100)).toBe(0); expect(quedan(undefined, 0)).toBe(0); expect(NEGOCIOS.length).toBeGreaterThan(5); });
});

describe('la pareja que se baja a hablar', () => {
  it('con una o dos estrellas habla; si te resistes o hay tres, no', () => { expect(hablan(1, false)).toBe(true); expect(hablan(2, false)).toBe(true); expect(hablan(2, true)).toBe(false); expect(hablan(3, false)).toBe(false); expect(hablan(0, false)).toBe(false); });
  it('la multa nunca pasa de lo que llevas y la buena fama ayuda', () => { expect(multa(2, 40)).toBe(40); expect(multa(1, 9999)).toBe(60); expect(creen(1, 80)).toBeGreaterThan(creen(1, -80)); expect(creen(2, -100, 50)).toBeGreaterThanOrEqual(.05); });
  it('si te embisten ellos, la culpa no es tuya', () => { expect(culpa(2, 14)).toBe(false); expect(culpa(14, 2)).toBe(true); expect(culpa(6, 9)).toBe(false); });
  it('nadie se queda metido dentro de un coche', () => { const c = { x: 10, z: 5, yaw: .7 }; for (const [x, z] of [[10, 5], [10.6, 5.4], [9, 4.2]]) { const q = fueraDe(c, x, z)!; expect(q).not.toBeNull(); expect(fueraDe(c, q[0] + (q[0] - c.x) * .01, q[1] + (q[1] - c.z) * .01)).toBeNull(); } expect(fueraDe(c, 20, 5)).toBeNull(); });
});
