// Que un golpe se note: cadenas con remate, el instante de parón al impactar, el cuerpo del otro que acusa por donde le das y sus reacciones
// (el que huye, el que se encara, el amigo que se mete). Y los que te rodean se turnan en vez de pegar todos a la vez.
import { GOLPES } from './pelea.js';
const R = Math.random;
/** Cadenas: cada una acaba en un remate que tumba o empuja. */
export const CADENAS = [['jab', 'directo', 'gancho'], ['jab', 'jab', 'directo', 'circular'], ['directo', 'gancho', 'patada'], ['jab', 'gancho', 'directo', 'gancho']];
export const VENTANA = 1.15;
/** Siguiente golpe de la cadena: { k, remate, i, c }. Si tardas más de la ventana, empieza otra. */
export function sigue(e, t, n = CADENAS.length) { const nueva = !e || t - e.t > VENTANA || e.remate, c = nueva ? ((e?.c ?? -1) + 1) % n : e.c, i = nueva ? 0 : e.i + 1, L = CADENAS[c]; return { c, i, t, k: L[i], remate: i === L.length - 1, seguidos: !e || e.falla || t - e.t > VENTANA * 1.6 ? 1 : e.seguidos + 1 }; }
/** Cuánto pega: sube con la racha y el remate casi dobla. */
export const fuerza = (e) => (1 + Math.min(6, e.seguidos - 1) * .07) * (e.remate ? 1.75 : 1);
/** Qué hace quien recibe: los asustadizos corren, otros se encaran y alguno pide que pares. */
export const reaccion = (r, fama = 0) => r < (fama <= -60 ? .72 : .5) ? 'huye' : r < .84 ? 'encara' : 'para';
/** El instante (segundos de la animación) en que llega cada golpe, con qué pega y a qué distancia queda bien. Medido sobre los huesos. */
export const LLEGA = { jab: { t: .21, p: 'mi', d: .86 }, directo: { t: .27, p: 'md', d: .86 }, gancho: { t: .27, p: 'md', d: .82 }, patada: { t: .36, p: 'pd', d: 1.02, bajo: 1 }, circular: { t: .42, p: 'pd', d: .92, bajo: 1 } };
/** Cuánto se tarda en dar a alguien que está a d metros, sin pasar de 8 m/s de zancada. */
export const tarda = (k, d, v) => Math.max(LLEGA[k].t / v, (d - LLEGA[k].d) / 8);
const PARA = ['¡Vale, vale! ¡Para!', '¡Que no he hecho nada!', '¡Oye, tranquilo!'], ENCARA = ['¿Tú de qué vas?', '¡Ven, ven, que te vas a enterar!', '¡A mí no me toca nadie!'], AMIGO = ['¡Eh! ¡Déjalo en paz!', '¡Con él te metes, conmigo te metes!'];

