// Vecinos con oficio, sitio y horario: los padres a la puerta del cole, los jubilados en la petanca, las cuadrillas en las obras, los bares
// llenos cuando abren y la calle vacía de madrugada. En cada puesto está siempre la misma persona, con su nombre, y se acuerda de ti (S.nx.gente).
const R = Math.random, W = globalThis;
const azar = (a) => a[R() * a.length | 0], hash = (s) => { let h = 7; for (const c of s) h = h * 31 + c.charCodeAt(0) | 0; return Math.abs(h); };
/** Cuánta gente hay en la calle a esta hora, de 0 a 1. Con siesta. */
export function gentio(h, finde = false) { const T = [[0, .16], [2, .08], [6, .08], [8, .5], [10, .72], [13, .85], [15, .42], [16.5, .4], [18, .85], [21, .9], [23, .42], [24, .16]]; let i = 0; while (i < T.length - 2 && h >= T[i + 1][0]) i++; const [a, x] = T[i], [b, y] = T[i + 1], v = x + (y - x) * Math.max(0, Math.min(1, (h - a) / (b - a))); return Math.min(1, finde && (h >= 21 || h < 3) ? v * 1.8 : v); }
/** Y cuántos coches: hora de entrar a trabajar, de comer y de volver. */
export function trafico(h) { const pico = (c, a) => Math.exp(-(((h - c) / a) ** 2)); return Math.min(1, .14 + .32 * (h > 7 && h < 22 ? 1 : 0) + .5 * pico(8.2, 1) + .35 * pico(14, 1.1) + .5 * pico(18.8, 1.6)); }
/** n: qué es · c: ropa [camiseta, pantalón, pelo] · g: gestos · f: lo que cuenta */
export const ROLES = {
  jubilado: { n: 'jubilado', c: ['#8d8674', '#4c4a45', '#d8d5cf'], g: ['Hablar', 'Brazos', 'No'], f: ['Aquí, vigilando que el pueblo no se mueva.', 'Esa curva la hicieron mal en el setenta y ocho. Se lo dije.', 'Mi nieto vive en Madrid. Dice que allí hay de todo. Menos sitio.'] },
  parroquiano: { n: 'del bar de siempre', c: ['#3a4a63', '#2b2f38', '#2b1d14'], g: ['Bebe', 'Hablar', 'Si'], f: ['Una y me voy. Llevo diciéndolo desde las doce.', 'Aquí se arregla el mundo cada tarde. Luego se vuelve a estropear.', '¿Tú de quién eres?'] },
  tendero: { n: 'de la tienda', c: ['#e9e6dd', '#2f3a33', '#3a2a1e'], g: ['Hablar', 'Telefono', 'Idle'], f: ['Si no compras, por lo menos saluda.', 'El camión viene los martes. O los miércoles. O no viene.', 'Con las grandes superficies no se puede. Con los vecinos, a veces.'] },
  padre: { n: 'esperando a la salida', c: ['#5f7f9e', '#39455a', '#3a2a1e'], g: ['Telefono', 'Hablar', 'Idle'], f: ['Sale a las dos. Son las dos y diez. Como siempre.', 'En el grupo de clase hay trescientos mensajes. Van de una chaqueta.', 'Conduce despacio por aquí, haz el favor.'] },
  obrero: { n: 'de la obra', c: ['#e0b01c', '#3b4657', '#2b1d14'], g: ['Interactuar', 'Hablar', 'Brazos'], f: ['Esto se acaba en marzo. No me preguntes de qué año.', 'El plano dice una cosa y el suelo dice otra.', 'Cuidado con la zanja. La hemos hecho nosotros.'] },
  sanitario: { n: 'del Centro de Salud', c: ['#dfeeee', '#6fa8a8', '#5a3a22'], g: ['Telefono', 'Hablar', 'Idle'], f: ['Cinco minutos de descanso. Me quedan dos.', 'Si vas a hacer una tontería, que sea de día.', 'Hoy ya he visto tres escayolas y ninguna excusa buena.'] },
  devoto: { n: 'de la parroquia', c: ['#3c3340', '#2a2a30', '#b9b4ad'], g: ['Hablar', 'Si', 'Idle'], f: ['El sermón, largo. La sombra, buena.', 'Las campanas van tres minutos adelantadas. Es por fe.', 'Pasa cuando quieras. No hace falta traer nada.'] },
  deportista: { n: 'de entrenar', c: ['#d8452f', '#17181c', '#2b1d14'], g: ['Brazos', 'Si', 'Hablar'], f: ['Hoy pierna. Mañana, no andar.', 'Corro para poder cenar.', '¿Te apuntas? Falta uno. Siempre falta uno.'] },
  noctambulo: { n: 'de fiesta', c: ['#1d1d24', '#22242c', '#111111'], g: ['Baile', 'Hablar', 'Bebe'], f: ['¡La última! Bueno, la penúltima.', 'He perdido a mis amigos. O ellos a mí.', 'Mañana trabajo. Hoy es mañana, ¿no?'] },
  mecanico: { n: 'del taller', c: ['#34506e', '#2a3a4c', '#1b130d'], g: ['Interactuar', 'Hablar', 'No'], f: ['Ese ruido no es normal. El tuyo tampoco.', 'Lo barato sale caro. Lo caro, también.', 'Tráemelo antes de que pite, no después.'] },
};
const NOMBRES = ['Paco', 'Charo', 'Manolo', 'Pili', 'Emilio', 'Rosa', 'Julián', 'Mercedes', 'Nacho', 'Bea', 'Tomás', 'Inés', 'Goyo', 'Puri', 'Santi', 'Lucía', 'Benito', 'Amparo', 'Quique', 'Sole', 'Fermín', 'Nuria', 'Ramón', 'Carmen'], ELLAS = /a$|Pili|Charo|Mercedes|Bea|Inés|Puri|Amparo|Sole|Carmen/;
/** Puestos fijos: [lugar, oficio, cuántos, horas [de, a], solo laborables] */
export const PUESTOS = [
  ['nueva', 'padre', 4, [8.4, 9.2], 1], ['nueva', 'padre', 5, [13.6, 14.6], 1], ['tours', 'padre', 4, [8.4, 9.2], 1], ['tours', 'padre', 4, [13.6, 14.6], 1], ['hogar', 'jubilado', 4, [10, 13.5]], ['hogar', 'jubilado', 3, [17, 20.5]], ['petanca', 'jubilado', 3, [17, 21]], ['corredera', 'jubilado', 3, [11, 14]], ['corredera', 'parroquiano', 3, [19, 23.5]], ['ayto', 'jubilado', 2, [9.5, 13]], ['ayto', 'tendero', 3, [9, 13.5], 1],
  ['iglesia', 'devoto', 4, [19, 20.6]], ['salud', 'sanitario', 2, [8, 21], 1], ['parkour', 'obrero', 4, [8, 14.2], 1], ['parkour', 'obrero', 3, [15.5, 18], 1], ['d_dealer', 'mecanico', 2, [9.5, 14], 1], ['d_dealer', 'mecanico', 2, [16.5, 20], 1], ['damaso', 'mecanico', 2, [10, 20]], ['chatarra', 'mecanico', 2, [9, 19]], ['deportes', 'deportista', 4, [18, 21.5]], ['pabellon', 'deportista', 3, [17, 21]], ['d_gym', 'deportista', 2, [8, 21]], ['skate', 'deportista', 3, [17, 22]], ['d_cueva', 'noctambulo', 4, [22, 27.5]], ['d_gorito', 'noctambulo', 4, [22.5, 28.5]], ['d_lillos', 'noctambulo', 4, [23.2, 29.5]], ['estacion', 'padre', 3, [17.5, 20.5]], ['bola', 'padre', 3, [17.5, 20.5]], ['costaneras', 'jubilado', 2, [10.5, 13]],
];
const BARES = ['ortiz', 'pl2', 'pl4', 'pl5', 'pl7', 'pl8', 'pl10', 'pl13', 'pl15', 'pl17', 'pl18', 'pl20', 'pl23', 'pl26', 'pl32', 'pl33', 'pl36', 'burger', 'kebab', 'pl12', 'pl24', 'pl31', 'pl34'], TIENDAS = ['estanco', 'farmacia', 'churreria', 'barberia', 'ayu', 'mercadona', 'dia', 'supeco', 'pl37', 'pl40', 'pl44', 'pl48', 'pl49', 'pl51', 'pl63', 'pl69', 'pl70'];
export const abierto = ([a, b], h) => h >= a && h < b || h + 24 < b;

