// Los negocios y los sitios importantes no se pueden derribar: se sabotean. Cada uno tiene su cuadro de luz en la calle. Cierra unas horas,
// el dueño se entera y pone vigilancia, y también puedes arreglarlo. Solo negocios inventados del juego: con los de verdad del pueblo, nada.
/** [lugar del mapa, cómo se le llama, quién manda, lo que paga la competencia] */
export const NEGOCIOS = [['d_betsmv', 'La Caja', 'La directora', 300], ['d_dealer', 'Talleres Pasa y Monta', 'Pasa', 420], ['clandestino', 'La nave del Titi', 'El Titi', 650], ['chatarra', 'La chatarrería', 'El chatarrero', 380], ['airsoft', 'Airsoft El Polígono', 'El del airsoft', 360], ['pc_garaje', 'Garaje La Garnacha', 'La Garnacha', 400], ['pc_super', 'Súper La Garnacha', 'La Garnacha', 400], ['parkour', 'La Obra', 'El capataz', 520], ['cubil', 'El Cubil', 'Papi', 700]];
/** Sitios que no se caen aunque no tengan puerta en el juego. */
export const FIRMES = ['castillo', 'iglesia', 'ayto', 'toros', 'cristo', 'sangre', 'ecce', 'conchas', 'supeco', 'salud', 'gc', 'hogar', 'pabellon', 'ies', 'nueva', 'tours', 'jp2', 'restours', 'biblio', 'hacienda', 'monasterio', 'er_rosario', 'er_salud', 'damaso', 'gas_supeco', 'gas_repsol', 'pc_garaje', 'pc_coches', 'pc_casas', 'pc_super', 'clandestino', 'airsoft', 'cubil', 'rave', 'mecanico', 'd_betsmv'];
export const HORAS = 7;
/** Horas que le quedan cerrado, con el reloj del juego en horas seguidas. */
export const quedan = (q, ahora) => q?.h > ahora && q.h - ahora <= HORAS ? q.h - ahora : 0;

