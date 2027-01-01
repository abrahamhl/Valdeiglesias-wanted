// Arrancar una casa de la malla del pueblo. Las paredes de media villa van juntas en una sola malla y en el móvil ya no están en la
// memoria, solo en la gráfica: se leen de allí los triángulos de esa casa, se copian a una pieza suelta (que es la que se cae) y en la
// malla grande quedan en nada. Se decide triángulo a triángulo, así que la casa de al lado no se estira aunque compartan esquina.
const T = globalThis.window?.THREE;

/** ¿Está (x, z) dentro de la planta P? */
export function dentro(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
/** Metros de (x, z) a la planta P; 0 si está dentro. */
export function lejosDe(P, x, z) { if (dentro(P, x, z)) return 0; let m = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); m = Math.min(m, Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t)); } return m; }
/** ¿Es de la casa P este triángulo? Centro (x, z) y hacia dónde mira. La pared (`muro`) se prueba medio metro hacia dentro: así la medianera de cada casa es solo suya. */
export function esSuyo(P, vecinas, x, z, nx, ny, nz, muro) {
  if (muro && Math.abs(ny) < .3) return dentro(P, x - nx * .5, z - nz * .5);
  const d = lejosDe(P, x, z); if (d > .95) return false; if (d > 0) for (const V of vecinas) if (lejosDe(V, x, z) < d) return false; return true;
}

