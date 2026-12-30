// Funde los vértices que caen en la misma casilla y tira los triángulos que se quedan en nada: la misma silueta con muchas menos caras.
const T = globalThis.window?.THREE;
/** pos: x,y,z de tres en tres; idx: índices o null. Devuelve [a, b, c, …] ya sin triángulos aplastados y `rep`, el vértice que manda en cada casilla. */
export function funde(pos, idx, paso) {
  const n = pos.length / 3, casa = new Map(), rep = new Uint32Array(n), L = [], ya = new Set();
  for (let i = 0; i < n; i++) { const k = Math.round(pos[i * 3] / paso) + ',' + Math.round(pos[i * 3 + 1] / paso) + ',' + Math.round(pos[i * 3 + 2] / paso); let r = casa.get(k); if (r === undefined) casa.set(k, r = i); rep[i] = r; }
  const m = idx ? idx.length : n; for (let i = 0; i + 2 < m; i += 3) { const A = [0, 1, 2].map((q) => idx ? idx[i + q] : i + q), [a, b, c] = A.map((q) => rep[q]); if (a === b || b === c || a === c) continue; const k = [a, b, c].sort((x, y) => x - y).join(); if (ya.has(k)) continue; ya.add(k); L.push(...A); }
  return { L, rep };
}
/** Copia ligera de una geometría pintada por vértices. */
export function aligera(G, paso = .035) {
  if (G.userData.nxLigera) return G.userData.nxLigera; const P = G.attributes.position, pos = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) pos.set([P.getX(i), P.getY(i), P.getZ(i)], i * 3);
  const { L, rep } = funde(pos, G.index?.array, paso), o = new T.BufferGeometry(); for (const k of Object.keys(G.attributes)) { const a = G.attributes[k], q = new Float32Array(L.length * a.itemSize); for (let i = 0; i < L.length; i++) for (let j = 0; j < a.itemSize; j++) q[i * a.itemSize + j] = a.getComponent(k === 'position' ? rep[L[i]] : L[i], j); o.setAttribute(k, new T.BufferAttribute(q, a.itemSize)); }
  o.computeVertexNormals(); o.computeBoundingBox(); o.computeBoundingSphere(); o.userData = { ...G.userData, nxMenos: true }; return G.userData.nxLigera = o;
}
