// El camino: un hilo que une lo que ya se puede hacer. Recoges, fabricas algo mejor, y con eso llegas a un sitio al que antes no llegabas.
// Es una sugerencia, nunca una obligación: sale al preguntar «¿qué hacemos?» y cada paso da un premio. Lo que ya tengas hecho cuenta.
import { suma } from './fortin.js';
/** [clave, título corto, qué hay que hacer, ¿hecho? (con lo que hay guardado), premio €, sitio al que ir]. */
export const TRAMOS = [
  ['lena', 'Junta 30 de madera', 'Dale a los árboles hasta juntar 30 de madera', (e) => e.madera >= 30 || e.banco > 0, 200],
  ['banco', 'Pon un banco de trabajo', 'Abre Construir y pon un banco: cuesta 30 de madera', (e) => e.banco > 0, 300],
  ['pico', 'Fabrica un pico', 'En el banco. El hierro sale de las vetas, de coches quemados o de la chatarrería', (e) => e.pico > 0, 400],
  ['cantera', 'Pica en la cantera', 'Con pico, la cantera de Cadalso da piedra buena', (e) => e.lejos < 110 || e.pico > 1, 400, 'cantera'],
  ['casa', 'Levanta 8 piezas', 'Muros, suelo y techo: una base donde guardar lo tuyo', (e) => e.piezas >= 8, 600],
  ['cuesta', 'Sube una trialera', 'Con el 4x4 que hay abajo aparcado', (e) => e.trial > 0, 700, 'trialera'],
  ['tren', 'Viaja en el tren', 'Espéralo en el andén del Parque de la Estación', (e) => e.viajes > 0, 500, 'tren'],
  ['fondo', 'Saca un cofre del pantano', 'Bucea con el aire justo y vuelve a subir', (e) => e.hundidos > 0, 900, 'fondo'],
  ['pico2', 'Mejora el pico a nivel 2', 'Abre hierro y ladrillo: pasas donde antes no', (e) => e.pico > 1, 1000],
  ['cueva', 'Encuentra la cueva', 'La Encantada guarda cinco cosas debajo del pantano', (e) => e.cueva > 0, 1500, 'cueva'],
  ['pico3', 'Pico de nivel 3', 'El mejor. Necesitas antes el banco de armero', (e) => e.pico > 2, 2500],
];
/** Por dónde vas: el primer tramo sin hacer, o null si ya está todo. `H`: los que ya cobraste. */
export const sigue = (H) => TRAMOS.find(([k]) => !H[k]) ?? null;

export function creaCamino(g, op, { prog, comarca, guerrilla, sendas, tren, nado, cantera }) {
  const S = g.S, p = g.player, nx = () => prog.nx().cam ??= {}, n = (o) => Object.values(o ?? {}).filter(Boolean).length; let t = 6;
  const estado = () => { const N = prog.nx(), q = N.gue ?? {}; return { madera: q.mo?.madera || 0, lleva: suma(q.mo), banco: q.nb || 0, pico: q.h?.pico || 0, piezas: guerrilla.mias.reduce((a, b) => a + b.L.length, 0), trial: n(N.trial), viajes: N.tren?.v || 0, hundidos: n(N.hund), cueva: n(N.encantada), lejos: Math.hypot(p.x - cantera.x, p.z - cantera.z) }; };
  const SITIO = { cantera: () => cantera, trialera: () => [...sendas.trialeras].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0], tren: () => tren.para?.[0]?.p, fondo: () => nado.cerca(), cueva: () => { nado.monta(); return nado.cueva; } };
  const api = {
    estado, get hechos() { return TRAMOS.filter(([k]) => nx()[k]).length; }, total: TRAMOS.length,
    /** Lo que toca ahora: { n, txt, sitio } o null. */ get toca() { const q = comarca.on && sigue(nx()); return q ? { k: q[0], n: q[1], txt: q[2], sitio: () => { const s = q[5] && SITIO[q[5]](); return s && Number.isFinite(s.x) ? { x: s.x, z: s.z, n: q[1] } : null; } } : null; },
    antes(dt) {
      if (!(dt > 0) || (t -= dt) > 0) return; t = 2; if (!comarca.on || S.mission || S.inside || S.over > 0 || g.cine || document.body.classList.contains('nxCalma')) return;
      const q = sigue(nx()); if (!q || !q[3](estado())) return; nx()[q[0]] = 1; S.money += q[4]; g.updMoney(); prog.da(40, 'camino'); g.uiSnd('success'); const s = sigue(nx());
      g.banner(q[1].toUpperCase(), `+${q[4].toLocaleString('es-ES')} € · ${s ? 'Ahora: ' + s[1].toLowerCase() : 'Has hecho el camino entero'}`, 4.5); g.save(); t = 12;
    },
  };
  return api;
}
