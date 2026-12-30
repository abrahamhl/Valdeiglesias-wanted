// Las cuatro ruedas del coche que llevas, en lo que haya debajo: calle, rampa, escaleras de la iglesia o plataforma. Si el suelo se acaba,
// el coche vuela con el impulso que llevaba y cae con su peso. El tráfico sigue por las calles con las cuentas del juego, que son más baratas.
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Lo que da de sí la suspensión (m): hasta ahí la carrocería sube y baja, pero las ruedas no se despegan. */
export const RECORRIDO = .24;
/**
 * Un paso en vertical. y altura de la carrocería, vy velocidad, s suelo, vs velocidad con la que sube o baja el suelo bajo las ruedas.
 * Una arruga del terreno la traga el muelle; solo se vuela si el suelo se acaba de verdad (rampa, bancal, cambio de rasante a lo loco).
 * Devuelve { y, vy, piso, aire, golpe }: piso, dónde se dibuja; golpe, a cuánto cae (m/s) contra la cuesta donde toca, y solo si venía por el aire.
 */
export function cae(y, vy, s, dt, vs = 0, g = 21) {
  const volaba = y - s > RECORRIDO, v1 = vy - (volaba ? g : 38) * dt, y1 = y + v1 * dt; // pegado al suelo tira también la carga de los muelles
  if (y1 > s) return { y: y1, vy: v1, piso: Math.max(s, y1 - RECORRIDO), aire: y1 - s > RECORRIDO, golpe: 0 };
  const k = 1 - Math.exp(-dt / .09); return { y: s, vy: volaba ? vs : vy + (vs - vy) * k, piso: s, aire: false, golpe: volaba ? Math.max(0, vs - v1) : 0 };
}
export function creaRuedas(g) {
  const p = g.player; let ult = null, vol = 0; const en = (c, x, z) => g.groundAt(x, z, (c.piso ?? g.hgt(x, z)) + .5);
  const api = {
    suelo: en, get aire() { return !!p.car?.vuela; },
    /** Coloca el coche del jugador. false: que lo haga el juego. */
    pon(c, dt) {
      if (c !== p.car || c.bike || c.aire || c.agua || c.tren || c.tanque || g.S.inside) { if (c.piso !== undefined && c !== p.car) { const pl = en(c, c.x, c.z) - g.hgt(c.x, c.z) > .15; if (!pl) { c.piso = undefined; c.vuela = false; return false; } } else return false; }
      const f0 = Math.sin(c.yaw), f1 = Math.cos(c.yaw); if (c !== ult || Math.hypot(c.x - c.xR, c.z - c.zR) > 8) { ult = c; c.piso = g.hgt(c.x, c.z); if (c === p.car) c.piso = Math.max(c.piso, g.groundAt(c.x, c.z, c.mesh.position.y + .2)); c.vyR = 0; c.cuerpo = c.piso; } c.xR = c.x; c.zR = c.z;
      const hf = en(c, c.x + f0 * 1.4, c.z + f1 * 1.4), hb = en(c, c.x - f0 * 1.4, c.z - f1 * 1.4), hl = en(c, c.x + f1 * .85, c.z - f0 * .85), hr = en(c, c.x - f1 * .85, c.z + f0 * .85), s = (hf + hb + hl + hr) / 4, q = cae(c.cuerpo ?? c.piso, c.vyR ?? 0, s, dt, lim((c.vx * f0 + c.vz * f1) * (hf - hb) / 2.8, -12, 7)), M = c.mesh; c.piso = q.piso; c.cuerpo = q.y; c.vyR = q.vy; c.vuela = q.aire; vol = q.aire ? vol + dt : 0;
      if (q.golpe > 5 && c === p.car) { g.sacude?.(Math.min(.8, q.golpe * .06)); window.__next?.golpe?.(q.golpe * .7); if (q.golpe > 10) c.hp -= (q.golpe - 10) * 2.2; }
      M.position.set(c.x, q.piso + .3, c.z); const rx = -Math.atan2(hf - hb, 2.8), rz = Math.atan2(hl - hr, 1.7), k = q.aire ? Math.min(1, dt * 1.2) : Math.min(1, dt * 14); c.rxR = vol > 0 ? (c.rxR ?? rx) + (lim(-q.vy * .035, -.3, .45) - (c.rxR ?? rx)) * k : (c.rxR ?? rx) + (rx - (c.rxR ?? rx)) * k; c.rzR = (c.rzR ?? rz) + ((q.aire ? 0 : rz) - (c.rzR ?? rz)) * k; M.rotation.set(c.rxR, c.yaw, c.rzR); c.slope = q.aire ? 0 : (hf - hb) / 2.8; return true;
    },
  };
  /** La moto que llevas: dos ruedas, sube a las rampas, vuela y cae. */
  api.moto = (c, dt = .016) => {
    if (g.S.inside) return false; const f0 = Math.sin(c.yaw), f1 = Math.cos(c.yaw); if (c !== ult || c.piso === undefined || Math.hypot(c.x - c.xR, c.z - c.zR) > 8) { ult = c; c.piso = Math.max(g.hgt(c.x, c.z), g.groundAt(c.x, c.z, c.mesh.position.y + .4)); c.vyR = 0; c.cuerpo = c.piso; c.rxR = undefined; } c.xR = c.x; c.zR = c.z;
    const hf = en(c, c.x + f0 * .8, c.z + f1 * .8), hb = en(c, c.x - f0 * .8, c.z - f1 * .8), fw = c.vx * f0 + c.vz * f1, q = cae(c.cuerpo, c.vyR, (hf + hb) / 2, dt, lim(fw * (hf - hb) / 1.6, -12, 8)), M = c.mesh; c.piso = q.piso; c.cuerpo = q.y; c.vyR = q.vy; c.vuela = q.aire; vol = q.aire ? vol + dt : 0;
    if (q.golpe > 6) { g.sacude?.(Math.min(.7, q.golpe * .05)); window.__next?.golpe?.(q.golpe * .5); if (q.golpe > 13) c.hp -= (q.golpe - 13) * 2.4; } // la suspensión de campo traga más que la de un coche
    const rx = q.aire ? lim(-q.vy * .04, -.35, .4) : -Math.atan2(hf - hb, 1.6), k = Math.min(1, dt * (q.aire ? 2.2 : 14)); c.rxR = (c.rxR ?? rx) + (rx - (c.rxR ?? rx)) * k;
    const la = q.aire ? 0 : -c.steer * lim(Math.abs(fw) / 14, 0, 1) * 1.1; c.rzR = (c.rzR ?? la) + (la - (c.rzR ?? la)) * Math.min(1, dt * 12); M.position.set(c.x, q.piso, c.z); M.rotation.set(c.rxR, c.yaw, c.rzR); c.slope = q.aire ? 0 : (hf - hb) / 1.6; return true;
  };
  return api;
}
