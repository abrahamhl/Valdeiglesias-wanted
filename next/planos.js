// Planos: edificios enteros hechos con las piezas de fortin.js. No hay modelos aparte: cada muro, ventana y teja se paga y se rompe por
// separado. Solo cuentas (tests/next-pueblo.test.ts). Un plano es una lista de piezas en el orden en que se levantan.
import { MATS, coste } from './fortin.js';
const q = (t, m, x, z, n = 0, d = 0) => ({ t, m, x, z, n, d, v: 1 });
const ras = (w, f) => { const L = []; for (let z = 0; z < f; z++) for (let x = 0; x < w; x++) L.push([x, z]); return L; };
/** Las cuatro paredes de una planta de w × f casillas. Cada lado es un texto con una letra por casilla: m muro, w ventana, p puerta, · nada. */
function cerco(w, f, n, m, [fr, at, iz, de]) {
  const L = [], pon = (k, x, z, d) => { if (k && k !== '·') L.push(q(k, m, x, z, n, d)); };
  for (let x = 0; x < w; x++) { pon(fr[x], x, f - 1, 0); pon(at[x], x, -1, 0); } for (let z = 0; z < f; z++) { pon(iz[z], -1, z, 1); pon(de[z], w - 1, z, 1); } return L;
}
/** Tejado a dos aguas: la mitad de delante sube hacia atrás y la de atrás, hacia delante. */
const aguas = (w, f, n, m) => ras(w, f).map(([x, z]) => q('t', m, x, z, n, z >= f / 2 ? 2 : 0));
/** clave → [nombre, para qué, casillas de ancho y fondo, piezas(material de los muros)] */
export const PLANOS = {
  puesto: ['Puesto', 'Una planta con almacén dentro. Para empezar', 1, 1, (m) => [q('s', 0, 0, 0), ...cerco(1, 1, 0, m, ['p', 'm', 'w', 'w']), q('a', 0, 0, 0), q('t', m, 0, 0, 1, 2)]],
  casa: ['Casa de pueblo', 'Dos plantas, balcón y tejado a dos aguas', 3, 3, (m) => [
    ...ras(3, 2).map(([x, z]) => q('s', 0, x, z)), ...cerco(3, 2, 0, m, ['wpw', 'mwm', 'mw', 'mw']), q('r', 0, 0, 0, 0, 1), ...ras(3, 2).filter(([x, z]) => x || z).map(([x, z]) => q('s', 0, x, z, 1)), q('s', 0, 1, 2, 1),
    ...cerco(3, 2, 1, m, ['wpw', 'mwm', 'wm', 'wm']), ...aguas(3, 2, 2, m), q('j', 0, 0, 2), q('j', 0, 2, 2), q('l', 0, 2, 0, 1)]],
  cochera: ['Cochera', 'Portón abierto y banco de trabajo. Cabe el camión', 2, 3, (m) => [...ras(2, 3).map(([x, z]) => q('s', 0, x, z)), ...cerco(2, 3, 0, m, ['··', 'mm', 'mwm', 'mwm']), q('k', 0, 1, 0), ...ras(2, 3).map(([x, z]) => q('t', m, x, z, 1, x ? 3 : 1))]],
  torre: ['Torre del agua', 'Tres pisos con escalera y un vigía arriba', 2, 2, (m) => [
    ...ras(2, 2).map(([x, z]) => q('s', 0, x, z)), ...cerco(2, 2, 0, m, ['pm', 'mm', 'mw', 'wm']), q('r', 0, 0, 0, 0, 1), ...ras(2, 2).filter(([x, z]) => x || z).map(([x, z]) => q('s', 0, x, z, 1)),
    ...cerco(2, 2, 1, m, ['ww', 'mm', 'mw', 'wm']), q('r', 0, 1, 1, 1, 3), ...ras(2, 2).filter(([x, z]) => !(x && z)).map(([x, z]) => q('s', 0, x, z, 2)), q('o', 0, 0, 0, 2), q('l', 0, 1, 0, 2)]],
  patio: ['Patio con jardín', 'Tapia, jardineras y farolas. Lo que más anima un barrio', 4, 3, (m) => [...cerco(4, 3, 0, m, ['m·pm', 'mmmm', 'mwm', 'mwm']), ...[0, 1, 2, 3].map((x) => q('j', 0, x, 0)), q('j', 0, 0, 2), q('l', 0, 3, 2), q('l', 0, 0, 1)]],
};
export const piezas = (k, m = 0) => PLANOS[k]?.[4](m) ?? [];
/** Lo que cuesta de una vez. */
export const total = (L) => { const o = {}; for (const z of L) for (const [k, n] of Object.entries(coste(z.t, z.m))) o[k] = (o[k] || 0) + n; return Object.fromEntries(MATS.filter((k) => o[k]).map((k) => [k, o[k]])); };