export function creaSabotaje(g, { prog, ley }) {
  const S = g.S, p = g.player, luz = new Map(); let listo = false, faena = null, guardias = [], tG = 0, tE = 0;
  const est = () => { const n = prog.nx(); return n.sab && typeof n.sab === 'object' ? n.sab : (n.sab = {}); }, ahora = () => (S.dayN || 0) * 24 + g.hora, cerrado = (id) => quedan(est()[id], ahora());
  function monta() {
    listo = true; for (const N of NEGOCIOS) {
      const [id, nom] = N, q = g.POI[id]; if (!q) continue; const a = q.rp ?? q, s = g.nearSeg(a.x, a.z, 60), x = s ? s.s.ax + s.s.dx * (s.t + 6) - s.s.dz * (s.s.w / 2 + 1) * lado(s, q) : a.x + 4, z = s ? s.s.az + s.s.dz * (s.t + 6) + s.s.dx * (s.s.w / 2 + 1) * lado(s, q) : a.z + 4;
      const T = window.THREE, c = new T.Mesh(new T.BoxGeometry(.7, 1.25, .34), new T.MeshLambertMaterial({ color: '#8d9490' })), y = g.hgt(x, z); c.position.set(x, y + .62, z); const f = new T.Mesh(new T.BoxGeometry(.16, .16, .02), new T.MeshBasicMaterial({ color: '#ffd23f' })); f.position.set(0, .2, .18); c.add(f); c.visible = false; g.scene.add(c); luz.set(id, { c, f, x, z });
      g.DOORS.push({ x, z, r: 2, get label() { return cerrado(id) ? `Cuadro de luz de ${nom} (averiado)` : `Cuadro de luz de ${nom}`; }, short: 'CUADRO', act: () => abre(N, x, z) });
    }
  }
  /** Las puertas del local dejan de atender mientras esté a oscuras. Se mira cada poco: algunas se crean más tarde. */
  function echa([id, nom, jefe]) {
    const q = g.POI[id]; if (q) for (const d of g.DOORS) if (d.act && !d.nxSab && d.short !== 'CUADRO' && Math.hypot(d.x - q.x, d.z - q.z) < 16) { d.nxSab = 1; const f = d.act; d.act = (...k) => cerrado(id) && !S.mission ? g.openDialog({ name: jefe, text: `Cerrado por avería. Han dejado ${nom} sin luz y no abrimos hasta dentro de ${Math.ceil(cerrado(id))} h.`, opts: [['Vaya', () => g.closeDlg()]] }) : f(...k); }
  }
  const lado = (s, q) => ((q.x - s.s.ax) * -s.s.dz + (q.z - s.s.az) * s.s.dx >= 0 ? 1 : -1);
  function abre([id, nom, jefe, eur], x, z) {
    const e = est()[id], k = cerrado(id), no = ['Dejarlo', () => g.closeDlg()]; if (k) return g.openDialog({ name: nom, text: `Está todo quemado. Volverá a abrir en ${Math.ceil(k)} h, o antes si alguien lo arregla.`, opts: [['Arreglarlo (60 €)', () => { if (S.money < 60) return g.hint('Hacen falta 60 €', 2); S.money -= 60; g.updMoney(); g.closeDlg(); p.g.userData.accion = { n: 'Interactuar', t: 0, v: 1 }; est()[id] = { h: 0, d: e.d, v: 0 }; ley.mueve(5); prog.da(25, 'reconstruir'); g.save(); g.hint(`${jefe}: «Te debo una. Y yo pago lo que debo»`, 3); }], no] });
    if (S.mission || S.wanted > 0) return g.hint('Ahora no es buen momento', 2); if (e?.d === S.dayN) return g.hint('Hoy ya no: lo están mirando', 2.2);
    g.openDialog({ name: nom, text: `El cuadro está a mano. La competencia pagaría ${eur} € por verlo un rato cerrado. Si te ve alguien, llamará.`, opts: [['Cortar la luz', () => { g.closeDlg(); if (e?.v > (S.dayN || 0) && !guardias.length) { guardias = g.spawnFoes(x, z, 2, 'Vigilante', undefined, 5); tG = 60; return g.hint(`${jefe} ha puesto vigilancia desde la última vez`, 2.8); } faena = { id, nom, eur, jefe, t: 4, x, z }; p.g.userData.accion = { n: 'Interactuar', bucle: true, t: 0, v: 1 }; g.hint('Cortando cables… No te muevas', 3.6); }], no] });
  }
  return {
    cerrado, est, /** ¿Esta casa no se puede tirar? */ firme: (b) => FIRMES.some((k) => { const q = g.POI[k]; return !!q && Math.abs((q.x - b.x) * b.c + (q.z - b.z) * b.s) < b.hw + 5 && Math.abs(-(q.x - b.x) * b.s + (q.z - b.z) * b.c) < b.hd + 5; }),
    antes(dt) {
      if (!(dt > 0)) return; if (!listo && g.running !== false && g.POI.chatarra) monta(); if ((tE -= dt) <= 0) { tE = 2; for (const N of NEGOCIOS) if (cerrado(N[0])) echa(N); } if (tG > 0 && (tG -= dt) <= 0) { g.clearEvtFoes(guardias); guardias = []; }
      for (const [id, q] of luz) { const v = Math.hypot(q.x - p.x, q.z - p.z) < 90; if (q.c.visible !== v) { q.c.visible = v; q.f.material.color.set(cerrado(id) ? '#2a2a2a' : '#ffd23f'); } }
      if (!faena) return; if (Math.hypot(p.x - faena.x, p.z - faena.z) > 2.6 || p.car || S.over > 0) { faena = null; p.g.userData.accion = null; return g.hint('Lo has dejado a medias', 2); } if ((faena.t -= dt) > 0) return;
      const f = faena; faena = null; p.g.userData.accion = null; est()[f.id] = { h: ahora() + HORAS, d: S.dayN, v: (S.dayN || 0) + 3 }; tE = 0; S.money += f.eur; g.updMoney(); luz.get(f.id).f.material.color.set('#2a2a2a'); g.puff(g.sparkMat, f.x, g.hgt(f.x, f.z) + .9, f.z, 8, { s0: .15, s1: .5, life: .6, spread: 1.4 }); g.uiSnd('crash'); g.banner(f.nom.toUpperCase() + ', A OSCURAS', `Cerrado ${HORAS} horas · +${f.eur} €`, 3); prog.da(35, 'sabotaje'); ley.mueve(-3); ley.delito(2); g.save();
    },
  };
}
