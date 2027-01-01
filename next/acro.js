// Acrobacias: tonel, rizo y media vuelta en picado. Son vuelo de verdad: el rizo gasta velocidad al subir y, si el motor no da, el aparato se
// queda sin aire arriba y cae. La cámara se inclina, se aleja y tiembla con los G. Sin Three.js: se prueba solo (tests/next-acro.test.ts).
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2;
/** [vueltas de tonel por segundo, G con los que tira, parte del motor que ayuda en la subida, puede hacer rizo] */
export const AGIL = { biplano: [.85, 3.4, .55, 1], ultra: [.55, 2.2, .3, 1], avioneta: [.6, 2.8, .42, 1], caza: [1.25, 6.5, 1.1, 1], jet: [.42, 2.6, .5, 1], hidro: [.28, 0, 0, 0], guerra: [.6, 2.4, .6, 1], heli: [.48, 0, 0, 0] };
/** ¿Se puede empezar? Devuelve null si sí, o por qué no. v: m/s; alto: metros hasta el suelo. */
export function veto(tipo, k, v, min, alto) { const A = AGIL[tipo]; if (!A) return 'Este aparato no está para acrobacias'; if (k !== 'tonel' && !A[3]) return 'Con este, solo toneles'; if (v < min * 1.25) return 'Más velocidad'; if (alto < (k === 'picado' ? 30 + v * v / (A[1] * 9.8) * 2 : k === 'tonel' ? 14 : 10)) return 'Más altura'; return null; }
/** Empieza: k es tonel, rizo o picado; lado: 1 izquierda, -1 derecha. */
export const empieza = (c, k, lado = 1) => { c.acro = { k, lado, u: 0, cab0: c.cab, ala0: c.ala, g: 1 }; };
/**
 * Un paso. Cambia c.cab, c.ala, c.vel y devuelve null si sigue, 'bien' si la ha clavado o 'perdida' si se ha quedado sin aire.
 * En el rizo el radio sale de la velocidad y de los G: despacio es pequeño y cerrado, deprisa es enorme.
 */
export function paso(c, D, dt) {
  const q = c.acro, A = AGIL[c.tipo], min = D.min ?? 12; let v = Math.max(c.vel ?? 0, 1);
  if (q.k === 'tonel') { const T = 1 / A[0]; q.u += dt / T; const s = q.u < 1 ? q.u - Math.sin(q.u * TAU) * .06 : 1; c.ala = q.ala0 * (1 - q.u) + q.lado * TAU * s; c.cab += ((.1 - Math.sin(q.u * Math.PI) * .16) - c.cab) * Math.min(1, dt * 4); q.g = 1.3 + Math.sin(q.u * Math.PI) * 1.2; if (q.u >= 1) { c.ala = 0; c.acro = null; return 'bien'; } return null; }
  const w = A[1] * 9.8 * (q.k === 'rizo' && Math.sin(c.cab) < 0 ? 1.3 : 1) / Math.max(v, min * .9); // giro del morro con esos G
  if (q.k === 'picado' && !q.vuelto) { q.u += dt * A[0] * 2.6; c.ala = q.ala0 * Math.max(0, 1 - q.u) + q.lado * Math.PI * Math.min(1, q.u); c.cab += (0 - c.cab) * Math.min(1, dt * 5); q.g = .6; if (q.u >= 1) { q.vuelto = true; q.u = 0; c.cab = 0; c.ala = q.lado * Math.PI; } return null; }
  const s = q.k === 'picado' ? -1 : 1, tope = q.k === 'picado' ? Math.PI : TAU; q.u += w * dt; c.cab = (q.k === 'picado' ? 0 : q.cab0 * Math.max(0, 1 - q.u)) + s * q.u; if (q.k === 'rizo') c.ala *= Math.exp(-4 * dt);
  v += (-Math.sin(c.cab) * 9.8 + A[2] * (D.acc ?? 9) * .6 * (c.pot ?? .8)) * dt; c.vel = lim(v, 2, D.max * 1.25); q.g = v * w / 9.8 + Math.cos(c.cab) * (q.k === 'picado' ? -1 : 1);
  if (q.k === 'rizo' && v < min * .55) { c.acro = null; c.cab = Math.atan2(Math.sin(c.cab), Math.cos(c.cab)); c.caida = 1.6; return 'perdida'; }
  if (q.u >= tope) { c.acro = null; if (q.k === 'picado') { c.yaw += Math.PI; if (c.yaw > Math.PI) c.yaw -= TAU; } c.cab = 0; c.ala = 0; return 'bien'; }
  return null;
}
