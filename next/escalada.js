// Trepar por cualquier pared, como en los juegos de mundo abierto: te acercas, sale el botón, y con él te agarras. Arriba, abajo y a los lados
// con el mando; Espacio (o clic) pega un salto hacia arriba y E (o clic derecho) te suelta. El aguante se gasta subiendo y vuelve al parar.
import { busca } from './postura.js';
const D = globalThis.document, lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Metros por segundo y aguante que cuesta: con ganas (correr) se va más deprisa y se cansa uno el doble. Parado se recupera. */
export const ritmo = (mueve, corre, repisa) => !mueve ? { v: 0, ag: repisa ? .5 : .17 } : corre ? { v: 2.9, ag: -.11 } : { v: 1.9, ag: -.042 };
export const SALTO = { alto: 2.3, dura: .36, ag: .12 };
/** Lo que se puede trepar: desde lo que ya no se sube de un brinco hasta donde llega la vista. */
export const trepable = (dh) => dh > 2.45 && dh < 90;

export function creaEscalada(g, op, aereo) {
  const p = g.player, S = g.S, LI = []; let e = null, apto = null, tB = 0, H = null, P = null, ult = 0;
  const caja = D.createElement('div'), bt = D.createElement('button'), st = D.createElement('style'); caja.id = 'nxAg'; caja.innerHTML = '<b></b><i><u></u></i>'; bt.id = 'nxEs'; bt.type = 'button'; bt.innerHTML = '<b>ESCALAR</b><small></small>';
  st.textContent = '#nxAg{display:none;position:fixed;left:50%;bottom:17%;transform:translateX(-50%);z-index:9;color:#fff;font:700 18px/1.2 "Barlow Condensed","Arial Narrow",sans-serif;text-shadow:0 1px 3px #000;text-align:center;pointer-events:none}#nxAg i{display:block;width:210px;height:9px;margin:4px 0;background:#0008;overflow:hidden}#nxAg u{display:block;height:100%;background:#ffd23f;transform-origin:0 0}#nxEs{position:fixed;left:61%;bottom:33%;z-index:9;display:none;border:0;border-left:4px solid #ffd23f;background:#0c1116d9;color:#fff;padding:9px 18px;min-height:52px;text-align:left;border-radius:3px;cursor:pointer;touch-action:manipulation}#nxEs.on{display:block}body.touch #nxEs{left:auto;right:calc(50% - 170px);bottom:26%;padding:8px 14px}#nxEs b{display:block;font:400 21px/1 Anton,"Arial Narrow",sans-serif}#nxEs small{font:600 14px/1.2 "Barlow Condensed","Arial Narrow",sans-serif;color:#cfd8de}#nxEs:focus-visible{outline:2px solid #ffd23f}'; D.head.append(st); D.body.append(caja, bt);
  bt.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); agarra(); });
  const libre = () => !e && !p.car && !p.ocupado && !p.cl && !S.inside && S.over <= 0 && !g.cine && !g.uiOpen() && !window.__next?.salto?.on;
  // ---------- por dónde se trepa ----------
  /** Una pared recta del pueblo o de un sitio: sale de la caja con la que ya se choca. */
  function deCaja(fx, fz) {
    for (const d of [.45, .75, 1.05]) {
      const q = g.topAt38(p.x + fx * d, p.z + fz * d); if (q.kind !== 'bld' || !q.b || !trepable(q.h - p.y)) continue; const b = q.b; if (b.bot !== undefined && p.y < b.bot - 1.7) continue;
      const dx = p.x - b.x, dz = p.z - b.z, lx = dx * b.c + dz * b.s, lz = -dx * b.s + dz * b.c, ex = Math.abs(lx) - b.hw, ez = Math.abs(lz) - b.hd, porX = ex > ez, sg = Math.sign(porX ? lx : lz) || 1, nl = porX ? [sg, 0] : [0, sg], nx = nl[0] * b.c - nl[1] * b.s, nz = nl[0] * b.s + nl[1] * b.c; if (nx * fx + nz * fz > -.45) continue; // hay que mirar a la pared
      const tx = -nz, tz = nx, c0 = (porX ? b.hw : b.hd) + .34, u0 = dx * tx + dz * tz, medio = (porX ? b.hd : b.hw) - .3; if (medio < .15) continue;
      return { u: lim(u0, -medio, medio), min: -medio, max: medio, nx, nz, alto: (u) => { const X = b.x + nx * (c0 - .75) + tx * u, Z = b.z + nz * (c0 - .75) + tz * u; return g.topAt38(X, Z).h; }, pos: (u, y, o) => { o[0] = b.x + nx * c0 + tx * u; o[1] = b.z + nz * c0 + tz * u; o[2] = nx; o[3] = nz; return o; } };
    } return null;
  }
  const V = [0, 0, 0, 0], W2 = [0, 0, 0, 0];
  /** Riscos y paredes hechos para escalar: cada sitio apunta la suya con su forma de verdad. */
  function deLista(fx, fz) { let m = null, md = 1.5; for (const s of LI) { const dx = p.x - s.cx, dz = p.z - s.cz; if (dx * dx + dz * dz > s.r * s.r || p.y > s.H - 2.45 || p.y < s.H - s.h - 6) continue; const u = s.donde(p.x, p.z); if (u === null) continue; s.pos(u, p.y + 1, V); const d = (p.x - V[0]) * V[2] + (p.z - V[1]) * V[3], l = Math.hypot(p.x - V[0], p.z - V[1]); if (l < md + (d < 0 ? 2.5 : 0) && V[2] * fx + V[3] * fz < .1) { md = Math.max(.2, l); m = { ...s, u, alto: () => s.H }; } } return m; }
  function mira() { const c = Math.hypot(p.vx || 0, p.vz || 0) > 1 ? Math.atan2(p.vx, p.vz) : p.yaw ?? 0, fx = Math.sin(c), fz = Math.cos(c); return deLista(fx, fz) ?? deCaja(fx, fz); }
  // ---------- agarrarse ----------
  function agarra(s = mira(), al = null) {
    if (!s || !libre() && !al) return false; if (e || p.car) return false; s.pos(s.u, p.y, V); e = { s, u: s.u, y: p.y + .25, y0: p.y, ag: 1, t0: performance.now(), al: al ?? s.al, sal: 0, k: 0, x0: p.x, z0: p.z, m: { mi: {}, md: {}, pi: {}, pd: {} }, par: 0, vu: 0, vy: 0, cx: 0, inc: 0 };
    p.ocupado = true; p.vx = p.vz = p.vy = 0; if (S.eq !== 'puno') g.equip?.('puno'); p.g.userData.accion = null; bt.classList.remove('on'); caja.style.display = 'block'; g.uiSnd('pickup');
    H?.abre({ A: brinca, B: () => suelta() }, { A: 'ARRIBA', B: 'SOLTAR' }, H.tac ? 'Mueve el mando para trepar. Para y descansas.' : 'W A S D trepar · Mayús deprisa · Espacio o clic, salto arriba · E o clic derecho, soltarse'); return true;
  }
  function brinca() { if (!e || e.sal > 0 || e.fin) return; if (e.ag < SALTO.ag + .02) return H?.canta('SIN FUERZAS', .8); e.ag -= SALTO.ag; e.sal = SALTO.dura; H?.golpe(.35, 150); }
  function cierra() { caja.style.display = 'none'; p.ocupado = false; p.g.userData.accion = null; p.g.rotation.x = p.g.rotation.z = 0; H?.cierra(); const q = e; e = null; ult = .7; return q; }
  function suelta(agotado) { if (!e) return; const q = cierra(); p.x += V[2] * .35; p.z += V[3] * .35; p.vx = V[2] * 2; p.vz = V[3] * 2; p.vy = 0; if (agotado) { g.hint('¡Sin fuerzas!', 1.6); g.uiSnd('fail'); } const h = p.y - g.hgt(p.x, p.z); if (h > 9) aereo.paracas(); q.al?.(false); }
  function corona() { // el último empujón: de la pared a lo alto
    const q = cierra(), s = (performance.now() - q.t0) / 1000, m = Math.round(q.y - q.y0); p.x = q.fin.x; p.z = q.fin.z; p.y = q.fin.y; p.vy = 0; p.g.position.set(p.x, p.y, p.z); if (m > 9) { g.banner('¡CIMA!', `${m} m en ${s.toFixed(0)} segundos · salta y elige paracaídas o ala delta`, 3.4); g.uiSnd('success'); } q.al?.(true); }
  /** Manos y pies: cada uno en su presa, y se mueven por parejas cruzadas, como trepa la gente. */
  function cuerpo(dt) {
    if (!e || !P) return; const sk = P.lista(p.g); if (!sk) return; const s = e.s, [x, z, nx, nz] = V, tx = -nz, tz = nx, y = p.y, v = [tx * e.vu, e.vy, tz * e.vu], aire = Object.values(e.m).some((q) => q.k < 1), sube = e.fin ? 1 : 0;
    for (const [k, lado, alt, par] of [['mi', -1, 1.78, 0], ['pd', 1, .28, 0], ['md', 1, 1.78, 1], ['pi', -1, .28, 1]]) {
      const mano = k[0] === 'm', l = lado * (mano ? .27 : .19), d = mano ? .33 : .27, alza = (mano ? (par ? .1 : -.06) : (par ? .16 : 0)) + (sube && mano ? -e.k * .9 : 0), yy = y + alt + alza; s.pos(s.vuelta ? e.u - l * s.paso : lim(e.u - l, s.min - .3, s.max + .3), yy, W2); const r = e.fin ? [x - nx * d - tx * l, yy, z - nz * d - tz * l] : [W2[0] - nx * d, yy, W2[1] - nz * d], m = e.m[k];
      if (e.sal > 0 || sube) { m.p = r; m.k = 1; } else { const puede = !aire || e.par === par; if (busca(m, r, v, mano ? .3 : .24, dt, puede)) e.par = par; }
      const f = m.k < 1 ? m.fuera ?? 0 : 0; P.lleva(sk, k, m.p[0] + nx * f, m.p[1], m.p[2] + nz * f, mano ? tx * -lado * .8 + nx * .5 : tx * -lado * .9 + nx * .6, mano ? -.8 : .35, mano ? tz * -lado * .8 + nz * .5 : tz * -lado * .9 + nz * .6);
    }
    P.tuerce(sk, 'head', tx, 0, tz, e.vy >= 0 ? -.35 : .2);
  }
  addEventListener('keydown', (ev) => { if (e || !apto || ev.repeat || g.uiOpen() || /INPUT|TEXTAREA/.test(ev.target?.tagName)) return; if (ev.code !== 'KeyE' || puerta()) return; ev.preventDefault(); ev.stopImmediatePropagation(); agarra(); }, true);
  addEventListener('pointerdown', (ev) => { if (!e || H?.tac || ev.target?.tagName !== 'CANVAS') return; ev.preventDefault(); ev.stopImmediatePropagation(); if (ev.button === 2) suelta(); else brinca(); }, true);
  const puerta = () => g.DOORS.some((d) => !d.room && Math.abs(d.x - p.x) < d.r && Math.abs(d.z - p.z) < d.r && (d.y === undefined || Math.abs(d.y - p.y) < 2.5));
  const api = {
    get activa() { return !!e; }, get alto() { return e ? e.y - e.y0 : 0; }, get apto() { return !!apto; }, get aguante() { return e?.ag ?? 1; }, get estado() { return e; }, agarra: () => agarra(), brinca, suelta: () => suelta(), corona: () => e && remata(),
    set mandos(v) { H = v; }, set postura(v) { P = v; v?.mete(cuerpo); },
    /** Lo llama el salto del juego: si hay pared delante, en vez de saltar se agarra. */
    salta() { if (!op || !libre() || !apto && !mira()) return false; return agarra(); },
    /** Apunta una pared con su forma: { cx, cz, r, H (altura de arriba), h, donde(x, z) -> u, pos(u, y, sale) -> [x, z, nx, nz], min, max, mete, al }. */
    apunta(s) { LI.push(s); return s; },
    /** La cara recta de un sitio del obrador. k: el sitio; o: { alto, x, z, medio }. */
    recta(k, o, al) { const [cx, cz] = k.W(o.x ?? 0, o.z), [ax, az] = k.W((o.x ?? 0) + 1, o.z), tx = ax - cx, tz = az - cz, [bx, bz] = k.W(o.x ?? 0, o.z + 1), nx = bx - cx, nz = bz - cz; return api.apunta({ cx, cz, r: o.medio + 3, H: k.Y0 + o.alto, h: o.alto, min: -o.medio, max: o.medio, al, mete: o.mete ?? 3.3, donde: (x, z) => { const u = (x - cx) * -nz + (z - cz) * nx; return Math.abs(u) > o.medio + .6 ? null : lim(u, -o.medio, o.medio); }, pos: (u, y, s) => { s[0] = cx - nz * u; s[1] = cz + nx * u; s[2] = nx; s[3] = nz; return s; }, tx, tz }); },
    /** Desde un cartel o una puerta: se agarra a la pared apuntada más cercana. */
    empieza(k, al) { let m = null, md = 9; for (const s of LI) { const u = s.donde(p.x, p.z); if (u === null) continue; s.pos(u, p.y + 1, W2); const d = Math.hypot(p.x - W2[0], p.z - W2[1]); if (d < md && p.y < s.H - 2) { md = d; m = { ...s, u, alto: () => s.H }; } } if (m) agarra(m, al ?? m.al); },
    antes(dt) {
      if (!(dt > 0)) return; ult -= dt;
      if (!e) { if ((tB -= dt) <= 0) { tB = .12; apto = ult <= 0 && libre() && p.y - Math.max(g.groundAt(p.x, p.z, p.y), g.roofAt(p.x, p.z, p.y)) < 1.4 ? mira() : null; if (apto) { const h = Math.round(apto.alto(apto.u) - p.y), t = `${h} m · ${H?.tac ? 'toca aquí' : puerta() ? 'Espacio' : 'Espacio o E'}`; if (bt.lastChild.textContent !== t) bt.lastChild.textContent = t; } bt.classList.toggle('on', !!apto); } return; }
      if (S.over > 0 || S.inside || p.car) { cierra().al?.(false); return; }
      const s = e.s, ix = g.uiOpen() ? 0 : lim(g.inp.x || 0, -1, 1), iy = g.uiOpen() ? 0 : lim(g.inp.y || 0, -1, 1), mueve = Math.hypot(ix, iy) > .2, H1 = s.alto(e.u);
      if (e.fin) { e.k = Math.min(1, e.k + dt / .62); const a = Math.min(1, e.k / .6), b = Math.max(0, (e.k - .4) / .6), f = (q) => q * q * (3 - 2 * q); e.y = e.ya + (e.fin.y - e.ya) * f(a); s.pos(e.u, e.y, V); p.x = V[0] + (e.fin.x - V[0]) * f(b); p.z = V[1] + (e.fin.z - V[1]) * f(b); p.y = e.y; p.g.position.set(p.x, p.y, p.z); p.g.rotation.x = Math.sin(e.k * Math.PI) * .5; if (e.k >= 1) corona(); return; }
      const rep = s.repisa?.(e.y) ?? false, r = ritmo(mueve || e.sal > 0, g.inp.run, rep); if (e.sal > 0) { e.sal -= dt; e.y += SALTO.alto / SALTO.dura * dt; e.vy = 1; } else { const n = Math.max(1, Math.hypot(ix, iy)), tu = -ix / n * r.v, ty = iy / n * r.v; e.y += ty * dt; const u = e.u + tu * dt * (s.paso ?? 1), alto2 = s.vuelta ? H1 : s.alto(lim(u, s.min, s.max)); if (s.vuelta || (u > s.min && u < s.max && alto2 > e.y + 1.2)) e.u = u; e.vy = mueve ? ty / r.v : 0; e.vu = mueve ? tu / r.v : 0; e.ag = lim(e.ag + r.ag * dt, 0, 1); }
      s.pos(e.u, e.y, V); e.k = Math.min(1, (e.k ?? 0) + dt * 5); p.x = e.x0 + (V[0] - e.x0) * e.k; p.z = e.z0 + (V[1] - e.z0) * e.k; const su = Math.max(g.groundAt(p.x, p.z, e.y), -1e9); if (e.y < su + .02) { e.y = su + .02; if (iy < -.3 && performance.now() - e.t0 > 500) { suelta(); return; } } p.y = e.y; p.vx = p.vz = p.vy = 0; p.yaw = Math.atan2(-V[2], -V[3]);
      const G = p.g; e.inc += ((mueve ? Math.sin(e.y * 4.2 + e.u * 4) * .07 : Math.sin(performance.now() / 900) * .02) - e.inc) * Math.min(1, dt * 8); G.visible = true; G.position.set(p.x, p.y, p.z); s.pos(e.u, e.y + 1.6, W2); G.rotation.set(lim(Math.atan2((V[0] - W2[0]) * V[2] + (V[1] - W2[1]) * V[3], 1.6), -.25, .7), p.yaw, e.inc); /* en una ladera el cuerpo se echa sobre la roca */ G.userData.accion = null;
      caja.children[1].firstChild.style.transform = `scaleX(${e.ag.toFixed(3)})`; caja.children[1].firstChild.style.background = e.ag < .3 ? '#ff5a3c' : '#ffd23f'; const tx = rep && !mueve ? 'Repisa: respira' : `Quedan ${Math.max(0, Math.round(H1 - e.y))} m`; if (caja.firstChild.textContent !== tx) caja.firstChild.textContent = tx;
      if (H1 - e.y < 1.55) remata(H1); else if (e.ag <= 0) suelta(true);
    },
  };
  function remata(H1 = e.s.alto(e.u)) { const m = e.s.mete ?? 1.05; e.s.pos(e.u, H1, W2); e.fin = { x: W2[0] - W2[2] * m, z: W2[1] - W2[3] * m, y: H1 + .02 }; e.ya = e.y; e.k = 0; }
  return api;
}
