// Si el móvil le quita la gráfica al juego o lo cierra por falta de memoria mientras contestas un mensaje, se vuelve a entrar solo: mismo
// sitio, mismo coche, misma misión y misma sala. La portada solo sale si has salido tú o ha pasado un buen rato.
const CLAVE = 'vw_sigue', RATO = 20 * 60e3;
/** ¿Se puede retomar? La nota tiene que ser reciente y con un sitio de verdad; dos vueltas seguidas sin llegar a jugar es que algo va mal: portada. */
import { muda } from './ultimo.js';

export const retomable = (q, ya) => !!q && Number.isFinite(q.x) && Number.isFinite(q.z) && ya - q.t >= 0 && ya - q.t < RATO && !(q.veces >= 2);
export function creaSigue(g, op, { ultimo, flota, salas }) {
  const S = g.S, p = g.player, D = document, lee = () => { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; } }, pon = (q) => { try { if (q) localStorage.setItem(CLAVE, JSON.stringify(q)); else localStorage.removeItem(CLAVE); } catch { /* modo privado */ } };
  const jugando = () => D.getElementById('start')?.style.display === 'none'; let nota = lee(), t = 0, fase = 0, espera = 0, limpio = 0, perdida = 0, coche = null, tC = 0; if (!retomable(nota, Date.now())) { nota = null; pon(null); }
  const r2 = (v) => Math.round(v * 100) / 100;
  function apunta() {
    if (!jugando() || fase === 1) return; ultimo.apunta(); const c = p.car, s = S.nx?.sitio, sirve = c && !c.aire && !c.agua && !c.tren && !c.tanque && !c.bike && (c.nxF || c.nxQ) && !S.inside; if (!s && !sirve) return;
    const m = S.mission; pon({ t: Date.now(), x: sirve ? r2(c.x) : s.x, z: sirve ? r2(c.z) : s.z, yaw: r2(sirve ? c.yaw : s.yaw), hp: Math.max(15, Math.round(S.hp)), estrellas: S.wanted | 0, dia: S.dayN, coche: sirve ? { n: c.nxF?.n ?? c.nxQ[0], col: c.nxF?.look?.[1] ?? c.nxQ?.[1], hp: Math.round(c.hp), id: c.ownId || null } : null, mis: m && !m.race && m.id ? [m.id, S.step | 0] : null, veces: 0 });
  }
  function vuelve() { // ya estamos dentro: se rehace lo que había
    const q = { ...nota, ...muda(nota) }; nota = null; const o = { x: q.x, z: q.z, vx: 0, vz: 0 }; g.collideCircle(o, .5, 0); Object.assign(p, { x: o.x, z: o.z, y: g.hgt(o.x, o.z), vx: 0, vz: 0, vy: 0, yaw: q.yaw }); p.g.position.set(p.x, p.y, p.z); g.camS.yaw = q.yaw; S.hp = Math.min(100, q.hp || 100);
    coche = q.coche && { ...q }; ponCoche();
    if (q.estrellas) g.setWanted?.(q.estrellas); const m = q.mis && g.sigueMision?.(q.mis[0], q.mis[1]); setTimeout(() => g.hint(m ? 'Sigues donde estabas, con la misión en marcha' : 'Sigues donde estabas', 3.2), 900); if (salas.codigo) g.hint('Volviendo a la sala…', 2);
  }
  /** El modelo puede tardar en bajarse: se prueba hasta 20 s, si no te has ido andando. */
  function ponCoche() {
    const q = coche; if (!q || p.car || Math.hypot(p.x - q.x, p.z - q.z) > 12) { coche = null; return; } try { const c = flota.saca(q.coche.n, q.coche.col); if (c) { c.x = q.x; c.z = q.z; c.yaw = q.yaw; c.vx = c.vz = 0; c.hp = Math.max(20, q.coche.hp || 100); c.piso = undefined; if (q.coche.id) { c.ownId = q.coche.id; c.mods = S.cars[q.coche.id]?.mods; } g.placeCar(c); p.x = c.x; p.z = c.z; coche = null; } } catch (e) { coche = null; console.error(e); }
  }
  /** Sin gráfica no hay juego: se apunta todo y se vuelve a entrar. Con la app escondida se espera a que vuelvas. */
  function reentra() { if (limpio) return; limpio = 1; apunta(); g.save(); const q = lee(); if (q) pon({ ...q, t: Date.now(), veces: (veces || 0) + 1 }); location.reload(); }
  const veces = nota?.veces || 0, C = g.renderer.domElement; window.__sigue = reentra; // el juego lo llama en vez de recargar a secas
  C.addEventListener('webglcontextlost', () => { if (jugando()) { apunta(); g.save(); } perdida = performance.now(); }); C.addEventListener('webglcontextrestored', () => { if (!D.body.classList.contains('touch')) perdida = 0; }); // en el ordenador se recupera sola; en el móvil no hay copia y hay que volver a cargar
  setInterval(() => { if (perdida && !D.hidden && performance.now() - perdida > 4000) reentra(); }, 1000); // hay móviles que la quitan y no la devuelven
  window.__ausente?.oye((si) => { if (si) { if (jugando()) { apunta(); g.save(); } } else salas.despierta?.(); });
  return {
    apunta, reentra, /** Sin gráfica (o a punto de recargar) no se pinta nada: lo que ya se soltó de la memoria no se puede volver a subir. */ get parado() { return !!perdida || limpio === 1; }, get pendiente() { return !!nota; }, /** Sales tú: la próxima vez, portada. */ olvida() { limpio = 2; pon(null); },
    antes(dt) {
      if (nota && fase === 0) { const b = D.getElementById('go'); if (jugando()) { nota = null; return; } if (b && !b.disabled && b.textContent === 'JUGAR' && ++espera > 5) { fase = 1; pon({ ...nota, veces: veces + 1 }); b.click(); } return; }
      if (fase === 1) { if (jugando() && ++espera > 12) { fase = 2; vuelve(); } return; }
      if (coche && dt > 0 && (tC += dt) > 1) { espera++; tC = 0; if (espera > 40) coche = null; else ponCoche(); }
      if (!limpio && dt > 0 && (t -= dt) <= 0) { t = 3; apunta(); }
    },
  };
}
