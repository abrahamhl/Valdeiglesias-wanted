import { readFileSync, readdirSync } from 'node:fs';
import * as acorn from 'acorn';
import { describe, expect, it } from 'vitest';

type Nombres = { pon(t: string): string; suyo(n: string): void; GENTE: Record<string, string>; SITIOS: Record<string, string> };
const w = {} as { __nombres: Nombres }; new Function('window', readFileSync('next/nombres-previa.js', 'utf8'))(w); const N = w.__nombres;

describe('nombres', () => {
  it('cambiar dos veces da lo mismo que cambiar una', () => { for (const v of [...Object.values(N.GENTE), ...Object.values(N.SITIOS)]) expect(N.pon(v)).toBe(v); });
  it('dos sitios no se llaman igual por casualidad', () => {
    const D = new Map<string, string[]>(); for (const [a, b] of Object.entries(N.SITIOS)) D.set(b, [...(D.get(b) ?? []), a]);
    expect([...D].filter(([, a]) => a.length > 1).flatMap(([, a]) => a).sort()).toEqual(['Bar Araceli', 'Bar David-Araceli', 'Carrefour', 'Eneldo', 'Eneldo Nature', 'Joyería Relojería Rubí', 'Joyería Rubí', 'Supeco'].sort());
  });
  it('no queda ninguno de los de antes, ni en mayúsculas', () => {
    const VIEJOS = /\b(mamelo|daperez|yisus|furti|igli|gusa|congui|jareto|wisimis?|otmane|gorito|cacharra|porroncho|carrefour|mercadona|maxi dia|lillo's|pasa y monta|quevedo|lastras|telemadrid|hacendado|amazon|instagram|whatsapp|repsol)\b/i, mal: string[] = [];
    for (const [f, sourceType] of [['game.js', 'script'] as const, ...readdirSync('next').filter((f) => /\.js$/.test(f) && f !== 'nombres-previa.js').map((f) => ['next/' + f, 'module'] as const)])
      acorn.parse(readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType, onToken: (t) => { const v = (t as unknown as { value?: unknown }).value; if ((t.type.label === 'string' || t.type.label === 'template') && typeof v === 'string' && /[A-ZÁÉÍÓÚ]/.test(v) && VIEJOS.test(N.pon(v))) mal.push(f + ': ' + v.slice(0, 90)); } });
    for (const v of readFileSync('historia/personajes.yaml', 'utf8').split('\n')) if (v.trim().startsWith('- ') && VIEJOS.test(N.pon(v))) mal.push(v); expect(mal).toEqual([]);
  });
  it('el nombre de quien juega no se toca', () => { expect(N.pon('Rocío está aquí')).toBe('Jacinta está aquí'); N.suyo('Rocío'); expect(N.pon('Rocío está aquí')).toBe('Rocío está aquí'); });
  it('el artículo casa con el nombre nuevo', () => { expect(N.pon("Noche en el Lillo's")).toBe('Noche en La Verbena'); expect(N.pon("Ven al Lillo's")).toBe('Ven a La Verbena'); expect(N.pon("la puerta del Lillo's")).toBe('la puerta de La Verbena'); });
});