export function creaDerribo(g, pinta) {
  const r = g.renderer, gl = r.getContext(), esc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), punto = new T.WebGLRenderTarget(1, 1), blanca = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); blanca.needsUpdate = true;
  const una = new T.Mesh(new T.BufferGeometry(), new T.MeshLambertMaterial({ map: blanca, vertexColors: true, colorWrite: false, depthWrite: false })); una.frustumCulled = false; una.matrixAutoUpdate = false; esc.add(una, new T.HemisphereLight());
  /** Hace `f` con las memorias de esta geometría puestas en la gráfica: three no las enseña, pero al dibujarla quedan a mano. */
  function con(G, f) { const { start, count } = G.drawRange, antes = r.getRenderTarget(); let sal; una.geometry = G; G.setDrawRange(0, 3); una.onAfterRender = () => { sal = f(gl.getParameter(gl.CURRENT_PROGRAM)); }; r.setRenderTarget(punto); try { pinta(esc, cam); } finally { G.setDrawRange(start, count); r.setRenderTarget(antes); una.onAfterRender = () => {}; } return sal; }
  const TIPO = { [gl.FLOAT]: Float32Array, [gl.BYTE]: Int8Array, [gl.UNSIGNED_BYTE]: Uint8Array, [gl.SHORT]: Int16Array, [gl.UNSIGNED_SHORT]: Uint16Array };
  /** Lee los vértices de `v0` a `v1` de un dato (posición, normal…), sea cual sea su formato. */
  function lee(prog, nombre, v0, v1) {
    const l = gl.getAttribLocation(prog, nombre); if (l < 0 || !gl.getVertexAttrib(l, gl.VERTEX_ATTRIB_ARRAY_ENABLED)) return null; const q = (k) => gl.getVertexAttrib(l, k), n = q(gl.VERTEX_ATTRIB_ARRAY_SIZE), F = TIPO[q(gl.VERTEX_ATTRIB_ARRAY_TYPE)], B = F.BYTES_PER_ELEMENT, paso = q(gl.VERTEX_ATTRIB_ARRAY_STRIDE) || n * B, k = q(gl.VERTEX_ATTRIB_ARRAY_NORMALIZED) ? { 127: 1 / 127, 255: 1 / 255, 32767: 1 / 32767, 65535: 1 / 65535 }[F === Int8Array ? 127 : F === Uint8Array ? 255 : F === Int16Array ? 32767 : 65535] : 1;
    const buf = q(gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING), ini = gl.getVertexAttribOffset(l, gl.VERTEX_ATTRIB_ARRAY_POINTER) + v0 * paso, a = new F(((v1 - v0) * paso + n * B) / B); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.getBufferSubData(gl.ARRAY_BUFFER, ini, a); gl.bindBuffer(gl.ARRAY_BUFFER, null); return { a, n, s: paso / B, k, buf, ini, paso };
  }
  function parte(o, casa, piezas, quitado) {
    const G = o.geometry, total = G.index ? G.index.count : G.attributes.position.count, ini = G.drawRange.start, num = Math.min(G.drawRange.count, total - ini), muro = !!o.material.map; if (!(num >= 3)) return;
    con(G, (prog) => {
      let I = null, B = 0; if (G.index) { B = Math.round(gl.getBufferParameter(gl.ELEMENT_ARRAY_BUFFER, gl.BUFFER_SIZE) / total); I = new (B === 4 ? Uint32Array : Uint16Array)(num); gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER, ini * B, I); }
      let v0 = ini, v1 = ini + num - 1; if (I) { v0 = Infinity; v1 = 0; for (let i = 0; i < num; i++) { if (I[i] < v0) v0 = I[i]; if (I[i] > v1) v1 = I[i]; } }
      const p = lee(prog, 'position', v0, v1); if (!p) return; const P = p.a, s = p.s, mios = [], { b, vecinas, y0, m } = casa;
      for (let t = 0; t + 2 < num; t += 3) {
        const i = ((I ? I[t] : ini + t) - v0) * s, j = ((I ? I[t + 1] : ini + t + 1) - v0) * s, k = ((I ? I[t + 2] : ini + t + 2) - v0) * s, x = (P[i] + P[j] + P[k]) / 3, z = (P[i + 2] + P[j + 2] + P[k + 2]) / 3; if (Math.abs(x - b.x) > m || Math.abs(z - b.z) > m || (P[i + 1] + P[j + 1] + P[k + 1]) / 3 < y0 - 3) continue;
        const ax = P[j] - P[i], ay = P[j + 1] - P[i + 1], az = P[j + 2] - P[i + 2], bx = P[k] - P[i], by = P[k + 1] - P[i + 1], bz = P[k + 2] - P[i + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz); if (l < 1e-9) continue;
        if (esSuyo(b.real, vecinas, x, z, nx / l, ny / l, nz / l, muro)) mios.push(t);
      }
      if (!mios.length) return; const n = mios.length * 3, D = { position: p, normal: lee(prog, 'normal', v0, v1), uv: lee(prog, 'uv', v0, v1), color: lee(prog, 'color', v0, v1) }, N = new T.BufferGeometry();
      for (const c in D) { const q = D[c]; if (!q) continue; const w = c === 'uv' ? 2 : 3, S = new Float32Array(n * w); let h = 0; for (const t of mios) for (let k = 0; k < 3; k++) { const v = ((I ? I[t + k] : ini + t + k) - v0) * q.s; for (let e = 0; e < w; e++) S[h++] = q.a[v + e] * q.k; } if (c === 'position') for (let e = 0; e < S.length; e += 3) { S[e] -= b.x; S[e + 1] -= y0; S[e + 2] -= b.z; } N.setAttribute(c, new T.BufferAttribute(S, w)); }
      const M = new T.Mesh(N, o.material); M.castShadow = o.castShadow; M.receiveShadow = o.receiveShadow; M.userData.nxP = true; piezas.add(M);
      // en la malla grande, cada triángulo suyo se queda en un punto
      if (I) for (const t of mios) { const de = (ini + t) * B, era = I.slice(t, t + 3); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, de, new I.constructor(3).fill(era[0])); quitado.push([G, de, era]); }
      else { gl.bindBuffer(gl.ARRAY_BUFFER, p.buf); for (const t of mios) { const e = (ini + t - v0) * p.s, era = P.slice(e, e + p.s * 2 + 3), nada = era.slice(); for (let k = 1; k < 3; k++) for (let c = 0; c < 3; c++) nada[k * p.s + c] = nada[c]; const de = p.ini + (ini + t - v0) * p.paso; gl.bufferSubData(gl.ARRAY_BUFFER, de, nada); quitado.push([G, de, era]); } gl.bindBuffer(gl.ARRAY_BUFFER, null); }
    });
  }
  return {
    /** Suelta la casa `b` del pueblo. Devuelve la pieza (con el origen en el centro de la casa, a la altura y0) y cómo volver a ponerla. */
    arranca(b, y0, tiene) {
      const piezas = new T.Group(), quitado = [], ocultos = [], vecinas = [], m = Math.max(...b.real.map(([x, z]) => Math.max(Math.abs(x - b.x), Math.abs(z - b.z)))) + 1.5, casa = { b, vecinas, y0, m }, L = [], c = new T.Vector3(); piezas.position.set(b.x, y0, b.z); piezas.userData.nxP = true;
      g.bGrid.each(b.x - m, b.z - m, b.x + m, b.z + m, (o) => { if (o !== b && o.real) vecinas.push(o.real); });
      g.scene.traverse((o) => {
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !tiene(o.material) || !o.geometry.attributes.position || (o.children.length && !o.layers.mask)) return;
        const G = o.geometry; if (!G.boundingSphere) { if (!G.attributes.position.array) return; G.computeBoundingSphere(); } const e = o.matrixWorld.elements; if (Math.abs(e[12]) + Math.abs(e[13]) + Math.abs(e[14]) > .01 || Math.abs(e[0] - 1) > .001) return; // las del pueblo están todas sin mover
        c.copy(G.boundingSphere.center); if (Math.hypot(c.x - b.x, c.z - b.z) < G.boundingSphere.radius + m) L.push(o);
      });
      for (const o of L) parte(o, casa, piezas, quitado);
      for (const o of g.scene.children) if ((o.isMesh || o.isSprite) && o.visible && !o.isInstancedMesh && !o.userData.nxP && o.position.y > y0 + 1.5 && Math.abs(o.position.x - b.x) < m && Math.abs(o.position.z - b.z) < m && lejosDe(b.real, o.position.x, o.position.z) < .6) { o.visible = false; ocultos.push(o); } // letreros colgados de la fachada
      return { piezas, n: quitado.length, tira() { for (const o of piezas.children) o.geometry.dispose(); piezas.removeFromParent(); }, repone() {
        const de = new Map(); for (const q of quitado) { let l = de.get(q[0]); if (!l) de.set(q[0], l = []); l.push(q); }
        for (const [G, l] of de) con(G, (prog) => { if (G.index) for (const q of l) gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, q[1], q[2]); else { gl.bindBuffer(gl.ARRAY_BUFFER, gl.getVertexAttrib(gl.getAttribLocation(prog, 'position'), gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)); for (const q of l) gl.bufferSubData(gl.ARRAY_BUFFER, q[1], q[2]); gl.bindBuffer(gl.ARRAY_BUFFER, null); } });
        for (const o of ocultos) o.visible = true;
      } };
    },
  };
}
