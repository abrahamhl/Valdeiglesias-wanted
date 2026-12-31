// Cabeza para los grupos: en vez de correr todos en fila a por ti, cada uno tiene un papel. Unos ocupan la plaza, otros te entretienen, otros dan
// la vuelta a la manzana para salirte por detrás y los que van armados se quedan lejos y con tiro limpio. Si caen demasiados, se retiran.
// La usan la guerra de barrios (frente.js) y los guardas (guardas.js). Los que mueve este archivo llevan b.st = 'flee2': el juego no los toca.
const R = Math.random, PI2 = Math.PI * 2, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Reparte papeles: t toma la plaza, c choca contigo, f rodea por el flanco, d dispara de lejos. */
export function papeles(n, armados = 0) { const L = []; for (let i = 0; i < n; i++) L.push(i < Math.min(armados, n >> 1) ? 'd' : 'tcf'[(i - Math.min(armados, n >> 1)) % 3]); return L; }
/** ¿Se rompen? Cuantos menos quedan más miedo; un líder en pie aguanta más. */
export const seRompen = (vivos, eran, lider = true) => vivos > 0 && eran >= 3 && vivos / eran <= (lider ? .25 : .4);
/** Punto por el que rodear a quien mira hacia yaw: por detrás y hacia el lado en el que ya estás. */
export function flanco(px, pz, yaw, x, z, r = 13) { const a = Math.atan2(x - px, z - pz), l = gira(a - yaw) >= 0 ? 1 : -1, h = yaw + l * 2.5; return { x: px + Math.sin(h) * r, z: pz + Math.cos(h) * r }; }
/** Lo que quiere un tirador: ni pegado ni perdido. -1 se aleja, 1 se acerca, 0 se queda. */
export const guarda = (d, limpio) => d < 11 ? -1 : d > 27 || !limpio ? 1 : 0;

