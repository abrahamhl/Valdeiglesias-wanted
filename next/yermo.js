// Coches de clan: chapas atornilladas, ariete, jaula, chimeneas y la firma de la peña pintada a mano. Diseño propio, con lo que da una chatarrería.
// Se eligen en el taller (pestaña «Yermo») o se los monta Eusebio en la chatarrería; pesan, así que corren algo menos, pero aguantan y embisten.
import { Molde, material } from './molde.js';
const T = globalThis.window?.THREE;
export const YERMO = [['blin', 'Blindaje', 'lista', [[0, 'Ninguno', 0], [1, 'Chapas atornilladas', 900], [2, 'Planchas soldadas', 2200], [3, 'Blindaje completo', 4800]]], ['arie', 'Delantera', 'lista', [[0, 'De serie', 0], [1, 'Defensa de tubo', 500], [2, 'Cuña quitapiedras', 1600], [3, 'Cuña con pinchos', 2900]]], ['jaula', 'Techo', 'lista', [[0, 'Nada', 0], [1, 'Jaula y faros', 800], [2, 'Jaula, faros y rueda', 1300]]], ['chim', 'Chimeneas', 'lista', [[0, 'No lleva', 0], [1, 'Dos', 450], [2, 'Seis', 1100]]], ['firma', 'Firma de la peña', 'texto', 120], ['fcol', 'Color de la firma', 'color', 40]];
/** Por cuánto se dividen los golpes y los tiros que recibe. */
export const coraza = (m) => 1 + .55 * (m?.blin ?? 0) + .15 * (m?.jaula ? 1 : 0);
/** Por cuánto se multiplica lo que rompe al embestir (muros, portones y otros coches). */
export const ariete = (m) => 1 + .6 * (m?.arie ?? 0);
/** El peso se nota: multiplicadores de aceleración y punta. */
export const lastre = (m) => ({ acc: 1 - .035 * (m?.blin ?? 0) - .015 * (m?.arie ?? 0) - .01 * (m?.jaula ?? 0) + .02 * (m?.chim ?? 0), max: 1 - .015 * (m?.blin ?? 0) });
export const lleva = (m) => !!(m && (m.blin || m.arie || m.jaula || m.chim || m.firma));
const OX = ['#6f4a34', '#5b5148', '#7d5a3e', '#4c4a47', '#865f3f'];

