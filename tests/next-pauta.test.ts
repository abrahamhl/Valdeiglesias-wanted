import { expect, it } from 'vitest';
// @ts-expect-error los módulos de Next son JavaScript sin tipos
import { creaPauta } from '../next/ritmo.js';

const corre = (p: { mide(ms: number): boolean; a30: boolean }, L: number[], s: number) => { let t = 0, i = 0; while (t < s * 1000) { const ms = L[i++ % L.length]; t += ms; p.mide(ms); } return p.a30; };
it('a 60 de verdad no se toca', () => { expect(corre(creaPauta(), [16.7], 30)).toBe(false); });
it('un tropezón suelto o un parón de carga no bajan el ritmo', () => { expect(corre(creaPauta(), [16.7, 16.7, 16.7, 16.7, 16.7, 16.7, 33], 30)).toBe(false); expect(corre(creaPauta(), [...Array(30).fill(16.7), 900], 30)).toBe(false); });
it('si va a saltos se queda en 30 en cuatro o cinco segundos, y ya no cambia', () => { const p = creaPauta(); expect(corre(p, [17, 40, 17, 28], 5)).toBe(true); expect(corre(p, [16.7], 10)).toBe(true); p.reinicia(); expect(p.a30).toBe(false); });
