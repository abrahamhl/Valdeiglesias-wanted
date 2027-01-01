// Lo que antes eran llamadas que cortaban el juego ahora son mensajes: asoman arriba, no piden nada y se quedan en el móvil hasta que
// te apetezca leerlos. Por aquí se presenta la banda, uno a uno: cada capítulo lo abre quien te escribe, y quien no conoces sale en sombra.
import { quienDa } from './faro.js';
/** Primer mensaje de cada capítulo: [quién, qué dice]. Lo que no esté aquí lo escribe quien da el capítulo. */
export const SALUDO = {
  h1: ['fonsi', '¡Primo! Que me han dicho que has vuelto al pueblo. Papi y yo estamos en el Parque de la Bola, en el banco de siempre. Pásate y nos ponemos al día.'],
  h2: ['arevalillo', 'Buenas, soy Arevalillo. Me ha pasado tu número Fonsi. Si se te da bien conducir, tengo un recado sencillo. Estoy por la Plaza de Toros.'],
  h3: ['oficinista', 'Arevalillo habla bien de ti, y no habla bien de nadie. Pásate por La Oficina, en la Subida del Castillo. Hay trabajo.'],
  h4: ['daperez', '¡Hola! Soy Daperez, el de los directos. Ha pasado una cosa en el castillo y necesito a alguien que no salga corriendo. ¿Te vienes?'],
  h5: ['fabiola', 'Soy La Fabiola, del Lillo\'s. Esta noche hay fiesta y tienes copa pagada. Aviso: puede que venga gente sin invitación.'],
  h6: ['lola', 'Hijo, soy La Lola. Ven al Ayuntamiento cuando puedas, que nos quedamos sin fiestas y no se me ocurre a quién más llamar.'],
};
export const RECUERDA = ['Cuando te venga bien, aquí sigo.', 'Sin prisa, ¿eh? Pero me acuerdo.', 'Te lo he marcado con la luz naranja, no tiene pérdida.', 'Si estás liado lo dejamos para luego.'];
/** Mete un mensaje en el buzón; guarda solo los últimos y no repite el mismo dos veces seguidas. */
export function mete(L, m, tope = 40) { const u = L[L.length - 1]; if (u && u.de === m.de && u.t === m.t) return false; L.push(m); while (L.length > tope) L.shift(); return true; }
/** Conversaciones, la más reciente primero: { de, L, sin } */
export function hilos(L) { const M = new Map(); for (const m of L) { const h = M.get(m.de) ?? { de: m.de, L: [], sin: 0 }; M.delete(m.de); h.L.push(m); if (!m.v) h.sin++; M.set(m.de, h); } return [...M.values()].reverse(); }

