// Los cortafuegos del pinar: franjas peladas de quince metros que suben y bajan la sierra. Van sembradas de piedra suelta y cantos, con
// saltos de tierra cada pocos metros, y en la boca de los tres más largos espera una moto de campo. Bajarlos cuenta tiempo.
import { canto, granito } from './granito.js';
const T = globalThis.window?.THREE;
const dado = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

/** Reparte por una pista [x, z, x, z…] las piedras y los saltos. `alto(x, z)`: altura del suelo. */
export function siembra(p, alto, semilla = 1) {
  const R = dado(semilla * 7919 + 13), piedras = [], saltos = []; let total = 0, prox = 60 + R() * 40, d0 = 0;
  for (let i = 0; i + 3 < p.length; i += 2) {
    const [ax, az, bx, bz] = p.slice(i, i + 4), l = Math.hypot(bx - ax, bz - az); if (l < .5) continue; const ux = (bx - ax) / l, uz = (bz - az) / l;
    for (let d = 0; d < l; d += 1.7) { const f = R(), lado = (R() < .5 ? -1 : 1) * (f < .16 ? 5 + R() * 2.8 : R() * 7.4), t = f < .16 ? .5 + R() ** 2 * 1.2 : .13 + R() ** 2 * .34; piedras.push({ x: ax + ux * d - uz * lado, z: az + uz * d + ux * lado, r: t, gira: R() * 6.283, grande: f < .16 }); }
    while (prox < d0 + l) { const d = prox - d0, x = ax + ux * d, z = az + uz * d, k = (alto(x + ux * 9, z + uz * 9) - alto(x - ux * 9, z - uz * 9)) / 18; if (Math.abs(k) < .3 && d > 9 && l - d > 9) { saltos.push({ x, z, ux, uz, h: 1.1 + R() * .9, lado: (R() - .5) * 5 }); prox += 70 + R() * 70; } else prox += 12; }
    d0 += l; total = d0;
  }
  return { piedras: piedras.filter((q) => !q.grande || !saltos.some((s) => Math.hypot(s.x - q.x, s.z - q.z) < 14)), saltos, largo: total };
}

/** Por dónde se baja una pista: del punto más alto a la punta más larga de las dos. Devuelve salida, meta, hacia dónde sale y metros. */
export function bajada(p, alto) {
  const Q = [[p[0], p[1]]]; for (let i = 0; i + 3 < p.length; i += 2) { const [ax, az, bx, bz] = p.slice(i, i + 4), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 15)); for (let k = 1; k <= n; k++) Q.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); }
  let m = 0; Q.forEach((q, i) => { if (alto(...q) > alto(...Q[m])) m = i; }); const fin = Q.length - 1 - m >= m ? Q.length - 1 : 0, d = fin ? 1 : -1; let largo = 0; for (let i = m; i !== fin; i += d) largo += Math.hypot(Q[i + d][0] - Q[i][0], Q[i + d][1] - Q[i][1]);
  return { s: Q[m], f: Q[fin], otro: Q[Math.max(0, Math.min(Q.length - 1, m + d))], largo };
}

