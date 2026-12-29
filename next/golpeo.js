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
const PARA = ['¡Vale, vale! ¡Para!', '¡Que no he hecho nada!', '¡Oye, tranquilo!'], ENCARA = ['¿Tú de qué vas?', '¡Ven, ven, que te vas a enterar!', '¡A mí no me toca nadie!'], AMIGO = ['¡Eh! ¡Déjalo en paz!', '¡Con él te metes, conmigo te metes!'];

export function creaGolpeo(g, op, { sonido }) {
  const S = g.S, p = g.player, azar = (a) => a[R() * a.length | 0], paradas = [], H = document.createElement('div'); let e = null, ult = -9, t = 0, ver = 0, blanco = null;
  const st = document.createElement('style'); st.textContent = '#nxGolpe{position:fixed;right:max(24px,16vw);top:38vh;z-index:6;pointer-events:none;text-align:right;font:italic 400 40px/.95 Anton,Impact,sans-serif;color:#fff;text-shadow:0 2px 0 #000,0 0 8px #000;opacity:0;transform:skewX(-6deg)}#nxGolpe.on{opacity:1}#nxGolpe small{display:block;font:700 17px/1.2 "Barlow Condensed","Arial Narrow",sans-serif;font-style:normal}#nxGolpe.r{color:#ffb52e}@media (prefers-reduced-motion:no-preference){#nxGolpe{transition:opacity .15s}}'; document.head.append(st); H.id = 'nxGolpe'; H.innerHTML = '<b></b><small></small>'; document.body.append(H);
  /** Congela un gesto un instante: es lo que hace que el golpe pese. */
  const para = (m, s) => { const a = m.userData.accion; if (a && !a.nxP) { a.nxP = 1; paradas.push({ a, v: a.v, t: s }); a.v = .03; } };
  const cara = (o, k) => { if (!o.g?.userData || o.hp <= 0) return; o.g.userData.accion = { n: GOLPES[k]?.cuerpo ? 'GolpePecho' : k === 'gancho' || R() < .7 ? 'GolpeCara' : 'GolpePecho', v: e?.remate ? 1 : 1.5, t: 0 }; };
  return {
    get racha() { return e; },
    /** Al pegar tú, antes de saber a quién das. Devuelve lo que multiplica. */
    lanza() { t = performance.now() / 1000; e = sigue(e, t); e.falla = true; /* hasta que entre: los golpes al aire no suman */ const G = GOLPES[e.k]; p.g.userData.accion = { n: G.n, v: G.v * (e.remate ? 1.1 : 1.35), t: 0 }; return fuerza(e); },
    /** Ha entrado: `o` lo recibe. */
    entra(o) {
      if (!e || performance.now() / 1000 - t > .25) return; const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz) || 1, k = e.remate ? 6.5 : 1.8; blanco = o; e.falla = false; if (d > 1.25) { p.x += dx / d * Math.min(.4, d - 1.1); p.z += dz / d * Math.min(.4, d - 1.1); }
      o.vx = dx / d * k; o.vz = dz / d * k; o.quieto = e.remate ? 1.1 : .4; if (o.st === 'fight') o.cd = Math.max(o.cd ?? 0, e.remate ? 1.2 : .45); cara(o, e.k); setTimeout(() => { para(p.g, e.remate ? .11 : .05); para(o.g, e.remate ? .13 : .06); }, 70); g.sacude?.(e.remate ? .5 : .16); if (e.remate) { sonido.choque(6, o.x, o.z); g.uiSnd('punch'); g.puff?.(g.smokeMat, o.x, g.hgt(o.x, o.z) + .3, o.z, op.recorta ? 2 : 5, { s0: .2, s1: .8, life: .5, spread: 1 }); }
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
    pegan(o, d) { const k = azar(['jab', 'directo', 'gancho']); o.g.userData.accion = { n: GOLPES[k].n, v: 1.3, t: 0 }; setTimeout(() => { if (o.st === 'down' || S.over > 0 || S.inside || Math.hypot(o.x - p.x, o.z - p.z) > 1.9) return; S.hp -= d; e = null; p.g.userData.accion = { n: 'GolpeCara', v: 1.5, t: 0 }; g.sacude?.(.3); g.uiSnd('hurt'); }, 190); },
    antes(dt) { if (!(dt > 0)) return; for (let i = paradas.length - 1; i >= 0; i--) { const q = paradas[i]; if ((q.t -= dt) <= 0) { q.a.v = q.v; q.a.nxP = 0; paradas.splice(i, 1); } } if (ver > 0 && (ver -= dt) <= 0) H.className = ''; if (blanco?.st === 'down') { if (S.wanted === 0 && !S.mission && R() < .5) window.__next.accion.corrillo(); blanco = null; } },
  };
}
