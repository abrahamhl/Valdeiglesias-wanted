// Salir de la app sin perder nada: al abrir el menú de aplicaciones, llegar una llamada o bajar las notificaciones, se calla todo y se
// guarda; al volver, sigue donde estaba. Va antes que el juego porque tiene que ver nacer cada sonido (radio, bares, voces, el motor).
(() => {
  const sonando = new Set(), parados = new Set(), ctx = new Set(), oyen = [], P = HTMLMediaElement.prototype, play = P.play, por = new Set(); let fuera = false;
  P.play = function () { sonando.add(this); if (fuera) { parados.add(this); return Promise.resolve(); } return play.call(this); };
  for (const k of ['AudioContext', 'webkitAudioContext']) { const A = window[k]; if (!A) continue; const B = class extends A { constructor(...a) { super(...a); ctx.add(this); } resume() { return fuera ? Promise.resolve() : super.resume(); } }; window[k] = B; }
  function pon(si) {
    if (si === fuera) return; fuera = si; document.documentElement.classList.toggle('fuera', si);
    if (si) { for (const e of sonando) if (!e.paused) { parados.add(e); e.pause(); } for (const c of ctx) if (c.state === 'running') c.suspend().catch(() => { }); try { speechSynthesis.cancel(); } catch { /* sin voces */ } }
    else { for (const c of ctx) if (c.state !== 'closed') c.resume().catch(() => { }); for (const e of parados) if (e.src || e.srcObject) play.call(e).catch(() => { }); parados.clear(); }
    for (const f of oyen) try { f(si); } catch (e) { console.error(e); }
  }
  /** Por qué se está fuera: 'oculta' (otra app delante) o 'foco' (cortina de notificaciones, un aviso del sistema). Hasta que no se va el último motivo no se vuelve. */
  function motivo(k, si) { if (si) por.add(k); else por.delete(k); pon(por.size > 0); }
  document.addEventListener('visibilitychange', () => motivo('oculta', document.hidden)); addEventListener('pagehide', () => motivo('oculta', true)); addEventListener('pageshow', () => motivo('oculta', document.hidden));
  window.__ausente = { get fuera() { return fuera; }, motivo, oye(f) { oyen.push(f); } };
})();
