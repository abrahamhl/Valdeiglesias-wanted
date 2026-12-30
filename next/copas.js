// Copas de lejos, solo en ordenador: en vez de una bola de veinte caras, cuatro láminas con la foto del árbol de verdad que se ve de
// cerca. La foto se hace al arrancar con los mismos modelos del juego, así que de cerca y de lejos es el mismo árbol.
import { arregla } from './pinar.js';
const T = globalThis.window?.THREE;
// medidas típicas con las que el juego planta cada copa: s = radio, th = tronco, h = alto del árbol entero, cy = centro de la copa, ky = escala vertical
const TIPO = { pino: { s: 3.4, th: 5.5, alto: .9, sube: .5, ky: 1, base: '#4e6b35', tono: '#d2cba4' }, roble: { s: 2.3, th: 1.9, alto: 1.7, sube: 2.3 * .7, ky: .82, base: '#5b6b3c', tono: '#c4bf92' } };
const L = 512;

/** Rellena el color de lo transparente con el de alrededor (si no, las hojas salen con un filo negro) y oscurece por dentro y por abajo. */
export function remata(px, n, suelo) {
  let r = 0, g = 0, b = 0, k = 0; for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 127) { r += px[i]; g += px[i + 1]; b += px[i + 2]; k++; }
  if (!k) return 0; r /= k; g /= k; b /= k;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; if (px[i + 3] <= 127) { px[i] = r * .8; px[i + 1] = g * .8; px[i + 2] = b * .8; px[i + 3] = 0; continue; } const f = suelo ? .74 + .26 * Math.min(1, y / n * 1.25) : 1; px[i] *= f; px[i + 1] *= f; px[i + 2] *= f; px[i + 3] = 255; }
  return k / (n * n);
}
export function creaCopas(g) {
  const hechas = {}, veces = {};
  function foto(K, B, arriba) {
    const c = B.getCenter(new T.Vector3()), t = B.getSize(new T.Vector3()), ancho = Math.max(t.x, t.z) / 2, alto = arriba ? ancho : t.y / 2, cam = new T.OrthographicCamera(-ancho, ancho, alto, -alto, .1, 200), esc = new T.Scene(), r = g.renderer;
    if (arriba) { cam.position.set(c.x, c.y + 60, c.z); cam.up.set(0, 0, -1); } else cam.position.set(c.x, c.y, c.z + 60); cam.lookAt(c); cam.updateMatrixWorld();
    const mats = []; for (const p of K.parts) { const m = new T.MeshBasicMaterial({ map: p.material.map, alphaTest: p.material.alphaTest * .8, side: 2, toneMapped: false, fog: false }), eje = arriba ? 'y' : 'z'; // lo de detrás, más oscuro: así se ven los bultos de hojas y no una mancha
      m.onBeforeCompile = (s) => { s.vertexShader = 'varying float vD;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvD = (transformed.${eje} - (${c[eje].toFixed(3)})) / ${(t[eje] / 2).toFixed(3)};`); s.fragmentShader = 'varying float vD;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(.6, 1.3, smoothstep(-.35, .85, vD));'); }; m.customProgramCacheKey = () => 'foto' + eje + c[eje].toFixed(2); mats.push(m); esc.add(new T.Mesh(p.geometry, m)); }
    const rt = new T.WebGLRenderTarget(L, L, { colorSpace: T.SRGBColorSpace }), de = r.getRenderTarget(), col = r.getClearColor(new T.Color()), al = r.getClearAlpha(), px = new Uint8Array(L * L * 4), auto = r.autoClear;
    try { r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(rt); r.render(esc, cam); r.readRenderTargetPixels(rt, 0, 0, L, L, px); } finally { r.setRenderTarget(de); r.setClearColor(col, al); r.autoClear = auto; rt.dispose(); for (const m of mats) m.dispose(); }
    return { px, lleno: remata(px, L, !arriba), ancho, alto, c };
  }
  /** Lámina con las normales hacia fuera, para que la luz la redondee como a una copa. */
  function monta(tipo, K) {
    const q = TIPO[tipo], B = new T.Box3(); for (const p of K.parts) if (p.material.alphaTest > 0) { p.geometry.computeBoundingBox(); B.union(p.geometry.boundingBox); } if (B.isEmpty()) return null;
    const lado = foto(K, B, false), techo = foto(K, B, true); if (lado.lleno < .08 || techo.lleno < .08) return null; // algo ha ido mal: se queda la copa de siempre
    const e = (q.th + q.s * q.alto) * 1.05 / K.h, W = lado.ancho * e / q.s, H = lado.alto * e / (q.s * q.ky), Y = ((lado.c.y - K.y0) * e - .15 - q.th - q.sube) / (q.s * q.ky);
    const P = [], N = [], U = [], I = [], V = new T.Vector3(), pon = (x, y, z, u, v) => { P.push(x, y + Y, z); V.set(x / W, y / H * .8 + .55, z / W).normalize(); N.push(V.x, V.y, V.z); U.push(u, v); }, cara = () => { const n = P.length / 3 - 4; I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, s = Math.sin(a) * W, c = Math.cos(a) * W; pon(-c, -H, -s, 0, 0); pon(c, -H, s, .5, 0); pon(c, H, s, .5, 1); pon(-c, H, -s, 0, 1); cara(); }
    pon(-W, H * .1, W, .5, 0); pon(W, H * .1, W, 1, 0); pon(W, H * .1, -W, 1, 1); pon(-W, H * .1, -W, .5, 1); cara();
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I);
    const d = new Uint8Array(L * 2 * L * 4); for (let y = 0; y < L; y++) { d.set(lado.px.subarray(y * L * 4, (y + 1) * L * 4), y * L * 8); d.set(techo.px.subarray(y * L * 4, (y + 1) * L * 4), y * L * 8 + L * 4); }
    const tx = Object.assign(new T.DataTexture(d, L * 2, L), { colorSpace: T.SRGBColorSpace, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
    const a = new T.Color(q.tono), b = new T.Color(q.base), m = new T.MeshLambertMaterial({ map: tx, alphaTest: .45, side: 2 }); m.color.setRGB(a.r / b.r, a.g / b.g, a.b / b.b); m.name = 'copa-' + tipo;
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', 'vec2 nxU = vMapUv * vec2(textureSize(map, 0)); float nxLv = .5 * log2(max(dot(dFdx(nxU), dFdx(nxU)), dot(dFdy(nxU), dFdy(nxU))) + 1e-6); diffuseColor.a *= 1. + max(0., nxLv) * .34; vec3 nxC = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))); if (abs(dot(nxC, normalize(vViewPosition))) < .48) discard; // la lámina que se ve de canto no se pinta: desde el aire haría una estrella\n#include <alphatest_fragment>').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); };
    m.customProgramCacheKey = () => 'nx-copa'; return { G, m };
  }
  return {
    hechas, get listo() { arregla(g); return !!g.ARB?.ready; },
    /** Copa de láminas para esa pieza del bosque, o null si no es una copa o no se puede. */
    de(G, color) {
      const t = !color ? null : G.type === 'SphereGeometry' && G.parameters.widthSegments === 9 ? 'pino' : G.type === 'IcosahedronGeometry' && G.parameters.detail === 1 && G.parameters.radius === 1 ? 'roble' : null, K = t && g.ARB?.kinds[t]; if (!K) return null;
      if (hechas[t] === undefined) try { hechas[t] = monta(t, K); } catch (e) { hechas[t] = null; console.error('Next, al hacer las copas: ' + (e?.stack || e)); }
      const q = hechas[t]; if (!q && (veces[t] = (veces[t] || 0) + 1) < 40) hechas[t] = undefined; // las hojas suben a la gráfica después que el modelo: se repite la foto hasta que salgan
      return q;
    },
  };
}
