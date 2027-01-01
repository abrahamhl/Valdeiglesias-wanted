// Las casas de fuera del pueblo, hechas con las mismas piezas que construyes tú: su planta de verdad pasada a casillas de 3 m, y los
// cambios que les hace la gente guardados en un texto corto. Solo cuentas (tests/next-caserio.test.ts); se levantan en caserio.js.
import { DEMAT, LADO, PIEZAS, PISOS, hueco, sueltas } from './fortin.js';
const q = (t, m, x, z, n = 0, d = 0) => ({ t, m, x, z, n, d, v: 1 });
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), azar = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Cuántas piezas puede añadir la gente a una casa, y cuántas casas cambiadas se guardan. */
export const EXTRA = 60, TOPE_CASAS = 60, LARGO = 1400;
/** El rectángulo más justo que encierra una planta [[x, z], …]: centro, medidas y giro (lado ancho a lo largo de yaw). */
export function rectangulo(P) {
  let b = null; for (let i = 0; i < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length], l = Math.hypot(bx - ax, bz - az); if (l < .5) continue; const c = (bx - ax) / l, s = (bz - az) / l; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of P) { const u = x * c + z * s, v = -x * s + z * c; x0 = Math.min(x0, u); x1 = Math.max(x1, u); z0 = Math.min(z0, v); z1 = Math.max(z1, v); } const A = (x1 - x0) * (z1 - z0); if (!b || A < b.A) { const u = (x0 + x1) / 2, v = (z0 + z1) / 2; b = { A, x: u * c - v * s, z: u * s + v * c, w: x1 - x0, f: z1 - z0, yaw: -Math.atan2(s, c) }; } } return b;
}
/** De la planta medida a una casa de casillas, o null si no da para una (muy pequeña, enorme o con forma rara). */
export function desdePlanta(P, plantas = 1) {
  let A = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; A += a[0] * b[1] - b[0] * a[1]; } A = Math.abs(A) / 2; const r = rectangulo(P); if (!r || A < 26 || A / r.A < .72) return null;
  const w = Math.round(r.w / LADO), f = Math.round(r.f / LADO); if (Math.min(w, f) < 2 || Math.max(w, f) > 7 || w * f > 24) return null; return { x: r.x, z: r.z, yaw: r.yaw, w, f, fl: lim(plantas, 1, 2) };
}
/** Las piezas de una casa de w × f casillas y fl plantas. Siempre las mismas para la misma semilla. m: 3 = encalada, 1 = piedra. */
export function casa(w, f, fl, sem, m = 3) {
  const L = [], pon = (...a) => L.push(q(...a)), pue = w >> 1;
  for (let n = 0; n < fl; n++) {
    for (let z = 0; z < f; z++) for (let x = 0; x < w; x++) if (!n || x || z) pon('s', n ? 0 : m, x, z, n);
    const cara = (i, k) => azar(sem + k * 7 + n * 31, i) < .52 ? 'w' : 'm';
    for (let x = 0; x < w; x++) { pon(x === pue && !n ? 'p' : cara(x, 1) === 'w' || n && x === pue ? 'w' : 'm', m, x, f - 1, n, 0); pon(cara(x, 2) === 'w' && x ? 'w' : 'm', m, x, -1, n, 0); }
    for (let z = 0; z < f; z++) { pon(z && cara(z, 3) === 'w' && z % 2 ? 'w' : 'm', m, -1, z, n, 1); pon(cara(z, 4) === 'w' && z % 2 ? 'w' : 'm', m, w - 1, z, n, 1); }
    if (n < fl - 1) pon('r', 0, 0, 0, n, 1);
  }
  for (let z = 0; z < f; z++) for (let x = 0; x < w; x++) pon('t', 3, x, z, fl, z % 2 || z === f - 1 && f % 2 ? 2 : 0); // dos aguas por cada dos casillas; la que sobra, un colgadizo
  return L;
}
const n36 = (v) => Math.round(v).toString(36), ENT = /^-?\d{1,2}$/;
/** Lo que ha cambiado de una casa: «quitadas ~ tocadas ~ añadidas». base: sus piezas de fábrica; L: las que hay ahora. */
export function cambios(base, L) {
  const H = new Map(L.map((p) => [hueco(p), p])), B = new Set(), qui = [], toc = [], ana = []; base.forEach((p, i) => { const h = hueco(p), a = H.get(h); B.add(h); if (!a || a.t !== p.t || a.m !== p.m) { qui.push(n36(i)); if (a) ana.push(a); } else if (a.v < .95) toc.push(n36(i) + ':' + Math.max(1, Math.round(a.v * 9))); });
  for (const p of L) if (!B.has(hueco(p))) ana.push(p); if (!qui.length && !toc.length && !ana.length) return '';
  const partes = [qui.join('.'), toc.join('.'), ana.slice(0, EXTRA).map((p) => p.t + [p.m, p.x, p.z, p.n, p.d, Math.max(1, Math.round(p.v * 9))].join()).join(';')]; if (partes.join('~').length > LARGO) partes[1] = ''; return partes.join('~').length > LARGO ? partes[0].slice(0, LARGO).replace(/\.[^.]*$/, '') + '~~' : partes.join('~');
}
/** Al revés: las piezas que quedan. Lo que llega de fuera no es de fiar: lo que no encaja se ignora, y nada queda en el aire. */
export function aplica(base, t) {
  const L = base.map((p) => ({ ...p })); if (typeof t !== 'string' || !t || t.length > LARGO + 10) return L; const [a = '', b = '', c = ''] = t.split('~'), fuera = new Set(), i36 = (s) => { const v = /^[0-9a-z]{1,2}$/.test(s) ? parseInt(s, 36) : -1; return v < base.length ? v : -1; };
  for (const s of a.split('.')) { const i = i36(s); if (i >= 0) fuera.add(i); } for (const s of b.split('.')) { const [k, v] = s.split(':'), i = i36(k ?? ''); if (i >= 0 && /^[1-9]$/.test(v ?? '')) L[i].v = v / 9; }
  const R = L.filter((_, i) => !fuera.has(i)), H = new Set(R.map(hueco)); for (const s of c.split(';').slice(0, EXTRA)) { const k = s[0], V = s.slice(1).split(','); if (!Object.hasOwn(PIEZAS, k ?? '') || V.length !== 6 || !V.every((v) => ENT.test(v))) continue; const [m, x, z, n, d, v] = V.map(Number), p = { t: k, m, x, z, n, d, v: v / 9, mia: 1 }; if (m < 0 || m > 3 || !DEMAT.includes(k) && m || Math.abs(x) > 21 || Math.abs(z) > 21 || n < 0 || n >= PISOS || d < 0 || d > 3 || v < 1 || v > 9 || H.has(hueco(p))) continue; H.add(hueco(p)); R.push(p); }
  const S = new Set(sueltas(R)); return S.size ? R.filter((p) => !S.has(p)) : R;
}
/** Cómo está de entera, de 0 a 100. */
export const entera = (base, L) => { const H = new Map(L.map((p) => [hueco(p), p])); return base.length ? Math.round(base.reduce((s, p) => s + (H.get(hueco(p))?.v ?? 0), 0) / base.length * 100) : 100; };
