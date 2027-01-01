// Calcula los motores por cilindros (next/cilindros.js) y los guarda en next/sonido/m-x*.mp3, con la tabla de bucles en next/motores-datos.js.
// Uso: node scripts/motores.mjs [motor…]   Necesita ffmpeg. Repetirlo da siempre lo mismo.
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HZ, PLANOS, bucle, hz, regimenes } from '../next/cilindros.js';
const A = 2400, R = new URL('..', import.meta.url).pathname, tmp = mkdtempSync(join(tmpdir(), 'mot-')); // colchón a cada lado: el mp3 mancha los bordes
const DAT = {}; let pesa = 0;
for (const id of Object.keys(PLANOS)) {
  const L = [1, 0].flatMap((c) => regimenes(id).map((r) => bucle(id, r, c))), n = L.length / 2, tot = L.reduce((a, q) => a + q.length + 2 * A, 0), d = new Int16Array(tot), b = []; let o = 0;
  L.forEach((q, i) => { for (let k = 0; k < q.length + 2 * A; k++) d[o + k] = Math.round(q[(((k - A) % q.length) + q.length) % q.length] * 32000); b.push([o + A, q.length]); o += q.length + 2 * A; });
  DAT['x' + id] = { b: regimenes(id).map((r, i) => [...b[i], +hz(id, r).toFixed(2), b[n + i][0], b[n + i][1]]) };
  if (process.argv.length > 2 && !process.argv.includes(id)) continue;
  const raw = join(tmp, id + '.raw'), f = join(R, 'next/sonido/m-x' + id + '.mp3'); writeFileSync(raw, Buffer.from(d.buffer)); execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 's16le', '-ar', String(HZ), '-ac', '1', '-i', raw, '-c:a', 'libmp3lame', '-b:a', '80k', '-map_metadata', '-1', f]); pesa += readFileSync(f).length;
}
rmSync(tmp, { recursive: true });
writeFileSync(join(R, 'next/motores-datos.js'), '// Lo escribe scripts/motores.mjs. [donde empieza, largo, explosiones por segundo, donde empieza sin gas, largo sin gas]\nexport const CALCULADOS = ' + JSON.stringify(DAT) + ';\n');
console.log(Object.keys(DAT).length, 'motores,', Math.round(pesa / 1024), 'KB');
