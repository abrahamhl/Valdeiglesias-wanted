import { describe, expect, it } from 'vitest';
// @ts-expect-error módulo de Next sin tipos
import { ESCUDOS, FINAL, melodia, ordenBien, PLACAS, suena } from '../next/historico.js';

describe('Los monumentos por dentro', () => {
  it('las placas dicen dónde están y cuentan algo que cabe en la ventana', () => {
    const salas = ['ayto', 'iglesia', 'castillo', 'refectorio', 'manantial'];
    for (const [sala, titulo, texto] of Object.values(PLACAS) as string[][]) {
      expect(salas).toContain(sala);
      expect(titulo.length).toBeLessThan(40);
      expect(texto.length).toBeLessThan(260);
    }
  });
  it('los escudos solo valen en el orden de la fachada', () => {
    expect(ESCUDOS).toHaveLength(3);
    expect(ordenBien([0, 1, 2])).toBe(true);
    expect(ordenBien([2, 0, 1])).toBe(false);
    expect(ordenBien([0, 1])).toBe(false);
  });
  it('la melodía usa los cuatro tubos y nunca repite tres veces la misma nota', () => {
    for (let k = 0; k < 200; k++) {
      const L = melodia(5) as number[];
      expect(L).toHaveLength(5);
      L.forEach((v, i) => {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThan(4);
        if (i > 1) expect(v === L[i - 1] && v === L[i - 2]).toBe(false);
      });
    }
  });
  it('de las ocho tinajas solo una suena hueca, y cuanto más cerca más grave', () => {
    for (let b = 0; b < 8; b++) {
      const hz = Array.from({ length: 8 }, (_, i) => suena(i, b)[0] as number);
      expect(hz.filter((v) => v === Math.min(...hz))).toHaveLength(1);
      expect(hz.indexOf(Math.min(...hz))).toBe(b);
      expect(hz[(b + 1) % 8]).toBeLessThan(hz[(b + 4) % 8]);
    }
  });
  it('vender paga más dinero que devolver, pero menos experiencia; el truco paga más que las dos', () => {
    expect(FINAL.vende[0]).toBeGreaterThan(FINAL.devuelve[0]);
    expect(FINAL.vende[1]).toBeLessThan(FINAL.devuelve[1]);
    expect(FINAL.doble[0]).toBeGreaterThan(FINAL.vende[0]);
  });
});
