// Manos y pies donde tienen que estar. Encima de la animación que toque, estira brazos y piernas (dos huesos cada uno) hasta un punto del
// mundo: la barra del ala delta, las presas de una pared, la manilla de un coche. Se hace justo antes de dibujar y no guarda nada en la partida.
import { codo } from './jinete.js';
const T = globalThis.window?.THREE, va = (a, b, k) => a + (b - a) * k;
const PIEZAS = { mi: ['upperarm_l', 'lowerarm_l', 'hand_l'], md: ['upperarm_r', 'lowerarm_r', 'hand_r'], pi: ['thigh_l', 'calf_l', 'foot_l'], pd: ['thigh_r', 'calf_r', 'foot_r'] };
/**
 * Un miembro que trepa: se queda agarrado a su sitio del mundo y, cuando el cuerpo se ha alejado, suelta y busca la siguiente presa.
 * `r` es dónde le gustaría estar ahora, `v` hacia dónde va el cuerpo; devuelve si está en el aire. Nunca se sueltan dos parejas a la vez.
 */
export function busca(m, r, v, paso, dt, puede) {
  if (!m.p) { m.p = [...r]; m.k = 1; return false; }
  if (m.k < 1) { m.k = Math.min(1, m.k + dt * m.vel); const e = m.k * m.k * (3 - 2 * m.k); for (let i = 0; i < 3; i++) m.p[i] = va(m.a[i], m.b[i], e); m.fuera = Math.sin(m.k * Math.PI) * .13; return m.k < 1; }
  const d = Math.hypot(r[0] - m.p[0], r[1] - m.p[1], r[2] - m.p[2]); if (d > 1.6) { m.p = [...r]; return false; } if (d < paso || !puede) return false;
  m.a = [...m.p]; m.b = r.map((q, i) => q + v[i] * paso * .85); m.k = 0; m.vel = 5.2; return true;
}
export function creaPostura(g) {
  if (!T) return null; const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), D = new T.Vector3(), E = new T.Vector3(), O = new T.Vector3(), d = new T.Vector3(), q = new T.Quaternion(), w = new T.Quaternion(), L = [];
  const gira = (h, de, a) => { q.setFromUnitVectors(de.normalize(), a.normalize()); h.parent.getWorldQuaternion(w); h.quaternion.premultiply(w.clone().invert().multiply(q).multiply(w)); h.updateMatrixWorld(true); };
  /** Lleva una mano o un pie a (x, y, z). (cx, cy, cz): hacia dónde dobla el codo o la rodilla, en el mundo. k: cuánto (0-1). */
  function lleva(sk, pieza, x, y, z, cx, cy, cz, k = 1) {
    const b = sk?.bones, [n1, n2, n3] = PIEZAS[pieza], s = b?.[n1], e = b?.[n2], n = b?.[n3]; if (!s || !e || !n || k <= 0) return false; s.getWorldPosition(A); e.getWorldPosition(B); n.getWorldPosition(C); O.set(x, y, z); if (k < 1) O.lerp(C, 1 - k);
    const a = A.distanceTo(B), l = B.distanceTo(C); d.copy(O).sub(A); const r = codo(a, l, d.length()); d.normalize(); D.set(cx, cy, cz); D.addScaledVector(d, -D.dot(d)); if (D.lengthSq() < 1e-5) D.set(.01, 1, 0); D.normalize();
    E.copy(d).multiplyScalar(r.coseno * a).addScaledVector(D, Math.sqrt(Math.max(0, 1 - r.coseno ** 2)) * a).add(A); gira(s, B.sub(A), E.clone().sub(A)); e.getWorldPosition(B); n.getWorldPosition(C); gira(e, C.sub(B), O.clone().sub(B)); return true;
  }
  /** Gira un hueso alrededor de un eje del mundo. */
  function tuerce(sk, hueso, ex, ey, ez, ang) { const h = sk?.bones?.[hueso]; if (!h || !ang) return; h.parent.getWorldQuaternion(w); D.set(ex, ey, ez).applyQuaternion(w.invert()); h.quaternion.premultiply(q.setFromAxisAngle(D, ang)); h.updateMatrixWorld(true); }
  /** ¿Tiene esqueleto y se ve? Deja sus matrices al día. */
  const lista = (gr) => { const sk = gr?.userData.sk; if (!sk?.on || !sk.root || !gr.visible || !sk.bones?.upperarm_l) return null; gr.updateWorldMatrix(true, false); sk.root.updateMatrixWorld(true); return sk; };
  return { lleva, tuerce, lista, /** f(dt) se llama cada fotograma con los esqueletos ya puestos. */ mete(f) { L.push(f); }, antes(dt) { for (let i = 0; i < L.length; i++) L[i](dt); } };
}
