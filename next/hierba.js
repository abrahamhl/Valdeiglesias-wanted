// Hierba en 3D alrededor de la cámara, solo donde la ortofoto dice que hay verde o rastrojo: ni en calles ni dentro de casas.
const T = window.THREE;
import { foto, fotoComarca } from './foto.js';
const N = { bajo: 0, medio: 5200, alto: 11000, ultra: 15000, rtx: 26000 }, R = 34, R_RTX = 44, PASO = 6;

function mata() { // trece briznas curvas en abanico
  const p = [], n = [], k = [], ix = []; let s = 7; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let b = 0; b < 13; b++) { const a = b * 2.4 + az(), r = az() * .2, x = Math.cos(a * 3) * r, z = Math.sin(a * 3) * r, h = .16 + az() * .2, w = .006 + az() * .005, cu = .05 + az() * .13, cx = Math.cos(a), cz = Math.sin(a), i = p.length / 3;
    for (const [t, f] of [[0, 1], [.55, .8], [1, 0]]) for (const l of t === 1 ? [0] : [-1, 1]) { p.push(x - cz * w * f * l + cx * cu * t * t, h * t, z + cx * w * f * l + cz * cu * t * t); n.push(cx * .35, 1, cz * .35); k.push(t); }
    ix.push(i, i + 1, i + 2, i + 1, i + 3, i + 2, i + 2, i + 3, i + 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('alto', new T.Float32BufferAttribute(k, 1)); g.setIndex(ix); return g;
}
const dentro = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };

/** Pavimento de los sitios construidos: ahí no crece nada. */
const enPiso = (E, x, z) => { for (const k of ['central', 'base', 'pista', 'mansion']) { const e = E?.[k]; if (e && Math.abs(x - e[0]) < e[2] && Math.abs(z - e[1]) < e[3]) return true; } return false; };
export function creaHierba(g, op) {
  let px = null, malla = null, cx = 1e9, cz = 1e9, niv0 = '', ax = 0, az = 0, espera = 0, pasos = 0;
  const CAP = op.recorta ? N.alto : N.rtx, POR_CEL = op.recorta ? 170 : 195;
  const u = { tie: { value: 0 }, yo: { value: new T.Vector3() }, rad: { value: R } }, celdas = new Map(), casas = new Map(), C = new T.Color();
  let F = null; foto().then((f) => { if (f) { F = f; px = f.px; } }); let F2 = null; if (g.COM && !op.recorta) fotoComarca(g.COM.foto).then((f) => { F2 = f; });
  const alea = (x, z, k) => { const v = Math.sin(x * 127.1 + z * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
  function empieza() {
    for (const b of g.blds) { const r = Math.hypot(b.hw, b.hd) + 1; for (let i = Math.floor((b.x - r) / 24); i <= (b.x + r) / 24; i++) for (let j = Math.floor((b.z - r) / 24); j <= (b.z + r) / 24; j++) { const k = i + ',' + j; if (!casas.has(k)) casas.set(k, []); casas.get(k).push(b); } }
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = 'attribute float alto; varying float vA; uniform float tie; uniform vec3 yo; uniform float rad;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vec3(normal.x, 1.6, normal.z));').replace('#include <project_vertex>', `vA = alto; vec4 gw = instanceMatrix * vec4(transformed, 1.); float vi = sin(gw.x * .7 + gw.z * .5 + tie * 1.9) * .6 + sin(gw.x * 2.1 - gw.z * 1.7 + tie * 3.7) * .4; gw.xz += vec2(.055, .03) * vi * alto * alto;
      vec2 pi = gw.xz - yo.xz; float ap = smoothstep(.75, .1, length(pi)); gw.xz += normalize(pi + 1e-4) * ap * .16 * alto; gw.y -= ap * .13 * alto; gw.y -= smoothstep(rad * .6, rad, distance(gw.xz, cameraPosition.xz)) * .4; vec4 mvPosition = viewMatrix * gw; gl_Position = projectionMatrix * mvPosition;`);
      s.fragmentShader = 'varying float vA;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(.6, 1.32, vA);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };
    malla = new T.InstancedMesh(mata(), m, CAP); malla.count = 0; malla.frustumCulled = false; malla.receiveShadow = true; malla.castShadow = false; malla.visible = false; malla.instanceColor = new T.InstancedBufferAttribute(new Float32Array(CAP * 3), 3); malla.instanceMatrix.setUsage(T.DynamicDrawUsage); malla.instanceColor.setUsage(T.DynamicDrawUsage); g.scene.add(malla);
  }
  function celda(i, j) { // matas de un cuadro de 6 × 6 m; se calcula una vez y se guarda
    const k = i + ',' + j; let v = celdas.get(k); if (v) return v; const m = [], c = [], n = POR_CEL;
    for (let q = 0; q < n; q++) { const x = (i + alea(i, j, q)) * PASO, z = (j + alea(i, j, q + .5)) * PASO, fuera = Math.max(Math.abs(x), Math.abs(z)) > 700 && F.en(x, z) < 0, o = fuera ? F2?.en(x, z) ?? -1 : F.en(x, z); if (o < 0) continue;
      const px1 = fuera ? F2.px : px; if (fuera && (g.COM.enLago(x, z) || g.COM.llano(x, z) < g.COM.agua + .4 && g.COM.enLago(x + 9, z + 9))) continue; const r = px1[o], ve = px1[o + 1], az = px1[o + 2], verde = (ve - Math.max(r, az)) / (ve + 9), seco = (r - az) / (r + 9); const p = verde > -.02 || (r < 62 && ve >= r) ? .95 : seco > .2 && seco < .42 && r < 150 ? .35 : 0; const co0 = .5 + .5 * Math.sin(x * .31 + Math.sin(z * .23) * 2.1) * Math.sin(z * .37 + Math.sin(x * .19) * 1.7); if (alea(j, i, q) > p * (.3 + 1.05 * co0)) continue;
      if (g.roadHitEx(x, z, 2.7) || api.tapa?.(x, z) || (g.COM && enPiso(g.COM.expl, x, z))) continue; if ((casas.get(Math.floor(x / 24) + ',' + Math.floor(z / 24)) || []).some((h) => h.real ? dentro(h.real, x, z) : Math.abs((x - h.x) * h.c + (z - h.z) * h.s) < h.hw + .2 && Math.abs(-(x - h.x) * h.s + (z - h.z) * h.c) < h.hd + .2)) continue;
      const paja = alea(q + 3, j, i) < (verde > .06 ? .16 : .42), e = ((verde > .03 ? .75 : .6) + alea(q, i, j) * .6) * (.72 + .6 * co0) * (paja ? 1.22 : 1), l = .75 + alea(q, j, i) * .5; const lu = Math.min(.62, .2 + (r + ve + az) / 765 * .7) * l, me = (r + ve + az) / 3 + 12, T0 = paja ? [.9, .8, .58] : verde > .0 ? [.66, .74, .36] : [.86, .74, .46], T3 = paja ? T0 : [T0[0] * .55 + r / me * .32, T0[1] * .55 + ve / me * .32, T0[2] * .55 + az / me * .24], gi = alea(i, q, j) * 6.28, co = Math.cos(gi) * e, se = Math.sin(gi) * e;
      m.push(co, 0, -se, 0, 0, e * (paja ? 1.35 : 1), 0, 0, se, 0, co, 0, x, g.hgt(x, z) - .02, z, 1); C.setRGB(T3[0] * lu, T3[1] * lu, T3[2] * lu, T.SRGBColorSpace); c.push(C.r, C.g, C.b); }
    v = { n: c.length / 3, m: new Float32Array(m), c: new Float32Array(c) }; if (celdas.size > (op.recorta ? 420 : 900)) celdas.delete(celdas.keys().next().value); celdas.set(k, v); return v;
  }
  const api = { /** Dónde no crece (patios y casas del jugador): lo pone finca.js. */ tapa: null, limpia() { celdas.clear(); cx = 1e9; }, get n() { return malla?.count || 0; },
    antes(dt, cam) {
      const max = Math.min(CAP, op.hierba ? N[op.nivel] ?? 0 : 0); if (!max || !px || g.S.inside || !g.blds) { if (malla) malla.visible = false; return; }
      if (!malla) empieza(); const R0 = op.rtx ? R_RTX : R; u.rad.value = R0; u.tie.value += dt; u.yo.value.set(g.player.x, 0, g.player.z); const x = cam.position.x, z = cam.position.z; malla.visible = cam.position.y - g.hgt(x, z) < 25;
      if (niv0 !== op.nivel) { niv0 = op.nivel; cx = 1e9; }
      if (!malla.visible) return; const ve = dt > 0 ? Math.min(60, Math.hypot(x - ax, z - az) / dt) : 0; ax = x; az = z; espera -= dt;
      // deprisa se rehace con menos frecuencia (a esa velocidad no se distinguen las matas) y nunca en todos los fotogramas
      if (Math.hypot(x - cx, z - cz) < 3 + ve * .2 || espera > 0) return;
      let falta = 0, n = 0; const r = Math.ceil(R0 / PASO), i0 = Math.floor(x / PASO), j0 = Math.floor(z / PASO), t0 = performance.now(), den = op.rtx ? 1 : Math.min(1, (max / N.ultra) * (170 / POR_CEL)), lista = [];
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.hypot(i, j) * PASO > R0 + 3) continue; if (performance.now() - t0 > 2.5 && !celdas.has((i0 + i) + ',' + (j0 + j))) { falta++; continue; } lista.push(celda(i0 + i, j0 + j)); }
      if (falta && ++pasos < 12) return; pasos = 0; // las matas nuevas se calculan en varios fotogramas y se enseñan todas juntas
      const iM = malla.instanceMatrix, iC = malla.instanceColor; for (const L2 of lista) { const c = Math.min(Math.ceil(L2.n * den), max - n); if (c <= 0) continue; iM.array.set(c === L2.n ? L2.m : L2.m.subarray(0, c * 16), n * 16); iC.array.set(c === L2.n ? L2.c : L2.c.subarray(0, c * 3), n * 3); n += c; }
      // solo se sube lo que se usa: la malla entera eran 2 MB por fotograma conduciendo
      malla.count = n; espera = .1; if (n) for (const [q, k] of [[iM, 16], [iC, 3]]) { q.clearUpdateRanges(); q.addUpdateRange(0, n * k); q.needsUpdate = true; } if (!falta) { cx = x; cz = z; }
    },
    apaga() { if (malla) malla.visible = false; } };
  return api;
}
