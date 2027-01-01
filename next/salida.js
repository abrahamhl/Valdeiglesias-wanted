// Coche encajado: si pisas unos segundos y no sale del sitio (entre contenedores y una casa, en un corral…), vuelve a la calzada más cercana.
/** Segundos pisando sin salir del sitio que hacen falta. */ export const AGUANTA = 7;
/** Un paso de la cuenta. e: { x, z, t }. Devuelve true cuando toca sacarlo. Maniobrar o hacer rueda no cuenta: solo pisar sin moverse. */
export function encajado(e, x, z, v, gas, mano, dt) {
  if (e.x === undefined) { e.x = x; e.z = z; e.t = 0; }
  if (Math.hypot(x - e.x, z - e.z) > 5) { e.x = x; e.z = z; e.t *= .5; }
  if (Math.abs(gas) > .4 && !mano && v < 2) e.t += dt; else if (v > 5) e.t = Math.max(0, e.t - dt);
  if (e.t < AGUANTA) return false; e.t = 0; return true;
}
export function creaSalida(g) {
  let c = null, e = {};
  return { /** Solo con el coche de calle del jugador. */ mira(k, gas, mano, dt) {
    if (k !== g.player.car || k.vuela || k.hp <= 0) return; if (k !== c) { c = k; e = {}; }
    if (!encajado(e, k.x, k.z, Math.hypot(k.vx, k.vz), gas, mano || k.mo?.rueda, dt)) return;
    const r = g.nearSeg(k.x, k.z, 45, (s) => s.drive); if (!r) return; const s = r.s, t = Math.min(s.len, Math.max(0, r.t)), x = s.ax + s.dx * t, z = s.az + s.dz * t;
    if (Math.hypot(x - k.x, z - k.z) < 1.2 || g.cars.some((o) => o !== k && !o.hidden && Math.hypot(o.x - x, o.z - z) < 4.5)) return; // ya está en la calzada, o hay alguien justo ahí
    const a = Math.atan2(s.dx, s.dz), al = Math.cos(k.yaw - a) < 0 ? a + Math.PI : a; k.x = x; k.z = z; k.yaw = al; k.vx = k.vz = 0; k.fw = 0; g.placeCar(k); g.camS.yaw = al; e = {}; g.hint('Estabas encajado: de vuelta a la calle', 2.5);
  } };
}