export function creaMensajes(g, op, { prog, retratos, movil }) {
  const S = g.S, D = document, B = D.body, nx = () => { const n = prog.nx(); n.buz ??= []; n.con ??= {}; return n; }, cola = []; let t = 1, pausa = 0, ult = null, hilo = null, puesto = null; const nombre = (id) => g.CHARS.find((c) => c.id === id)?.name ?? id;
  const st = D.createElement('style'); st.textContent = `#nxAv{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translate(-50%,-140%);transition:transform .28s cubic-bezier(.2,.8,.3,1);z-index:8;width:min(350px,44vw);display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border:0;border-radius:16px;background:#f7f4ec;color:#17181c;text-align:left;font:500 16px/1.2 "Barlow Condensed","Arial Narrow",sans-serif;box-shadow:0 8px 24px #0007;cursor:pointer;touch-action:manipulation;visibility:hidden}#nxAv.on{transform:translate(-50%,0);visibility:visible}#nxAv img{width:44px;height:44px;border-radius:50%;flex:none;background:#ccc;object-fit:cover}#nxAv b{display:block;font-size:17px}#nxAv span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#nxAv small{font-weight:700;color:#1f7d48;font-size:14px}
body:is(.cine,.menuopen,.phoneon,.conOferta) #nxAv{display:none}@media(orientation:portrait){#nxAv{width:88vw;top:calc(max(12px,env(safe-area-inset-top)) + 172px);transform:translate(-50%,-420%)}}@media(prefers-reduced-motion:reduce){#nxAv{transition:none}}
#phNx .hi{display:flex;align-items:center;gap:11px;width:100%;min-height:60px;text-align:left;background:#1b1f27;padding:8px 12px}#phNx .hi img,#phNx .ba img{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none;background:#333}#phNx .hi div{flex:1;min-width:0}#phNx .hi :is(b,small){display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#phNx .hi small{color:#b9bec7;font-weight:500;font-size:15px}#phNx .hi em{font-style:normal;background:#ff7b00;color:#170b00;border-radius:12px;min-width:24px;text-align:center;line-height:24px}
#phNx .gl{align-self:flex-start;max-width:88%;background:#2a2f38;border-radius:4px 16px 16px 16px;padding:9px 13px;font-size:18px}#phNx .gl.yo{align-self:flex-end;background:#1f6b43;border-radius:16px 4px 16px 16px}#phNx .ba{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;text-align:center;font-size:14px;line-height:1.1}#phNx .ba img{display:block;margin:0 auto 4px}#phNx .ba .no{opacity:.5}#phNx .ba .no img{filter:brightness(0) opacity(.6)}`; D.head.append(st);
  const A = D.createElement('button'); A.id = 'nxAv'; A.type = 'button'; A.innerHTML = '<img alt=""><div><b></b><span></span><small>Toca para leerlo</small></div>'; B.append(A); let tA = 0;
  A.onclick = (e) => { e.stopPropagation(); const de = puesto; quita(); if (de) { hilo = de; movil.abre('mensajes'); } }; function quita() { A.classList.remove('on'); tA = 0; puesto = null; }
  const foto = (i, n) => { const pon = (k) => { const u = retratos.de(n, true); if (u) i.src = u; else if (k < 20) setTimeout(() => pon(k + 1), 400); }; pon(0); return i; };
  const libre = () => !S.inside && !g.cine && !S.mission && S.over <= 0 && !g.uiOpen() && !window.__next?.facil?.calma && !B.classList.contains('conOferta') && !(S.wanted > 0);
  const sabe = (ids) => { const n = nx(); for (let i = 0; i < Math.min(S.chap || 0, g.STORY.length); i++) { const k = g.STORY[i]; if (n.con['_' + k.id]) continue; n.con['_' + k.id] = 1; for (const id of [SALUDO[k.id]?.[0], quienDa(k, ids), i === 0 ? 'papi' : null]) if (id) n.con[id] = 1; } };
  const api = {
    /** m: { de, t, ir?: {x, z, n}, pay } · al(): lo que hace «Llévame» mientras dure la partida */
    llega(m, al) { const q = { de: m.de, t: m.t, d: S.dayN || 0 }; if (m.ir) q.ir = { x: Math.round(m.ir.x), z: Math.round(m.ir.z), n: m.ir.n }; if (!mete(nx().buz, q)) return false; if (al) Object.defineProperty(q, 'al', { value: al, enumerable: false }); cola.push(q); return true; },
    get sin() { return nx().buz.filter((m) => !m.v).length; }, get banda() { const V = new Set(), ids = new Set(g.CHARS.map((c) => c.id)); sabe(ids); g.STORY.forEach((ch, i) => { for (const id of [SALUDO[ch.id]?.[0], quienDa(ch, ids)]) if (id && ids.has(id) && !V.has(id)) { V.add(id); } if (i === 0) V.add('papi'); }); return [...V].map((id) => ({ id, n: nombre(id), ya: !!nx().con[id] })); },
    abre(de) { hilo = de ?? null; movil.abre('mensajes'); },
    vista({ el, bot, titulo, cierra, pinta }) {
      const L = nx().buz, img = (n, i = el('img')) => { i.alt = ''; return foto(i, n); }, cab = titulo(hilo ?? 'Mensajes'); if (hilo) { const H = L.filter((m) => m.de === hilo); cab.firstChild.onclick = () => { hilo = null; pinta(); }; const T = [cab]; for (const m of H) { m.v = 1; T.push(el('div', 'gl', m.t)); if (m.r) T.push(el('div', 'gl yo', m.r)); } const u = H[H.length - 1]; if (u?.ir && !u.r) { const f = el('div', 'fi'); f.append(bot('Voy para allá', () => { u.r = 'Voy para allá'; g.save(); hilo = null; cierra(); if (u.al) u.al(); else window.__next.guia.ve(u.ir); }, 'si'), bot('Luego', () => { u.r = 'Luego me paso'; g.save(); pinta(); })); T.push(f); } return T; }
      const T = [cab], H = hilos(L); if (!H.length) T.push(el('p', '', 'Todavía no te ha escrito nadie.')); for (const h of H) { const b = bot('', () => { hilo = h.de; pinta(); }, 'hi'), d = el('div'); d.append(el('b', '', h.de), el('small', '', h.L[h.L.length - 1].t)); b.append(img(h.de), d); if (h.sin) b.append(el('em', '', String(h.sin))); T.push(b); }
      const G = api.banda, r = el('div', 'ba'); for (const q of G) { const c = el('div', q.ya ? '' : 'no'); c.append(img(q.n), q.ya ? q.n : '¿?'); r.append(c); } T.push(el('h3', '', `La banda · conoces a ${G.filter((q) => q.ya).length} de ${G.length}`), r); return T;
    },
    antes(dt) {
      if (!(dt > 0)) return; if (tA > 0) { if ((tA -= dt) <= 0 || S.mission) quita(); } if ((t -= dt) > 0) return; t = .5; pausa -= .5;
      const n = nx(), ch = g.STORY[S.chap || 0], ids = new Set(g.CHARS.map((c) => c.id)); // al acabar un capítulo, quien lo daba ya es conocido
      sabe(ids);
      if (!libre()) return;
      if (ch && n.men !== ch.id && ult !== ch.id) { ult = n.men = ch.id; const s = SALUDO[ch.id], id = s?.[0] ?? quienDa(ch, ids) ?? 'fonsi', h = g.storyMk; n.con[id] = 1; api.llega({ de: nombre(id), t: s?.[1] ?? `Tengo algo para ti: «${ch.title}». Cuando puedas, te espero donde la luz naranja.`, ir: h && { x: h.x, z: h.z, n: ch.title } }); g.save(); }
      if (cola.length && pausa <= 0) { const m = cola.shift(); if (m.v) return; pausa = 14; puesto = m.de; A.querySelector('b').textContent = m.de; A.querySelector('span').textContent = m.t; const i = A.querySelector('img'); i.removeAttribute('src'); foto(i, m.de); A.classList.add('on'); tA = 8; g.beep(880, .07, 'sine', .07); setTimeout(() => g.beep(1175, .09, 'sine', .06), 90); }
    },
  };
  return api;
}
