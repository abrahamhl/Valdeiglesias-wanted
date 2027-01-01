// Qué aguanta cada pared y con qué se rompe: niveles de pico y de delantera del coche, y siempre explosivos. Solo cuentas, sin Three.js
// ni juego (tests/next-recio.test.ts). Las usan ruinas.js (casas del pueblo), guerrilla.js (piezas) y flacos.js (puntos débiles).
/** Nivel de cada material de construir: madera, piedra, hierro y encalado. */
export const DURO = [0, 1, 2, 1];
export const NIVEL = ['a golpes', 'pico de nivel 1', 'pico de nivel 2', 'pico de nivel 3'], DELANTERA = ['cualquier coche', 'coche con defensa (delantera 1)', 'coche con cuña (delantera 2)', 'coche con la cuña grande (delantera 3)'];
/** Radio del casco: ahí no se cae ninguna casa. Fuera, solo se tiran las que no tienen puerta de juego ni negocio. */
export const CASCO = 430;
/** Lo que pide una casa entera, según lo que aguanta (60 a 420). */
export const nivelCasa = (aguante) => aguante < 120 ? 1 : aguante < 230 ? 2 : 3;
/** Fuerza de choque de un vehículo: el tanque y la pala pueden con todo; un camión cuenta como una defensa. */
export const fuerza = (c, arie = 0) => !c || c.bike ? 0 : c.maq === 'mini' ? 2 : c.tanque || c.pala ? 9 : Math.max(c.camion || c.isTruck ? 1 : 0, arie || 0);
export const nivelPico = (h) => Math.max(0, Math.min(3, Math.floor(+h?.pico || 0)));
/** «Solo cae con…», en una línea. */
export const pide = (n, coche = true) => n < 1 ? 'Cae a golpes' : `Solo cae con ${NIVEL[n]}${coche ? `, ${DELANTERA[n]}` : ''} o explosivos`;
/** Daño que entra de verdad: con menos nivel del que pide, nada; con más, sobra fuerza. */
export const entra = (tengo, pideN, dano) => tengo < pideN ? 0 : dano * (1 + .35 * Math.min(3, tengo - pideN));

/** Puntos débiles del casco, de lo más fácil a lo más duro: [nombre, vida, botín mínimo]. */
export const FLACOS = [null, ['Puerta tapiada con tablones', 90, 1], ['Puerta cegada con ladrillo', 210, 2], ['Portón de chapa soldado', 360, 3]];
const az = (x, z, k) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
/** Elige los portales que se pueden forzar: siempre los mismos, repartidos y lejos de negocios y puertas del juego. */
export function elige(P, centro, puertas, n = 26, sep = 42) {
  const L = [], C = P.filter(([x, z]) => Math.hypot(x - centro.x, z - centro.z) < CASCO && !puertas.some((d) => Math.hypot(d.x - x, d.z - z) < 7)).map((q) => [az(q[0], q[1], 5), q]).sort((a, b) => a[0] - b[0]);
  for (const [, [x, z, nx, nz, y0, y1]] of C) { if (L.length >= n) break; if (L.some((o) => Math.hypot(o.x - x, o.z - z) < sep)) continue; const u = az(x, z, 9); L.push({ id: `${Math.round(x)},${Math.round(z)}`, x, z, nx, nz, y0, y1, nivel: u < .5 ? 1 : u < .83 ? 2 : 3 }); } return L;
}
/** Un corte entre una fachada y otra se agarra a ellas: vale si asoma por algún lado del muro. */
export const agarra = (dentroA, dentroM, dentroB) => !(dentroA && dentroM && dentroB);
