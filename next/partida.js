// Cómo quieres jugar, en tres botones y sin menús: solo, con amigos en vuestra propia partida o en el pueblo abierto. El mapa y tu
// progreso son los mismos en los tres; lo que cambia es a quién ves y quién te ve. Se elige en la portada y se cambia en el teléfono.
// La partida entre amigos es una sala (salas.js). Quien está en una lleva una marca en su ficha pública y los demás no lo pintan.
const CLAVE = 'vw_partida', D = globalThis.document;
export const MODOS = { solo: ['Solo', 'Nadie te ve y tú no ves a nadie.'], amigos: ['Con amigos', 'Vuestra propia partida: solo entra quien tenga el código.'], abierto: ['Pueblo abierto', 'Con todo el que esté jugando ahora.'] };
/** La marca de «estoy en una partida privada», al final de la ropa de la ficha: los juegos de antes no la miran. */
export const MARCA = '~';
export const privada = (l) => String(l ?? '').split('|')[4] === MARCA;
/** ¿Se pinta a este jugador? `mio`: va en mi sala. */
export const seVe = (modo, mio, l) => modo !== 'solo' && (mio || (modo === 'abierto' && !privada(l)));
/** Con qué modo se arranca. Un enlace con código manda sobre todo; quien ya jugaba conserva lo suyo. */
export const modoInicial = ({ guardado, enlace, sala, online }) => enlace ? 'amigos' : guardado in MODOS ? guardado : sala ? 'amigos' : online ? 'abierto' : 'solo';

