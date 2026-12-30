import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// La 0.16.0 salió sin next/vivienda.js: el empaquetador borraba módulos que aún importaba un archivo suelto.
describe('empaquetado', () => {
  it('conserva lo que importan los archivos sueltos, no una lista fija', () => {
    const s = readFileSync('scripts/next-navegador.mjs', 'utf8');
    expect(s).toContain('quedan.add(');
    for (const f of ['scripts/app-pc.mjs', 'scripts/app-android.mjs']) expect(readFileSync(f, 'utf8')).toContain('paquete-arranca.mjs');
  });
});
