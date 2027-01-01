import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de navegador sin tipos
import { modoInicial, privada, seVe } from '../next/partida.js';
// @ts-expect-error módulo de navegador sin tipos
import { leeSitio } from '../next/voz.js';

describe('cómo quieres jugar', () => {
  it('solo no ve a nadie; con amigos, solo a los de la partida; abierto, a todos menos a los de una partida privada', () => {
    const p = '#f2f2f2|#1e3a5f|#2b1d14|3|~', a = '#f2f2f2|#1e3a5f|#2b1d14'; expect(p.length).toBeLessThanOrEqual(40); expect(privada(p)).toBe(true); expect(privada(a)).toBe(false); expect(privada(undefined)).toBe(false);
    expect([seVe('solo', true, a), seVe('amigos', true, p), seVe('amigos', false, a), seVe('abierto', false, a), seVe('abierto', false, p), seVe('abierto', true, p)]).toEqual([false, true, false, true, false, true]);
  });
  it('quien ya jugaba conserva lo suyo y un enlace con código manda', () => {
    expect(modoInicial({ online: true })).toBe('abierto'); expect(modoInicial({})).toBe('solo'); expect(modoInicial({ sala: 'ABCDEF' })).toBe('amigos'); expect(modoInicial({ guardado: 'solo', online: true })).toBe('solo'); expect(modoInicial({ guardado: 'solo', enlace: 'ABCDEF' })).toBe('amigos'); expect(modoInicial({ guardado: 'x' })).toBe('solo');
  });
  it('la posición directa solo admite cuatro números y un vehículo corto', () => {
    expect(leeSitio('1.5,-2,0.3,4;r:golf')).toEqual({ p: '1.5,-2,0.3,4', v: 'r:golf' }); expect(leeSitio('1,2,3,4;')).toEqual({ p: '1,2,3,4', v: '' });
    for (const x of ['1,2,3;', 'a,b,c,d;', '1,2,3,4', '1,2,3,NaN;', '', null, '1,2,3,4;' + 'x'.repeat(60), 7]) expect(leeSitio(x)).toBeNull();
  });
});