export function creaCortafuegos(g, op, comarca, prog) {
  const S = g.S, POI = g.POI, C = comarca.C, P = [], bocas = [], tierra = []; let hecho = false, m = null, ux = 1e9, uz = 0, t = 0, V = null; const M = globalThis.window && new T.Matrix4(), Q = globalThis.window && new T.Quaternion(), Y = globalThis.window && new T.Vector3(0, 1, 0), E = globalThis.window && new T.Vector3(), O = globalThis.window && new T.Vector3(), co = globalThis.window && new T.Color();
  const cel = new Map(), CE = 80, k = (x, z) => Math.floor(x / CE) * 4096 + Math.floor(z / CE);
  function rampas(L) { // cuña de tierra: sube 7 m, mesa de 2 y baja 7
    const p = [], c = [], tri = (...v) => { for (const q of v) p.push(...q); }, W = 2.7;
    for (const s of L) {
      const vx = -s.uz, vz = s.ux, sx = s.x + vx * s.lado, sz = s.z + vz * s.lado, en = (d, w) => [sx + s.ux * d + vx * w, sz + s.uz * d + vz * w], y = (d, a = 0) => C.llano(...en(d, 0)) + a, cima = Math.max(y(-1), y(1)) + s.h, F = [[-8, y(-8) - .05], [-1, cima], [1, cima], [8, y(8) - .05]];
      for (let i = 0; i < 3; i++) { const [a, ya] = F[i], [b, yb] = F[i + 1]; comarca.piso(...en(a, 0), ya, ...en(b, 0), yb, W * 2); const A = en(a, -W), B = en(a, W), D = en(b, -W), H = en(b, W), v = (q, h) => [q[0], h, q[1]];
        tri(v(A, ya), v(B, ya), v(H, yb), v(A, ya), v(H, yb), v(D, yb)); for (const w of [-1, 1]) { const f = [en(a, W * w), en(b, W * w), en(b, (W + s.h * 1.1) * w), en(a, (W + s.h * 1.1) * w)], q = [v(f[0], ya), v(f[1], yb), v(f[2], C.llano(...f[2]) - .1), v(f[3], C.llano(...f[3]) - .1)]; w < 0 ? tri(q[0], q[1], q[2], q[0], q[2], q[3]) : tri(q[1], q[0], q[3], q[1], q[3], q[2]); } }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.computeVertexNormals(); const N = G.attributes.normal; for (let i = 0; i < N.count; i++) { if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); const r = .9 + .2 * ((i * 7919) % 13) / 13; c.push(.21 * r, .155 * r, .1 * r); } G.setAttribute('color', new T.Float32BufferAttribute(c, 3)); G.computeBoundingSphere();
    const o = new T.Mesh(G, new T.MeshLambertMaterial({ vertexColors: true, side: 2 })); o.name = 'saltos'; o.receiveShadow = true; g.scene.add(o); return o;
  }
  function prepara() {
    hecho = true; const L = C.pistas.filter((q) => q[0] === 2).map((q, i) => ({ p: q[2], ...siembra(q[2], C.llano, i + 1) })).sort((a, b) => b.largo - a.largo);
    for (const c of L) { for (const q of c.piedras) { if (g.roadHitEx(q.x, q.z, 1.5) || comarca.hondo(q.x, q.z, -1) || C.claro?.(q.x, q.z)) continue; q.y = C.llano(q.x, q.z); const a = k(q.x, q.z); if (!cel.has(a)) cel.set(a, []); cel.get(a).push(q); if (q.grande && q.r > .7) g.addCirc(q.x, q.z, q.r * .85, q.y + q.r * .9); } c.saltos = c.saltos.filter((s) => !g.roadHitEx(s.x, s.z, 9) && !C.claro?.(s.x, s.z) && C.llano(s.x, s.z) > comarca.nivel + 2); if (c.saltos.length) tierra.push(rampas(c.saltos)); P.push(c); }
    m = new T.InstancedMesh(canto(1, .8, 1.1, 4, op.directo ? 1 : 2, false), granito(op), op.recorta ? 500 : 1600); m.count = 0; m.frustumCulled = false; m.castShadow = !op.recorta; m.receiveShadow = true; m.name = 'piedra suelta'; m.raycast = () => {}; g.scene.add(m);
    // se baja: la salida es el punto más alto y de ahí a la punta que más cae. Tres de los largos, separados entre sí
    for (const c of L) { if (bocas.length > 2) break; const r = bajada(c.p, C.llano); if (r.largo < 500 || bocas.some((q) => Math.hypot(q.x - r.s[0], q.z - r.s[1]) < 700)) continue; const { s, f, otro } = r;
      const id = 'corta' + (bocas.length + 1), yaw = Math.atan2(otro[0] - s[0], otro[1] - s[1]), q = { id, x: s[0], z: s[1], fx: f[0], fz: f[1], largo: Math.round(r.largo), yaw, n: 'Cortafuegos ' + (bocas.length + 1) }; bocas.push(q); POI[id] = { id, name: `Motocross · ${q.n}`, x: q.x, z: q.z, kind: 'nx' };
      const mo = g.makeBike?.('cross'); if (mo) { mo.big = 1; mo.mesh.scale.setScalar(1.6); mo.x = q.x + Math.cos(yaw) * 2; mo.z = q.z - Math.sin(yaw) * 2; mo.yaw = yaw; mo.vx = mo.vz = 0; mo.mode = 'parked'; mo.keep = true; g.placeCar(mo); mo.park = { x: mo.x, z: mo.z, yaw }; } }
  }
  const seg = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
  return {
    bocas, get pistas() { return P; }, get n() { return m?.count ?? 0; }, get marcha() { return V; },
    antes(dt) {
      if (!hecho) { if (comarca.monte && g.makeBike && comarca.muelles.length) prepara(); return; } if (S.inside) { m.visible = false; ux = 1e9; return; }
      const p = g.player.car ?? g.player;
      if (Math.hypot(p.x - ux, p.z - uz) > 14) { ux = p.x; uz = p.z; const R = op.directo ? 70 : op.recorta ? 110 : 220, r = Math.ceil(R / CE), a = Math.floor(ux / CE), b = Math.floor(uz / CE), max = m.instanceMatrix.count; let n = 0; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (const q of cel.get((a + i) * 4096 + b + j) ?? []) { if (n >= max || Math.hypot(q.x - ux, q.z - uz) > R * (q.grande ? 1 : .6)) continue; m.setMatrixAt(n, M.compose(O.set(q.x, q.y + q.r * .18, q.z), Q.setFromAxisAngle(Y, q.gira), E.setScalar(q.r))); m.setColorAt(n++, co.setScalar(.8 + q.gira * .05)); } m.count = n; m.visible = n > 0; for (const o of tierra) { const b = o.geometry.boundingSphere; o.visible = Math.hypot(b.center.x - ux, b.center.z - uz) < b.radius + 700; } m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
      // la bajada contra el reloj: empieza sola al salir de la boca en moto, y no te ata a nada
      const c = g.player.car, moto = c?.bike; if (V) { V.t += dt; if (!moto || Math.hypot(p.x - V.q.x, p.z - V.q.z) > V.q.largo + 250) { if (moto) g.hint('Bajada abandonada', 2); V = null; return; }
        if ((t -= dt) <= 0) { t = .2; g.hint(`${V.q.n} · ${seg(V.t)}${V.mejor ? ' · mejor ' + seg(V.mejor) : ''}`, .5); }
        if (Math.hypot(p.x - V.q.fx, p.z - V.q.fz) < 14) { const R = prog.nx().bajadas ??= {}, rec = !R[V.q.id] || V.t < R[V.q.id], e = rec ? 180 + Math.round(V.q.largo / 10) : 60; if (rec) R[V.q.id] = +V.t.toFixed(1); S.money += e; g.updMoney(); prog.da(rec ? 80 : 30, 'motocross'); g.uiSnd('success'); g.banner(rec ? '¡RÉCORD DE BAJADA!' : 'BAJADA HECHA', `${V.q.n} · ${seg(V.t)} · +${e} €`); g.save(); V = null; } return; }
      if ((t -= dt) > 0) return; t = .3; if (!moto || S.mission) return; const v = Math.hypot(c.vx, c.vz); for (const q of bocas) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d > 8 && d < 24 && v > 4 && (c.vx * Math.sin(q.yaw) + c.vz * Math.cos(q.yaw)) > v * .5) { V = { q, t: 0, mejor: prog.nx().bajadas?.[q.id] }; g.hint(`¡${q.n}! ${q.largo} m cuesta abajo`, 2); break; } }
    },
  };
}