export function creaPartida(g, { salas, comparte }) {
  const lee = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, enlace = new URLSearchParams(location.search).get('sala');
  let modo = modoInicial({ guardado: lee(CLAVE), enlace, sala: lee('vw_sala'), online: lee('vw_online') === '1' }), t = 0, firma = '', listo = false, avisar = null; const B = D.createElement('div'), st = D.createElement('style'), N = () => g.nube, dentro = () => !!N()?.rt;
  st.textContent = `.nxPa{width:100%;max-width:410px;box-sizing:border-box;margin-top:12px;color:#fff6f0;font:500 16px/1.35 "Barlow Condensed","Arial Narrow",sans-serif}.nxPa *{box-sizing:border-box}.nxPa .m{display:grid;grid-template-columns:repeat(3,1fr);gap:0;border:1px solid rgba(255,246,240,.4)}.nxPa button{min-height:48px;padding:0 10px;border:0;background:rgba(18,16,25,.5);color:inherit;font:700 18px/1.05 "Barlow Condensed","Arial Narrow",sans-serif;cursor:pointer;touch-action:manipulation}.nxPa .m button+button{border-left:1px solid rgba(255,246,240,.4)}.nxPa button[aria-pressed=true]{background:#fff6f0;color:#121019}.nxPa button:focus-visible,.nxPa input:focus-visible{outline:2px solid #ffd23f;outline-offset:2px}.nxPa p{margin:8px 0!important;font-size:16px!important}.nxPa .f{display:flex;gap:8px}.nxPa .f>*{flex:1;min-width:0}.nxPa .f+.f{margin-top:8px}.nxPa .f .en{flex:0 0 96px;border:1px solid rgba(255,246,240,.4)}.nxPa .si{background:#ffd23f;color:#121019}.nxPa input{height:48px;padding:0 12px;border:1px solid rgba(255,246,240,.4);background:rgba(18,16,25,.6);color:#fff;font:700 20px/1 "Barlow Condensed","Arial Narrow",sans-serif;text-transform:uppercase;letter-spacing:.08em}.nxPa input::placeholder{font-weight:500;font-size:18px;letter-spacing:0;text-transform:none;color:rgba(255,246,240,.7)}.nxPa .cod{font:800 34px/1 "Barlow Condensed","Arial Narrow",sans-serif;letter-spacing:.14em;align-self:center}.nxPa .err{color:#ffb3a1}`; D.head.append(st); B.className = 'nxPa';
  const el = (k, c, x) => { const e = D.createElement(k); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, bot = (x, f, c) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; }, fila = (...L) => { const f = el('div', 'f'); f.append(...L); return f; };
  const guarda = () => { try { localStorage.setItem(CLAVE, modo); } catch { /* modo privado */ } };
  /** Quita de la calle a quien ya no toca ver. Los que ahora sí, aparecen con su siguiente paso. */
  function limpia() { const O = g.ONL; if (!O) return; for (const id in O.others) if (!O.filtro(id, O.others[id].d?.l)) g.onlDrop?.(id); }
  function aplica() {
    const O = g.ONL; if (!O) return; O.filtro = (id, l) => seVe(modo, !!salas.codigo && salas.gente.some((q) => q.id === id), l); O.privada = () => modo === 'amigos'; O.rotulo = (n) => modo === 'amigos' ? (salas.codigo ? `${salas.codigo} · ${n + 1} dentro` : 'Partida sin abrir') : null;
    if (!dentro()) return; if (modo === 'solo') { if (salas.codigo) salas.sal(); if (O.on) g.onlSet(false); } else if (modo === 'abierto') { if (!O.on) g.onlSet(true); } limpia();
  }
  function pon(m) { if (!(m in MODOS)) return; modo = m; guarda(); aplica(); if (m !== 'solo' && !dentro()) salas.error = ''; pinta(true); }
  const crea = () => { modo = 'amigos'; guarda(); aplica(); salas.crea(); pinta(true); }, une = (c) => { modo = 'amigos'; guarda(); aplica(); salas.entra(c); pinta(true); };
  /** Los tres botones y lo que toque debajo. Vale para la portada y para el teléfono. */
  function mandos() {
    const m = el('div', 'm'); m.setAttribute('role', 'group'); m.setAttribute('aria-label', 'Cómo quieres jugar'); for (const k in MODOS) { const b = bot(MODOS[k][0], () => pon(k)); b.setAttribute('aria-pressed', String(k === modo)); m.append(b); } const L = [m, el('p', '', MODOS[modo][1])];
    if (modo === 'solo') return L; if (!dentro()) { L.push(bot('Entrar en mi cuenta', () => N()?.openAcc?.(), 'si'), el('p', '', 'Hace falta una cuenta del juego (nombre y contraseña) para que los demás sepan quién eres.')); return L; }
    if (modo === 'amigos') {
      if (salas.codigo) { const c = bot('Pasar el código', () => comparte(salas.codigo, c), 'si'); L.push(fila(el('div', 'cod', salas.codigo), c), el('p', '', salas.estado === 'dentro' ? (salas.gente.length > 1 ? `Dentro: ${salas.gente.map((q) => q.n).join(', ')}` : 'Partida abierta. Falta que entren los tuyos.') : salas.error ? '' : 'Abriendo la partida…'), bot('Cambiar de partida', () => { salas.sal(); pinta(true); })); }
      else { const i = el('input'); i.placeholder = 'Código'; i.maxLength = 9; i.autocomplete = 'off'; i.spellcheck = false; i.autocapitalize = 'characters'; i.setAttribute('aria-label', 'Código de la partida'); i.value = salas.pendiente ?? enlace ?? ''; i.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') une(i.value); }; i.setAttribute('placeholder', 'Código de un amigo'); L.push(fila(bot('Crear partida', crea, 'si')), fila(i, bot('Entrar', () => une(i.value), 'en'))); }
      if (salas.error) L.push(el('p', 'err', salas.error));
    }
    return L;
  }
  const huella = () => JSON.stringify([modo, dentro(), salas.codigo, salas.estado, salas.error, salas.codigo && salas.gente.map((q) => q.n)]);
  function pinta(ya) { const f = huella(); if (!ya && f === firma) return; firma = f; if (B.contains(D.activeElement) && D.activeElement.tagName === 'INPUT' && !ya) return; B.replaceChildren(...mandos()); avisar?.(); }
  D.getElementById('go')?.after(B); pinta(true);
  return {
    get modo() { return modo; }, pon, crea, une, mandos, huella, alCambiar(f) { avisar = f; },
    /** También en la portada: hay que poder entrar en la partida antes de pulsar JUGAR. */
    late(ms) {
      if ((t -= ms) > 0) return; t = 500; if (!g.nube || !g.ONL) return; if (!g.ONL.filtro) aplica();
      if (dentro() && !listo) { listo = true; aplica(); if (modo === 'amigos') salas.retoma(); } else if (!dentro()) listo = false;
      if (listo && !salas.codigo && modo !== 'amigos' && g.ONL.on !== (modo === 'abierto')) { modo = g.ONL.on ? 'abierto' : 'solo'; guarda(); aplica(); } // el botón de la cuenta también vale
      if (salas.codigo && modo === 'solo') { modo = 'amigos'; guarda(); aplica(); } pinta();
    },
  };
}
