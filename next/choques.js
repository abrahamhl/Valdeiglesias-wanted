// Lo que se nota de un choque: el parabrisas se astilla, el cuerpo se va hacia delante y, sin cinturón (moto) o a mucha velocidad, sales por delante.
// Mide cuánta velocidad se pierde de un fotograma a otro, así que vale para muros, coches, árboles y piezas construidas, también en el móvil.
// A pie, embestir corriendo a alguien lo tira.
/** Qué pasa al perder dv m/s de golpe: { vida, cristal (0-1), sale }. moto: sin carrocería alrededor; peso: camiones y tanque aguantan más. */
export function golpe(dv, moto = false, peso = 1) { const v = dv / peso; return v < 5 ? null : { vida: Math.round(Math.max(0, v - (moto ? 6 : 11)) * (moto ? 3 : 2.2)), cristal: moto ? 0 : Math.max(0, Math.min(1, (v - 7) / 11)), sale: v > (moto ? 9.5 : 21) }; }

export function creaChoques(g, op, { hoy, prog }) {
  const S = g.S, p = g.player, D = document, C = D.createElement('canvas'); C.id = 'nxCristal'; C.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;opacity:0;transition:opacity .5s'; C.setAttribute('aria-hidden', 'true'); D.body.append(C); let con = null, vx = 0, vz = 0, cd = 0, vuelo = null, roto = 0, tE = 0, quieto = false; try { quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch { /* sin consulta de medios */ }
  function astilla(k) { // una estrella de grietas en una esquina: no tapa la carretera
    const w = C.width = 640, h = C.height = 360, X = C.getContext('2d'), ox = w * (Math.random() < .5 ? .2 : .8), oy = h * (.22 + Math.random() * .2), n = 9 + k * 12 | 0; X.lineCap = 'round'; for (let i = 0; i < n; i++) { let a = i / n * 6.283 + Math.random() * .3, x = ox, y = oy; X.beginPath(); X.moveTo(x, y); for (let j = 0; j < 5; j++) { const l = (14 + Math.random() * 30) * (.6 + k); a += (Math.random() - .5) * .5; x += Math.cos(a) * l; y += Math.sin(a) * l; X.lineTo(x, y); } X.strokeStyle = 'rgba(255,255,255,.62)'; X.lineWidth = .7 + Math.random() * 1.1; X.stroke(); } for (let r = 1; r < 3 + k * 3; r++) { X.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, l = r * 22 * (.7 + k * .5) * (.85 + Math.random() * .3); X.lineTo(ox + Math.cos(a) * l, oy + Math.sin(a) * l); } X.strokeStyle = 'rgba(220,240,255,.36)'; X.lineWidth = .8; X.stroke(); }
    roto = Math.max(roto, k); C.style.opacity = .35 + k * .55;
  }
  function sale(c, ax, az, dv) { // por delante, y a rodar
    hoy.baja(); const v = Math.min(13, dv * .55), m = Math.hypot(ax, az) || 1; vuelo = { t: 0, vx: ax / m * v, vz: az / m * v, vy: 3.6 + v * .16, y: p.y + .6 }; p.x = c.x + ax / m * 1.2; p.z = c.z + az / m * 1.2; p.yaw = Math.atan2(ax, az); p.ocupado = true; p.g.userData.accion = { n: 'Muere', t: .1, v: 1.6, queda: true }; g.uiSnd('hurt'); prog.da(2, 'despedido');
  }
  return {
    golpe, get vuelo() { return vuelo; }, get roto() { return roto; }, astilla,
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; cd -= dt; const c = p.car;
      if (vuelo) { const q = vuelo; q.t += dt; q.vy -= 12 * dt; q.y += q.vy * dt; p.x += q.vx * dt; p.z += q.vz * dt; p.vx = p.vz = 0; g.collideCircle(p, .4, 0); const h = g.hgt(p.x, p.z); if (q.y <= h) { q.y = h; q.vx *= Math.exp(-6 * dt); q.vz *= Math.exp(-6 * dt); if (!q.toca) { q.toca = true; g.sacude(.6); g.puff(g.smokeMat, p.x, h + .2, p.z, op.directo ? 2 : 5, { s0: .3, s1: 1.1, vy0: .3, vy1: 1, life: .7, spread: 2 }); } } p.dz = Math.max(0, q.y - h); if (q.t > 1.7 || S.over > 0) { vuelo = null; p.dz = 0; p.y = h; p.ocupado = false; if (S.over <= 0) p.g.userData.accion = { n: 'Levantarse', t: 0, v: 1.2 }; } }
      if (c && c === con && !c.aire && !c.agua && !c.tren && !S.inside) {
        const ax = vx, az = vz, a = Math.hypot(ax, az), b = Math.hypot(c.vx, c.vz), dv = a > b ? Math.hypot(ax - c.vx, az - c.vz) : 0, r = cd <= 0 && a > 5 ? golpe(dv, !!c.bike, c.tanque || c.pala ? 6 : c.camion || c.isTruck ? 1.7 : 1) : null;
        if (r) { cd = .7; if (r.vida) S.hp -= Math.min(r.vida, S.hp > 25 ? S.hp - 5 : r.vida); if (r.cristal > .05) { if (!quieto) astilla(r.cristal); g.puff(g.sparkMat, c.x + ax / a * 1.8, g.hgt(c.x, c.z) + 1, c.z + az / a * 1.8, op.directo ? 4 : 10, { s0: .04, s1: .13, vy0: .8, vy1: 3.4, life: .6, spread: 3.4 }); } g.sacude(Math.min(1, .15 + dv / 24)); if (r.sale && !p.ocupado) sale(c, ax, az, dv); }
      }
      if (p.car !== con) { con = p.car; if (roto) { roto = 0; C.style.opacity = 0; } } if (con) { vx = con.vx; vz = con.vz; if (roto && con.hp > 99) { roto = 0; C.style.opacity = 0; } }
      // embestida a pie
      if (!c && !S.inside && !p.ocupado && (tE -= dt) <= 0) { const v = Math.hypot(p.vx, p.vz); if (v > 5.4) for (const o of g.peds) { if (o.st === 'down' || o.isChar) continue; const dx = o.x - p.x, dz = o.z - p.z; if (Math.hypot(dx, dz) < .85 && dx * p.vx + dz * p.vz > 0) { tE = 1.2; g.knock(o, { vx: p.vx, vz: p.vz }, v); o.tm = 2.6; g.sacude(.2); g.crime(1); break; } } }
    },
  };
}
