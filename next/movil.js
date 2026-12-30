// El móvil, ampliado: sala de amigos, carreras, garaje, casas, música y personalización. Las aplicaciones de siempre siguen siendo del juego;
// aquí solo se añaden iconos y una vista más, y se avisa con va() cuando el juego cambia de aplicación.
import { NOMBRE, img } from './icono.js';
import { PARCELAS, siguienteDeco } from './obra.js';
import { CIRCUITOS } from './carreras.js';
import { SITIOS, nombreSitio } from './salas.js';
import { siguienteSkin } from './personaje.js';
import { bonoRacha, EXPRES } from './grupo.js';
import { PENAS_BASE, nivelClan } from './pase.js';
import { ROLES } from './logros.js';
const euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €';
export const FONDOS = { atardecer: ['Atardecer', 'linear-gradient(165deg,#28335f,#a14a4e 62%,#e2934a)'], pantano: ['Pantano', 'linear-gradient(180deg,#0e3a46,#1d7a7d 55%,#c8c07a)'], noche: ['Noche', 'radial-gradient(circle at 70% 18%,#e9e6cf 0 5%,#20283d 6%,#0a0d16 70%)'], encina: ['Encina', 'linear-gradient(170deg,#1d2a17,#4c6130 60%,#b29a5c)'], granito: ['Granito', 'linear-gradient(150deg,#3b3d42,#6d6c6a 55%,#33343a)'], vino: ['Vino', 'linear-gradient(170deg,#1c0a14,#6a1532 70%,#a8324a)'], racing: ['Racing', 'repeating-linear-gradient(115deg,#12203f 0 46px,#1e3f8f 46px 60px,#d9a63a 60px 68px)'], ismajaki: ['Ismajaki.com', 'linear-gradient(155deg,#140c24,#7a1464 52%,#ffd23f)'], negro: ['Negro', '#08090b'] };
export const FUNDAS = { negra: ['Negra', '#0d0d10'], blanca: ['Blanca', '#e8e6df'], roja: ['Roja', '#b3261e'], azul: ['Azul', '#1c4fa8'], oro: ['Oro', '#b08a3c'], ismajaki: ['Ismajaki Oro', '#d4a12a'], verde: ['Verde', '#2d6a43'], rosa: ['Rosa', '#c9538a'], naranja: ['Naranja', '#d8641f'] };
const APPS = [['fama', 'Qué dicen', '#7a3b2e', '«»'], ['logros', 'Éxitos', '#8a6d1f', '★'], ['guerrilla', 'Guerrilla', '#4b5138', 'XP'], ['cuida', 'Mi pueblo', '#2f7f5f', '✿'], ['botin', 'Botín', '#6a3f8f', '◆'], ['armas', 'Armas', '#4a3a2c', '⚒'], ['caja', 'La Caja', '#1d4f3b', '€'], ['pueblos', 'Pueblos', '#8c1d3a', 'VS4'], ['pase', 'Pase', '#b31b8e', 'BP'], ['pena', 'Peña', '#d49a1a', 'CL'], ['sala', 'Amigos', '#1f9d57', 'SA'], ['juegos', 'Jugar', '#c0392b', 'VS'], ['carrera', 'Carreras', '#d8451f', 'GO'], ['garaje', 'Garaje', '#3d4756', 'V8'], ['casas', 'Casas', '#b08a3c', 'm²'], ['reparto', 'Repartos', '#c8662a', 'KM'], ['encargos', 'Encargos', '#8a2f2a', 'XX'], ['trucos', 'Trucos', '#1b1b1f', 'TR'], ['musica', 'Música', '#7a2f62', '♪'], ['sitios', 'Sitios', '#0f7f8c', '@'], ['obras', 'Solares', '#1b7a43', '€€'], ['aspecto', 'Aspecto', '#5a6470', 'Aa']];

/** El inicio, por lo que quieres hacer. Lo que no esté aquí (las apps de siempre) queda en «Más». */
export const GRUPOS = [['Jugar', ['encargos', 'carrera', 'reparto', 'juegos', 'guerrilla', 'botin', 'armas']], ['Con gente', ['sala', 'pena', 'pueblos', 'fama']], ['Lo tuyo', ['garaje', 'casas', 'obras', 'caja', 'cuida', 'logros', 'pase', 'aspecto']]];

