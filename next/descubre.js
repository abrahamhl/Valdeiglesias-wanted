// La campaña como hilo del juego: al terminar cada capítulo se presenta UNA cosa del mapa (un plano y una tarjeta), en vez de
// ofrecerlo todo a la vez. Aquí está también el ritmo al que se ofrecen encargos, llamadas y sucesos según lo que quede de historia.
/** Lo que se presenta tras cada capítulo, en orden: [sitio del mapa, título, frase, radio del plano, altura]. */
export const VITRINA = [
  ['mansion', 'La mansión', 'Tu casa: garaje, piscinas, armas y una cama donde dormir hasta mañana.', 70, 30],
  ['derrapes', 'Las Curvas', 'Concurso de derrapes. Ya tienes ruedas: a ver qué haces con ellas.', 60, 26],
  ['tiro', 'Campo de tiro', 'Dianas, récords y premios. Para que la próxima vez no gastes tantas balas.', 42, 18],
  ['parkour', 'La Obra', 'Una ruta de parkour hasta la punta de la grúa. Mira bien antes de saltar.', 55, 34],
  ['clandestino', 'La nave del Titi', 'Trucar un coche, venderlo o ponerle papeles. Sin preguntas.', 48, 20],
  ['skate', 'Skatepark San Martín', 'Rampas, raíles y un monopatín gratis.', 44, 18],
  ['costa', 'Costa de Madrid', 'Chalés, lanchas y cochazos aparcados en la puerta.', 90, 34],
  ['airsoft', 'Airsoft El Polígono', 'Rojos contra azules, por tu cuenta o con amigos.', 55, 24],
  ['colector', 'Las alcantarillas', 'Hay otro pueblo debajo del pueblo.', 36, 14],
  ['cima1', 'Los ocho riscos', 'Se sube escalando y se baja volando. Arriba hay un cofre.', 90, 45],
  ['coto', 'Coto de caza', 'Jabalíes, ciervos y una escopeta prestada.', 70, 28],
  ['lanzadera', 'La lanzadera', 'Un cohete, una rampa y tú encima. ¿Qué puede salir mal?', 60, 28],
  ['espacio', 'Estación espacial', 'Antenas gigantes y un cohete que despega de verdad.', 130, 55],
  ['ladera', 'Traje de alas', 'Desde Canto el Guarro hasta el pueblo, sin tocar el suelo.', 95, 45],
  ['buceo_muro', 'Buceo en el pantano', 'Con bombona, y con lo que haya allí abajo.', 60, 22],
  ['castillo', 'Castillo de la Coracera', 'Se puede entrar y subir. Ahora es un poco tuyo.', 62, 28],
];
/**
 * Cuánto se ofrece por la calle. curros: trabajillos a la vez · cerca: cuántos pegados a ti · llamada y suceso: [mínimo, añadido] en s
 * silba: descanso entre dos que te llaman a voces · tarjetas: ¿se pregunta por los sucesos?
 */
export function ritmoOfertas(cap, total, muchos) {
  if (muchos) return { curros: 6, cerca: 2, llamada: [75, 50], suceso: [320, 240], silba: 0, tarjetas: true };
  if (cap >= total) return { curros: 4, cerca: 1, llamada: [540, 300], suceso: [600, 420], silba: 150, tarjetas: true };
  return { curros: cap < 1 ? 0 : cap < 4 ? 1 : 2, cerca: 1, llamada: [720, 360], suceso: [780, 480], silba: 240, tarjetas: cap >= 2 };
}
/** Cuál toca enseñar: la del último capítulo hecho, solo una vez. Quien ya iba avanzado no ve de golpe las atrasadas. */
export const toca = (cap, visto, n = VITRINA.length) => cap > 0 && cap <= n && (visto ?? cap - 1) < cap ? cap - 1 : -1;

export function creaDescubre(g, { prog, ofrece, ve, libre, ruta }) {
  const S = g.S; let calma = 0, tC = 0;
  function pon(i) {
    const q = VITRINA[i], p = q && g.POI[q[0]]; if (!p) return false; const c = { x: p.x, z: p.z, y: g.hgt(p.x, p.z) + 4 }, a = i * 1.7;
    g.playCine([g.orbitShot(c, q[3], q[4], a, a + .75, 5.5, q[1], q[2])], () => {
      if (Math.hypot(p.x - g.player.x, p.z - g.player.z) < 150) return ruta(); // ya estás aquí: no hay adónde llevarte
      ofrece({ tipo: 'sitio', n: q[1], txt: q[2], si: 'Llévame', no: 'Luego', seg: 12, al: () => ve({ x: p.rp?.x ?? p.x, z: p.rp?.z ?? p.z, n: q[1] }), alNo: ruta });
    }); return true;
  }
  return {
    pon,
    antes(dt) {
      if ((tC += dt) < .5) return; const d = tC; tC = 0;
      if (S.mission || window.__next?.facil?.calma || S.inside || g.cine || S.over > 0 || S.wanted > 0 || g.player.ocupado || g.player.car?.aire || g.uiOpen() || !libre()) { calma = 0; return; }
      const n = prog.nx(), i = toca(S.chap || 0, n.vitrina); if (i < 0) return; if ((calma += d) < 5) return; calma = 0; n.vitrina = S.chap; g.save();
      if (!pon(i)) ruta();
    },
  };
}
