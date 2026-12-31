// Lo que se nota de un choque: el parabrisas se astilla, el cuerpo se va hacia delante y, sin cinturón (moto) o a mucha velocidad, sales por delante.
// Mide cuánta velocidad se pierde de un fotograma a otro, así que vale para muros, coches, árboles y piezas construidas, también en el móvil.
// A pie, embestir corriendo a alguien lo tira.
/**
 * Qué pasa al perder dv m/s de golpe: { vida, cristal (0-1), sale }. moto: sin carrocería alrededor; peso: camiones y tanque aguantan más.
 * El que se lleva el golpe es el coche (dano, en fisica.js): dentro duele a partir de 32 km/h y crece con el cuadrado. entero: cómo está el
 * coche (0-1); una chapa ya destrozada protege menos.
 */
export function golpe(dv, moto = false, peso = 1, entero = 1) { const v = dv / peso; return v < 5 ? null : { vida: Math.round((moto ? .11 * Math.max(0, v - 5) ** 2 : .045 * Math.max(0, v - 9) ** 2) * (1.6 - .6 * Math.max(0, Math.min(1, entero)))), cristal: moto ? 0 : Math.max(0, Math.min(1, (v - 8) / 14)), sale: v > (moto ? 12 : 27) }; }

export function creaChoques(g, op, { hoy, prog, cuerpos }) {
  const S = g.S, p = g.player, D = document, C = D.createElement('canvas'); C.id = 'nxCristal'; C.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;opacity:0;transition:opacity .5s'; C.setAttribute('aria-hidden', 'true'); D.body.append(C); let con = null, vx = 0, vz = 0, cd = 0, vuelo = null, roto = 0, tE = 0, quieto = false; try { quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; } catch { /* sin consulta de medios */ }
  function astilla(k) { // una estrella de grietas en una esquina: no tapa la carretera
    const w = C.width = 640, h = C.height = 360, X = C.getContext('2d'), ox = w * (Math.random() < .5 ? .2 : .8), oy = h * (.22 + Math.random() * .2), n = 9 + k * 12 | 0; X.lineCap = 'round'; for (let i = 0; i < n; i++) { let a = i / n * 6.283 + Math.random() * .3, x = ox, y = oy; X.beginPath(); X.moveTo(x, y); for (let j = 0; j < 5; j++) { const l = (14 + Math.random() * 30) * (.6 + k); a += (Math.random() - .5) * .5; x += Math.cos(a) * l; y += Math.sin(a) * l; X.lineTo(x, y); } X.strokeStyle = 'rgba(255,255,255,.62)'; X.lineWidth = .7 + Math.random() * 1.1; X.stroke(); } for (let r = 1; r < 3 + k * 3; r++) { X.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, l = r * 22 * (.7 + k * .5) * (.85 + Math.random() * .3); X.lineTo(ox + Math.cos(a) * l, oy + Math.sin(a) * l); } X.strokeStyle = 'rgba(220,240,255,.36)'; X.lineWidth = .8; X.stroke(); }
    roto = Math.max(roto, k); C.style.opacity = .35 + k * .55;
  }
  /** Golpe de verdad: el bote grave del peso, la chapa que se arruga, el cristal y lo que cae después. k: 0-1; peso: más grande, más grave. */
  let ruido = null;
  function suena(k, peso) {
    const A = g.AC; if (!A || !S.snd || !g.master) return; const t = A.currentTime, R = Math.random, gr = 1 / Math.sqrt(peso), sal = A.createGain(); sal.gain.value = .1 + k * .26; sal.connect(g.master); setTimeout(() => sal.disconnect(), 2600);
    if (!ruido) { ruido = A.createBuffer(1, A.sampleRate * 1.4, A.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
    const o = A.createOscillator(), v = A.createGain(); o.frequency.setValueAtTime(120 * gr, t); o.frequency.exponentialRampToValueAtTime(34 * gr, t + .22); v.gain.setValueAtTime(.95, t); v.gain.exponentialRampToValueAtTime(.001, t + .34); o.connect(v).connect(sal); o.start(t); o.stop(t + .36);
    const capa = (en, dura, tipo, f, q, vol) => { const s = A.createBufferSource(), b = A.createBiquadFilter(), w = A.createGain(); s.buffer = ruido; b.type = tipo; b.frequency.value = f; b.Q.value = q; w.gain.setValueAtTime(0, t + en); w.gain.linearRampToValueAtTime(vol, t + en + .004); w.gain.exponentialRampToValueAtTime(.001, t + en + dura); s.connect(b).connect(w).connect(sal); s.start(t + en, R() * .3, dura + .05); };
    capa(0, .1 + k * .12, 'lowpass', 900 * gr, .7, .9); for (let i = 0; i < 3 + k * 5; i++) capa(.02 + R() * (.1 + k * .22), .06 + R() * .12, 'bandpass', (330 + R() * 1500) * gr, 7 + R() * 9, .75); // chapa: varias notas metálicas que no van juntas
    if (k > .3) for (let i = 0; i < 4 + k * 12; i++) capa(.05 + R() ** 1.6 * .75, .03 + R() * .07, 'bandpass', 3200 + R() * 4600, 14, .3 * k); if (k > .45) for (let i = 0; i < 3; i++) capa(.45 + i * .17 + R() * .1, .07, 'bandpass', 520 + R() * 900, 12, .22);
  }
  function trozos(c, ax, az, a, k) { const x = c.x + ax / a * 1.9, z = c.z + az / a * 1.9, y = g.hgt(c.x, c.z) + .7, so = window.__next?.solidos, col = c.col ?? '#8d9499'; if (so?.on !== false) { so?.restos?.(x, y, z, -ax * .22, -az * .22, 3 + k * 7 | 0, [col, '#17181a', '#c9d6dc', '#d8541f']); } g.puff(g.smokeMat, x, y, z, op.directo ? 2 : 5, { s0: .3, s1: 1.4 + k, vy0: .4, vy1: 1.4, life: .9, spread: 2 }); }
  function sale(c, ax, az, dv) { // por delante, y a rodar
    hoy.baja(); p.volando = true; g.camS.pitch = Math.max(g.camS.pitch, .3); const v = Math.min(13, dv * .55), m = Math.hypot(ax, az) || 1; vuelo = { t: 0, vx: ax / m * v, vz: az / m * v, vy: 4.2 + v * .2, y: g.hgt(c.x, c.z) + 1.15, quieto: 0 }; p.x = c.x + ax / m * .6; p.z = c.z + az / m * .6; p.yaw = Math.atan2(ax, az); p.ocupado = true; p.g.userData.accion = { n: 'SaltoAire', t: 0, v: 1, bucle: true }; p.g.position.set(p.x, vuelo.y, p.z); p.g.rotation.set(0, p.yaw, 0); cuerpos.yo = { g: p.g, st: 'down', lanza: true, x: p.x, z: p.z, y: 1, vx: vuelo.vx, vy: vuelo.vy, vz: vuelo.vz }; g.uiSnd('hurt'); prog.da(2, 'despedido');
  }
  /** Volar, estrellarse, rodar y levantarse. Dónde está lo lleva esto; los huesos, cuerpos.js. */
  function vuela(dt) {
    const q = vuelo, Y = cuerpos.yo; q.t += dt; q.vy -= 12 * dt; q.y += q.vy * dt; p.x += q.vx * dt; p.z += q.vz * dt; p.vx = p.vz = 0; const x = p.x, z = p.z; g.collideCircle(p, .45, 0, q.y); const ex = p.x - x, ez = p.z - z, e = Math.hypot(ex, ez);
    if (e > .02) { const nx = ex / e, nz = ez / e, v = -(q.vx * nx + q.vz * nz); if (v > 0) { q.vx += nx * v * 1.3; q.vz += nz * v * 1.3; if (v > 3) tortazo(v); } } // contra algo que no se puede saltar: rebota y resbala
    const h = g.hgt(p.x, p.z), suelo = q.y <= h; if (suelo) { const caia = -q.vy; q.y = h; q.vy = caia > 3 ? caia * .28 : 0; const f = Math.exp(-(caia > 3 ? 0 : 2.6) * dt); q.vx *= f; q.vz *= f; if (caia > 3) { q.vx *= .72; q.vz *= .72; tortazo(caia); } }
    p.dz = Math.max(0, q.y - h); const v = Math.hypot(q.vx, q.vz); p.y = q.y; p.g.position.set(p.x, h + .08 + p.dz, p.z); if (Y) { Y.x = p.x; Y.z = p.z; Y.y = p.dz + .15; } q.quieto = suelo && v < .7 ? q.quieto + dt : 0;
    if (q.quieto > .75 || q.t > 5.5 || S.over > 0) { vuelo = null; cuerpos.yo = null; p.volando = false; p.dz = 0; for (let i = 0; i < 4; i++) g.collideCircle(p, .5, 0); p.y = g.hgt(p.x, p.z); p.ocupado = false; if (S.over <= 0) p.g.userData.accion = { n: 'Levantarse', t: 0, v: 1.1 }; }
  }
  function tortazo(v) { const h = g.hgt(p.x, p.z), k = Math.min(1, v / 12); g.sacude(.2 + k * .45); suena(.12 + k * .3, .8); g.puff(g.smokeMat, p.x, Math.max(h + .2, vuelo.y), p.z, op.directo ? 2 : 5, { s0: .3, s1: 1.1, vy0: .3, vy1: 1, life: .7, spread: 2 }); }
  return {
    golpe, /** Para probarlo: sales despedido del coche a dv m/s. */ despide(ax, az) { if (p.car && !vuelo) sale(p.car, ax, az, Math.hypot(ax, az)); }, get vuelo() { return vuelo; }, get roto() { return roto; }, astilla,
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; cd -= dt; const c = p.car;
      if (vuelo) vuela(dt);
      if (c && c === con && !c.aire && !c.agua && !c.tren && !S.inside) {
        const ax = vx, az = vz, a = Math.hypot(ax, az), b = Math.hypot(c.vx, c.vz), dv = a > b ? Math.hypot(ax - c.vx, az - c.vz) : 0, r = cd <= 0 && a > 5 ? golpe(dv, !!c.bike, c.tanque || c.pala ? 6 : (c.camion || c.isTruck ? 1.7 : 1) * (1 + ((window.__next?.coraza?.(c) ?? 1) - 1) * .5), c.hp / 100) : null;
        if (dv > 3 && a > 3.5 && cd <= 0) { const pe = c.tanque || c.pala ? 6 : c.camion || c.isTruck ? 2.6 : c.bike ? .5 : 1.2, k = Math.min(1, dv / 20); suena(k, pe); if (dv > 6) trozos(c, ax, az, a, k); if (!r) { cd = .35; g.sacude(.08 + dv / 60); } }
        if (r) { cd = .7; if (r.vida) S.hp -= Math.min(r.vida, S.hp > 25 ? S.hp - 5 : r.vida); if (r.cristal > .05) { if (!quieto) astilla(r.cristal); g.puff(g.sparkMat, c.x + ax / a * 1.8, g.hgt(c.x, c.z) + 1, c.z + az / a * 1.8, op.directo ? 4 : 10, { s0: .04, s1: .13, vy0: .8, vy1: 3.4, life: .6, spread: 3.4 }); } g.sacude(Math.min(1, .15 + dv / 24)); if (r.sale && !p.ocupado) sale(c, ax, az, dv); }
      }
      if (p.car !== con) { con = p.car; if (roto) { roto = 0; C.style.opacity = 0; } } if (con) { vx = con.vx; vz = con.vz; if (roto && con.hp > 99) { roto = 0; C.style.opacity = 0; } }
      // embestida a pie
      if (!c && !S.inside && !p.ocupado && (tE -= dt) <= 0) { const v = Math.hypot(p.vx, p.vz); if (v > 5.4) for (const o of g.peds) { if (o.st === 'down' || o.isChar) continue; const dx = o.x - p.x, dz = o.z - p.z; if (Math.hypot(dx, dz) < .85 && dx * p.vx + dz * p.vz > 0) { tE = 1.2; g.knock(o, { vx: p.vx, vz: p.vz }, v); o.tm = 2.6; g.sacude(.2); g.crime(1); break; } } }
    },
  };
}
