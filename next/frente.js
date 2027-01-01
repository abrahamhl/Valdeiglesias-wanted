// La guerra de barrios, contada por fases: los de otro pueblo se juntan en un paraje, salen en coches por la carretera, entran por la calle que
// peor defendida ven y se ponen a tomar el barrio. Todo se puede parar: reventando la reunión, cortando el convoy o defendiendo la plaza.
// Deciden con memoria: no repiten lo que les ha salido mal, miran dónde no estás y, si refuerzas un sitio, cambian de objetivo.
import { PUEBLOS, barricadas, defensa, monta } from './conquista.js';
import { paraje } from './parajes.js';
const R = Math.random, lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Segundos: hasta el primer ataque, entre uno y otro, lo que dura la reunión y a cuánto van por la carretera (m/s). */
export const TIEMPOS = { primero: 300, entre: [480, 420], reunion: [100, 50], vel: 15 };
export const TACTICAS = { frente: 'Vienen de frente, todos por la misma calle', pinza: 'Se reparten en dos calles para pillaros en medio', zapa: 'Mandan antes a dos a volar las barricadas' };

/** Qué barrio les sale a cuenta. L: [{ id, def, renta, lejos (m hasta ti), suyos (barrios suyos al lado) }]; mem: fallos por barrio. */
export function objetivo(L, mem = {}, azar = R) { let m = null, mejor = -1e9; for (const b of L) { const n = b.renta / 80 + b.suyos * 1.2 + Math.min(1.5, b.lejos / 500) - b.def * .55 - (mem[b.id]?.n ?? 0) * 1.3 + azar() * 1.2; if (n > mejor) { mejor = n; m = b; } } return m; }
/** Cómo entran: según lo que vean, y sin repetir lo que ya les falló allí. */
export function tactica(def, mem = {}) { const Q = def >= 4 ? ['zapa', 'pinza', 'frente'] : def >= 2 ? ['pinza', 'zapa', 'frente'] : ['frente', 'pinza', 'zapa']; return [...Q].sort((a, b) => (mem[a] ?? 0) - (mem[b] ?? 0) || Q.indexOf(a) - Q.indexOf(b))[0]; }
/** Cuántos vienen: la banda, más lo que se ha picado contigo. */
export const fuerza = (f, seguidas, movil) => Math.min(movil ? 7 : 10, f + 3 + Math.min(3, seguidas));
/** Vecinos que salen a defender, según lo montado. */
export const milicia = (o) => 1 + Math.ceil(defensa(o) / 2);
/** Puntos de toma por segundo (de 0 a 100): a los que hay dentro contra lo que defiende. Si no hay nadie, el barrio se recupera. */
export const pulso = (dentro, def) => dentro <= .5 ? -3.5 : lim((dentro - def) * .32 + .15, -2.5, 2.2);
/** Un segundo de pelea sin nadie delante. X: { n atacantes, m vecinos, p toma }; o: obras; ay: ayuda (tú y tus amigos). */
export function sola(X, o, dt, ay = 0) { const d = X.m + defensa(o) * .35 + ay; X.n = Math.max(0, X.n - d * .011 * dt); X.m = Math.max(0, X.m - X.n * .0055 * dt); X.p = lim(X.p + pulso(X.n, d) * dt * .75, 0, 100); return X; }
/** ¿Lo dejan? Cuando quedan tres de cada diez. */
export const huyen = (n, n0) => n <= Math.max(.9, n0 * .3);
/** Punto a s metros del principio de un camino [{x, z}…]. */
export function enCamino(P, s) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b.x - a.x, b.z - a.z); if (s <= l || i === P.length - 1) { const k = l ? lim(s / l, 0, 1) : 0; return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: Math.atan2(b.x - a.x, b.z - a.z) }; } s -= l; } return { ...P[0], yaw: 0 }; }
export const largo = (P) => { let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); return l; };
/** Los avisos de la sala viajan como un mensaje normal, que también entiende quien tenga una versión vieja. */
export const parte = (p, b, s) => `ALERTA: ${PUEBLOS[p].n} va a por ${b}. Llegan en ${Math.max(0, Math.round(s))} s`, cierre = (b, si) => `${b}: ${si ? 'no han pasado' : 'lo hemos perdido'}`;
export function leeParte(t, B) { const id = (n) => B.find((b) => b[1] === n)?.[0]; let m = /^ALERTA: (.+?) va a por (.+)\. Llegan en (\d+) s$/.exec(t); if (m) { const p = Object.keys(PUEBLOS).find((k) => PUEBLOS[k].n === m[1]), b = id(m[2]); return p && b ? { k: 'ya', p, b, t: Math.min(600, +m[3]) } : null; } m = /^(.+): (no han pasado|lo hemos perdido)$/.exec(t); return m && id(m[1]) ? { k: 'fin', b: id(m[1]), si: m[2][0] === 'n' } : null; }

