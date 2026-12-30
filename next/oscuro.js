// El lado oscuro: quien quiera dedicarse al mercado negro lo busca, lo encuentra y lo activa sabiendo lo que es. Quien no, ni se entera.
// El filtro está en limpio-previa.js; aquí va la puerta para entrar y salir, y lo que se guarda aparte mientras se juega en limpio.
const AVISO = 'Detrás de esta puerta el juego cambia: aparece contenido para mayores de 18 años que ahora no ves, con sus tratos y sus líos con la ley. Es ficción y no hace falta para nada: las misiones y los éxitos de siempre están fuera. Se queda activado solo en este aparato y lo quitas cuando quieras.';

/** Igli ya no va de juego: vive de ideas. */
const IGLI = ['Tengo una idea de negocio infalible. Bueno, infalible no, pero casi.', 'Alquilar sombrillas en la Corredera. Piénsalo. No, piénsalo bien.', 'Préstame veinte y te hago socio. De qué, ya lo vemos.', 'He pedido hora en La Caja para un préstamo. Me han dado una silla.', 'Mi primo vende agua del pantano embotellada. No la bebas, pero mira el margen.', 'Hoy empiezo a madrugar. Mañana, quiero decir.', 'Si pillas el solar del Rosario, me avisas y te pongo un cartel gratis.'];

/** ¿Es un objeto que en limpio no debe verse? */
export const esOscuro = (it, L) => !!it && (L.on !== false && it.k === 'droga' || L.sucio(it.n));
/** Pasa de la mochila al escondite lo que no toca (o al revés). Devuelve cuántas cosas distintas ha movido. */
export function mueve(de, a, vale) { let n = 0; for (const k of Object.keys(de)) if (de[k] > 0 && vale(k)) { a[k] = (a[k] || 0) + de[k]; delete de[k]; n++; } return n; }

export function creaOscuro(g, { prog, obrador }) {
  const L = window.__limpio, S = g.S; let t = 0;
  const cambia = (si) => { try { localStorage.setItem('vw_oscuro', si ? '1' : '0'); } catch { return g.hint('Este navegador no deja guardar ajustes', 2.5); } g.save(); g.closeDlg(); g.banner(si ? 'EL OTRO LADO' : 'TODO LIMPIO', 'Volviendo a entrar en el pueblo…', 3); setTimeout(() => location.reload(), 1600); };
  const oculto = (k) => esOscuro(g.ITEMS[k], L), noche = () => g.hora > 22 || g.hora < 6;
  function puerta() {
    if (!L?.on) return g.openDialog({ name: 'La puerta sin rótulo', text: 'Ya estás en este lado. ¿Quieres volver a jugar en limpio? Lo que lleves de aquí se te guarda por si vuelves.', opts: [['Volver al juego limpio', () => cambia(false)], ['Seguir como estoy', () => g.closeDlg()]] });
    if (!noche()) return g.openDialog({ name: 'La puerta sin rótulo', text: 'Llamas. Nadie contesta. Por la rendija no se ve luz; igual de noche hay alguien.', opts: [['Vale', () => g.closeDlg()]] });
    g.openDialog({ name: 'Una voz detrás de la puerta', text: AVISO, opts: [['Tengo 18 años o más y quiero entrar', () => cambia(true)], ['No es lo mío', () => g.closeDlg()]] });
  }
  /** Las misiones que van de eso no se ofrecen ni cuentan para el progreso; las tiendas no lo venden. Se hace con el pueblo ya montado. */
  let hecho = !L; function tapa() {
    hecho = true;
    const mal = (m) => m.side && (L.sucio(m.name) || L.sucio(m.offer) || (Array.isArray(m.steps) && m.steps.some((s) => L.sucio(s.txt)))), fuera = g.MISSIONS.filter(mal); L.fuera = new Set(fuera.map((m) => '★ Misión: ' + m.name)); for (const m of fuera) g.MISSIONS.splice(g.MISSIONS.indexOf(m), 1);
    for (const k in g.SHOPS) { const s = g.SHOPS[k]; if (s.items) s.items = s.items.filter((i) => !oculto(i)); }
    for (const d of g.DOORS) if (d.g && L.sucio(d.label)) d.g.visible = false;
    const ig = g.CHARS?.find((c) => c.id === 'igli'); if (ig) ig.lines = IGLI.slice();
  }
  return {
    get on() { return !L?.on; }, puerta, sale: () => cambia(false),
    pon(x, z, yaw) {
      obrador.pon({ id: 'puertaOscura', n: '', x, z, yaw, r: 2, lejos: 60, haz(k) { k.caja('', 0, 0, -1.6, 4.4, 2.6, 3.2, '#8d8374', { ry: 0 }); k.caja('', 0, 2.6, -1.6, 4.9, .16, 3.8, '#5a4a3f', { ch: false }); k.caja('', 0, 0, .02, 1.25, 2.2, .06, '#4a4038', { ch: false }); k.caja('', 0, 0, .06, 1, 2.05, .06, '#23272b', { ch: false }); k.caja('', 0, 1.6, .1, .32, .08, .04, '#0a0b0d', { ch: false }); k.caja('', 1.55, 1.3, .02, .5, .4, .05, '#1a1c1f', { ch: false }); k.caja('', -1.7, 0, .5, .55, .85, .55, '#5d6b4a', { ch: false }); } });
      g.DOORS.push({ x: x + Math.sin(yaw) * 1.1, z: z + Math.cos(yaw) * 1.1, r: 1.7, label: 'Llamar a una puerta sin rótulo', short: 'LLAMAR', act: puerta });
    },
    /** Cada dos segundos: lo que haya llegado a la mochila por otro lado (una partida vieja, un regalo) se guarda aparte; al activar, vuelve. */
    antes(dt) { if (!(dt > 0) || g.running === false) return; if (!hecho) tapa(); if ((t -= dt) > 0) return; t = 2; const n = prog.nx(); if (mueve(S.inv, n.aparte ??= {}, oculto) + (L?.on ? 0 : mueve(n.aparte, S.inv, (k) => !oculto(k)))) g.save(); },
  };
}
