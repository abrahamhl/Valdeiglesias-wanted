// Consejos mientras juegas: uno cada vez, solo cuando viene a cuento, una sola vez por partida y nunca en mitad de algo.
// La lista es pura (se prueba sin navegador); de mirar cómo estás y de enseñarlos se ocupa creaConsejos.
/** [clave, cuándo (con lo que te pasa ahora), móvil, ordenador si cambia]. El orden es la prioridad. */
export const LISTA = [
  ['alto', (e) => e.estrellas > 0 && e.estrellas < 3, 'Con una o dos estrellas la policía quiere hablar. Párate y explícate, o piérdela de vista'],
  ['roto', (e) => e.coche && e.chapa < 45, 'Tu coche va tocado. Llévalo a un taller antes de que eche humo'],
  ['vida', (e) => !e.coche && e.vida < 40, 'Andas mal de vida. Come algo de la mochila o pásate por el centro de salud'],
  ['agua', (e) => e.nada, 'Bajo el agua el aire se gasta. En el fondo del pantano hay cofres, y una cueva'],
  ['figura', (e) => e.vuela, 'Con altura, toca FIGURA: el avión hace toneles y rizos. Cuanto mejor el motor, más aguanta', 'Con altura, pulsa R: el avión hace toneles y rizos. Cuanto mejor el motor, más aguanta'],
  ['rueda', (e) => e.coche && !e.vuela && e.rato > 150, 'Parado, pisa freno y gas a la vez: el coche hace rueda. Suelta el freno y sale disparado', 'Parado, pisa S y W a la vez: el coche hace rueda. Suelta la S y sale disparado'],
  ['monte', (e) => e.coche && e.monte && !e.todo, 'Por el monte un turismo se atasca en las piedras. El 4x4 sube por donde quiera'],
  ['tren', (e) => e.via < 45 && !e.coche, 'Por aquí pasa el tren. Llámalo desde el andén y sube; también caben coches en la plataforma'],
  ['cofre', (e) => e.cofre < 60, 'Ese haz de luz es un cofre. El color dice lo bueno que es: el naranja es lo mejor'],
  ['material', (e) => e.material > 30 && !e.obra, 'Ya tienes material para construir. Abre la mochila y levanta tu primera pared'],
  ['noche', (e) => e.noche > .6 && !e.coche, 'De noche hay menos testigos, pero los controles paran más coches'],
  ['dinero', (e) => e.dinero > 32000, 'Con ese dinero puedes comprar un negocio. Te paga todos los días'],
  ['movil', (e) => e.rato > 240, 'En el móvil tienes los mensajes, los encargos y a la gente que vas conociendo'],
  ['mapa', (e) => e.rato > 420, 'Toca dos veces el minimapa para abrir el mapa entero y marca adónde quieres ir', 'Pulsa M para abrir el mapa y marca adónde quieres ir'],
  ['banda', (e) => e.rato > 600 && e.amigos < 3, 'Cuantos más encargos hagas para alguien, antes te presenta al resto de la banda'],
  ['amigos', (e) => e.rato > 900, 'Este pueblo se puede compartir: llama a un amigo desde el móvil y entra en tu partida'],
];
/** El primero que toca y aún no se ha dicho, o null. */
export const elige = (e, dichos) => LISTA.find(([k, si]) => !dichos[k] && si(e)) ?? null;

export function creaConsejos(g, op, { prog, luces }) {
  const S = g.S, p = g.player, B = document.body, nx = () => prog.nx().dicho ??= {}, $ = (i) => document.getElementById(i); let t = 75, rato = 0;
  const tactil = () => B.classList.contains('touch'), ocupado = () => S.mission || S.inside || S.over > 0 || g.cine || p.ocupado || /menuopen|phoneon|nxCalma/.test(B.className) || $('nxPa')?.classList.contains('on') || $('nxQh')?.classList.contains('on') || +($('hint')?.style.opacity || 0) > 0;
  function estado() {
    const n = window.__next, c = p.car, C = n.comarca, L = n.botin.lista?.() ?? [], v = n.tren?.c; let d = 1e9; for (const q of L) d = Math.min(d, Math.hypot(q.x - p.x, q.z - p.z));
    return { estrellas: S.wanted | 0, coche: !!c, vuela: !!c?.aire, chapa: c ? c.hp : 100, vida: S.hp, nada: !!p.nada, todo: /lifted|titan|suvx/.test(c?.nxF?.n ?? ''), monte: !g.nearSeg(p.x, p.z, 40) && !C.pista?.(p.x, p.z), via: v ? Math.hypot(v.x - p.x, v.z - p.z) : 1e9, cofre: d, material: Object.values(prog.nx().gue?.mo ?? {}).reduce((a, b) => a + (+b || 0), 0), obra: !!prog.nx().gue?.nb, noche: luces.noche, dinero: S.money, rato, amigos: n.mensajes?.banda?.filter((q) => q.ya).length ?? 9 };
  }
  return {
    estado,
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; rato += dt; if ((t -= dt) > 0) return; t = 4; if (ocupado()) return;
      const q = elige(estado(), nx()); if (!q) { t = 15; return; } nx()[q[0]] = 1; t = 70; g.hint((!tactil() && q[3]) || q[2], 7);
    },
  };
}