export function creaFrente(g, op, { conquista: C, tropa, bandas, salas, prog, extra, cuadrilla, arsenal }) {
  const S = g.S, p = g.player, B = C.BARRIOS, est = () => { const q = prog.nx().frente ??= {}; q.mem ??= {}; return q; }, nom = (id) => B.find((b) => b[0] === id)[1], enSala = () => salas.estado === 'dentro', manda = () => !enSala() || salas.gente[0]?.yo, d2 = (a) => Math.hypot(a.x - p.x, a.z - p.z), vivo = (b) => b.st !== 'down' && g.brawlers.includes(b);
  let X = null, espera = TIEMPOS.primero, t1 = 0, tO = 260, cerrojo = false, mil = [];
  const cierra = (v) => { if (v === cerrojo) return; cerrojo = v; extra.asalto = v; };
  const H = document.createElement('button'); H.id = 'nxFr'; H.type = 'button'; H.innerHTML = '<b></b><i><u></u></i><span></span>'; document.body.append(H); const [hB, hI, hS] = H.children, hU = hI.firstChild, V = document.createElement('div'); V.id = 'nxFv'; document.body.append(V);
  H.addEventListener('click', () => { if (X) { g.routeTo(meta()); g.hint('Marcado en el mapa', 1.6); } });
  const meta = () => X.fase === 'reune' && X.sabe ? X.reu : X.fase === 'marcha' ? (X.a ?? X.c) : X.c;
  const pon = (e, k, v) => { if (e[k] !== v) e[k] = v; }, suena = () => { g.beep(740, .16, 'square', .12); setTimeout(() => g.beep(560, .22, 'square', .12), 190); };
  function alarma() { V.classList.remove('on'); void V.offsetWidth; V.classList.add('on'); suena(); }

  // ---------- decidir ----------
  const vecinos = (id) => { const c = C.centro(C.E[id]); return B.filter(([k]) => k !== id && !C.mia(k)).filter(([k]) => { const q = C.centro(C.E[k]); return Math.hypot(q.x - c.x, q.z - c.z) < 420; }).length; };
  const lista = () => B.filter(([id]) => C.mia(id)).map(([id]) => ({ id, def: defensa(C.de(id).o), renta: C.renta(id), lejos: d2(C.centro(C.E[id])), suyos: vecinos(id) }));
  /** Por dónde entran: las calles del barrio, primero la que no tiene barricada. */
  function entradas(id) { const e = C.E[id], q = C.cortes(e), n = barricadas(C.de(id).o); return [...q.slice(n), ...q.slice(0, n)].map((k) => ({ x: k.x, z: k.z, n: k.s.name || 'el callejón' })); }
  function camino(pu, id) { const c = C.centro(C.E[id]), a = pu === 'pelayos' ? g.POI.pelayos : pu === 'sanmartin' ? { x: c.x + 700, z: c.z + 500 } : g.POI['pu_' + pu], o = a?.rp ?? a, r = o && g.findRoute(o.x, o.z, c.x, c.z); if (r?.length > 1) return r.map((q) => ({ x: q.x, z: q.z })); const s = g.nearSeg(c.x + 420, c.z + 420, 400, (k) => k.drive), u = s ? { x: s.s.ax + s.s.dx * s.t, z: s.s.az + s.s.dz * s.t } : { x: c.x + 400, z: c.z + 400 }; return [u, { x: c.x, z: c.z }]; }
  function lanza(o = {}) {
    if (X) return false; if (!C.mio()) { C.elige('sanmartin'); setTimeout(() => g.hint('Eres de San Martín. Para cambiar de pueblo: teléfono, Pueblos', 4.5), 5200); }
    const L = lista(); if (!L.length) return false; const M = est().mem, b = o.b ?? objetivo(L, M).id, pu = o.p ?? (C.mio() === 'sanmartin' ? (R() < .6 ? 'pelayos' : g.pickM(['cadalso', 'tiemblo'])) : 'sanmartin'); if (!C.mia(b)) return false;
    const ruta = camino(pu, b), l = largo(ruta), falta = Math.min(l * .75, 1300), ini = l - falta, q = enCamino(ruta, ini), tac = tactica(defensa(C.de(b).o), M[b]), n = fuerza(PUEBLOS[pu].f, est().seg ?? 0, op.directo), T = o.t ?? TIEMPOS.reunion[0] + R() * TIEMPOS.reunion[1] + (extra.vigias?.().aviso ?? 0);
    const reu = g.collideCircle ? (() => { const a = q.yaw + Math.PI / 2, u = { x: q.x + Math.sin(a) * 17, z: q.z + Math.cos(a) * 17 }; g.collideCircle(u, 3, 0); return u; })() : q;
    X = { b, p: pu, fase: o.marcha ? 'marcha' : 'reune', t: T, n, n0: n, m: 0, prog: 0, tac, c: C.centro(C.E[b]), ruta, s: ini, l, reu, par: paraje(reu.x, reu.z).n, def0: defensa(C.de(b).o), L: [], T: [], coches: [], sabe: true, eco: !!o.eco, sue: 0 }; espera = 1e9;
    const donde = X.par; if (X.eco) g.banner(`¡VAN A POR ${nom(b).toUpperCase()}!`, `Lo avisa ${o.eco}. ${PUEBLOS[pu].n}, en ${Math.round(T)} s`, 4); else { g.banner(`${PUEBLOS[pu].n.toUpperCase()} SE ESTÁ JUNTANDO`, `Los han visto en ${donde}. Van a por ${nom(b)}`, 4.5); if (enSala() && manda()) salas.escribe(parte(pu, nom(b), llegan())); }
    alarma(); return true;
  }
  const llegan = () => !X ? 0 : (X.fase === 'reune' ? X.t : 0) + Math.max(0, X.l - X.s) / TIEMPOS.vel;
  /** Si has reforzado el sitio (o los estás esperando allí), miran si otro les sale mejor. */
  function recalcula() { if (X.dud || X.eco) return; X.dud = true; const d = defensa(C.de(X.b).o), ay = d2(X.c) < 60 ? 2 : 0; if (d + ay < X.def0 + 2) return; const L = lista().filter((q) => q.id !== X.b && q.def < d); if (!L.length) return; const q = objetivo(L, est().mem); X.b = q.id; X.c = C.centro(C.E[q.id]); X.ruta = [...cortaRuta(X.ruta, X.s), ...camino(X.p, q.id).slice(-3)]; X.s = 0; X.l = largo(X.ruta); X.tac = tactica(q.def, est().mem[q.id]); g.banner('¡HAN CAMBIADO DE IDEA!', `Te han visto preparado. Ahora van a por ${nom(q.id)}`, 4); alarma(); if (enSala() && manda()) salas.escribe(parte(X.p, nom(X.b), llegan())); }
  function cortaRuta(P, s) { const q = enCamino(P, s); return [{ x: q.x, z: q.z }]; }

  // ---------- la gente ----------
  const arm = () => Math.min(3, Math.floor((est().seg ?? 0) / 2) + (X.n0 > 7 ? 1 : 0));
  function saca(n, c) { const L = g.spawnFoes(c.x, c.z, n, PUEBLOS[X.p].m, null, 3); for (const b of L) b.evt = true; return L; }
  function junta() { X.L = saca(Math.round(X.n), X.reu); arsenal.arma(X.L.slice(0, arm()), .25); cuadrilla.corro(X.L, X.reu.x, X.reu.z, 'mando'); }
  const fuera = (L) => { for (const b of L) { const i = g.brawlers.indexOf(b); if (i >= 0) { g.brawlers.splice(i, 1); g.scene.remove(b.g); } } };
  function guardaGente() { for (const T of X.T) tropa.quita(T); X.T = []; fuera(X.L); X.L = []; for (const c of X.coches) if (g.cars.includes(c) && c !== p.car) g.removeCar(c); X.coches = []; quitaMil(); }
  // los coches van por la carretera de verdad; si les cierras el paso o los revientas, se bajan
  function convoy(dt) {
    const a = enCamino(X.ruta, X.s); X.a = a; const cerca = d2(a) < 210 && !S.inside && !p.car?.alto;
    if (X.emb) { const v = X.T[0] ? tropa.vivos(X.T[0]).length : 0; X.n = v; if (!v || X.T[0].huye) return gana('EMBOSCADA', 'No han llegado ni al pueblo'); if (d2(X.emb) > 130 || S.over > 0) { if ((X.tE = (X.tE ?? 0) + dt) > 5) { X.emb = null; X.tE = 0; guardaGente(); cierra(false); g.hint('Se vuelven a subir a los coches y siguen', 2.6); } } else X.tE = 0; return; }
    let para = false; if (cerca && !X.coches.length) { const n = op.directo ? 2 : 3; for (let i = 0; i < n; i++) { const c = g.makeCar('civil', i % 2 ? '#22262b' : PUEBLOS[X.p].c); c.mode = 'nx'; c.driver = true; c.keep = true; c.noSteal = true; c.hp = 100; X.coches.push(c); } }
    if (!cerca && X.coches.length && d2(a) > 260) guardaGente();
    if (X.coches.length) { for (const c of [p.car, ...g.cars]) if (c && !X.coches.includes(c) && Math.abs(c.x - a.x) < 14 && Math.abs(c.z - a.z) < 14) { const u = (c.x - a.x) * Math.sin(a.yaw) + (c.z - a.z) * Math.cos(a.yaw), w = (c.x - a.x) * Math.cos(a.yaw) - (c.z - a.z) * Math.sin(a.yaw); if (u > 0 && u < 12 && Math.abs(w) < 2.6 && (c === p.car || c.mode === 'parked')) para = true; } if (!p.car && d2(a) < 11) para = true; }
    if (para) X.tP = (X.tP ?? 0) + dt; else { X.tP = 0; X.s += TIEMPOS.vel * dt; }
    const toc = X.coches.find((c) => !g.cars.includes(c) || c.hp < 55 || c.burnt);
    X.coches.forEach((c, i) => { if (!g.cars.includes(c)) return; const q = enCamino(X.ruta, Math.max(0, X.s - i * 9)); c.x = q.x + Math.cos(q.yaw) * 1.7; c.z = q.z - Math.sin(q.yaw) * 1.7; c.yaw = q.yaw; c.vx = para ? 0 : Math.sin(q.yaw) * TIEMPOS.vel; c.vz = para ? 0 : Math.cos(q.yaw) * TIEMPOS.vel; c.fw = para ? 0 : TIEMPOS.vel; g.placeCar(c); });
    if (X.coches.length && (X.tP > 1.4 || toc) && !S.mission) { for (const c of X.coches) if (g.cars.includes(c)) { c.vx = c.vz = 0; c.mode = 'parked'; c.driver = false; } X.emb = { x: a.x, z: a.z }; const L = saca(Math.round(X.n), a); X.T = [tropa.forma(L, { c: X.emb, r: 26, armados: arm(), casa: { x: X.reu.x, z: X.reu.z } })]; for (const b of L) b.st = 'fight'; cierra(true); g.banner('¡EMBOSCADA!', 'Los has parado en la carretera. Que no sigan', 2.8); return; }
    if (X.s > X.l * .55) recalcula(); if (X.s >= X.l - 60) llega();
  }
  function llega() {
    guardaGente(); X.fase = 'toma'; X.t = 0; X.vias = entradas(X.b); const q = C.de(X.b); X.m = milicia(q.o) + (extra.vigias?.().gente ?? 0); if (X.tac === 'zapa' && barricadas(q.o)) { C.pon(X.b, { p: q.p, o: (barricadas(q.o) - 1) + q.o.slice(1) }); g.sfxShot?.('escopeta'); g.hint('Han volado una barricada para entrar', 3); if (d2(X.c) < 200) g.sacude(.3); }
    const v = [...new Set(X.vias.slice(0, X.tac === 'pinza' ? 2 : 1).map((k) => k.n))]; g.banner(`¡ESTÁN TOMANDO ${nom(X.b).toUpperCase()}!`, `${v.length ? `Entran por ${v.join(' y por ')}. ` : ''}Si llega a 100, lo pierdes`, 4.5); alarma();
  }
  /** El último tramo de cada entrada: unos 55 m de calle hasta la plaza, y que no sea el mismo para los dos grupos. */
  function finales(V, n) {
    const L = []; for (const v of V) { if (L.length >= n) break; const P = g.findRoute(v.x, v.z, X.c.x, X.c.z); if (!P || P.length < 2) continue; const l = largo(P), s = Math.max(0, l - 55), q = enCamino(P, s); if (L.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 25)) continue; L.push({ P, s, x: q.x, z: q.z }); }
    return L;
  }
  function enfila(L, o) { if (!o) return; L.forEach((b, i) => { const q = enCamino(o.P, Math.max(0, o.s - (i >> 1) * 1.8)), w = i % 2 ? .9 : -.9; b.x = q.x + Math.cos(q.yaw) * w; b.z = q.z - Math.sin(q.yaw) * w; if (d2(b) < 9) { b.x = q.x - Math.sin(q.yaw) * 12; b.z = q.z - Math.cos(q.yaw) * 12; } b.yaw = q.yaw; b.g.position.set(b.x, g.hgt(b.x, b.z), b.z); }); }
  function despliega() {
    const n = Math.max(1, Math.round(X.n)), V2 = X.vias.length ? X.vias : [{ x: X.c.x + 40, z: X.c.z }], g2 = X.tac === 'pinza' && n > 3 && V2.length > 1, trozos = g2 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n]; X.pasos = finales(V2, trozos.length);
    trozos.forEach((k, i) => { const e = X.prog > 25 ? X.c : V2[i], L = saca(k, e); if (X.prog <= 25) enfila(L, X.pasos[i]); X.T.push(tropa.forma(L, { c: X.c, r: 24, armados: i ? 0 : arm(), casa: V2[i], moral: false })); });
    X.nT = n; for (let i = 0; i < Math.min(op.directo ? 2 : 4, Math.round(X.m)); i++) { const a = R() * 6.283, x = X.c.x + Math.sin(a) * 6, z = X.c.z + Math.cos(a) * 6, m = g.personMesh(g.pickM(g.SHIRTS), g.pickM(g.SKINS), g.pickM(g.PANTS), '#2a1d14', { mujer: i % 2 === 1 }); m.position.set(x, g.hgt(x, z), z); g.scene.add(m); mil.push({ g: m, x, z, yaw: a, ph: 0, hp: 60, cd: R(), nx: { tN: 0, esq: null, ato: 0, des: 0, lado: 1 } }); }
  }
  const quitaMil = () => { for (const m of mil.splice(0)) g.scene.remove(m.g); };
  /** Los vecinos no miran: cada uno va a por el intruso que tiene más cerca. */
  function pelean(dt) {
    for (const m of mil) {
      if (m.hp <= 0) continue; m.cd -= dt; let o = null, d = 26; for (const T of X.T) for (const b of T.L) if (vivo(b)) { const e = Math.hypot(b.x - m.x, b.z - m.z); if (e < d) { d = e; o = b; } }
      if (!o) { tropa.quieto(m); } else if (d > 1.3) tropa.anda(m, o.x, o.z, 3.6, dt); else { tropa.mira(m, o); tropa.quieto(m); if (m.cd <= 0) { m.cd = 1.1 + R() * .7; m.g.userData.accion = { n: 'GolpeCara', t: 0, v: 1.3 }; if (d2(m) < 60) g.uiSnd('punch'); o.hp -= 11; if (o.hp <= 0) { o.st = 'down'; o.tm = 8; o.vy = 2; o.y = .1; } if (R() < .42) { m.hp -= 14; if (m.hp <= 0) { m.g.userData.accion = { n: 'Muere', t: 0, v: 1, fija: true }; } } } }
      m.g.position.set(m.x, g.hgt(m.x, m.z) + .05, m.z); m.g.rotation.y = m.yaw;
    }
  }
  const amigos = () => enSala() ? salas.gente.filter((q) => !q.yo && q.x != null && Math.hypot(q.x - X.c.x, q.z - X.c.z) < 32).length : 0;
  function toma(dt) {
    X.t += dt; const d = d2(X.c), cerca = d < 120 && !S.inside && !p.car?.alto && !S.mission; if (cerca && !X.T.length) { despliega(); cierra(true); } else if (X.T.length && (d > 190 || S.inside || S.mission)) { X.n = X.T.reduce((a, T) => a + tropa.vivos(T).length, 0); X.m = mil.length ? mil.filter((m) => m.hp > 0).length : X.m; guardaGente(); cierra(false); }
    const ay = amigos() * 1.5; if (X.T.length) { let n = 0, v = 0; for (const T of X.T) { n += tropa.dentro(T); v += tropa.vivos(T).length; } X.n = v; X.m = mil.filter((m) => m.hp > 0).length; const yo = d < 24 && S.over <= 0 && !p.car ? 1.5 : 0; X.prog = lim(X.prog + pulso(n, X.m * .8 + defensa(C.de(X.b).o) * .2 + yo + ay) * dt, 0, 100); pelean(dt); }
    else { const q = sola({ n: X.n, m: X.m, p: X.prog }, C.de(X.b).o, dt, ay); X.n = q.n; X.m = q.m; X.prog = q.p; }
    const k = X.prog >= 75 ? 3 : X.prog >= 50 ? 2 : X.prog >= 25 ? 1 : 0; if (k > X.sue) { X.sue = k; suena(); if (k > 1) g.hint(k > 2 ? `${nom(X.b)} está a punto de caer` : `Ya tienen medio ${nom(X.b).replace(/^(La|El) /, '')}`, 3); }
    if (huyen(X.n, X.n0)) return gana('SE RETIRAN', 'Los que quedan salen corriendo'); if (X.prog >= 100) return pierde(); if (X.t > 420) gana('SE HAN CANSADO', 'Se vuelven a su pueblo');
  }

  // ---------- cómo acaba ----------
  function recuerda(si) { const m = est().mem[X.b] ??= {}; if (si) { m.n = Math.min(3, (m.n ?? 0) + 1); m[X.tac] = (m[X.tac] ?? 0) + 1; } else m.n = 0; for (const k in est().mem) if (k !== X.b && est().mem[k].n > 0) est().mem[k].n -= .5; est().seg = Math.max(0, Math.min(5, (est().seg ?? 0) + (si ? 1 : -2))); }
  function acaba() { const a = X; cierra(false); X = null; for (const T of a.T) { tropa.retira(T); setTimeout(() => tropa.quita(T), 9000); } const L = a.L, co = a.coches; setTimeout(() => { fuera(L); for (const c of co) if (g.cars.includes(c) && c !== p.car) g.removeCar(c); }, 7000); const M = mil; mil = []; setTimeout(() => { for (const m of M) g.scene.remove(m.g); }, 6000); espera = TIEMPOS.entre[0] + R() * TIEMPOS.entre[1]; }
  function gana(t, s, callado) { recuerda(true); est().g = (est().g ?? 0) + 1; const e = X.fase === 'toma' ? 600 : X.fase === 'marcha' ? 900 : 700, b = X.b, eco = X.eco; acaba(); S.money += e; g.updMoney(); prog.da(90, 'barrio defendido'); g.banner(t, `${s}. ${nom(b)} sigue siendo tuyo · +${e} €`, 4); g.uiSnd('success'); if (enSala() && !callado) salas.escribe(cierre(nom(b), true)); if (!eco) window.__next?.ley?.trato?.('barrio'); g.save(); }
  async function pierde() { recuerda(false); est().p = (est().p ?? 0) + 1; const { b, p: q } = X, yo = manda(); acaba(); g.uiSnd('fail'); window.__next?.plaza?.rompe(null, 'Al entrar se han llevado'); if (yo) { await C.cae(b, q); if (enSala()) salas.escribe(cierre(nom(b), false)); } else g.banner(`HABÉIS PERDIDO ${nom(b).toUpperCase()}`, `Ahora es de ${PUEBLOS[q].n}`, 3.4); espera = Math.max(espera, 600); est().vuelta = b; setTimeout(() => { if (C.de(b).p === q) g.hint(`${nom(b)} todavía no tiene defensas: es el momento de recuperarlo`, 5); }, 9000); g.save(); }
  /** Lo que ya es suyo lo van fortificando, poco a poco, si no lo recuperas. */
  function consolidan() { if (enSala() || C.mio() !== 'sanmartin') return; const L = B.filter(([id]) => !C.mia(id) && defensa(C.de(id).o) < 4); if (!L.length) return; const [id] = g.pickM(L), q = C.de(id), k = ['b', 't', 's', 'b'][defensa(q.o)] ?? 'b', o = monta(q.o, k); if (o && d2(C.centro(C.E[id])) > 130) { C.pon(id, { p: q.p, o }); g.hint(`${PUEBLOS[q.p].n} está fortificando ${nom(id)}`, 3); } }

  // ---------- la sala, el radar y el mapa ----------
  salas.oye = (n, t) => { const q = leeParte(t, B); if (!q) return; if (q.k === 'ya') { if (!C.mia(q.b) || C.mio() === q.p) return; if (X) { if (X.b === q.b) return; guardaGente(); cierra(false); X = null; } lanza({ b: q.b, p: q.p, t: Math.max(20, q.t - 60), eco: n }); } else if (X?.b === q.b && q.si) gana('BARRIO DEFENDIDO', `Lo ha parado ${n}`, true); else if (X?.b === q.b && X.eco) { guardaGente(); cierra(false); X = null; espera = 600; } };
  const r0 = extra.radar; extra.radar = () => { const L = r0?.() ?? []; if (X && !S.mission) { const m = meta(); L.push({ x: m.x, z: m.z, c: '#ff3b30', r: 7 }); } return L; };
  const z0 = extra.pintaZonas; extra.pintaZonas = (c, W2S, ve, pill, u) => { z0?.(c, W2S, ve, pill, u); if (!X) return; const P = [X.fase === 'reune' ? [X.reu, `REUNIÓN DE ${PUEBLOS[X.p].n.toUpperCase()}`] : X.fase === 'marcha' && X.a ? [X.a, 'CONVOY'] : [X.c, `ATACAN · ${Math.round(X.prog)} %`]]; for (const [q, t] of P) { const [x, y] = W2S(q.x, q.z); if (ve(x, y)) pill(c, t, x, y - 16 * u, '#fff', '#d5261b', 12 * u); } };
  function pinta() {
    const on = !!X && !S.mission && !S.inside && !g.cine && S.over <= 0; H.classList.toggle('on', on); H.classList.toggle('ya', cerrojo); if (!on) return; const d = Math.round(d2(meta())), km = d > 950 ? `${(d / 1000).toFixed(1).replace('.', ',')} km` : `${d} m`, n = Math.max(1, Math.round(X.n));
    if (X.fase === 'reune') { pon(hB, 'textContent', `${PUEBLOS[X.p].n} se junta en ${X.par}`); pon(hS, 'textContent', `${n} van a por ${nom(X.b)} · llegan en ${Math.round(llegan())} s · ${km}`); } else if (X.fase === 'marcha') { pon(hB, 'textContent', X.emb ? '¡Emboscada!' : `Vienen a por ${nom(X.b)}`); pon(hS, 'textContent', X.emb ? `Quedan ${n}` : `Convoy de ${n} · ${Math.round(llegan())} s · a ${km}`); } else { pon(hB, 'textContent', `Están tomando ${nom(X.b)}`); pon(hS, 'textContent', `${Math.round(X.prog)} % · ${n} atacantes contra ${Math.round(X.m)} ${Math.round(X.m) === 1 ? 'vecino' : 'vecinos'} · ${km}`); }
    const w = X.fase === 'toma' ? X.prog : 0; pon(hU.style, 'width', w.toFixed(0) + '%'); H.dataset.f = X.fase;
  }
  const libre = () => { const n = window.__next; return !S.mission && !extra.asalto && !g.cine && !S.inside && S.chap !== undefined && S.wanted < 2 && !g.evt?.cur && !n?.grupo?.on && !n?.carreras?.on && !n?.batalla?.on && !n?.noche?.on && !n?.estreno?.on && !n?.guerrilla?.asedio && !p.car?.tren; };
  const api = {
    lanza, llegan, get X() { return X; }, get asedio() { return X && { b: X.b, p: X.p, t: llegan(), fase: X.fase, prog: X.prog }; }, get mil() { return mil; }, consolidan, alarma, get espera() { return espera; }, set espera(v) { espera = v; },
    /** Se deja como estaba (al entrar en otra sala, por ejemplo). */ limpia() { if (X) { guardaGente(); cierra(false); X = null; } espera = TIEMPOS.entre[0]; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; if (X?.T.length || X?.coches.length) paso(dt); else if ((X ? X.ac = (X.ac ?? 0) + dt : 0) > .2) { const q = X.ac; X.ac = 0; paso(q); }
      if ((t1 -= dt) > 0) return; t1 = .25; pinta(); if (!X) { espera -= .25; if (espera <= 0) { if (libre() && manda() && (enSala() || (g.S.chap || 0) > 2)) { /* nadie ataca el pueblo hasta que has hecho las tres primeras misiones */ espera = 60; lanza(); } else espera = 25; } if ((tO -= .25) <= 0) { tO = 260; consolidan(); } }
    },
  };
  function paso(dt) {
    if (X.fase === 'reune') {
      const d = d2(X.reu); if (d < 130 && !S.inside && !S.mission && !X.L.length && !extra.asalto) { junta(); cierra(true); } if (X.L.length) { X.n = X.L.filter(vivo).length; if (!X.n) return gana('REUNIÓN REVENTADA', 'Se han quedado sin ganas de venir'); if (d > 190 || S.inside) { fuera(X.L); X.L = []; cierra(false); } }
      const pelea = X.L.some((b) => vivo(b) && b.st === 'fight'); if (!pelea && !S.mission) X.t -= dt; if (X.t <= 0) { fuera(X.L); X.L = []; cierra(false); X.fase = 'marcha'; g.banner('HAN SALIDO', `${Math.round(X.n)} en coche hacia ${nom(X.b)}. ${TACTICAS[X.tac]}`, 4); suena(); }
    } else if (X.fase === 'marcha') { if (!S.mission || X.coches.length) convoy(dt); } else if (!S.mission) toma(dt);
  }
  return api;
}
