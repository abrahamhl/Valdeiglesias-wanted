import { readFileSync, readdirSync } from 'node:fs';
import * as acorn from 'acorn';
import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo sin tipos
import * as limpioCoche from '../next/coche.js';
// @ts-expect-error módulo sin tipos
import { LOGROS, ROLES, clave, cumplidos, sana as sanaLogros } from '../next/logros.js';
// @ts-expect-error módulo sin tipos
import { esOscuro, mueve } from '../next/oscuro.js';

type Logro = { id: string; rol: string; f(q: { c: Record<string, number>; v: Record<string, number> }): number[] };
type Limpio = { on: boolean; sucio(t: string): boolean; limpia(t: string, v?: string): string; opciones(L: [string, () => void][], c: () => void): [string, () => void][] };
const carga = (guardado: string | null) => { const w = { localStorage: { getItem: () => guardado } } as unknown as { __limpio: Limpio }; new Function('window', readFileSync('next/limpio-previa.js', 'utf8'))(w); return w.__limpio; };
const L = carga(null), nada = () => {};

describe('modo limpio', () => {
  it('es lo que hay si nadie ha activado nada', () => { expect(L.on).toBe(true); expect(carga('0').on).toBe(true); expect(carga('1').on).toBe(false); });
  it('ningún texto del juego deja pasar una referencia', () => {
    const mal: string[] = [], PROHIBIDO = /porro(?!nch)|coca[ií]na|marihuana|hach[ií]s|polen|\bdry\b|tussi|popper|\bketa\b|esnif|macroplant|trapich|pillar(le|les)? (algo|dry|polen)|\bopio\b/i;
    const F = [['game.js', 'script'] as const, ...readdirSync('next').filter((f) => /\.js$/.test(f) && !/^(limpio-previa|oscuro)/.test(f)).map((f) => ['next/' + f, 'module'] as const)];
    for (const [f, sourceType] of F) acorn.parse(readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType, onToken: (t) => { const v = (t as unknown as { value?: unknown }).value; if ((t.type.label === 'string' || t.type.label === 'template') && typeof v === 'string' && / /.test(v) && PROHIBIDO.test(L.limpia(v))) mal.push(v); } });
    for (const v of readFileSync('historia/personajes.yaml', 'utf8').split('\n')) if (!v.trim().startsWith('#') && PROHIBIDO.test(L.limpia(v.replace(/^[\s-]+"?|"$/g, '')))) mal.push(v);
    expect(mal).toEqual([]);
  });
  it('el azar está fuera siempre, también en el lado oscuro', () => {
    const AZAR = /casino|apuest|apostar|ruleta|p[oó]ker|tragaperras|loter[ií]a|blackjack|bet ?smv|quiniela/i; for (const M of [L, carga('1')]) {
      const mal: string[] = [], ve = (v: string) => { if (AZAR.test(M.limpia(v))) mal.push(v.slice(0, 120)); };
      for (const [f, sourceType] of [['game.js', 'script'] as const, ...readdirSync('next').filter((f) => /\.js$/.test(f) && f !== 'limpio-previa.js').map((f) => ['next/' + f, 'module'] as const)]) acorn.parse(readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType, onToken: (t) => { const v = (t as unknown as { value?: unknown }).value; if ((t.type.label === 'string' || t.type.label === 'template') && typeof v === 'string' && / /.test(v)) ve(v); } });
      for (const v of readFileSync('historia/personajes.yaml', 'utf8').split('\n')) if (!v.trim().startsWith('#')) ve(v.replace(/^[\s-]+"?|"$/g, '')); expect(mal).toEqual([]);
      for (const t of ['Si la rascas con la uña, sale pintura', 'Aposta no ha sido', 'La caja está llena', 'Carreras de coches']) expect(M.limpia(t)).toBe(t); expect(M.limpia('Entrar en BET SMV (casino y apuestas)')).toBe('Entrar en La Caja');
    }
  });
  it('no toca lo que no tiene nada que ver', () => {
    for (const t of ['María Lastras', 'La Farmacia de María', 'Droguería Limpia', 'Una caja con cinco pollitos de cristal', 'Santa María la Real', 'Pastillas de freno', 'Doble raya', 'Coca-Cola', 'La policía persigue a unos camellos por la M-501', 'Hotel propio', 'Ve al Lillo’s y habla con Pancho.']) expect(L.limpia(t)).toBe(t);
  });
  it('las misiones principales se entienden y siempre se puede salir de un cuadro', () => {
    expect(L.limpia('Los polis vienen a por los porros de tus colegas. ¡Defiéndelos a puñetazos!')).toMatch(/cosas de tus colegas.*puñetazos/);
    expect(L.opciones([['Pillar algo', nada], ['Adiós', nada]], nada).map((o) => o[0])).toEqual(['Adiós']); expect(L.opciones([['Pillar algo', nada]], nada)).toHaveLength(1);
  });
  it('lo que llevas se guarda aparte y vuelve', () => {
    const I: Record<string, { n: string; k: string }> = { dry: { n: 'Dry', k: 'droga' }, agua: { n: 'Agua', k: 'bebida' } }, de: Record<string, number> = { dry: 3, agua: 1 }, a: Record<string, number> = { dry: 2 };
    expect(mueve(de, a, (k: string) => esOscuro(I[k], L))).toBe(1); expect(de).toEqual({ agua: 1 }); expect(a).toEqual({ dry: 5 }); mueve(a, de, () => true); expect(de).toEqual({ agua: 1, dry: 5 });
  });
});

