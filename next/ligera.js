// Gente de lejos con menos triángulos: en la Corredera, la mitad de lo que pintaba el móvil eran vecinos a los que no se les ve la cara.
// Se juntan los vértices que caen en el mismo dado de `lado`. La postura es la misma (cada dado se queda con los huesos de su
// vértice más centrado) y la foto de la ropa también: donde la tela tiene costura, el punto se repite con cada trozo de foto.

/** Qué vértices quedan y con qué triángulos. `pos` y `uv` son funciones (i, eje). Devuelve { indice, de: vértice del que sale la postura, foto: vértice del que sale la foto }. */
export function aligera(n, indice, pos, uv, lado, trozos = 12) {
  const dado = new Map(), cual = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const x = pos(i, 0), y = pos(i, 1), z = pos(i, 2), k = Math.floor(x / lado) + ',' + Math.floor(y / lado) + ',' + Math.floor(z / lado);
    let d = dado.get(k); if (!d) dado.set(k, d = { id: dado.size, x: 0, y: 0, z: 0, n: 0, v: [] }); d.x += x; d.y += y; d.z += z; d.n++; d.v.push(i); cual[i] = d.id;
  }
  const rep = new Int32Array(dado.size);
  for (const d of dado.values()) { let m = Infinity; for (const i of d.v) { const q = (pos(i, 0) - d.x / d.n) ** 2 + (pos(i, 1) - d.y / d.n) ** 2 + (pos(i, 2) - d.z / d.n) ** 2; if (q < m) { m = q; rep[d.id] = i; } } }
  const nuevo = new Map(), de = [], foto = [], sal = [], vistos = new Set();
  const punto = (i) => { const k = cual[i] + ',' + Math.floor(uv(i, 0) * trozos) + ',' + Math.floor(uv(i, 1) * trozos); let j = nuevo.get(k); if (j === undefined) { nuevo.set(k, j = de.length); de.push(rep[cual[i]]); foto.push(i); } return j; };
  for (let t = 0; t < indice.length; t += 3) {
    const a = indice[t], b = indice[t + 1], c = indice[t + 2], A = cual[a], B = cual[b], C = cual[c]; if (A === B || B === C || A === C) continue;
    const m = Math.min(A, B, C), k = m === A ? A + ',' + B + ',' + C : m === B ? B + ',' + C + ',' + A : C + ',' + A + ',' + B; if (vistos.has(k)) continue; vistos.add(k); // el mismo triángulo dos veces, no
    sal.push(punto(a), punto(b), punto(c));
  }
  return { indice: sal, de, foto };
}

/** La misma malla con hueso, aligerada. `parte`: en cuántos dados se reparte su lado más largo. */
export function mallaLigera(T, G, parte) {
  const p = G.attributes.position, u = G.attributes.uv, ejes = ['getX', 'getY', 'getZ']; G.computeBoundingBox(); const s = G.boundingBox.getSize(new T.Vector3()), n = p.count;
  const { indice, de, foto } = aligera(n, G.index ? G.index.array : Array.from({ length: n }, (_, i) => i), (i, e) => p[ejes[e]](i), (i, e) => u[ejes[e]](i), Math.max(s.x, s.y, s.z) / parte);
  const g = new T.BufferGeometry();
  for (const k in G.attributes) {
    const a = G.attributes[k], z = a.itemSize, src = k.startsWith('uv') ? foto : de, A = new (a.isInterleavedBufferAttribute ? a.data.array : a.array).constructor(src.length * z), q = new T.BufferAttribute(A, z, a.normalized);
    for (let i = 0; i < src.length; i++) for (let e = 0; e < z; e++) A[i * z + e] = a.isInterleavedBufferAttribute ? a.data.array[src[i] * a.data.stride + a.offset + e] : a.array[src[i] * z + e];
    g.setAttribute(k, q);
  }
  g.setIndex(indice); return g;
}
