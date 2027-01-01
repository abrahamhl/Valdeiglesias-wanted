// Los árboles de aquí. El modelo de pino que traía el juego era un abeto de Navidad, y en San Martín el monte es de pino
// piñonero (copa de sombrilla) y resinero (tronco largo y copa redonda arriba), con encinas entre medias. Se montan con ramas
// de la misma foto: menos de mil quinientos triángulos cada uno en vez de ocho mil, y con la copa redondeada por la luz.
const T = globalThis.window?.THREE;
const dado = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

// alto 10. copas: [x, y, z, radio, achatado, ramas]
export const FORMA = {
  pino: { h: 10, tronco: [[0, 0, 0, .27], [.12, 2.4, .05, .22], [-.05, 4.8, .1, .18], [.05, 6.9, 0, .13]], copas: [[0, 8.55, 0, 1.75, .74, 74], [1.75, 7.95, .4, 1.35, .7, 46], [-1.6, 8.05, .75, 1.4, .7, 46], [.35, 7.85, -1.8, 1.35, .7, 46], [-.7, 7.7, 1.9, 1.2, .7, 36], [1.15, 7.6, 1.75, 1.1, .7, 34], [-1.5, 7.55, -1.25, 1.2, .7, 36], [1.9, 7.35, -1.35, 1, .7, 28]], hoja: 1.55, sube: .5 },
  roble: { h: 10, tronco: [[0, 0, 0, .5], [.15, 1.3, .1, .4], [0, 3, 0, .32]], copas: [[0, 7.2, 0, 2.7, .9, 84], [2.6, 5.6, .6, 2.1, .85, 54], [-2.5, 5.7, 1, 2.1, .85, 54], [.4, 5.4, -2.7, 2.1, .85, 54], [-.6, 4.7, 2.7, 2, .8, 48], [-2, 4.6, -1.7, 1.9, .8, 44], [2.2, 4.4, 2, 1.7, .8, 38], [2, 4.3, -1.7, 1.7, .8, 38]], hoja: 2.15, sube: .25 },
};

/** Ramas de hojas: cada una nace dentro de su copa y sale hacia fuera. Devuelve listas de números, sin tocar three. */
export function ramas({ copas, hoja, sube, h }, semilla = 7) {
  const R = dado(semilla), P = [], N = [], U = [], C = [], I = [], y0 = Math.min(...copas.map((c) => c[1] - c[3] * c[4])), cy = y0 + (h - y0) * .3;
  for (const [cx, cy0, cz, r, a, n] of copas) for (let i = 0; i < n; i++) {
    const v = 1 - 2 * (i + .5) / n, f = i * 2.39996 + R() * .5, q = Math.sqrt(1 - v * v); if (v < -.75) continue; // por debajo, pocas
    let d = [Math.cos(f) * q, v, Math.sin(f) * q]; const b = [cx + d[0] * r * .42, cy0 + d[1] * r * a * .42, cz + d[2] * r * .42]; d = [d[0], d[1] + sube + (R() - .5) * .3, d[2]]; let l = Math.hypot(...d); d = d.map((x) => x / l);
    const g = R() * 6.283, e = [Math.cos(g), R() - .5, Math.sin(g)]; let w = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]; l = Math.hypot(...w) || 1; const L = hoja * (.8 + R() * .45); w = w.map((x) => x / l * L * .5);
    const k = P.length / 3; for (const [s, t, uu, vv] of [[-1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]]) {
      const p = [0, 1, 2].map((j) => b[j] + w[j] * s + d[j] * L * t); P.push(...p); U.push(uu, vv);
      const m = [p[0], (p[1] - cy) * 1.25 + 1.6, p[2]], z = Math.hypot(...m) || 1; N.push(m[0] / z, m[1] / z, m[2] / z); // la luz la ve como una copa entera, no como láminas sueltas
      const c = (.5 + .5 * Math.min(1, Math.max(0, (p[1] - y0) / (h - y0) * 1.15))) * (t ? 1.08 : .66); C.push(c, c, c);
    }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  return { P, N, U, C, I };
}
function madera({ tronco, copas }) {
  const P = [], N = [], U = [], I = [];
  const tubo = (L, lados) => { const k0 = P.length / 3; L.forEach(([x, y, z, r], j) => { for (let i = 0; i <= lados; i++) { const a = i / lados * 6.283; P.push(x + Math.cos(a) * r, y, z + Math.sin(a) * r); N.push(Math.cos(a), .1, Math.sin(a)); U.push(i / lados * 2, y * .3); if (j && i) { const n = k0 + j * (lados + 1) + i; I.push(n, n - 1, n - lados - 2, n, n - lados - 2, n - lados - 1); } } }); };
  tubo(tronco, 7); const u = tronco[tronco.length - 1], v = tronco[tronco.length - 2];
  for (const [x, y, z, r, a] of copas) { const b = [(u[0] + v[0]) / 2, v[1] + (u[1] - v[1]) * .45, (u[2] + v[2]) / 2, u[3] * .75]; tubo([b, [(b[0] + x) / 2 + x * .12, (b[1] + y) / 2 - .15, (b[2] + z) / 2 + z * .12, u[3] * .55], [x, y - r * a * .1, z, u[3] * .28]], 4); }
  return { P, N, U, I };
}
function malla({ P, N, U, C, I }) { const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (C) G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); return G; }

/** Cambia los modelos del juego por los de aquí. Se puede llamar cada vez: solo actúa una. */
export function arregla(g) {
  const A = g.ARB; if (!A?.ready || A.nxPinar) return; A.nxPinar = true;
  for (const n in A.kinds) {
    const K = A.kinds[n], F = FORMA[n];
    for (const p of K.parts) {
      const hoja = p.material.alphaTest > 0;
      if (F) { p.geometry.dispose(); p.geometry = malla(hoja ? ramas(F) : madera(F)); if (hoja) { p.material.vertexColors = true; p.material.needsUpdate = true; } }
      else if (hoja) { const G = p.geometry, P = G.attributes.position, N = G.attributes.normal; G.computeBoundingBox(); const b = G.boundingBox, c = b.getCenter(new T.Vector3()), v = new T.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).sub(c); v.y += (b.max.y - b.min.y) * .2; v.normalize(); N.setXYZ(i, v.x, v.y, v.z); } N.needsUpdate = true; }
    }
    if (F) { K.h = F.h; K.y0 = 0; }
  }
  A.x = 1e9; // que el juego los vuelva a colocar
}
