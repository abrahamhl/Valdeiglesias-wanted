// Taller de piezas: cajas, tubos, bolas y cascos por secciones que acaban en una sola malla con color por vértice. Lo usan las
// lanchas, el tren, la mansión, las armas y los sitios nuevos: una orden de dibujo por objeto, sin archivos que descargar.
const T = globalThis.window?.THREE;
const E = T && new T.Euler(), Q = T && new T.Quaternion(), M = T && new T.Matrix4(), P = T && new T.Vector3(), S = T && new T.Vector3(1, 1, 1);
const ARRIBA = T && new T.Vector3(0, 1, 0), V = [0, 0, 0, 0, 0, 0], plantillas = new Map(), tonos = new Map();
const tono = (c) => { let q = tonos.get(c); if (!q) { const k = new T.Color(c); q = [k.r, k.g, k.b]; if (typeof c === 'string') tonos.set(c, q); } return q; };
/** Pieza de medida 1, ya desplegada en triángulos: { p, q (normales), n }. */
const molde = (k, f) => { let t = plantillas.get(k); if (!t) { const G = f().toNonIndexed(); plantillas.set(k, t = { p: G.attributes.position.array, q: G.attributes.normal.array, n: G.attributes.position.count }); } return t; };
/** Lo mismo ocupando un 40 % menos en la gráfica: normales de un byte y colores de dos. Para mallas grandes que ya no se van a tocar. */
export function aprieta(G) {
  const q = G.attributes.normal, c = G.attributes.color, n = q.count; if (!(q.array instanceof Float32Array) || n < 600) return G; const N = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) N[i * 4 + k] = Math.round(q.array[i * 3 + k] * 127); G.setAttribute('normal', new T.BufferAttribute(N, 4, true));
  if (c?.array instanceof Float32Array && c.itemSize === 3 && c.array.every((v) => v <= 1)) { const C = new Uint16Array(n * 3); for (let i = 0; i < C.length; i++) C[i] = Math.round(c.array[i] * 65535); G.setAttribute('color', new T.BufferAttribute(C, 3, true)); } return G;
}
export class Molde {
  constructor() { this.L = []; this.origen = null; }
  /** Todo lo que se ponga después va movido y girado con esta base (o null para quitarla). */
  base(x, y, z, ry = 0) { this.origen = x === null ? null : new T.Matrix4().makeRotationY(ry).setPosition(x, y, z); return this; }
  pon(G, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    let q = G.index ? G.toNonIndexed() : G; q.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(1, 1, 1))); if (this.origen) q.applyMatrix4(this.origen);
    if (color) { const n = q.attributes.position.count, a = new Float32Array(n * 3), c = new T.Color(color); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); q.setAttribute('color', new T.BufferAttribute(a, 3)); } this.L.push(q); return this;
  }
  /** Lo mismo que pon(), pero copiando de una plantilla: levantar un sitio con miles de cajas y tubos cuesta una fracción (en el móvil era un tirón). */
  copia(t, color, n, f) {
    if (this.origen) M.premultiply(this.origen); const e = M.elements, p = new Float32Array(n * 3), q = new Float32Array(n * 3), a = new Float32Array(n * 3), c = tono(color);
    for (let i = 0, j = 0; i < n; i++, j += 3) {
      f(t, j); const x = V[0], y = V[1], z = V[2], u = V[3], v = V[4], w = V[5];
      p[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; p[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; p[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      q[j] = e[0] * u + e[4] * v + e[8] * w; q[j + 1] = e[1] * u + e[5] * v + e[9] * w; q[j + 2] = e[2] * u + e[6] * v + e[10] * w; a[j] = c[0]; a[j + 1] = c[1]; a[j + 2] = c[2];
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(p, 3)); G.setAttribute('normal', new T.BufferAttribute(q, 3)); G.setAttribute('color', new T.BufferAttribute(a, 3)); this.L.push(G); return this;
  }
  /** Caja: centro abajo (y es la base), medidas completas. */
  caja(x, y, z, w, h, d, color, ry = 0, rx = 0, rz = 0) {
    if (!color) return this.pon(new T.BoxGeometry(w, h, d).translate(0, h / 2, 0), color, x, y, z, ry, rx, rz);
    const t = molde('c', () => new T.BoxGeometry(1, 1, 1)); M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S);
    return this.copia(t, color, t.n, (t, j) => { V[0] = t.p[j] * w; V[1] = (t.p[j + 1] + .5) * h; V[2] = t.p[j + 2] * d; V[3] = t.q[j]; V[4] = t.q[j + 1]; V[5] = t.q[j + 2]; });
  }
  /** Tubo de pie desde (x, y, z); con giros se tumba. */
  tubo(x, y, z, r1, r2, h, color, ry = 0, rx = 0, rz = 0, n = 10) {
    if (!color || !(r1 > 0 && r2 > 0 && h > 0)) return this.pon(new T.CylinderGeometry(r2, r1, h, n).translate(0, h / 2, 0), color, x, y, z, ry, rx, rz);
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S); return this.cilindro(r1, r2, h, color, n);
  }
  cilindro(r1, r2, h, color, n) {
    const t = molde('t' + n, () => new T.CylinderGeometry(1, 1, 1, n)), k = (r1 - r2) / h, l = 1 / Math.sqrt(1 + k * k);
    return this.copia(t, color, t.n, (t, j) => { const v = t.p[j + 1] + .5, r = v > .5 ? r2 : r1, tapa = Math.abs(t.q[j + 1]) > .5; V[0] = t.p[j] * r; V[1] = v * h; V[2] = t.p[j + 2] * r; V[3] = tapa ? 0 : t.q[j] * l; V[4] = tapa ? t.q[j + 1] : k * l; V[5] = tapa ? 0 : t.q[j + 2] * l; });
  }
  bola(x, y, z, r, color, sy = 1, n = 10) {
    if (!color) return this.pon(new T.SphereGeometry(r, n, Math.max(5, n * .7 | 0)).scale(1, sy, 1), color, x, y, z);
    const t = molde('b' + n, () => new T.SphereGeometry(1, n, Math.max(5, n * .7 | 0))); M.makeTranslation(x, y, z);
    return this.copia(t, color, t.n, (t, j) => { V[0] = t.p[j] * r; V[1] = t.p[j + 1] * r * sy; V[2] = t.p[j + 2] * r; const a = t.q[j], b = t.q[j + 1] / sy, c = t.q[j + 2], l = 1 / Math.hypot(a, b, c); V[3] = a * l; V[4] = b * l; V[5] = c * l; });
  }
  /** Barra redonda de un punto a otro. */
  barra(a, b, r, color, n = 6) {
    const d = P.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); if (!color || !(l > 0)) return this.pon(new T.CylinderGeometry(r, r, l, n).translate(0, l / 2, 0), color, ...a);
    Q.setFromUnitVectors(ARRIBA, d.divideScalar(l)); M.compose(P.set(a[0], a[1], a[2]), Q, S); return this.cilindro(r, r, l, color, n);
  }
  /** Casco por secciones: secs = [{ z, p: [[x, y], …] }], de la quilla hacia fuera; se hace el espejo. colores: uno por franja. */
  casco(secs, colores) {
    const k = secs[0].p.length, m = secs.length; for (let f = 0; f < k - 1; f++) for (const s of [1, -1]) { const p = [], ix = []; for (const q of secs) for (const j of [f, f + 1]) p.push(q.p[j][0] * s, q.p[j][1], q.z);
      for (let i = 0; i < m - 1; i++) { const a = i * 2; if (s > 0) ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setIndex(ix); G.computeVertexNormals(); this.pon(G, colores[f]); }
    return this;
  }
  /** Una sola malla. uv: metros que mide la textura (coordenadas por la cara dominante; la decide el triángulo entero, que si no en las curvas salen rayas). */
  hecho(uv = 0) {
    const n = this.L.reduce((a, q) => a + q.attributes.position.count, 0), G = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const A = new Float32Array(n * 3); let o = 0; for (const q of this.L) { A.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } G.setAttribute(k, new T.BufferAttribute(A, 3)); }
    if (uv) { const p = G.attributes.position.array, q = G.attributes.normal.array, U = new Float32Array(n * 2); const suma = (i, e) => { const t = i - i % 3; return Math.abs(q[t * 3 + e] + q[t * 3 + 3 + e] + q[t * 3 + 6 + e]); }; for (let i = 0; i < n; i++) { const a = suma(i, 0), b = suma(i, 1), c = suma(i, 2); U.set(b >= a && b >= c ? [p[i * 3] / uv, p[i * 3 + 2] / uv] : a > c ? [p[i * 3 + 2] / uv, p[i * 3 + 1] / uv] : [p[i * 3] / uv, p[i * 3 + 1] / uv], i * 2); } G.setAttribute('uv', new T.BufferAttribute(U, 2)); }
    for (const q of this.L) q.dispose(); this.L = []; G.computeBoundingSphere(); G.computeBoundingBox(); return G;
  }
}
/** Texturas escaneadas del juego (Poly Haven, CC0) listas para repetir. */
const tx = new Map();
export function textura(n) { let t = tx.get(n); if (!t) { t = new T.TextureLoader().load(n === 'tierra' ? 'next/materiales/arena-c-m.webp' : `tex/${n}.webp`); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; tx.set(n, t); } return t; }
const mt = new Map();
/** Media lineal de cada foto: se divide por ella para que el color por vértice sea el que se ve y la foto ponga solo el grano. */
const MEDIA = { acera: [.176, .136, .085], asfalto: [.112, .11, .098], empedrado: [.2, .186, .151], granito: [.225, .193, .158], hierba: [.081, .049, .022], ladrillo: [.195, .092, .046], revoco: [.277, .227, .157], tejado: [.31, .087, .027], tierra: [0.308, 0.181, 0.082] };
/** Material mate con foto escaneada y color por vértice encima. */
export function material(n, extra = {}) { const k = n + JSON.stringify(extra); let m = mt.get(k); if (!m) { m = new T.MeshLambertMaterial({ vertexColors: true, map: n ? textura(n) : null, ...extra }); const q = MEDIA[n]; if (q) m.color.setRGB(...q.map((v) => .94 / Math.max(v, .02))); mt.set(k, m); } return m; }
