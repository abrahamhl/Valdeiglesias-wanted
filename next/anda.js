// Por dónde se va andando: rodea muros, vallas y desniveles. Las calles las sabe el GPS; esto cubre el trozo de alrededor (salir del garaje,
// bajar de la terraza, llegar al coche). Sin esto las flechas del suelo apuntaban contra la pared.
/** Camino de a hasta b por casillas de un metro. `pisa(x, z, y)` da la altura si cabe una persona o null. Devuelve [{x, z}…] o null si no se llega. */
export function senda(a, b, pisa, { radio = 46, cerca = 1.5, tope = 5200 } = {}) {
  const X = (i) => a.x + i, Z = (j) => a.z + j, bi = b.x - a.x, bj = b.z - a.z; if (Math.hypot(bi, bj) > radio) return null;
  const N = radio + 8, an = 2 * N + 1, id = (i, j) => (i + N) * an + j + N, G = new Map(), H = [], h = (i, j) => Math.hypot(bi - i, bj - j);
  const mete = (q) => { let k = H.push(q) - 1; while (k) { const u = k - 1 >> 1; if (H[u].f <= H[k].f) break; [H[u], H[k]] = [H[k], H[u]]; k = u; } }, saca = () => { const r = H[0], w = H.pop(); if (H.length) { H[0] = w; for (let k = 0; ;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < H.length && H[c].f < H[m].f) m = c; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; k = m; } } return r; };
  const o = { i: 0, j: 0, y: a.y ?? 0, c: 0, f: h(0, 0), de: null }; G.set(id(0, 0), o); mete(o);
  for (let n = 0; H.length && n < tope; n++) {
    const q = saca(); if (q.ya) continue; q.ya = true;
    if (h(q.i, q.j) < cerca) { const L = [{ x: b.x, z: b.z }]; for (let p = q; p; p = p.de) L.push({ x: X(p.i), z: Z(p.j) }); return poda(L.reverse(), pisa, a.y ?? 0); }
    for (let di = -1; di < 2; di++) for (let dj = -1; dj < 2; dj++) {
      if (!di && !dj) continue; const i = q.i + di, j = q.j + dj; if (Math.abs(i) > N || Math.abs(j) > N) continue; const k = id(i, j), v = G.get(k), c = q.c + (di && dj ? 1.414 : 1); if (v && (v.ya || v.c <= c)) continue;
      const y = pisa(X(i), Z(j), q.y); if (y === null || Math.abs(y - q.y) > .75) continue; if (di && dj && (pisa(X(q.i + di), Z(q.j), q.y) === null || pisa(X(q.i), Z(q.j + dj), q.y) === null)) continue; // por la esquina no se pasa
      const w = { i, j, y, c, f: c + h(i, j), de: q }; G.set(k, w); mete(w);
    }
  }
  return null;
}
/** Quita los puntos que sobran: si de uno se ve el de más allá, se va recto. */
function poda(L, pisa, y0) {
  const ve = (p, q, y) => { const d = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(d / .6); for (let k = 1; k <= n; k++) { const w = pisa(p.x + (q.x - p.x) * k / n, p.z + (q.z - p.z) * k / n, y); if (w === null || Math.abs(w - y) > .75) return null; y = w; } return y; };
  const R = [L[0]]; let i = 0, y = y0; while (i < L.length - 1) { let m = i + 1, my = null; for (let k = Math.min(L.length - 1, i + 14); k > i; k--) { const w = ve(L[i], L[k], y); if (w !== null) { m = k; my = w; break; } } if (my !== null) y = my; R.push(L[m]); i = m; } return R;
}
/** La prueba de si cabe una persona, con lo que sabe el juego. */
export function pisador(g) {
  const o = { x: 0, z: 0, y: 0 }; return (x, z, y) => { const s = g.groundAt?.(x, z, y) ?? g.hgt(x, z); o.x = x; o.z = z; o.y = s; g.collideCircle(o, .42, 0, s + .1); return Math.hypot(o.x - x, o.z - z) > .06 ? null : s; };
}