export function creaVecindad(g, op, { ley }) {
  const S = g.S, p = g.player; let L = null, t = 0;
  const nx = () => { const n = S.nx ??= {}; if (!n.gente || typeof n.gente !== 'object') n.gente = {}; return n.gente; };
  /** Los puestos se colocan una vez, en la acera de delante de cada sitio, en corro o en fila. */
  function monta() {
    L = []; const pon = (id, x0, z0, rol, n, hora, lab) => {
      const q = g.nearSeg(x0, z0, 70, (s) => !!s.name && s.type !== 'trunk') ?? g.nearSeg(x0, z0, 70); if (!q) return; const s = q.s, cx = s.ax + s.dx * q.t, cz = s.az + s.dz * q.t, lado = (x0 - cx) * -s.dz + (z0 - cz) * s.dx >= 0 ? 1 : -1, o = (s.type === 'pedestrian' ? Math.max(1, s.w / 2 - 1.2) : s.w / 2 + .75) * lado, bx = cx - s.dz * o, bz = cz + s.dx * o, u0 = (hash(id + rol) % 5 - 2) * 1.1;
      for (let i = 0; i < n; i++) { const a = i * 6.283 / n, corro = n > 1, x = bx + s.dx * (u0 + (corro ? Math.cos(a) * .85 : 0)) - s.dz * (corro ? Math.sin(a) * .42 : 0), z = bz + s.dz * (u0 + (corro ? Math.cos(a) * .85 : 0)) + s.dx * (corro ? Math.sin(a) * .42 : 0), k = `${id}.${rol}.${i}`, h = hash(k); L.push({ k, id, x, z, s, t: q.t, yaw: corro ? Math.atan2(bx + s.dx * u0 - x, bz + s.dz * u0 - z) : Math.atan2(cx - x, cz - z), rol, hora, lab, n: NOMBRES[h % NOMBRES.length], h, de: null }); }
    };
    for (const [id, rol, n, h, lab] of PUESTOS) { const q = g.POI[id]; if (q) pon(id, q.rp?.x ?? q.x, q.rp?.z ?? q.z, rol, n, h, lab); }
    const D = new Map(g.DOORS.filter((d) => d.id && d.room === undefined).map((d) => [d.id, d])); for (const id of BARES) { const d = D.get(id); if (d) pon(id, d.x, d.z, 'parroquiano', 2 + hash(id) % 2, id); } for (const id of TIENDAS) { const d = D.get(id); if (d) pon(id, d.x, d.z, 'tendero', 1 + hash(id) % 2, id); }
  }
  const finde = () => g.dow() > 4, toca = (q) => typeof q.hora === 'string' ? (g.HOURS[q.hora] ? g.isOpen(q.hora) : abierto(q.rol === 'tendero' ? [9.5, 20.5] : [9, 24.5], g.hora)) : abierto(q.hora, g.hora) && !(q.lab && finde());
  const viste = (q) => { const r = ROLES[q.rol], m = ELLAS.test(q.n), piel = g.SKINS[q.h % g.SKINS.length]; return g.personMesh(r.c[0], piel, r.c[1], r.c[2], { mujer: m }); };
  /** Suelta a un vecino de su puesto: vuelve a andar por la acera desde donde está. */
  function suelta(o) { const q = o.nxQ; if (!q) return; q.de = null; o.nxQ = null; if (o.g.userData.accion?.puesto) o.g.userData.accion = null; const s = q.s; o.seg = s; o.fromA = true; o.t = Math.max(0, Math.min(s.len, (o.x - s.ax) * s.dx + (o.z - s.az) * s.dz)); o.side = (o.x - s.ax) * -s.dz + (o.z - s.az) * s.dx >= 0 ? 1 : -1; o.ox = o.oz = 0; }
  function busca() { // un puesto libre, abierto, cerca y fuera de la vista
    if (!L) monta(); const y = g.camS.yaw; let b = null, m = 1e9; for (const q of L) { if (q.de && (q.de.nxQ !== q || !g.peds.includes(q.de))) q.de = null; if (q.de || q.no > performance.now()) continue; const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz); if (d > 105 || d < 14 || d < 55 && (dx * Math.sin(y) + dz * Math.cos(y)) / d > .3 || d >= m || !toca(q)) continue; m = d; b = q; } return b;
  }
  return {
    get puestos() { if (!L) monta(); return L; }, suelta,
    /** Cuántos vecinos y cuántos coches caben ahora mismo, de 0 a 1. En el monte, casi nadie. */
    get gente() { return gentio(g.hora, finde()) * (ley.zonaDe(p.x, p.z) ? 1 : .22) * (S.rain ? .6 : 1); }, get coches() { return trafico(g.hora) * (ley.zonaDe(p.x, p.z) ? 1 : .45); },
    /** Un vecino nuevo: si hay un puesto con sitio, va allí con su ropa y su nombre. Si no, null. */
    nuevo() { const q = busca(); if (!q) return null; const o = { g: viste(q), x: q.x, z: q.z, ox: 0, oz: 0, yaw: q.yaw, st: 'walk', t: q.t, seg: q.s, fromA: true, side: 1, sp: 1.1 + R() * .4, ph: R() * 6, vx: 0, vz: 0, y: 0, vy: 0, tm: 0, hp: 30, nxQ: q }; q.de = o; o.g.position.set(o.x, g.hgt(o.x, o.z) + .08, o.z); g.scene.add(o.g); return o; },
    /** Lo llama el juego antes de mover a un vecino. true: está en su puesto y no hay que moverlo. */
    mueve(o, dt) {
      if (o.pelea) return pelea(o, dt); const q = o.nxQ; if (!q) return false; if (o.miedo > 0 || o.st !== 'walk' || !toca(q) && R() < dt * .2) { q.no = performance.now() + 60000; suelta(o); return false; }
      const d = Math.hypot(p.x - o.x, p.z - o.z), mira = o.mira > 0 || d < 4 && !p.car; if (o.mira > 0) o.mira -= dt; const a = mira ? Math.atan2(p.x - o.x, p.z - o.z) : q.yaw; o.yaw += Math.atan2(Math.sin(a - o.yaw), Math.cos(a - o.yaw)) * Math.min(1, dt * 4); o.x = q.x; o.z = q.z; o.ph += dt; g.animWalk(o.g, 0, 0); o.g.position.set(o.x, g.hgt(o.x, o.z) + (g.firme?.(o.x, o.z) || 0) + .06, o.z); o.g.rotation.y = o.yaw;
      if (!o.llama && (o.nxC = (o.nxC ?? R() * 3) - dt) <= 0) { o.nxC = 5 + R() * 7; const u = o.g.userData; if (!u.accion || u.accion.puesto) u.accion = { n: azar(ROLES[q.rol].g), bucle: true, t: 0, v: .85 + R() * .3, puesto: 1 }; } return true;
    },
    /** Un vecino que no se deja: se te encara y pelea hasta que uno de los dos se cansa. */
    planta(o) { if (o.nxQ) suelta(o); o.pelea = { cd: .5 + R() * .4, t: 14 }; o.miedo = o.mira = 0; o.hp = Math.max(o.hp, 55); },
    quien(o) { const q = o.nxQ, G = nx(), v = q ? G[q.k] || 0 : 0; return q && { k: q.k, n: q.n, rol: ROLES[q.rol].n, f: ROLES[q.rol].f, v, ella: ELLAS.test(q.n) }; },
    /** Se acuerda: de −5 (no te puede ver) a 5 (amigo). */
    trata(k, n) { const G = nx(); G[k] = Math.max(-5, Math.min(5, (G[k] || 0) + n)); const c = Object.keys(G); if (c.length > 80) delete G[c[0]]; g.save(); },
    antes(dt) { if (!(dt > 0) || (t -= dt) > 0) return; t = 1; if (S.inside) return; const m = Math.max(3, Math.round((op.recorta ? 24 : 46) * this.gente)); if (g.peds.length > m) for (const o of g.peds) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d < 60 || o.pelea || o.llama || o.st === 'down' && d < 90) continue; if (o.nxQ) { o.nxQ.de = null; o.nxQ = null; } g.scene.remove(o.g); g.peds.splice(g.peds.indexOf(o), 1); break; } },
  };
  function pelea(o, dt) {
    const k = o.pelea, dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); k.t -= dt; k.cd -= dt; if (o.st === 'down' || k.t <= 0 || d > 22 || p.car || S.over > 0 || S.inside) { o.pelea = null; if (o.st !== 'down') W.__next.accion.corre(o); return false; }
    o.yaw = Math.atan2(dx, dz); const anda = d > 1.35 && !(o.quieto > 0); if (o.quieto > 0) o.quieto -= dt; const v = anda ? 2.9 : 0; o.x += (Math.sin(o.yaw) * v + o.vx) * dt; o.z += (Math.cos(o.yaw) * v + o.vz) * dt; o.vx *= Math.exp(-7 * dt); o.vz *= Math.exp(-7 * dt); o.ph += v * dt * 3; g.animWalk(o.g, o.ph, v ? .6 : 0); o.g.position.set(o.x, g.hgt(o.x, o.z) + .08, o.z); o.g.rotation.y = o.yaw;
    if (!anda && !(o.quieto > 0) && k.cd <= 0 && W.__next.golpeo.turno()) { k.cd = 1 + R() * .8; W.__next.golpeo.pegan(o, 4 + R() * 4); } else if (!anda && !o.g.userData.accion) o.g.userData.accion = { n: 'Guardia', bucle: true, t: 0, v: 1 }; return true;
  }
}
