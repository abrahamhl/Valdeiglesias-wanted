import { readFileSync, readdirSync } from 'node:fs';
import { expect, it } from 'vitest';
// Una tabla por calidad sin su valor para «rtx» da NaN: así se quedó sin monte entero la calidad más alta.
it('toda tabla numérica por nivel de calidad tiene valor para rtx', () => {
  const mal: string[] = [];
  for (const f of readdirSync('next').filter((n) => n.endsWith('.js'))) for (const m of readFileSync('next/' + f, 'utf8').matchAll(/\{[^{}]*\balto: [\d.]+[^{}]*\bultra: [\d.]+[^{}]*\}/g)) if (!/\brtx: [\d.]+/.test(m[0])) mal.push(f + ' ' + m[0]);
  expect(mal).toEqual([]);
});
