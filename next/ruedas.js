// Las cuatro ruedas del coche que llevas, en lo que haya debajo: calle, rampa, escaleras de la iglesia o plataforma. Si el suelo se acaba,
// el coche vuela con el impulso que llevaba y cae con su peso. El tráfico sigue por las calles con las cuentas del juego, que son más baratas.
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Lo que da de sí la suspensión (m): hasta ahí la carrocería sube y baja, pero las ruedas no se despegan. */
export const RECORRIDO = .3;
/**
 * Un paso en vertical. y altura de la carrocería, vy velocidad, s suelo, vs velocidad con la que sube o baja el suelo bajo las ruedas.
 * Una arruga del terreno la traga el muelle; solo se vuela si el suelo se acaba de verdad (rampa, bancal, cambio de rasante a lo loco).
 * `rampa`: vienes de una rampa o una plataforma y el salto es a propósito. En la calle y en el monte las ruedas se agarran mucho más: un
 * cambio de rasante a 110 km/h no puede echarte a volar.
 * Devuelve { y, vy, piso, aire, golpe }: piso, dónde se dibuja; golpe, a cuánto cae (m/s) contra la cuesta donde toca, y solo si venía por el aire.
 */
export function cae(y, vy, s, dt, vs = 0, g = 21, rampa = true) {
  const volaba = y - s > RECORRIDO, v1 = vy - (volaba ? rampa ? g : g * 1.35 : rampa ? 38 : 95) * dt, y1 = y + v1 * dt; // pegado al suelo tira también la carga de los muelles
  if (y1 > s) return { y: y1, vy: v1, piso: Math.max(s, y1 - RECORRIDO), aire: y1 - s > RECORRIDO, golpe: 0 };
  const k = 1 - Math.exp(-dt / .09); return { y: s, vy: volaba ? vs : vy + (vs - vy) * k, piso: s, aire: false, golpe: volaba ? Math.max(0, vs - v1) : vs - vy > 7 ? vs - vy : 0 }; // (el último fotograma de una caída puede pillarlo ya dentro del recorrido)
}
/** Lo que cuesta caer a v m/s: [chapa, cuerpo], de 0 a 100. Una moto de campo traga más con la suspensión y menos con el piloto. */
export const caida = (v, moto = false, peso = 1) => moto ? [Math.max(0, v - 13) * 2.2, Math.max(0, v - 14) * 2.6] : [Math.min(60, Math.max(0, v - 10) ** 2 * .24 * peso), Math.max(0, v - 15) * 1.4];
/** Peso de lo que llevas, 1 = turismo de 1.300 kg. Un camión se hunde más, cabecea antes y tarda más en levantar el morro. */
export const pesa = (c) => c.isTruck || c.camion ? 2.6 : c.nxF?.e?.alto > 1.62 ? 1.45 : 1;
/** cae() repartido en pasos de 1/60 como mucho, con el suelo subiendo o bajando poco a poco entre s0 y s1: igual a 15 que a 60 imágenes. */
export function caeFino(y, vy, s0, s1, dt, vs, g, rampa) {
  const n = Math.max(1, Math.min(8, Math.ceil(dt * 60 - .2))); let q = null, golpe = 0; for (let i = 1; i <= n; i++) { q = cae(y, vy, s0 + (s1 - s0) * i / n, dt / n, vs, g, rampa); y = q.y; vy = q.vy; golpe = Math.max(golpe, q.golpe); } q.golpe = golpe; return q;
}
export function creaRuedas(g) {
  const p = g.player; let ult = null, vol = 0; const en = (c, x, z) => g.groundAt(x, z, (c.piso ?? g.hgt(x, z)) + .5);
  /** ¿Lo que pisa es una rampa o una tarima, y no el terreno? Dura un poco: al salir por el borde sigues saltando. */
  const deRampa = (c, s, dt) => { c.tRa = s - g.hgt(c.x, c.z) > .15 ? .6 : Math.max(0, (c.tRa ?? 0) - dt); return c.tRa > 0; };
  /** La carrocería no copia cada piedra: sigue al suelo con un muelle corto, sin separarse más de un palmo. */
  const blando = (c, y, dt, aire) => { const a = c.yB ?? y, q = aire ? y : a + (y - a) * (1 - Math.exp(-16 * dt)); return c.yB = lim(q, y - .1, y + .1); };
  /** Caer: hasta 9 m/s lo traga la suspensión; de ahí en adelante, chapa, y a quien va dentro solo le llega lo que sobra. */
  const aterriza = (c, v, moto) => { if (v < 5) return; g.sacude?.(Math.min(.7, v * .045)); window.__next?.golpe?.(v * .6); const [chapa, cuerpo] = caida(v, moto, pesa(c) ** .5); c.hp -= chapa / (window.__next?.coraza?.(c) ?? 1); if (cuerpo) g.S.hp = Math.max(Math.min(g.S.hp, 4), g.S.hp - cuerpo); };
  const api = {
    suelo: en, get aire() { return !!p.car?.vuela; },
    /** Coloca el coche del jugador. false: que lo haga el juego. */
    pon(c, dt) {
      if (c !== p.car || c.bike || c.aire || c.agua || c.tren || c.tanque || g.S.inside) { if (c.piso !== undefined && c !== p.car) { const pl = en(c, c.x, c.z) - g.hgt(c.x, c.z) > .15; if (!pl) { c.piso = undefined; c.vuela = false; return false; } } else return false; }
      const f0 = Math.sin(c.yaw), f1 = Math.cos(c.yaw); if (c !== ult || Math.hypot(c.x - c.xR, c.z - c.zR) > 8) { ult = c; c.piso = g.hgt(c.x, c.z); if (c === p.car) c.piso = Math.max(c.piso, g.groundAt(c.x, c.z, c.mesh.position.y + .2)); c.vyR = 0; c.cuerpo = c.piso; c.sR = undefined; c.yB = undefined; } c.xR = c.x; c.zR = c.z;
      const hf = en(c, c.x + f0 * 1.4, c.z + f1 * 1.4), hb = en(c, c.x - f0 * 1.4, c.z - f1 * 1.4), hl = en(c, c.x + f1 * .85, c.z - f0 * .85), hr = en(c, c.x - f1 * .85, c.z + f0 * .85), s = (hf + hb + hl + hr) / 4, pe = pesa(c), q = caeFino(c.cuerpo ?? c.piso, c.vyR ?? 0, c.sR ?? s, s, dt, lim((c.vx * f0 + c.vz * f1) * (hf - hb) / 2.8, -14, 7), 19, deRampa(c, s, dt)), M = c.mesh; c.sR = s; c.piso = q.piso; c.cuerpo = q.y; c.vyR = q.vy; c.vuela = q.aire; vol = q.aire ? vol + dt : 0;
      if (c === p.car) aterriza(c, q.golpe, false);
      M.position.set(c.x, blando(c, q.piso, dt, q.aire) + .3, c.z); const rx = -Math.atan2(hf - hb, 2.8), rz = Math.atan2(hl - hr, 1.7), k = q.aire ? Math.min(1, dt * 1.2) : Math.min(1, dt * 14); c.rxR = vol > 0 ? (c.rxR ?? rx) + (lim(-q.vy * .035 * pe, -.3, .5) - (c.rxR ?? rx)) * k : (c.rxR ?? rx) + (rx - (c.rxR ?? rx)) * k; c.rzR = (c.rzR ?? rz) + ((q.aire ? 0 : rz) - (c.rzR ?? rz)) * k; M.rotation.set(c.rxR, c.yaw, c.rzR); c.slope = q.aire ? 0 : (hf - hb) / 2.8; return true;
    },
  };
  /** La moto que llevas: dos ruedas, sube a las rampas, vuela y cae. */
  api.moto = (c, dt = .016) => {
    if (g.S.inside) return false; const f0 = Math.sin(c.yaw), f1 = Math.cos(c.yaw); if (c !== ult || c.piso === undefined || Math.hypot(c.x - c.xR, c.z - c.zR) > 8) { ult = c; c.piso = Math.max(g.hgt(c.x, c.z), g.groundAt(c.x, c.z, c.mesh.position.y + .4)); c.vyR = 0; c.cuerpo = c.piso; c.sR = undefined; c.yB = undefined; c.rxR = undefined; } c.xR = c.x; c.zR = c.z;
    const hf = en(c, c.x + f0 * .8, c.z + f1 * .8), hb = en(c, c.x - f0 * .8, c.z - f1 * .8), fw = c.vx * f0 + c.vz * f1, s = (hf + hb) / 2, q = caeFino(c.cuerpo, c.vyR, c.sR ?? s, s, dt, lim(fw * (hf - hb) / 1.6, -12, 8), 21, deRampa(c, s, dt) || !!window.__next?.campo?.suelo?.brinca && Math.abs(fw) > 12), M = c.mesh; c.sR = s; c.piso = q.piso; c.cuerpo = q.y; c.vyR = q.vy; c.vuela = q.aire; vol = q.aire ? vol + dt : 0;
    aterriza(c, q.golpe, true);
    const rx = q.aire ? lim(-q.vy * .04, -.35, .4) : -Math.atan2(hf - hb, 1.6), k = Math.min(1, dt * (q.aire ? 2.2 : 14)); c.rxR = (c.rxR ?? rx) + (rx - (c.rxR ?? rx)) * k;
    const la = q.aire ? 0 : -c.steer * lim(Math.abs(fw) / 14, 0, 1) * 1.1; c.rzR = (c.rzR ?? la) + (la - (c.rzR ?? la)) * Math.min(1, dt * 12); M.position.set(c.x, blando(c, q.piso, dt, q.aire), c.z); M.rotation.set(c.rxR, c.yaw, c.rzR); c.slope = q.aire ? 0 : (hf - hb) / 1.6; return true;
  };
  return api;
}
