// La cámara de cine del coche: planos bajos, de lado, desde la cuneta y desde arriba que se van turnando mientras conduces.
// Se elige con el botón de cámara (o la C) yendo al volante. Si algo tapa el coche, corta al plano siguiente.
const T = globalThis.window?.THREE, lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Los planos, en orden: [nombre, segundos, lente]. */
export const PLANOS = [['trasera', 6, 46], ['rueda', 4.5, 58], ['cuneta', 7, 34], ['lado', 5.5, 40], ['alto', 5, 44], ['morro', 4.5, 42]];
/** ¿Toca cortar? t: lo que lleva el plano; tapado: segundos sin ver el coche; lejos: metros hasta él (solo cuenta en la cuneta). */
export const corta = (i, t, tapado, lejos) => t > PLANOS[i][1] || tapado > .35 || PLANOS[i][0] === 'cuneta' && t > 1 && lejos > 38;
/** Lente para que el coche ocupe lo mismo esté donde esté (plano desde la cuneta). */
export const lente = (d) => lim(2 * Math.atan(3.4 / Math.max(3, d)) * 180 / Math.PI, 14, 52);

export function creaCine(g, { tapa }) {
  const p = g.player, P = T && new T.Vector3(), L = T && new T.Vector3(); let i = 0, t = 0, ciego = 0, lado = 1, fijo = null, coche = null, x = 0, y = 0, z = 0, nuevo = true;
  /** Se ve si no hay casas ni otro coche en medio. */
  const ve = (c, py) => { const dx = c.x - P.x, dz = c.z - P.z, l2 = dx * dx + dz * dz || 1, n = 7; for (const o of g.cars) { if (o === c || o.hidden || o.aire) continue; const u = lim(((o.x - P.x) * dx + (o.z - P.z) * dz) / l2, 0, .85), a = P.x + dx * u - o.x, b = P.z + dz * u - o.z; if (a * a + b * b < (u < .12 ? 7.5 : 3)) return false; } for (let k = 1; k < n; k++) { const u = k / n; if (tapa(P.x + (c.x - P.x) * u, P.y + (py + .9 - P.y) * u, P.z + (c.z - P.z) * u)) return false; } return true; };
  /** Coloca el plano que toca; devuelve la lente. */
  function pon(c, py) {
    const s = Math.sin(c.yaw), k = Math.cos(c.yaw), v = Math.hypot(c.vx || 0, c.vz || 0), en = (dx, h, dz) => P.set(c.x + k * dx + s * dz, py + h, c.z - s * dx + k * dz), mira = (dx, h, dz) => L.set(c.x + k * dx + s * dz, py + h, c.z - s * dx + k * dz), n = PLANOS[i][0];
    if (n === 'trasera') { en(lado * .7, .62, -4.7 - v * .02); mira(0, .85, 3); } else if (n === 'rueda') { en(lado * 1.75, .42, -1.9); mira(lado * .7, .55, 3.4); }
    else if (n === 'lado') { en(lado * 5.2, .8, 1.4 - t * .5); mira(0, .75, .5); } else if (n === 'alto') { en(lado * 3, 7.5, -8.5 + t * .6); mira(0, .4, 3); } else if (n === 'morro') { en(lado * 1.5, .7, 5.4); mira(0, .75, 0); }
    else { if (!fijo) { const d = 12 + v * 1.1; en(lado * 5.5, 0, d); fijo = { x: P.x, z: P.z }; } P.set(fijo.x, 0, fijo.z); P.y = Math.max(g.hgt(P.x, P.z) + .7, py - 1); mira(0, .8, 0); return lente(Math.hypot(P.x - c.x, P.z - c.z)); }
    P.y = Math.max(P.y, g.hgt(P.x, P.z) + .35); return PLANOS[i][2];
  }
  const sigue = () => { i = (i + 1) % PLANOS.length; t = 0; ciego = 0; fijo = null; nuevo = true; if (i % 2 === 0) lado = -lado; };
  let puesto = false; const clase = (v) => { if (v !== puesto) document.body.classList.toggle('nxCin', puesto = v); };
  if (T) { const st = document.createElement('style'); st.textContent = 'body.nxCin #nxMira,body.nxCin #mira49{opacity:0!important}'; document.head.append(st); }
  return {
    /** Cada fotograma: con esta cámara no hay punto de mira. */ antes() { clase(this.on); },
    get plano() { return PLANOS[i][0]; }, sigue,
    /** ¿Manda? Solo al volante de algo con ruedas. */
    get on() { const c = p.car; return g.S.cam === 4 && !!c && !c.aire && !c.agua && !c.tren && !c.dentro && !g.S.inside; },
    camara(cam, dt) {
      const c = p.car, py = c.mesh.position.y; if (coche !== c) { coche = c; i = 0; t = 0; fijo = null; nuevo = true; } t += dt; let f = pon(c, py); ciego = ve(c, py) ? 0 : ciego + dt; const quieto = Math.hypot(c.vx || 0, c.vz || 0) < 1.5;
      if (corta(i, t, ciego, Math.hypot(P.x - c.x, P.z - c.z)) || quieto && PLANOS[i][0] === 'cuneta') { for (let n = 0; n < PLANOS.length; n++) { sigue(); if (quieto && PLANOS[i][0] === 'cuneta') continue; f = pon(c, py); if (ve(c, py)) break; } }
      // el coche vibra con los baches y la cámara no: se le va detrás con un poco de retraso
      const q = nuevo || PLANOS[i][0] === 'cuneta' ? 1 : 1 - Math.exp(-14 * dt); if (nuevo) { x = L.x; y = L.y; z = L.z; nuevo = false; } const r = 1 - Math.exp(-18 * dt); x += (L.x - x) * r; y += (L.y - y) * r; z += (L.z - z) * r; if (q === 1) cam.position.copy(P); else { cam.position.x = P.x; cam.position.z = P.z; cam.position.y += (P.y - cam.position.y) * q; }
      cam.up.set(0, 1, 0); cam.lookAt(x, y, z); cam.fov = innerWidth < innerHeight ? Math.min(80, f * 1.4) : f; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    },
  };
}