/** Todo el hierro en una sola malla. e: medidas del coche (largo, ancho, alto, cola, ejes). */
export function hierros(e, m) {
  const q = new Molde(), L = e.largo, W = e.ancho, H = e.alto, a = e.ejes[0], b = e.ejes[2], za = a[2], zb = b[2], ra = a[3], X = W * .47, z0 = za - ra - .12, z1 = zb + ra + .12, largo = z0 - z1, zm = (z0 + z1) / 2, cap = Math.min(H * .66, .92), C = (i) => OX[i % OX.length], HI = '#33363a', bulon = (x, y, z) => q.caja(x, y, z, .045, .045, .045, '#a5a29a');
  if (m.blin) for (const s of [-1, 1]) {
    const n = m.blin > 1 ? 2 : 3; for (let i = 0; i < n; i++) { const w = largo / n - .03, z = z1 + (i + .5) * largo / n, h = .42 + (m.blin > 1 ? .08 : (i % 2) * .07); q.caja(s * (X + .035), .2, z, .05, h, w, C(i + (s > 0 ? 2 : 0))); for (const u of [-1, 1]) for (const y of [.25, .14 + h]) bulon(s * (X + .065), y, z + u * (w / 2 - .07)); }
    if (m.blin > 1) { q.caja(s * (X + .05), .16, zm, .09, .1, largo + .1, HI); for (const z of [za, zb]) for (let i = 0; i < 5; i++) { const t = .42 + i / 4 * 2.3; q.caja(s * (X + .05), .28 + Math.sin(t) * (ra + .1), z + Math.cos(t) * (ra + .1), .13, .05, .27, C(i), 0, Math.PI / 2 - t); } }
    if (m.blin > 2) { for (let i = 0; i < 4; i++) q.caja(s * W * .41, cap + .02 + i * .1, zm - .12, .035, .055, largo * .62, HI); for (const u of [-1, 1]) q.caja(s * W * .41, cap - .06, zm - .12 + u * largo * .31, .05, .5, .05, C(1)); }
  }
  if (m.blin > 1) { for (let i = 0; i < 3; i++) q.caja(0, .42 + i * .13, -L / 2 - .02, W * .7, .1, .05, C(i)); }
  if (m.blin > 2) for (let i = 0; i < 4; i++) q.caja(0, cap + .04 + i * .1, za - .52 - i * .13, W * .66, .05, .04, HI);
  const f = L / 2;
  if (m.arie) { for (const s of [-1, 1]) q.caja(s * W * .24, .3, f - .1, .1, .12, .5, HI); }
  if (m.arie === 1) { for (const y of [.3, .62]) q.barra([-W * .44, y, f + .16], [W * .44, y, f + .16], .045, '#4a4d50', 8); for (const s of [-1, -.35, .35, 1]) q.barra([s * W * .4, .24, f + .16], [s * W * .36, .74, f + .12], .04, '#4a4d50', 8); }
  if (m.arie > 1) { // cuña en V, de planchas
    for (const s of [-1, 1]) { const ry = s * .5; for (let i = 0; i < 3; i++) q.caja(s * W * .24, .13 + i * .17, f + .3 - i * .05, W * .56, .165, .06, C(i + (s > 0 ? 1 : 0)), ry, -.28); for (const u of [.1, .24, .38]) bulon(s * W * u * 1.05, .52, f + .47 - u * .62); } q.caja(0, .1, f + .5, .1, .6, .1, HI, Math.PI / 4, -.2);
    if (m.arie > 2) for (let i = -3; i <= 3; i++) { const x = i * W * .15, z = f + .52 - Math.abs(i) * .1; const p = new T.ConeGeometry(.045, .34, 6).rotateX(Math.PI / 2); q.pon(p, '#9a9c9c', x, .3, z + .14, i * .1, 0, 0); }
  }
  if (m.jaula) { const w = W * .36, za2 = zm + largo * .16, zb2 = zm - largo * .42, y = H + .07; for (const s of [-1, 1]) { q.barra([s * w, y, za2], [s * w, y, zb2], .032, HI, 6); q.barra([s * w, y, za2], [s * W * .4, cap, za - ra - .1], .032, HI, 6); q.barra([s * w, y, zb2], [s * W * .4, Math.min(cap, e.cola + .02), zb], .032, HI, 6); } for (const z of [za2, zm - largo * .13, zb2]) q.barra([-w, y, z], [w, y, z], .032, HI, 6); for (const u of [-1.5, -.5, .5, 1.5]) { q.tubo(u * w * .52, y + .1, za2 + .02, .085, .085, .09, '#26282a', 0, Math.PI / 2, 0, 10); q.tubo(u * w * .52, y + .1, za2 + .075, .07, .07, .02, '#ffe9b0', 0, Math.PI / 2, 0, 10); }
    if (m.jaula > 1) { const r = new T.TorusGeometry(.24, .1, 7, 14).rotateX(Math.PI / 2); q.pon(r, '#17181a', 0, y + .12, zm - largo * .24); q.caja(w * .55, y, zm - largo * .02, .22, .26, .16, '#7c2f22').caja(-w * .55, y, zm - largo * .02, .22, .26, .16, '#4f5a35'); } }
  if (m.chim) for (const s of [-1, 1]) for (let i = 0; i < (m.chim > 1 ? 3 : 1); i++) { const z = zb + ra + .12 + i * .17, x = s * (X + .13), h = 1.02 - i * .12; q.tubo(x, .34, z, .05, .05, h, '#8d8f90', 0, 0, 0, 9).tubo(x, .34 + h, z, .062, .05, .1, '#3a3b3c', 0, 0, 0, 9).caja(s * (X + .07), .52, z, .14, .04, .04, HI); }
  return q.hecho();
}

const PINTADAS = new Map();
/** La firma, a brochazos: el texto con goteo y una raya debajo. */
function pintada(t, col) {
  const k = t + col; let m = PINTADAS.get(k); if (m) return m; const c = document.createElement('canvas'); c.width = 256; c.height = 96; const x = c.getContext('2d'); x.fillStyle = x.strokeStyle = col; x.font = 'italic 900 62px Impact,"Arial Narrow",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 42, 236);
  let s = 7; for (const l of t) s = (s * 33 + l.charCodeAt(0)) >>> 0; const az = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; for (let i = 0; i < 9; i++) x.fillRect(24 + az() * 208, 60, 2 + az() * 3, 6 + az() * 26); x.fillRect(18, 74, 220, 6); x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { x.globalAlpha = .25 + az() * .6; x.fillRect(az() * 256, az() * 96, 1 + az() * 5, 1 + az() * 2); }
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; m = new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: .85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); if (PINTADAS.size > 23) { const [k0, v] = PINTADAS.entries().next().value; v.map.dispose(); v.dispose(); PINTADAS.delete(k0); } PINTADAS.set(k, m); return m;
}
/** Se lo pone al grupo de piezas del coche. */
export function viste(G, e, m) {
  if (!lleva(m)) return; const h = m.blin || m.arie || m.jaula || m.chim; if (h) { const o = new T.Mesh(hierros(e, m), material('')); o.castShadow = true; G.add(o); }
  if (m.firma) { const mat = pintada(m.firma, m.fcol || '#f2f2ee'), W = e.ancho, X = W * .47 + (m.blin ? .064 : .045), zm = (e.ejes[0][2] + e.ejes[2][2]) / 2, l = Math.min(1.25, e.ejes[0][2] - e.ejes[2][2] - .9); for (const s of [-1, 1]) { const p = new T.Mesh(new T.PlaneGeometry(l, l * .375), mat); p.position.set(s * X, .46, zm); p.rotation.y = s * Math.PI / 2; G.add(p); } }
}