describe('tu coche', () => {
  const { peligro, sabe, sana, tasa } = limpioCoche;
  it('aguanta una partida rota', () => { expect(sana(null).L).toEqual({}); const q = sana({ t: 'x', L: { a: { st: 'c' }, b: 7, c: { st: 'r', x: 1, z: 2, gps: 1 }, d: { st: 'd', roto: 1 }, e: { st: 'zz' } } }); expect(q.t).toBe(0); expect(q.L.a.st).toBe('g'); expect(q.L.b).toBeUndefined(); expect(q.L.c).toMatchObject({ st: 'r', x: 1, z: 2, gps: 1, hasta: 0 }); expect(q.L.d.roto).toBe(1); expect(q.L.e.st).toBe('g'); expect(sana(q)).toEqual(q); });
  it('el GPS solo sirve si estaba puesto y hasta que lo quitan', () => { expect(sabe({ st: 'r', gps: 1, hasta: 100 }, 50)).toBe('si'); expect(sabe({ st: 'r', gps: 1, hasta: 100 }, 150)).toBe(''); expect(sabe({ st: 'r', gps: 0, hasta: 100, pis: 1 }, 50)).toBe('zona'); expect(sabe({ st: 'c' }, 0)).toBe('si'); });
  it('de noche y sin alarma, más peligro; nunca se pierde: tiene un precio', () => { expect(peligro({}, true, false)).toBeGreaterThan(peligro({}, false, false)); expect(peligro({ ala: 1 }, true, false)).toBeLessThan(peligro({}, true, false)); expect(tasa({}, 12000)).toBe(120); expect(tasa({ roto: 1 }, 12000)).toBe(1920); });
});

describe('éxitos', () => {
  const cero = { oscuro: 0 };
  it('no hay repetidos, cada rol tiene los suyos y son bastantes', () => { expect(new Set(LOGROS.map((l: Logro) => l.id)).size).toBe(LOGROS.length); expect(LOGROS.length).toBeGreaterThanOrEqual(60); for (const r of Object.keys(ROLES)) expect(LOGROS.filter((l: Logro) => l.rol === r).length).toBeGreaterThan(2); });
  it('cada contador es una razón que el juego da de verdad', () => {
    const K = new Set<string>(); for (const l of LOGROS) l.f({ c: new Proxy({}, { get: (_o, k) => { K.add(String(k)); return 0; } }), v: {} });
    const src = readdirSync('next').filter((f) => f.endsWith('.js')).map((f) => readFileSync('next/' + f, 'utf8').replace(/export const LOGROS[\s\S]*?\n\]\.map/, '')).join('\n'); const falta = [...K].filter((k) => !new RegExp(`['"\`]${k}['"\`]`).test(src)); expect(falta).toEqual([]);
  });
  it('se cumplen una vez y los del otro lado ni se miran en limpio', () => { const e = sanaLogros({ c: { cosecha: 1, contrabando: 3 } }); expect(cumplidos(e, cero).map((l: Logro) => l.id)).toEqual(['cosecha1']); expect(cumplidos(e, { oscuro: 1 }).map((l: Logro) => l.id)).toContain('contrabando'); e.h.cosecha1 = 1; expect(cumplidos(e, cero)).toEqual([]); expect(clave('3 misiones')).toBe('misión'); expect(sanaLogros({ h: 3, c: { a: -1, b: 'x' } })).toEqual({ h: {}, c: {} }); });
});
