// Granito de berrocal: cantos redondeados y su material (grano, liquen y la base más oscura), para los sitios y para todo el monte.
const T = globalThis.window?.THREE;
export const ruido = (x, y, z) => Math.sin(x * 1.7 + y * .9) * .5 + Math.sin(y * 2.3 + z * 1.3 + 1.7) * .3 + Math.sin(z * 3.1 + x * 2.2) * .2;
/** Normales suaves aunque la malla no comparta vértices. */
export function suaviza(G) {
  G.computeVertexNormals(); const p = G.attributes.position, n = G.attributes.normal, M = new Map(), k = (i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < p.count; i++) { const q = k(i), s = M.get(q) ?? [0, 0, 0]; s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); M.set(q, s); }
  for (let i = 0; i < p.count; i++) { const s = M.get(k(i)), l = Math.hypot(...s) || 1; n.setXYZ(i, s[0] / l, s[1] / l, s[2] / l); } return G;
}
/** Un canto de semiejes rx, ry, rz. `apoya`: con la base plana en y = 0; si no, centrado. */
export function canto(rx, ry, rz, s, detalle, apoya = true) {
  const G = new T.IcosahedronGeometry(1, detalle), p = G.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .13 * ruido(x * 1.6 + s, y * 1.6, z * 1.6 + s * 2) + .02 * ruido(x * 6 + s, y * 6, z * 6); p.setXYZ(i, x * rx * k, (apoya ? Math.max(y, -.55) + .5 : y) * ry * k, z * rz * k); }
  return suaviza(G);
}
let mat = null;
/** Roca escaneada (Poly Haven, «rock_boulder_dry») por los tres lados, con su relieve, a dos escalas: la forma grande y el grano de cerca. */
export function granito(op) {
  if (mat) return mat; const poco = op.nivel === 'minimo', carga = (n, color) => { const t = new T.TextureLoader().load(`next/materiales/roca-${n}${op.recorta ? '-m' : ''}.webp`); t.wrapS = t.wrapT = T.RepeatWrapping; if (color) t.colorSpace = T.SRGBColorSpace; t.anisotropy = op.directo ? 2 : 8; return t; }, t = carga('c', true), r = poco ? null : carga('n');
  mat = new T.MeshLambertMaterial({ color: '#ffffff' }); mat.name = 'granito';
  mat.onBeforeCompile = (s) => {
    s.uniforms.tG = { value: t }; if (r) s.uniforms.tR = { value: r };
    s.vertexShader = 'varying vec3 vP; varying vec3 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nmat4 gM = modelMatrix;\n#ifdef USE_INSTANCING\ngM = gM * instanceMatrix;\n#endif\nvP = (gM * vec4(transformed, 1.)).xyz; vQ = normalize(mat3(gM) * normal);');
    s.fragmentShader = 'uniform sampler2D tG; uniform sampler2D tR; varying vec3 vP; varying vec3 vQ;\nvec3 tri(sampler2D q, vec3 w, float e){ return texture2D(q, vP.zy * e).rgb * w.x + texture2D(q, vP.xz * e).rgb * w.y + texture2D(q, vP.xy * e).rgb * w.z; }\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 gW = pow(abs(normalize(vQ)), vec3(4.)); gW /= gW.x + gW.y + gW.z;
      { vec3 a = tri(tG, gW, .19); ${poco ? '' : 'a *= .45 + tri(tG, gW, .83).g * 1.75;'}
        float li = smoothstep(.55, .9, sin(vP.x * .9 + sin(vP.z * 1.3 + vP.y) * 1.6) * .5 + .5) * smoothstep(.15, .85, vQ.y), hu = smoothstep(.35, .95, sin(vP.x * 1.7 + vP.z * 1.1 + sin(vP.y * .35) * .8) * .5 + .5) * (1. - abs(vQ.y));
        vec3 c = mix(vec3(dot(a, vec3(.3, .55, .15))), a, .5) * vec3(1., .97, .92) * ${poco ? '.85' : '1.22'}; c = mix(c, c * vec3(.62, .68, .36) * 1.05, li * .7); c *= 1. - hu * .3; diffuseColor.rgb *= c * mix(.5, 1., smoothstep(-.7, .4, vQ.y)); }`);
    if (!poco) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 nX = texture2D(tR, vP.zy * .19).xyz * 2. - 1. + (texture2D(tR, vP.zy * .83).xyz * 2. - 1.) * .7, nY = texture2D(tR, vP.xz * .19).xyz * 2. - 1. + (texture2D(tR, vP.xz * .83).xyz * 2. - 1.) * .7, nZ = texture2D(tR, vP.xy * .19).xyz * 2. - 1. + (texture2D(tR, vP.xy * .83).xyz * 2. - 1.) * .7;
        vec3 dn = vec3(0., nX.y, nX.x) * gW.x + vec3(nY.x, 0., nY.y) * gW.y + vec3(nZ.x, nZ.y, 0.) * gW.z; normal = normalize(normal + (viewMatrix * vec4(dn, 0.)).xyz * 1.15); }`);
  };
  return mat;
}