/** El código de la partida con su enlace, si el juego se está viendo en una página que se pueda enlazar. */
export const invita = (c) => `Entra en mi partida de Valdeiglesias Wanted. Código: ${c}${/^https:$/.test(location.protocol) && window.top === window && !window.VWApp && location.hostname !== 'localhost' ? `\n${location.origin}${location.pathname}?sala=${c}` : ''}`;
export const comparte = async (t, b) => { try { if (window.VWApp?.comparte) window.VWApp.comparte(t); else if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; } } catch (e) { if (e.name !== 'AbortError') b.textContent = 'No se ha podido compartir'; } };
export function creaMovil(g, op, { prog, finca, salas, carreras, flota }) {
  const M = { app: '' }, ph = document.getElementById('phone'), casa = document.getElementById('phHome'), rej = casa.querySelector('.apps'), V = document.createElement('div'); let puesto = false, lento = 0, pintado = '';
  V.className = 'phv'; V.id = 'phNx'; document.getElementById('phCole').after(V);
  const st = document.createElement('style'); st.textContent = `#phone{border-color:var(--funda,#0d0d10);background:var(--funda,#0d0d10)}#phone .scr{background:var(--fondo,linear-gradient(160deg,#1d2b64,#5a2a6e 60%,#c0392b))}#phone.live,#phone.live .scr{background:transparent}#phHome{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}#phHome .apps{grid-template-columns:repeat(4,1fr);margin-top:0;gap:12px 6px;padding-bottom:4px}#phHome .app{font:600 14px/1.1 "Barlow Condensed","Arial Narrow",sans-serif;gap:4px;min-width:0}#phHome .app i{width:50px;height:50px;border-radius:14px;font-size:19px}#phHome h4{margin:14px 0 8px;font:700 17px/1.1 "Barlow Condensed","Arial Narrow",sans-serif;text-shadow:0 1px 3px #0009;display:flex;align-items:center;justify-content:space-between}#nxYa{display:grid;grid-template-columns:minmax(0,1fr);gap:6px}#nxYa h4{margin:12px 0 2px}#nxYa button{border:0;color:#fff;cursor:pointer;touch-action:manipulation;font:700 16px/1.1 "Barlow Condensed","Arial Narrow",sans-serif}#nxYa .todo{background:none;padding:6px 0 6px 14px;text-decoration:underline;text-underline-offset:3px}#nxYa .ya{display:flex;align-items:center;gap:10px;min-height:50px;padding:6px 6px 6px 12px;border-radius:12px;background:#0009;text-align:left}#nxYa .ya span{flex:1;min-width:0}#nxYa .ya :is(b,small){display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#nxYa .ya b{font-size:18px}#nxYa .ya small{font-weight:500;font-size:15px;color:#fffc}#nxYa .ya em{font-style:normal;background:#ffd23f;color:#111;border-radius:8px;padding:10px 12px}#phHome .phh{display:none}
#nxNv{display:grid;grid-template-columns:auto 1fr auto;gap:4px 10px;align-items:center;font:700 19px/1.1 "Barlow Condensed","Arial Narrow",sans-serif;text-shadow:0 1px 3px #0009}#nxNv i{height:7px;border-radius:4px;background:#0006;overflow:hidden}#nxNv u{display:block;height:100%;background:#ffd23f;transform-origin:0 0}#nxNv small{font:500 15px/1.2 "Barlow Condensed","Arial Narrow",sans-serif;color:#fffc}
#phNx{background:#111318;overflow-y:auto;overscroll-behavior:contain;gap:12px;font:500 17px/1.3 "Barlow Condensed","Arial Narrow",sans-serif;color:#fff;scrollbar-width:thin;scrollbar-color:#fff4 transparent}#phNx .cab{display:flex;align-items:center;gap:10px;position:sticky;top:-10px;margin:-10px -14px 0;padding:8px 14px;background:#111318;z-index:1}#phNx .cab b{font:400 23px/1 Anton,Impact,sans-serif}#phNx p{margin:0;color:#c6cad1}#phNx h3{margin:6px 0 0;font:700 18px/1.2 "Barlow Condensed","Arial Narrow",sans-serif;color:#ffd23f}
#phNx button,#phNx select,#phNx input{font:700 17px/1.1 "Barlow Condensed","Arial Narrow",sans-serif;min-height:44px;border-radius:9px;border:0;padding:0 14px;color:#fff;background:#2a2f38}#phNx button{cursor:pointer;touch-action:manipulation}#phNx button:hover{background:#3a414d}#phNx button.si{background:#1f9d57}#phNx button.si:hover{background:#27b767}#phNx button.no{background:none;color:#ff9c8a;padding:0 6px}#phNx button:disabled{opacity:.45;cursor:default}#phNx :is(button,input,select):focus-visible{outline:2px solid #ffd23f;outline-offset:2px}#phNx input{min-width:0;flex:1;background:#1c2028;border:1px solid #4a515d;font-weight:600;-webkit-user-select:text;user-select:text}#phNx input::placeholder{color:#a3a9b4}#phNx select{width:100%;border:1px solid #4a515d}
#phNx .fi{display:flex;gap:8px;align-items:center}#phNx .fi>*{flex:1;min-width:0}#phNx .fi>button.f0{flex:0 0 auto}#phNx .li{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid #ffffff1c}#phNx .li div{flex:1;min-width:0}#phNx .li b,#phNx .li small{display:block;overflow:hidden;text-overflow:ellipsis}#phNx .li b{font-weight:700;font-size:18px}#phNx .li small{font-size:15px;color:#b9bec7}#phNx .li.lo :is(b,small){white-space:normal}#phNx .cod{font:400 40px/1 Anton,Impact,sans-serif;letter-spacing:.12em;color:#ffd23f;text-align:center;-webkit-user-select:text;user-select:text}#phNx .err{color:#ffb39e}#phNx .ch{display:flex;flex-direction:column;gap:3px;max-height:150px;overflow-y:auto;overflow-wrap:anywhere}#phNx .ch b{color:#ffd23f}#phNx .ch i{font-style:normal;color:#a3a9b4}
#phNx .mu{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#phNx .mu button{min-height:66px;padding:0 0 6px;display:flex;align-items:flex-end;justify-content:center;font-size:14px;text-shadow:0 1px 3px #000,0 0 2px #000}#phNx .mu button[aria-pressed=true]{outline:3px solid #ffd23f;outline-offset:1px}@media(max-height:460px){#phone{height:94vh;border-width:9px}#phClose{margin-top:5px;min-height:36px;padding:4px 26px}}`; document.head.append(st);
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, bot = (x, f, c) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; }, fila = (...h) => { const f = el('div', 'fi'); f.append(...h); return f; };
  /** Lo que llevas en la mochila, con los mismos dibujos que saltan al cogerlo. */
  const mochila = () => { const m = window.__next?.guerrilla?.est().mo ?? {}, L = Object.keys(m).filter((k) => m[k] > 0 && NOMBRE[k]), f = el('div'); f.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center'; for (const k of L) { const q = el('div'); q.style.cssText = 'display:flex;align-items:center;gap:6px;font-weight:700'; q.append(img(k, 30), el('span', '', `${m[k]} ${NOMBRE[k].toLowerCase()}`)); f.append(q); } return [el('h3', '', 'Mochila'), L.length ? f : el('p', '', 'Vacía. Tala, pica o abre cofres.')]; };
  /** Una línea con el dibujo de lo que es. */
  const conDibujo = (l, k) => { l.prepend(img(k, 30)); l.style.gap = '10px'; return l; };
  const linea = (t, s, ...b) => { const l = el('div', 'li'), d = el('div'); d.append(el('b', '', t), el('small', '', s)); l.append(d, ...b.filter(Boolean)); return l; }, opciones = (L, v) => { const s = el('select'); for (const [k, n] of L) { const o = el('option', '', n); o.value = k; s.append(o); } if (v) s.value = v; return s; };
  for (const e of ['keydown', 'keyup', 'keypress']) V.addEventListener(e, (x) => { if (/^(INPUT|SELECT)$/.test(x.target.tagName) && x.key !== 'Escape') x.stopPropagation(); }); // escribir no mueve al muñeco
  const cierra = () => document.getElementById('phClose').click();
  function viste() { const m = prog.nx().movil; ph.style.setProperty('--funda', (FUNDAS[m.funda] ?? FUNDAS.negra)[1]); if (FONDOS[m.fondo]) ph.style.setProperty('--fondo', FONDOS[m.fondo][1]); else ph.style.removeProperty('--fondo'); }
  function iconos() {
    puesto = true; const cab = el('div'), ya = el('div'); cab.id = 'nxNv'; cab.innerHTML = '<b></b><i><u></u></i><small></small>'; ya.id = 'nxYa'; rej.before(cab, ya);
    const app = ([k, n, c, t]) => { const b = el('button', 'app'), i = el('i', '', t); b.dataset.app = 'nx-' + k; i.style.background = c; b.append(i, n); b.onclick = () => g.phoneApp('nx-' + k); return b; }, sueltas = new Map(APPS.map((a) => [a[0], a]));
    for (const [n, L] of GRUPOS) { const h = el('h4', '', n), d = el('div', 'apps'); for (const k of L) { d.append(app(sueltas.get(k))); sueltas.delete(k); } rej.before(h, d); }
    rej.before(el('h4', '', 'Más')); rej.prepend(...[...sueltas.values()].map(app));
  }
  /** Lo primero al sacar el teléfono: tres cosas que hacer ahora mismo, con su distancia y un toque para ir. */
  function ahora() {
    const c = document.getElementById('nxYa'), G = window.__next?.guia; if (!c || !G) return; const p = g.player, d = (q) => Math.hypot(q.x - p.x, q.z - p.z), lejos = (q) => { const m = d(q); return m < 950 ? Math.max(10, Math.round(m / 10) * 10) + ' m' : (m / 1000).toFixed(1).replace('.', ',') + ' km'; }, h = el('h4', '', 'Qué hacer ahora'), F = [];
    const va = (t, s, b, f) => { const l = el('button', 'ya'), x = el('span'); l.type = 'button'; x.append(el('b', '', t), el('small', '', s)); l.append(x, el('em', '', b)); l.onclick = () => { cierra(); f(); }; F.push(l); };
    if (g.S.mission) { const m = g.S.mission; va(m.name, m.steps[g.S.step]?.txt ?? 'En marcha', 'Sigue', () => {}); } else {
      G.junta(); const cerca = (t) => G.puntos.filter((q) => q.tipo === t && !q.hecha).sort((a, b) => d(a) - d(b))[0], r = window.__next?.rumores?.filas().find(([q]) => !q.hecha); if (r) va(r[0].n, r[0].txt ?? '', r[1][0], r[1][1]);
      for (const q of [cerca('historia') ?? cerca('mision'), cerca('curro'), cerca('mision')]) if (q && F.length < 3 && !F.some((o) => o.querySelector('b').textContent === q.n)) va(q.n, [lejos(q), q.pay ? q.pay.toLocaleString('es-ES') + ' €' : ''].filter(Boolean).join(' · '), 'Ir', () => G.ve(q));
    }
    const todo = el('button', 'todo', 'Ver todo'); todo.type = 'button'; todo.onclick = () => { cierra(); G.abre('ahora'); }; h.append(todo); c.replaceChildren(h, ...F);
  }
  function nivel() { const c = document.getElementById('nxNv'); if (!c) return; const r = prog.resto; c.children[0].textContent = 'Nivel ' + prog.nivel; c.querySelector('u').style.transform = `scaleX(${r.parte})`; c.lastChild.textContent = `${r.falta} puntos para el ${prog.nivel + 1}`; }
  const titulo = (t) => { const c = el('div', 'cab'); c.append(bot('‹', () => g.phoneApp('home')), el('b', '', t)); c.firstChild.setAttribute('aria-label', 'Volver al inicio'); return c; };

  /** Pasar un texto a otra persona: el menú de compartir del móvil o, si no hay, el portapapeles. */

  const VISTAS = {
    fama() {
      const q = window.__next?.ley?.resumen(), T = [titulo('Qué dicen de ti')]; if (!q) return T; const b = el('div'), i = el('i'); b.style.cssText = 'height:10px;flex:none;position:relative;margin:6px 0 14px'; b.style.setProperty('background', 'linear-gradient(90deg,#b3361f,#6b6b6b 50%,#2f9e55)', 'important'); i.style.cssText = `position:absolute;top:-4px;width:4px;height:18px;background:#fff;left:calc(${(q.a + 100) / 2}% - 2px)`; b.append(i);
      T.push(el('h3', '', q.fama), b, el('p', '', 'Solo cuenta lo que alguien ha visto. Ayudar sube, liarla delante de la gente baja, y los vecinos te tratan según eso.')); if (q.ant) T.push(linea('Antecedentes', q.ant === 1 ? 'Una detención' : `${q.ant} detenciones`));
      T.push(el('h3', '', 'Vigilancia')); if (!q.zonas.length) T.push(el('p', '', 'Todo tranquilo: ninguna zona tiene patrullas de más.')); for (const [n, v] of q.zonas) T.push(linea(n[0].toUpperCase() + n.slice(1), v > 50 ? 'Muy vigilado' : v > 15 ? 'Con patrullas a pie' : 'Se está calmando')); T.push(el('h3', '', 'Lo último')); if (!q.L.length) T.push(el('p', '', 'Nada que contar todavía.')); for (const o of q.L) T.push(linea(o.q[0].toUpperCase() + o.q.slice(1), `En ${o.s}`)); return T;
    },
    logros() {
      const Q = window.__next?.logros, T = [titulo('Éxitos')]; if (!Q) return T; const L = Q.lista(), todo = Object.values(L).flat(), si = todo.filter((q) => q.si).length; T.push(el('p', '', `${si} de ${todo.length}. Hay para todos: juega a tu manera.`));
      for (const r in L) { T.push(el('h3', '', `${ROLES[r]} · ${L[r].filter((q) => q.si).length} de ${L[r].length}`)); for (const q of L[r]) { const l = linea((q.si ? '✓ ' : '') + q.n, `${q.d}${!q.si && q.meta > 1 ? ` · ${Math.floor(q.van).toLocaleString('es-ES')} de ${q.meta.toLocaleString('es-ES')}` : ''}${!q.si && q.e ? ` · ${euros(q.e)}` : ''}`); l.classList.add('lo'); if (q.si) l.style.color = '#ffd23f'; T.push(l); } } return T;
    },
    /** Los rincones, lo especial de hoy y la cochera. */
    cuida() {
      const N = window.__next, q = N?.rincones, T = [titulo('Mi pueblo')]; if (!q) return T; const h = N.hoy.lista(), M = N.municipal, cierraY = (f) => () => { cierra(); f(); }, b = el('div'), i = el('i'); T.push(el('h3', '', `San Martín está al ${q.pueblo} %`)); b.style.cssText = 'height:10px;flex:none;border-radius:5px;overflow:hidden'; b.style.setProperty('background', '#2a2f38', 'important'); i.style.cssText = `display:block;height:100%;background:#58c07a;width:${q.pueblo}%`; b.append(i); T.push(b, linea('Hoy: ' + h.n, h.txt, bot('Ir', cierraY(h.ir), 'si')));
      if (g.POI.cochera) T.push(linea('Cochera municipal', M.puede() ? 'Eres del pueblo que manda: coge lo que quieras' : `Manda ${N.conquista.PUEBLOS[M.manda()].n}`, bot('Ir', cierraY(() => g.routeTo(g.POI.cochera))))); const I = N.guerrilla.ilegales[0]; if (I) T.push(linea('Obra ilegal', 'Alguien construye donde no debe. Derribarla se paga', bot('Ir', cierraY(() => { I.visto = true; g.routeTo({ x: I.x, z: I.z }); }))));
      T.push(el('h3', '', 'Rincones'), el('p', '', 'Se arreglan con madera, piedra y hierro. Bien cuidados dejan dinero cada día. También los puede romper cualquiera.')); for (const r of q.lista()) if (!r.no) T.push(linea(r.n, `${r.e} % · ${r.txt}${r.renta ? ` · ${r.renta} € al día` : ''}`, bot('Ir', cierraY(r.ir)))); return T;
    },
    caja() { const B = window.__next?.banco, T = [titulo('La Caja')]; if (!B) return T; const r = B.resumen(), e = (n) => n.toLocaleString('es-ES') + ' €'; T.push(linea('Guardado', e(r.s)), linea('Encima', e(g.S.money))); if (r.d) T.push(linea('Préstamo', `Debes ${e(r.d)} · ${e(Math.min(r.d, r.q))} cada noche`)); T.push(el('p', '', 'Lo que llevas encima se puede perder. Lo guardado, no. Para ingresar o sacar hay que ir.'), bot('Ir a La Caja', () => { cierra(); B.ir(); }, 'si')); return T; },
    guerrilla() {
      const N = window.__next, q = N?.guerrilla, K = N?.clanes, T = [titulo('Guerrilla')]; if (!q) return T; const e = q.est(), X = q.asedio, cierraY = (f) => () => { cierra(); f(); };
      if (X) T.push(linea('¡Van a por tu almacén!', `Llegan en ${Math.max(0, Math.round(X.t))} s`, bot('Defender', cierraY(() => q.ir(X.b)), 'si')));
      T.push(fila(bot('Construir', cierraY(() => q.modo(true)), 'si'), bot('Chatarrería', cierraY(() => { g.routeTo(g.POI.chatarra); g.hint('Marcada en el mapa', 2); }))), ...mochila(), linea('Banco', ['Sin banco: solo madera', 'De trabajo: madera y piedra', 'De armero: hierro y armas'][e.nb] + ` · ${['hacha', 'pico', 'pala'].filter((h) => e.h[h]).join(', ') || 'sin herramientas'}`));
      T.push(el('h3', '', 'Tus bases')); if (!q.mias.length) T.push(el('p', '', 'Tala un árbol, pica una roca del campo y monta un almacén donde nadie mire. En una calle, los muros cortan el tráfico.')); q.mias.forEach((b, i) => { const r = q.riesgo(b); T.push(linea(`Base ${i + 1}`, `${q.texto(b.al)} · defensa ${q.defensa(b)} · ${r > .4 ? 'se habla mucho de ella' : r > .1 ? 'alguien la ha visto' : 'nadie sabe dónde está'}`, bot('Ir', cierraY(() => q.ir(b))))); });
      for (const o of q.planos()) T.push(linea('Base destruida', `Rehacerla: ${q.texto(o.c)}`, bot('Rehacer', cierraY(() => q.rehace(o.i)), 'si')));
      const F = N.filones?.lista(4) ?? []; if (F.length) { T.push(el('h3', '', 'Rocas para excavar')); for (const o of F) T.push(conDibujo(linea(o.n, `Nivel ${o.nivel} · ${o.txt} · a ${(o.d / 1000).toFixed(1).replace('.', ',')} km`, bot('Ir', cierraY(o.ir))), ['', 'piedra', 'hierro', 'cuarzo'][o.nivel])); } const C = q.camps.filter((b) => b.visto); if (C.length) T.push(el('h3', '', 'Campamentos localizados')); for (const b of C) T.push(linea(b.n, q.texto(b.al), bot('Asaltar', cierraY(() => q.ir(b)))));
      if (salas.estado === 'dentro') { T.push(el('h3', '', 'La sala')); if (K.error) T.push(el('p', '', 'El servidor aún no guarda las bases: hay que publicar las reglas nuevas del online.')); const L = K.lista(); for (const p of salas.gente) { if (p.yo) continue; const o = L.find((x) => x.id === p.id), am = o?.amiga, v = o?.bases.find((b) => b.visto); T.push(linea(`${p.n}${o?.c ? ` [${o.c}]` : ''}`, `${o?.traidor ? 'Ha traicionado a su peña. ' : ''}${am ? 'De los tuyos' : o?.venganza ? 'Te atacó: sabes dónde guarda lo suyo' : v ? 'Su base está localizada' : 'No sabes dónde tiene su base'}`, ...(v ? [bot('Ir', cierraY(() => q.ir(v)))] : []), ...(am ? [] : [bot('Reclutar', () => K.recluta(p.id), 'si')]))); } } else T.push(el('p', '', 'En una sala de Amigos veis las bases de los demás, os asaltáis y podéis reclutaros.')); return T;
    },
    pueblos() {
      const q = window.__next?.conquista, k = q?.mio(), T = [titulo('Pueblos')]; if (!q) return T; const Q = q.PUEBLOS;
      if (!k) return [...T, el('p', '', 'San Martín manda en sus seis barrios. Pelayos, Cadalso y El Tiemblo se los quieren quitar. ¿De dónde eres?'), ...Object.entries(Q).map(([id, o]) => linea(o.n, `${o.m} · figura: ${o.fig.toLowerCase()}${o.f > 4 ? ' · los poderosos: te toca defender' : ''}`, bot('Soy de aquí', () => { q.elige(id); pinta(); }, 'si')))];
      const X = q.asedio, n = q.BARRIOS.filter(([id]) => q.mia(id)).length; if (X && q.mia(X.b)) T.push(linea(`¡Vienen los de ${Q[X.p].n}!`, `A por ${q.BARRIOS.find((b) => b[0] === X.b)[1]} en ${Math.max(0, Math.round(X.t))} s`, bot('Defender', () => { q.ir(X.b); cierra(); }, 'si')));
      T.push(el('p', '', `Eres de ${Q[k].n}. Tenéis ${n} de ${q.BARRIOS.length} barrios y dejan ${euros(q.ingresos())} al día.`)); for (const [id, nom] of q.BARRIOS) { const d = q.de(id), m = q.mia(id), ve = m || q.oye(id); T.push(linea(nom, `${Q[d.p].n} · ${ve ? `defensa ${q.defensa(d.o)} de 7` : 'defensa sin saber: conecta su antena'}`, bot(m ? 'Reforzar' : 'Quitárselo', () => { q.ir(id); g.hint(m ? 'Marcado. Allí decides qué montar' : 'Marcado. Allí empieza la pelea', 2.6); cierra(); }, m ? '' : 'si'))); }
      const b = bot('Retar a los de otro pueblo', () => comparte(q.reto(), b), 'si'); T.push(b, el('p', '', salas.estado === 'dentro' ? 'Estáis en una sala: los barrios son los mismos para todos.' : 'Entra en una sala desde Amigos y los barrios serán los mismos para todos.')); return T;
    },
    pase() {
      const ps = window.__next?.pase, { p, c, clan } = ps.est(), nv = ps.nivel, r = ps.rango, pend = ps.pendientes();
      return [
        titulo('Pase Ismajaki.com'),
        el('p', '', 'Sube los 20 niveles jugando con tus amigos o en solitario. Desbloquea skins premium ismajaki.com, vinilos, letrero gigante en tu mansión y decoración VIP.'),
        linea(`Nivel ${nv} / 20`, `${p.xp} XP de temporada · ${pend ? `${pend} recompensas listas` : 'Al día'}`, bot(pend ? `Reclamar (${pend})` : 'Abrir Pase', () => { cierra(); ps.abre(); }, 'si')),
        linea(`Rango: ${r.n}`, `Elo ${c.elo} · ${c.victorias} victorias en ${c.jugadas} partidas`, bot('Jugar', () => g.phoneApp('nx-juegos'))),
        ...(clan ? [linea(`Peña [${clan.tag}] ${clan.nombre}`, `Nivel ${nivelClan(clan.xp)} · +10 % en premios`, bot('Peña', () => g.phoneApp('nx-pena')))] : [linea('Sin peña todavía', 'Únete o crea una peña con tus amigos para ganar +10 % en premios', bot('Peña', () => g.phoneApp('nx-pena'), 'si'))]),
        bot('Ver pista de 20 niveles y misiones', () => { cierra(); ps.abre(); }, 'si'),
      ];
    },
    pena() {
      const ps = window.__next?.pase, clan = ps.clan, T = [titulo('Peñas y Clanes')];
      if (clan) {
        const nv = nivelClan(clan.xp);
        T.push(
          linea(`[${clan.tag}] ${clan.nombre}`, `Nivel ${nv} · ${clan.xp} XP · +10 % en premios y +${nv * 4} % XP del Pase`),
          linea('Caja de la peña', `Dividendos cobrados: ${euros(clan.fondos)}`),
          fila(
            ...(salas.estado === 'dentro' ? [bot('Invitar en la sala', () => { salas.escribe(`¡Únete a mi peña [${clan.tag}] ${clan.nombre}!`); g.hint('Invitación enviada al chat de la sala', 2.4); }, 'si')] : []),
            bot('Salir de la peña', () => { ps.salClan(); pinta(); }, 'no f0')
          )
        );
      } else {
        T.push(el('p', '', 'Crea tu propia peña con 2-3 amigos o únete a una del pueblo. Da +10 % extra en premios, etiqueta en el marcador y dividendos al subir de nivel.'));
      }
      T.push(el('h3', '', 'Crear tu peña'));
      const iTag = el('input'); iTag.placeholder = 'TAG (2-4)'; iTag.maxLength = 4; iTag.autocapitalize = 'characters'; iTag.setAttribute('aria-label', 'Tag de la peña');
      const iNom = el('input'); iNom.placeholder = 'Nombre de la peña'; iNom.maxLength = 26; iNom.setAttribute('aria-label', 'Nombre de la peña');
      T.push(fila(iTag, iNom), bot('Crear / cambiar peña', () => { if (!ps.uneClan({ tag: iTag.value, nombre: iNom.value, color: '#ffd23f' })) return g.hint('Pon una etiqueta de 2 a 4 letras o números', 2.4); pinta(); }, 'si'));
      T.push(el('h3', '', 'Peñas de San Martín'));
      for (const q of PENAS_BASE) T.push(linea(`[${q.tag}] ${q.nombre}`, q.lema, bot(clan?.tag === q.tag ? 'Tu peña' : 'Unirme', () => { ps.uneClan(q); pinta(); }, clan?.tag === q.tag ? '' : 'si')));
      return T;
    },
    botin() {
      const B = window.__next?.botin, f = B?.ficha(), T = [titulo('Botín')]; if (!f) return T;
      T.push(el('p', '', 'Hay cofres por todo el mapa y cambian cada día. Por el color sabes lo que valen: gris básico, verde bueno, azul raro, morado épico y dorado legendario. Los que echan luz son de raro para arriba.'), linea('Cofres abiertos', `${f.n}${f.l ? `, ${f.l} legendarios` : ''}`, null), ...mochila(), el('h3', '', 'Llevas puesto'));
      if (!f.on.length) T.push(el('p', '', 'Nada todavía. Lo primero que encuentres se pone solo.')); for (const o of f.on) { const q = conDibujo(linea(o.n, o.e, null), o.k); q.style.borderLeft = `4px solid ${o.c}`; T.push(q); }
      T.push(bot(f.al ? `Cambiar o vender (${f.al} en la bolsa)` : 'Ver la bolsa', () => { cierra(); setTimeout(() => B.arcon(), 60); }, 'si')); if (f.armas.length) T.push(el('h3', '', 'Tus armas')); for (const a of f.armas) { const q = conDibujo(linea(a.n, `Calidad ${a.q}: pega un ${a.d} % más`, null), a.k); q.style.borderLeft = `4px solid ${a.c}`; T.push(q); } return T;
    },
    armas() {
      const A = window.__next?.armeria, f = A?.ficha(), T = [titulo('Armas')]; if (!f) return T; const ir = (q, n) => () => { window.__next.guia.ve({ x: q.x, z: q.z, n }); cierra(); };
      T.push(linea('Piezas', f.piezas, null), linea('Bolsa para vender', f.bolsa || 'Vacía', null));
      T.push(f.donde ? linea('Fermín compra y vende', `Hoy para ${f.donde}. ${f.abierto ? 'Está abierto' : 'Abre a las cuatro de la tarde'}. Confianza ${f.conf} de 5`, bot('Ir', ir(A.hoy, 'La furgoneta de Fermín'), 'si')) : linea('Fermín compra y vende', 'Cada día para en un sitio. Eusebio, el chatarrero, sabe en cuál', bot('Ir a preguntar', ir(g.POI.chatarra, 'La chatarrería'), 'si')));
      T.push(el('p', '', `Las piezas caen de quien peleas y salen de las cajas verdes: hoy quedan ${f.cajas} sin abrir. Se montan en un banco de armero.`), el('h3', '', 'Hoy se paga')); for (const a of f.armas) T.push(linea(a.n + (a.niv ? ` · nivel ${a.niv}` : ''), `${euros(a.vende)}, ${a.busca}${a.pide ? `. Pide ${a.pide}${a.puede ? ': puedes montarla' : ''}` : ''}`, null)); return T;
    },
    sala() {
      const T = [titulo('Jugar con gente')], pa = window.__next?.partida; if (pa) { const c = el('div', 'nxPa'); c.append(...pa.mandos()); T.push(c); if (!salas.codigo) return T; } else if (salas.error) T.push(el('p', 'err', salas.error));
      if (!salas.codigo) {
        const i = el('input'); i.placeholder = 'Código'; i.maxLength = 9; i.autocapitalize = 'characters'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Código de la sala'); i.value = salas.pendiente ?? ''; const f = () => { salas.entra(i.value); }; i.onkeydown = (e) => { if (e.key === 'Enter') f(); };
        T.push(el('p', '', 'Crea una sala y pásales el código, o entra con el que te hayan dado. Después podéis quedar en un sitio o correr.'), bot('Crear sala', () => salas.crea(), 'si'), fila(i, bot('Unirme', f, 'f0'))); return T;
      }
      if (!pa) T.push(el('div', 'cod', salas.codigo)); const cop = bot('Pasar el código', () => comparte(invita(salas.codigo), cop)); if (!pa) T.push(fila(cop, bot('Salir de la sala', () => salas.sal(), 'no f0')));
      if (salas.estado !== 'dentro') { T.push(el('p', '', salas.estado === 'fuera' ? '' : 'Entrando…')); return T; }
      const vz = window.__next?.voz; if (vz) { T.push(fila(vz.on ? bot(vz.mudo ? 'Abrir el micro' : 'Silenciar el micro', () => { vz.calla(); pinta(); }) : bot('Entrar en el chat de voz', () => vz.entra(), 'si'), ...(vz.on ? [bot('Salir de la voz', () => vz.cuelga(), 'no f0')] : []))); if (vz.error) T.push(el('p', 'err', vz.error)); vz.alCambiar(() => { if (M.app === 'sala') pinta(); }); if (!vz.on) T.push(el('p', '', 'La voz va directa entre vuestros móviles. Eso implica que los de la sala pueden ver tu dirección de internet: úsalo con gente de confianza.')); }
      const co = prog.nx().coop, ps = window.__next?.pase;
      T.push(linea(`Fichas: ${co.pts} · Pase Nv ${ps?.nivel ?? 1}`, `Racha ×${co.racha} (+${Math.round((bonoRacha(co.racha) - 1) * 100)} % premio) · sigue jugando aunque se vayan`, bot('Jugar', () => g.phoneApp('nx-juegos'), 'si')));
      T.push(el('h3', '', 'En la sala')); for (const p of salas.gente) T.push(linea((p.yo ? (ps?.tag ?? '') : '') + p.n + (p.yo ? ' (tú)' : ''), [flota.NOMBRE?.[p.coche] ?? (p.coche || 'A pie'), p.d === null || p.yo ? '' : p.d < 1000 ? `a ${Math.round(p.d)} m` : `a ${(p.d / 1000).toFixed(1).replace('.', ',')} km`, { v: 'va', n: 'no va', a: 'ha llegado', c: 'corriendo', p: 'jugando' }[p.e]].filter(Boolean).join(' · '), ...(p.x !== undefined && !p.yo ? [bot('Ir', () => { g.routeTo({ x: p.x, z: p.z }); cierra(); })] : [])));
      const ve = window.__next?.vecinos; if (ve) {
        T.push(el('h3', '', 'Fincas')); const av = ve.aviso, m = ve.mia(), L = ve.lista(); if (av) T.push(linea('Cámara: ' + av.p.n, `${av.n} está dentro`, bot('Decidir', () => { cierra(); ve.pregunta(); }, 'si'))); if (ve.error) T.push(el('p', 'err', 'Falta publicar las reglas nuevas del online: las fincas todavía no se comparten.'));
        for (const q of L) T.push(linea(`La finca de ${q.n}`, `${q.p.n} · ${q.f.cosas.length} cosas`, ve.en?.id === q.id ? bot('Dejar de verla', () => { ve.sal(); pinta(); }) : bot('Ir a verla', () => { ve.visita(q.id); cierra(); }, 'si')));
        if (m) { const s = ve.SEGURIDAD[ve.nivel], z = ve.SEGURIDAD[ve.nivel + 1], r = ve.recomienda(m.f); T.push(linea(`Tu finca: ${m.p.n}`, `${s[0]}${r > ve.nivel ? ` · te hace falta: ${ve.SEGURIDAD[r][0].toLowerCase()}` : ''}`), ...(z ? [bot(`${z[0]} · ${euros(z[1] - s[1])}`, () => { ve.protege(ve.nivel + 1); pinta(); }, r > ve.nivel ? 'si' : '')] : [])); }
        if (!m && !L.length) T.push(el('p', '', 'Cuando alguien de la sala compre una finca, aquí podréis ir a verla. O a colaros.'));
      }
      const t = salas.tabla(); if (t) { T.push(el('h3', '', 'Carrera')); t.forEach((x, i) => T.push(linea(`${i + 1}. ${x.n}`, x.fin ? (x.fin > 9000 ? 'Abandona' : x.fin.toFixed(1) + ' s') : `${Math.round(x.s)} m`))); }
      const s = opciones(SITIOS), c = opciones([...CIRCUITOS.map((q) => [q.id, q.n]), ['libre', 'De un sitio a otro…']]), a = opciones(SITIOS, 'castillo'), b = opciones(SITIOS, 'estacion'), ab = fila(a, b); ab.hidden = true; ab.style.display = 'none'; s.setAttribute('aria-label', 'Sitio de la quedada'); c.setAttribute('aria-label', 'Carrera'); a.setAttribute('aria-label', 'Salida'); b.setAttribute('aria-label', 'Meta'); c.onchange = () => { ab.style.display = c.value === 'libre' ? '' : 'none'; };
      const lanza = async (k, q) => { if (k === 'carrera' && !carreras.circuito(q)) return g.hint('Elige una salida y una meta distintas', 2.4); if (await salas.propone(k, q)) cierra(); };
      T.push(el('h3', '', 'Quedar'), s, bot('Avisar a todos', () => lanza('quedada', s.value), 'si'), el('h3', '', 'Correr'), c, ab, bot('Salida en 20 segundos', () => lanza('carrera', c.value === 'libre' ? `${a.value}>${b.value}` : c.value), 'si'));
      const ch = el('div', 'ch'); ch.id = 'nxCh'; const m = el('input'); m.placeholder = 'Mensaje'; m.maxLength = 90; m.setAttribute('aria-label', 'Mensaje para la sala'); const di = () => { salas.escribe(m.value); m.value = ''; m.focus(); }; m.onkeydown = (e) => { if (e.key === 'Enter') di(); }; T.push(el('h3', '', 'Mensajes'), ch, fila(m, bot('Enviar', di, 'f0'))); return T;
    },
    carrera: () => [titulo('Carreras'), el('p', '', carreras.on ? 'Estás corriendo ahora mismo.' : 'Ve a la salida con un coche y párate en el aro naranja. Para correr con amigos, entra en Amigos.'), ...CIRCUITOS.map((c) => linea(c.n, [`Sale de ${c.desde ? nombreSitio(c.desde) : 'Dámaso'}`, euros(c.premio), carreras.hechas[c.id] ? `mejor ${carreras.hechas[c.id].toFixed(1)} s` : ''].filter(Boolean).join(' · '), bot('Ir', () => { const b = carreras.base(c.desde ?? 'damaso'); if (b) { g.routeTo(b); cierra(); } })))],
    garaje() {
      const L = Object.entries(g.S.cars || {}), T = [titulo('Garaje')], mk = window.__next?.mecanico, cm = mk?.on && mk.cerca(60); if (cm) T.push(linea('Grúa y mecánico', cm.burnt ? 'Siniestro total' : `Coche al ${Math.max(0, Math.round(cm.hp))} %`, bot(cm.hp < 99 && !cm.burnt ? `${mk.presupuesto(cm.hp, true)} €` : 'Está bien', () => { cierra(); mk.grua(); }))); if (!L.length) T.push(el('p', '', 'Todavía no tienes coches. Cómpralos en Talleres Pasa y Monta: hay desde utilitarios hasta la Pléyade STR y el Pádel GTR.'));
      for (const [id, c] of L) { const m = c.mods?.nx, v = g.cars.find((o) => o.ownId === id), tr = bot('Traer', () => { if (g.player.car || g.S.inside) return g.hint('Bájate del coche y sal a la calle para pedir otro', 2.6); const p = g.player, s = g.nearSeg(p.x, p.z, 60, (q) => q.drive); if (!s) return g.hint('Aquí no llega la grúa: acércate a una calle', 2.6); g.spawnOwned(id, p.x, p.z); g.hint((c.n ?? 'Tu coche') + ' está en la calle, aquí al lado', 2.6); cierra(); }); const K = window.__next?.coche, [txt, B] = K ? K.linea(id) : ['', []], enG = !K || K.est.L[id]?.st === 'g'; T.push(linea(c.n ?? id, [m ? 'Preparado' : 'De serie', txt || (v ? `a ${Math.round(Math.hypot(v.x - g.player.x, v.z - g.player.z))} m` : 'Guardado')].join(' · '), ...(enG ? [tr] : []))); if (B.length) T.push(fila(...B.map(([n, f, si]) => bot(n, () => { f(); if (si) cierra(); else pinta(); }, si ? 'si' : '')))); } return T;
    },
    casas: () => [titulo('Casas'), el('p', '', 'Compra un terreno, levanta la casa y ponle piscina, huerto, música o cochera.'), ...PARCELAS.map((p) => linea(p.n, finca.resumen(p), bot('Ir', () => { finca.ve(p); cierra(); })))],
    juegos() {
      const G = window.__next.grupo, ps = window.__next?.pase, nx = prog.nx(), co = nx.coop, r = nx.grupo ?? {}, un = (k, v) => String(v).replace('.', ',') + ' ' + (EXPRES[k] ?? G.JUEGOS[k]).un, con = salas.estado === 'dentro' && salas.gente.length > 1; const hoy = window.__next.retos.hoy, sigS = siguienteSkin(nx), sigD = siguienteDeco(co.pts), rg = ps?.rango, pend = ps?.pendientes() ?? 0;
      return [
        titulo('Jugar'),
        el('h3', '', `Temporada Ismajaki.com · ${co.pts} fichas`),
        linea(`Pase Nv ${ps?.nivel ?? 1} · ${rg ? rg.n : 'Bronce'} (${ps?.est().c.elo ?? 1000})`, `Racha ×${co.racha}${co.racha ? ` (+${Math.round((bonoRacha(co.racha) - 1) * 100)} %)` : ''} · ${co.partidas} partidas`, bot(pend ? `Pase (${pend})` : 'Pase', () => { cierra(); ps?.abre(); }, 'si')),
        ...(sigS ? [linea(`Siguiente skin: ${sigS[1]}`, sigS[3].pase ? `Pase Nv ${sigS[3].pase} · ${euros(sigS[3].euros)}` : `Faltan ${Math.max(0, sigS[3].fichas - co.pts)} fichas o ${euros(sigS[3].euros)}`, bot('Skins', () => { cierra(); window.__next.personaje.abre(); }))] : []),
        ...(sigD ? [linea(`Siguiente decoración VIP: ${sigD[1][0]}`, `Faltan ${Math.max(0, sigD[1][8] - co.pts)} fichas · ponla en Casas o Solares`, bot('Casas', () => g.phoneApp('nx-casas')))] : []),
        el('h3', '', 'Duelos competitivos rápidos (2-3 amigos o solo)'),
        ...Object.entries(EXPRES).map(([id, q]) => linea(q.n, q.txt + (r[id] ? ` Récord: ${un(id, r[id])}.` : ''), ...(con ? [bot('Con la sala', async () => { if (await salas.propone(q.base, id)) cierra(); }, 'si')] : []), bot('Solo', () => { cierra(); G.empieza(q.base, { modo: id }); }, con ? '' : 'si'))),
        el('h3', '', `Retos de hoy${hoy.racha ? ` · racha ${hoy.racha}` : ''}`),
        ...hoy.L.map((q) => linea(q.t, q.h >= q.v ? 'Hecho' : `${q.h} de ${q.v} · 1.200 €`)),
        el('h3', '', 'Juegos clásicos'),
        el('p', '', con ? `Estás con ${salas.gente.length - 1} más en la sala: «Con la sala» avisa a todos y empieza en 12 segundos.` : 'Todo vale para jugar solo y seguir subiendo el Pase, tu rango, skins y decoración VIP.'),
        ...(con ? [linea('Noche de juegos', 'Pruebas seguidas con todos, puntos que se suman y podio en el ruedo.', bot('Tres pruebas', async () => { if (await window.__next.noche.empieza(3)) cierra(); }), bot('Cinco pruebas', async () => { if (await window.__next.noche.empieza(5)) cierra(); }, 'si'))] : []),
        ...Object.entries(G.JUEGOS).map(([k, q]) => linea(q.n, q.txt + (r[k] ? ` Récord: ${un(k, r[k])}.` : ''), ...(con ? [bot(k === 'batalla' ? 'Todos a una' : 'Con la sala', async () => { if (await salas.propone(k, k)) cierra(); }, 'si'), ...(k === 'batalla' ? [bot('Todos contra todos', async () => { if (await salas.propone(k, 'todos')) cierra(); })] : [])] : []), bot('Solo', () => { cierra(); G.empieza(k); }, con ? '' : 'si'))),
        linea('Pescar a tu aire', 'Donde haya agua, sin reloj', bot(window.__next.caza.pesca ? 'Guardar la caña' : 'Sacar la caña', () => { cierra(); window.__next.caza.echa(); })),
        linea('Elegir personaje', 'Skins gratis, por fichas y edición ismajaki.com', bot('Cambiar', () => { cierra(); window.__next.personaje.abre(); })),
      ];
    },
    sitios() { const L = window.__next.comercio.sitios(); return [titulo('Sitios'), el('p', '', 'Dónde ir. Pulsa y te marca el camino.'), ...L.flatMap(({ n, L: q }) => q.length ? [el('h3', '', n), ...q.slice(0, 8).map((s) => linea(s.n, `${s.d < 1000 ? Math.round(s.d) + ' m' : (s.d / 1000).toFixed(1).replace('.', ',') + ' km'}${s.f ? ` · ${s.f.oferta || s.f.lema} · Publicidad` : ''}`, bot('Ir', () => { cierra(); g.routeTo(g.POI[s.id].rp ?? g.POI[s.id]); }), ...(s.f?.web ? [bot('Web', () => window.open(s.f.web, '_blank', 'noopener'))] : [])))] : [])]; },
    obras() {
      const R = window.__next.promotor, L = R.SOLARES.map((s) => { const f = R.de(s.id), m = R.mercado(s.id, g.S.dayN); return linea(s.n, f.mio ? `Tuyo · ${f.pl.length} plantas` : `${f.quemado ? 'Quemado y barato' : s.monte ? 'Monte con pinos' : 'Libre'} · barrio ${m > 1.18 ? 'caro' : m < .86 ? 'barato' : 'normal'}`, bot('Ir', () => { cierra(); g.routeTo(g.POI['solar_' + s.id]); })); }); return [titulo('Solares'), el('p', '', 'Compra cuando el barrio esté barato, levanta plantas con la grúa, alquila y vende cuando suba.'), ...L];
    },
    reparto: () => { const gu = window.__next.guia, L = [['reparto', 'Reparto a domicilio', 'Kebabs, paquetes o vino. Propina por llegar pronto'], ['banda', 'Recado de la banda', 'Recoger, huir y entregar'], ['taxi', 'Taxi pirata', 'Hay un pasajero esperando'], ['contra', 'Contrarreloj', 'Puntos por el pueblo'], ['cebo', 'Hacer de cebo', 'Que te siga la Guardia Civil']]; return [titulo('Repartos'), el('p', '', 'Trabaja cuando quieras, estés donde estés.'), ...L.map(([k, n, d]) => linea(n, d, bot('Empezar', () => { cierra(); gu.trabaja(k); }, 'si')))]; },
    encargos() {
      const cr = window.__next?.cronica; if (!cr?.on) return [titulo('Encargos'), el('p', '', 'Con el mapa corto no hay encargos. Quita «comarca=0» de la dirección.')]; const r = cr.rol, T = [titulo('Encargos')]; T.push(el('p', '', r ? `Tu papel es ${cr.ROLES[r][0].toLowerCase()}. ${cr.ROLES[r][1]}.` : 'Cada uno en la banda hace lo suyo. Elige tu papel: da igual cuál, se puede cambiar.')); if (r) T.push(bot('Pedir un encargo', () => { cierra(); cr.encargo(); }, 'si'));
      T.push(el('h3', '', 'Papeles')); for (const [k, [n, d]] of Object.entries(cr.ROLES)) { const b = bot(r === k ? 'Eres tú' : 'Elegir', () => { cr.elige(k); pinta(); }, r === k ? 'si' : ''); b.setAttribute('aria-pressed', r === k); T.push(linea(n, d, b)); }
      T.push(el('h3', '', 'Helicóptero')); const pz = prog.nx().piezas ?? {}; for (const [k, [n, d]] of Object.entries(cr.PIEZAS)) T.push(linea(n, pz[k] ? 'Conseguida' : d)); return T;
    },
    trucos() {
      const t = window.__next?.trucos, T = [titulo('Trucos'), el('p', '', 'Para hacer el cafre. Con teclado también valen escribiendo la palabra en mitad del juego.')]; for (const [k, [n, d, , activo]] of Object.entries(t.L)) T.push(linea(n, [d, k].filter(Boolean).join(' · '), bot(activo ? activo() ? 'Quitar' : 'Poner' : 'Usar', () => { if (!activo) cierra(); t.haz(k); if (activo) pinta(); })));
      T.push(el('h3', '', 'Ir de golpe a…')); for (const id of t.VIAJES) if (g.POI[id]) T.push(linea(g.POI[id].name, '', bot('Ir', () => { cierra(); t.va(id); }))); return T;
    },
    musica: () => [titulo('Música'), el('p', '', finca.suena ? 'Está sonando.' : 'Ponte los auriculares y escucha lo que quieras mientras andas. En el coche manda la radio.'), bot(finca.suena ? 'Cambiar la música' : 'Elegir música', () => { cierra(); finca.cascos(); }, 'si'), ...(finca.suena ? [bot('Apagar', () => { finca.calla(); pinta(); })] : []), bot('Añadir mis canciones', () => g.phoneApp('radio'))],
    aspecto() {
      const m = prog.nx().movil, rej2 = (L, k, d) => { const r = el('div', 'mu'); for (const [id, [n, f]] of Object.entries(L)) { const b = bot(n, () => { m[k] = id; viste(); g.save(); pinta(); }); b.style.background = f; b.setAttribute('aria-pressed', (m[k] ?? d) === id); r.append(b); } return r; }; return [titulo('Aspecto'), el('h3', '', 'Fondo'), rej2(FONDOS, 'fondo', ''), el('h3', '', 'Funda'), rej2(FUNDAS, 'funda', 'negra')];
    },
  };
  const firma = () => M.app === 'sala' ? JSON.stringify([window.__next?.partida?.huella(), salas.codigo, salas.estado, salas.error, salas.codigo && salas.gente.map((p) => [p.id, p.e, p.coche]), salas.tabla?.()?.map((x) => [x.id, x.fin])]) : '';
  function charla() { const c = document.getElementById('nxCh'); if (!c) return; c.replaceChildren(...(salas.charla.length ? salas.charla.map((m) => { const d = el('div'); if (m.n) d.append(el('b', '', m.n + ' '), m.t); else d.append(el('i', '', m.t)); return d; }) : [el('i', '', 'Nadie ha escrito todavía.')])); c.scrollTop = c.scrollHeight; }
  function pinta() { if (!M.app) return; const y = V.scrollTop, E = [...V.querySelectorAll('input,select')].map((e) => [e.getAttribute('aria-label'), e.value, e === document.activeElement]); V.replaceChildren(...VISTAS[M.app]()); for (const [a, v, f] of E) { const e = [...V.querySelectorAll('input,select')].find((q) => q.getAttribute('aria-label') === a); if (e) { e.value = v; e.onchange?.(); if (f) e.focus(); } } charla(); V.scrollTop = y; pintado = firma(); }
  salas.alCambiar(() => { if (M.app !== 'sala' || !ph.classList.contains('on')) return; if (firma() !== pintado && document.activeElement?.tagName !== 'SELECT') pinta(); else charla(); });
  return Object.assign(M, {
    /** El juego cambia de aplicación: devuelve true si es una de las nuevas. */
    va(a) { if (!puesto) iconos(); viste(); nivel(); if (a === 'home') ahora(); const k = a.startsWith?.('nx-') ? a.slice(3) : ''; M.app = VISTAS[k] ? k : ''; V.style.display = M.app ? 'flex' : 'none'; if (!M.app) return false; for (const v of ph.querySelectorAll('.phv')) if (v !== V) v.style.display = 'none'; ph.classList.remove('live'); V.replaceChildren(); V.scrollTop = 0; pinta(); return true; },
    abre(k) { g.openPhone(); g.phoneApp('nx-' + k); }, viste, pinta,
    sigue(pa) { pa.alCambiar(() => { if (M.app === 'sala' && ph.classList.contains('on') && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName)) pinta(); }); },
    antes(dt) { if (!puesto && g.nube) { iconos(); viste(); } if ((lento -= dt) > 0) return; lento = 2; if (M.app === 'sala' && ph.classList.contains('on') && salas.codigo && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName)) pinta(); },
  });
}