export function creaTropa(g, op, { arsenal }) {
  const S = g.S, p = g.player, todas = new Set(), tmp = {};
  const vivo = (b) => b.st !== 'down' && g.brawlers.includes(b);
  /** Lejos de ti no hay malla de caminos: van por las calles, como cualquiera. La ruta se calcula una vez y se va gastando. */
  function porCalle(b, x, z, d) {
    if (d < 18 || g.clearLine(b.x, b.z, x, z)) { b.nx.via = null; return null; } const v = b.nx.via; if (!v || Math.hypot(v.x - x, v.z - z) > 15) { const P = g.findRoute(b.x, b.z, x, z); b.nx.via = { x, z, P: P ? P.slice() : [], i: 0 }; }
    const q = b.nx.via; let i = q.i; for (let k = i; k < Math.min(q.P.length, i + 6); k++) if (Math.hypot(q.P[k].x - b.x, q.P[k].z - b.z) < 3.5) i = k + 1; q.i = i; return q.P[i] ?? null;
  }
  /** Un paso hacia (x, z). Devuelve lo que falta. Si se atasca, prueba por un lado y luego por el otro. */
  function anda(b, x, z, v, dt) {
    const d = Math.hypot(x - b.x, z - b.z); if (d < .7) { quieto(b); return d; } let tx = x, tz = z; const nav = d > 5 && (b.nx.tN -= dt) <= 0 ? (b.nx.tN = .5 + R() * .3, b.nx.esq = g.rodea?.(b, { x, z }) ?? porCalle(b, x, z, d)) : b.nx.esq; if (nav && d > 5) { tx = nav.x; tz = nav.z; }
    const a = Math.atan2(tx - b.x, tz - b.z) + (b.nx.des > 0 ? b.nx.lado * 1.25 : 0); b.nx.des -= dt; b.yaw += gira(a - b.yaw) * (1 - Math.exp(-9 * dt)); const ax = b.x, az = b.z; b.x += Math.sin(b.yaw) * v * dt; b.z += Math.cos(b.yaw) * v * dt; tmp.x = b.x; tmp.z = b.z; g.collideCircle(tmp, .42, 0); b.x = tmp.x; b.z = tmp.z;
    if (Math.hypot(b.x - ax, b.z - az) < v * dt * .35) { if ((b.nx.ato += dt) > .3) { b.nx.ato = 0; b.nx.des = .7 + R() * .8; b.nx.lado = -b.nx.lado; } } else b.nx.ato = 0;
    b.ph += v * dt * 3; b.g.userData.accion = null; g.animWalk(b.g, b.ph, v > 3 ? .62 : .45, 0); return d;
  }
  const quieto = (b) => g.animWalk(b.g, 0, 0), mira = (b, o) => { b.yaw += gira(Math.atan2(o.x - b.x, o.z - b.z) - b.yaw) * .2; }, gesto = (b, n) => { if (b.g.userData.accion?.n !== n) b.g.userData.accion = { n, bucle: true, t: R() * 2, v: .9 + R() * .2 }; }, suelta = (b) => { b.g.userData.accion = null; };
  /** o: { c: centro, r: radio, armados, punt, arma, casa: por dónde se van, alRetirar() } */
  function forma(L, o) {
    const P = papeles(L.length, o.armados ?? 0), T = { L, o, eran: L.length, fase: 'va', t: 0, huye: false }; L.forEach((b, i) => { b.nx = { rol: P[i], i, tN: R() * .5, esq: null, ato: 0, des: 0, lado: i % 2 ? 1 : -1, cd: 1 + R() * 2, hp: b.hp, t: 0 }; b.st = 'flee2'; });
    const D = L.filter((b) => b.nx.rol === 'd'); if (D.length) { arsenal.arma(D, o.punt ?? .3, o.arma ?? 'pistola'); } todas.add(T); return T;
  }
  const vivos = (T) => T.L.filter(vivo), quita = (T) => { todas.delete(T); for (const b of T.L) { const i = g.brawlers.indexOf(b); if (i >= 0) { g.brawlers.splice(i, 1); g.scene.remove(b.g); } } T.L = []; };
  function retira(T) { if (T.huye) return; T.huye = true; for (const b of vivos(T)) { b.st = 'flee2'; b.g.rotation.x = 0; suelta(b); } T.o.alRetirar?.(); }
  function piensa(T, b, dt) {
    const o = T.o, q = b.nx, dP = Math.hypot(p.x - b.x, p.z - b.z), dC = Math.hypot(b.x - o.c.x, b.z - o.c.z), cerca = Math.hypot(p.x - o.c.x, p.z - o.c.z) < o.r + 22 && S.over <= 0 && !p.car?.alto; q.t += dt; q.cd -= dt;
    if (T.huye) { const c = o.casa ?? { x: b.x + (b.x - p.x), z: b.z + (b.z - p.z) }; return anda(b, c.x, c.z, 5.2, dt); }
    if (b.hp < q.hp) { q.hp = b.hp; if (dP < 14 && q.rol !== 'd') return pega(b); }
    if (q.rol === 'd' && cerca && dP < 60) { const lim = dP < 34 && g.clearLine(b.x, b.z, p.x, p.z), k = guarda(dP, lim); if (k < 0) return anda(b, b.x + (b.x - p.x) * 2, b.z + (b.z - p.z) * 2, 3.8, dt); if (k > 0) return anda(b, p.x, p.z, 3.8, dt); quieto(b); mira(b, p); if (q.cd <= 0 && !g.uiOpen() && !g.cine) { q.cd = 1.3 + R() * 1.6; arsenal.enemigo({ x: b.x, y: g.hgt(b.x, b.z) + 1.35, z: b.z }, o.punt ?? .3, 6, o.arma ?? 'pistola'); } return; }
    if (q.rol === 'c' && cerca && dP < 42) return pega(b);
    if (q.rol === 'f' && cerca && dP < 48) { const f = flanco(p.x, p.z, g.camS.yaw, b.x, b.z); q.fl = (q.fl ?? 0) + dt; if (dP < 6 || q.fl > 9 || anda(b, f.x, f.z, 5, dt) < 2.4) return pega(b); return; }
    if (dP < 6 && cerca && !p.car) return pega(b);
    const a = q.i / Math.max(1, T.eran) * PI2, rr = 2.4 + (q.i % 3) * 1.5, x = o.c.x + Math.sin(a) * rr, z = o.c.z + Math.cos(a) * rr; if (Math.hypot(x - b.x, z - b.z) > 1.3) anda(b, x, z, dC > 30 ? 4.6 : 3, dt); else { q.enc = true; b.yaw = a; gesto(b, ['Guardia', 'Brazos', 'Telefono'][q.i % 3]); }
  }
  const pega = (b) => { suelta(b); b.st = 'fight'; b.nx.t = 0; };
  return {
    forma, vivos, quita, retira, anda, mira, gesto, quieto, get todas() { return todas; },
    /** Cuántos están ya dentro del círculo. */
    dentro: (T) => { let n = 0; for (const b of T.L) if (vivo(b) && Math.hypot(b.x - T.o.c.x, b.z - T.o.c.z) < T.o.r) n++; return n; },
    antes(dt) {
      if (!(dt > 0) || S.inside) return;
      for (const T of todas) { T.t += dt; let v = 0; for (const b of T.L) { if (!vivo(b)) continue; v++; if (b.st === 'stun') continue;
        if (b.st === 'fight') { if ((b.nx.t += dt) > 3 && Math.hypot(p.x - b.x, p.z - b.z) > 30 || S.over > 0) { b.st = 'flee2'; b.nx.t = 0; b.nx.fl = 0; } continue; }
        if (b.st !== 'flee2') b.st = 'flee2'; piensa(T, b, dt); if (b.st === 'flee2') { b.x += b.vx * dt; b.z += b.vz * dt; b.vx *= Math.exp(-6 * dt); b.vz *= Math.exp(-6 * dt); b.g.position.set(b.x, g.hgt(b.x, b.z) + .06, b.z); b.g.rotation.y = b.yaw; b.g.visible = Math.hypot(p.x - b.x, p.z - b.z) < 260; } }
      if (!T.huye && T.o.moral !== false && seRompen(v, T.eran, vivo(T.L[0]))) retira(T); }
    },
  };
}
