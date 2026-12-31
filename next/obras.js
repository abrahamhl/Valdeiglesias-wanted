// Las obras de Blender (scripts/blender/*.py → next/obras/): edificios y conjuntos enteros en una sola orden de dibujo. Una textura por capas
// (yesería, azulejo, artesonado…) que comparten todos, la sombra propia y la luz de los faroles ya horneadas, y el detalle fino en un segundo
// tramo que no se dibuja de lejos ni en los móviles flojos. Se descargan al acercarse.
const T = globalThis.window?.THREE, LADO = 512;
/** Lee un .bin: cabecera y trozos alineados a 4 bytes. */
export function lee(buf) {
  const n = new DataView(buf).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), v = cab.v; let o = 4 + n; const q = (C, k) => { const a = new C(buf, o, k); o += a.byteLength + 3 & ~3; return a; };
  return { cab, pos: q(Int16Array, v * 4), nor: q(Int8Array, v * 4), col: q(Uint8Array, v * 4), uv: q(Int16Array, v * 2), luz: q(Uint16Array, v * 2), capa: q(Uint8Array, v), ix: q(v > 65535 ? Uint32Array : Uint16Array, cab.i) };
}
/** Cambia los colores de las zonas que se pueden pintar (1, 2, 3…) por los de una paleta: { 1: '#fff' }. */
export function tinta(col, paleta) { const o = new Uint8Array(col), P = Object.entries(paleta).map(([k, h]) => [+k, parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); for (const [k, r, g, b] of P) for (let i = 3; i < o.length; i += 4) if (o[i] === k) { o[i - 3] = o[i - 3] * r / 255; o[i - 2] = o[i - 2] * g / 255; o[i - 1] = o[i - 1] * b / 255; } return o; }
export function creaObras(g, op) {
  const noche = { value: 0 }, U = { value: null }, datos = new Map(), luces = new Map(); let capas = null;
  const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(u)); i.src = u; });
  /** La tira de capas pasa a ser una textura por pisos: repite sin costuras y sin mezclarse con la de al lado. */
  const trae = () => capas ??= img(`next/obras/capas${op.recorta || op.vista === 'movil' ? '-m' : ''}.webp`).then((i) => {
    const l = i.width, n = i.height / l, q = document.createElement('canvas'); q.width = l; q.height = i.height; const C = q.getContext('2d', { willReadFrequently: true }); C.drawImage(i, 0, 0); const d = C.getImageData(0, 0, l, i.height).data, a = new Uint8Array(d.length), f = l * 4;
    for (let k = 0; k < n; k++) for (let y = 0; y < l; y++) a.set(d.subarray((k * l + l - 1 - y) * f, (k * l + l - y) * f), (k * l + y) * f);
    const t = new T.DataArrayTexture(a, l, l, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = l === LADO ? 4 : 2; t.needsUpdate = true; U.value = t; return t; });
  function material(luz) {
    const m = new T.MeshLambertMaterial({ vertexColors: false }); m.onBeforeCompile = (s) => {
      s.uniforms.oCapas = U; s.uniforms.oNoche = noche; s.uniforms.oLuz = { value: luz };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 oCol; attribute vec2 oUv; attribute float oCapa; attribute vec2 oL; varying vec4 vC; varying vec3 vU; varying vec2 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = vec4(pow(oCol.rgb, vec3(2.2)), step(.78, oCol.a)); vU = vec3(oUv * 32., oCapa); vL = oL;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler2DArray; uniform sampler2DArray oCapas; uniform sampler2D oLuz; uniform float oNoche; varying vec4 vC; varying vec3 vU; varying vec2 vL;')
        .replace('#include <color_fragment>', 'vec3 oA = vC.rgb * texture(oCapas, vU).rgb; float oS = texture2D(oLuz, vec2(vL.x, vL.y * .5 + .5)).r, oF = texture2D(oLuz, vec2(vL.x, vL.y * .5)).r; diffuseColor.rgb = oA * mix(.42, 1.08, oS);')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vC.a > .5 ? vC.rgb * (.3 + 1.5 * oNoche) : oA * vec3(1., .66, .34) * oF * (.62 * (1. - oS) + 1.1 * oNoche);'); };
    m.customProgramCacheKey = () => 'obra'; return m;
  }
  const lector = (n) => { let p = datos.get(n); if (!p) { p = Promise.all([fetch(`next/obras/${n}.bin`).then((r) => { if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.arrayBuffer(); }).then(lee), img(`next/obras/${n}.webp`), trae()]).then(([d, i]) => { const t = new T.Texture(i); t.format = T.RedFormat; t.flipY = true; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.needsUpdate = true; luces.set(n, material(t)); return d; }); datos.set(n, p); p.catch(() => datos.delete(n)); } return p; };
  /** Malla de una obra; paleta: colores de las zonas pintables. Devuelve { o, cab }. */
  async function pon(n, paleta) {
    const d = await lector(n), G = new T.BufferGeometry(), at = (k, a, i, no) => G.setAttribute(k, new T.BufferAttribute(a, i, no)); const p = new Float32Array(d.cab.v * 3); for (let i = 0; i < d.cab.v; i++) { p[i * 3] = d.pos[i * 4] / 256; p[i * 3 + 1] = d.pos[i * 4 + 1] / 256; p[i * 3 + 2] = d.pos[i * 4 + 2] / 256; }
    at('position', p, 3); G.setAttribute('normal', new T.BufferAttribute(d.nor, 4, true)); at('oCol', paleta ? tinta(d.col, paleta) : d.col, 4, true); at('oUv', d.uv, 2, true); at('oL', d.luz, 2, true); at('oCapa', d.capa, 1); G.setIndex(new T.BufferAttribute(d.ix, 1)); if (op.directo) G.setDrawRange(0, d.cab.base); G.computeBoundingSphere(); G.computeBoundingBox();
    const o = new T.Mesh(G, luces.get(n)); o.name = 'obra-' + n; o.userData.nxP = true; o.userData.obra = d.cab; o.castShadow = o.receiveShadow = !op.directo; o.userData.fino = !op.directo; return { o, cab: d.cab };
  }
  /** Lejos, sin el detalle fino. */
  function lejos(o, d) { if (op.directo) return; const si = d < (op.recorta ? 32 : 70); if (o.userData.fino !== si) { o.userData.fino = si; o.geometry.setDrawRange(0, si ? Infinity : o.userData.obra.base); } }
  return { pon, lejos, noche, get capas() { return U.value; }, material };
}
