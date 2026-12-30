// Las cuatro ruedas del coche que llevas, en lo que haya debajo: calle, rampa, escaleras de la iglesia o plataforma. Si el suelo se acaba,
// el coche vuela con el impulso que llevaba y cae con su peso. El tráfico sigue por las calles con las cuentas del juego, que son más baratas.
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Un paso en vertical: y altura, vy velocidad, s suelo; tope: lo más deprisa que la cuesta puede lanzarlo hacia arriba. Devuelve { y, vy, aire, golpe }: golpe, a cuánto cae (m/s) si acaba de tocar. */
export function cae(y, vy, s, dt, tope = 9, g = 14) { const y1 = y + (vy - g * dt) * dt; if (y1 > s + .02 && y > s - .3) return { y: y1, vy: vy - g * dt, aire: y1 - s > .12, golpe: 0 }; const sube = lim((s - y) / Math.max(dt, .004), -9, tope), g1 = Math.max(0, -vy); return { y: s, vy: sube, aire: false, golpe: y - s > .02 || g1 > 4 ? g1 : 0 }; }
export function creaRuedas(g) {
  const p = g.player; let ult = null, vol = 0; const en = (c, x, z) => g.groundAt(x, z, (c.piso ?? g.hgt(x, z)) + .5);
  const api = {
    suelo: en, get aire() { return !!p.car?.vuela; },
    /** Coloca el coche del jugador. false: que lo haga el juego. */
    pon(c, dt) {
      if (c !== p.car || c.bike || c.aire || c.agua || c.tren || c.tanque || g.S.inside) { if (c.piso !== undefined && c !== p.car) { const pl = en(c, c.x, c.z) - g.hgt(c.x, c.z) > .15; if (!pl) { c.piso = undefined; c.vuela = false; return false; } } else return false; }
      const f0 = Math.sin(c.yaw), f1 = Math.cos(c.yaw); if (c !== ult || Math.hypot(c.x - c.xR, c.z - c.zR) > 8) { ult = c; c.piso = g.hgt(c.x, c.z); if (c === p.car) c.piso = Math.max(c.piso, g.groundAt(c.x, c.z, c.mesh.position.y + .2)); c.vyR = 0; } c.xR = c.x; c.zR = c.z;
      const hf = en(c, c.x + f0 * 1.4, c.z + f1 * 1.4), hb = en(c, c.x - f0 * 1.4, c.z - f1 * 1.4), hl = en(c, c.x + f1 * .85, c.z - f0 * .85), hr = en(c, c.x - f1 * .85, c.z + f0 * .85), s = (hf + hb + hl + hr) / 4, q = cae(c.piso, c.vyR ?? 0, s, dt, Math.min(8, Math.max(0, (c.vx * f0 + c.vz * f1) * (hf - hb) / 2.8))), M = c.mesh; c.piso = q.y; c.vyR = q.vy; c.vuela = q.aire; vol = q.aire ? vol + dt : 0;
      if (q.golpe > 5 && c === p.car) { g.sacude?.(Math.min(.8, q.golpe * .06)); window.__next?.golpe?.(q.golpe * .7); if (q.golpe > 11) c.hp -= (q.golpe - 11) * 3; }
      M.position.set(c.x, q.y + .3, c.z); const rx = -Math.atan2(hf - hb, 2.8), rz = Math.atan2(hl - hr, 1.7), k = q.aire ? Math.min(1, dt * 1.2) : Math.min(1, dt * 14); c.rxR = vol > 0 ? (c.rxR ?? rx) + (lim(-q.vy * .035, -.3, .45) - (c.rxR ?? rx)) * k : (c.rxR ?? rx) + (rx - (c.rxR ?? rx)) * k; c.rzR = (c.rzR ?? rz) + ((q.aire ? 0 : rz) - (c.rzR ?? rz)) * k; M.rotation.set(c.rxR, c.yaw, c.rzR); c.slope = q.aire ? 0 : (hf - hb) / 2.8; return true;
    },
  };
  return api;
}