export function creaGolpeo(g, op, { sonido }) {
  const S = g.S, p = g.player, azar = (a) => a[R() * a.length | 0], paradas = [], H = document.createElement('div'); let e = null, ult = -9, t = 0, ver = 0, blanco = null, dentro = false; const vuelan = [], acusan = [];
  const st = document.createElement('style'); st.textContent = '#nxGolpe{position:fixed;right:max(24px,16vw);top:38vh;z-index:6;pointer-events:none;text-align:right;font:italic 400 40px/.95 Anton,Impact,sans-serif;color:#fff;text-shadow:0 2px 0 #000,0 0 8px #000;opacity:0;transform:skewX(-6deg)}#nxGolpe.on{opacity:1}#nxGolpe small{display:block;font:700 17px/1.2 "Barlow Condensed","Arial Narrow",sans-serif;font-style:normal}#nxGolpe.r{color:#ffb52e}@media (prefers-reduced-motion:no-preference){#nxGolpe{transition:opacity .15s}}'; document.head.append(st); H.id = 'nxGolpe'; H.innerHTML = '<b></b><small></small>'; document.body.append(H);
  /** Congela un gesto un instante: es lo que hace que el golpe pese. */
  const para = (m, s) => { const a = m.userData.accion; if (a && !a.nxP) { a.nxP = 1; paradas.push({ a, v: a.v, t: s }); a.v = .03; } };
  const cara = (o, k) => { if (!o.g?.userData || o.hp <= 0) return; o.g.userData.accion = { n: GOLPES[k]?.cuerpo ? 'GolpePecho' : k === 'gancho' || R() < .7 ? 'GolpeCara' : 'GolpePecho', v: e?.remate ? 1 : 1.5, t: 0 }; };
  let P = null;
  /** a pega a b: ajusta la velocidad de la animación para que el impacto caiga en su sitio. */
  function tira(ga, gb, a, b, k, f) { const A = ga.userData.accion, L = LLEGA[k], d = Math.hypot(b.x - a.x, b.z - a.z), s = tarda(k, d, A.v); A.v = L.t / s; vuelan.push({ ga, gb, a, b, k, f, A, s, t: 0, L, hecho: false }); }
  function acusa(gr, x, z, f, bajo) { acusan.push({ gr, x, z, f, t: 0, bajo }); }
  function camina(dt) {
    for (let i = vuelan.length - 1; i >= 0; i--) { const q = vuelan[i], { a, b, L } = q; q.t += dt * (q.A.nxP ? .03 : 1); if (!q.hecho) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, falta = d - L.d; a.yaw = Math.atan2(dx, dz); if (falta > 0 && d < 3.2) { const m = Math.min(falta, falta * dt / Math.max(dt, q.s - q.t)); a.x += dx / d * m; a.z += dz / d * m; if (a === p) g.collideCircle(p, .3, 0); } if (q.t >= q.s) { q.hecho = true; if (d - m0(falta) < 1.75 && Math.abs((a.y || 0) - (b.y || 0)) < 99) q.f(); else q.mal = true; } } if (q.t > q.s + .22 || q.ga.userData.accion !== q.A) { if (!q.hecho && q.ga.userData.accion !== q.A) q.mal = true; vuelan.splice(i, 1); } }
    for (let i = acusan.length - 1; i >= 0; i--) if ((acusan[i].t += dt) > .42) acusan.splice(i, 1);
  }
  const m0 = (f) => Math.max(0, f), V = new window.THREE.Vector3(), V2 = new window.THREE.Vector3();
  /** El puño (o el pie) toca de verdad: se guía hasta la cara o el costado, y el tronco del otro se va con el golpe. */
  function manos() {
    if (!P) return; for (const q of acusan) { const sk = P.lista(q.gr); if (!sk) continue; const k = q.t < .06 ? q.t / .06 : Math.max(0, 1 - (q.t - .06) / .36), a = q.f * k * k; P.tuerce(sk, 'spine_02', q.z, 0, -q.x, a * (q.bajo ? -.45 : .5)); P.tuerce(sk, 'head', q.z, 0, -q.x, a * (q.bajo ? -.3 : .9)); }
    for (const q of vuelan) { if (q.mal) continue; const u = q.t - q.s, w = u < 0 ? 1 + u / Math.min(.09, q.s * .6) : 1 - u / .16; if (w <= 0) continue; const sa = P.lista(q.ga), sb = P.lista(q.gb), h = sb?.bones[q.L.bajo ? 'spine_02' : 'head']; if (!sa || !h) continue; h.getWorldPosition(V); V2.set(q.b.x - q.a.x, 0, q.b.z - q.a.z).normalize(); V.addScaledVector(V2, q.L.bajo ? -.16 : -.13); if (!q.L.bajo) V.y += .05; const s = q.L.p.endsWith('d') ? -1 : 1; P.lleva(sa, q.L.p, V.x, V.y, V.z, q.L.bajo ? V2.x : V2.z * s * .7, q.L.bajo ? .7 : -.6, q.L.bajo ? V2.z : -V2.x * s * .7, w * w * (3 - 2 * w)); }
  }
  return {
    get racha() { return e; },
    /** Al pegar tú, antes de saber a quién das. Devuelve lo que multiplica. */
    lanza() { t = performance.now() / 1000; e = sigue(e, t); e.falla = true; /* hasta que entre: los golpes al aire no suman */ const G = GOLPES[e.k]; p.g.userData.accion = { n: G.n, v: G.v * (e.remate ? 1.1 : 1.35), t: 0 }; return fuerza(e); },
    /** El golpe va de camino: `f` (daño, sonido) espera a que el puño llegue. Mientras, una zancada para quedar a la distancia justa. */
    viaja(o, f) { if (!e || !p.g.userData.accion) return false; tira(p.g, o.g, p, o, e.k, () => { if (o.st === 'down') return; dentro = true; f(); dentro = false; }); return true; },
    /** Ha entrado: `o` lo recibe. */
    entra(o) {
      if (!e || !dentro) return; const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz) || 1, k = e.remate ? 6.5 : 1.8; blanco = o; e.falla = false;
      o.vx = dx / d * k; o.vz = dz / d * k; o.quieto = e.remate ? 1.1 : .4; if (o.st === 'fight') o.cd = Math.max(o.cd ?? 0, e.remate ? 1.2 : .45); cara(o, e.k); acusa(o.g, dx / d, dz / d, e.remate ? .75 : .42, LLEGA[e.k].bajo); para(p.g, e.remate ? .12 : .06); para(o.g, e.remate ? .1 : .04); g.sacude?.(e.remate ? .5 : .16); if (e.remate) { sonido.choque(6, o.x, o.z); g.uiSnd('punch'); g.puff?.(g.smokeMat, o.x, g.hgt(o.x, o.z) + .3, o.z, op.recorta ? 2 : 5, { s0: .2, s1: .8, life: .5, spread: 1 }); }
      if (e.seguidos > 1) { ver = 1.1; H.className = 'on' + (e.remate ? ' r' : ''); H.children[0].textContent = e.remate ? '¡' + GOLPES[e.k].txt.toUpperCase() + '!' : e.seguidos + ' golpes'; H.children[1].textContent = e.remate ? e.seguidos + ' seguidos' : GOLPES[e.k].txt; }
    },
    /** Un vecino normal al que le acabas de pegar decide qué hacer. */
    decide(o) {
      if (o.pelea || o.hp <= 0) return; const N = window.__next, q = reaccion(R(), N.ley.est.a), Q = N.vecindad.quien(o); if (Q) N.vecindad.trata(Q.k, -3);
      const amigo = o.nxQ && g.peds.find((a) => a !== o && a.nxQ?.id === o.nxQ.id && !a.pelea && Math.hypot(a.x - o.x, a.z - o.z) < 5); if (amigo && R() < .55) { N.vecindad.planta(amigo); g.hint((N.vecindad.quien(amigo)?.n ?? 'Un vecino') + ': ' + azar(AMIGO), 2.2); }
      if (q === 'encara') { N.vecindad.planta(o); g.hint(`${Q?.n ?? 'Vecino'}: ${azar(ENCARA)}`, 2); } else if (q === 'para') { if (o.nxQ) N.vecindad.suelta(o); o.mira = 2.4; setTimeout(() => { if (o.st !== 'down') o.g.userData.accion = { n: 'Brazos', bucle: true, t: 0, v: 1.2, mira: 1 }; }, 450); g.hint(`${Q?.n ?? 'Vecino'}: ${azar(PARA)}`, 2); } else setTimeout(() => o.st !== 'down' && N.accion.corre(o), 420);
    },
    /** ¿Le toca pegar? Solo uno cada medio segundo, aunque te rodeen seis. */
    turno() { const n = performance.now() / 1000; if (n - ult < .55) return false; ult = n; return true; },
    pegan(o, d) { const k = azar(['jab', 'directo', 'gancho']); o.g.userData.accion = { n: GOLPES[k].n, v: 1.15, t: 0 }; tira(o.g, p.g, o, p, k, () => { if (o.st === 'down' || S.over > 0 || S.inside || p.car) return; S.hp -= d; e = null; p.g.userData.accion = { n: 'GolpeCara', v: 1.5, t: 0 }; const x = p.x - o.x, z = p.z - o.z, m = Math.hypot(x, z) || 1; acusa(p.g, x / m, z / m, .4); para(o.g, .06); g.sacude?.(.3); g.uiSnd('punch'); g.uiSnd('hurt'); }); },
    /** Un coche se lleva a alguien: sale según lo rápido que iba, suena y el coche lo nota. */
    atropella(o, c, sp) { const v = Math.min(15, sp * .8), ux = c.vx / (sp || 1), uz = c.vz / (sp || 1), lado = ((o.x - (c.x ?? o.x)) * uz - (o.z - (c.z ?? o.z)) * ux) * 1.6; o.vx = ux * v + uz * lado; o.vz = uz * v - ux * lado; o.vy = Math.min(5.6, 1.1 + sp * .2); if (!c.mesh) return; sonido.choque(Math.min(9, sp * .5), o.x, o.z); if (sp > 9) g.blood?.(o.x, o.z, g.hgt(o.x, o.z), true); if (c === p.car) { g.sacude?.(Math.min(.8, sp * .035)); if (!c.tanque && !c.isTruck) { const q = c.bike ? .72 : .955; c.vx *= q; c.vz *= q; } } },
    set postura(v) { P = v; v?.mete(manos); },
    antes(dt) { if (!(dt > 0)) return; camina(dt); for (let i = paradas.length - 1; i >= 0; i--) { const q = paradas[i]; if ((q.t -= dt) <= 0) { q.a.v = q.v; q.a.nxP = 0; paradas.splice(i, 1); } } if (ver > 0 && (ver -= dt) <= 0) H.className = ''; if (blanco?.st === 'down') { if (S.wanted === 0 && !S.mission && R() < .5) window.__next.accion.corrillo(); blanco = null; } },
  };
}
