// «Lo que cuentan»: cuatro historias que llevan a los sitios que nadie encuentra solo (la cueva, los riscos, la cantera, el monte), y el primer
// día en el pueblo: un solar tuyo, material, casa, coche, taller y quedada. Todo se juega solo; con amigos, mejor.
import { Molde } from './molde.js';
import { PARCELAS } from './obra.js';
const T = globalThis.window?.THREE, R = Math.random;
/** [id, nombre, quién lo cuenta, lo que dice, sitio, premio] */
export const RUMORES = [
  ['aranas', 'Ocho patas', 'La Trini', 'Un pastor dejó un cofre en la cueva del Almodón y salió corriendo. Dice que las arañas de dentro son como perros. Como perros grandes.', 'maquis', 2400],
  ['carga', 'Lo que cayó del cielo', 'El Primo', 'Una avioneta iba tan cargada que soltó tres fardos encima del Risco del Resacón. Arriba siguen. Se sube con las manos.', 'cima2', 2000],
  ['tesoro', 'El oro del Suegro', 'El Nano', 'Mi abuelo enterró la caja de la boda por el monte para que no la viera su suegro. Se murió sin decir dónde. Sé por dónde empezar.', 'tesoro', 2600],
  ['pan', 'Pan de piedra', 'Bienve, el capataz', 'Quien quiera casa, que pique. En la cantera hay pico, dinamita y una excavadora con las llaves puestas.', 'cantera', 1200],
];
/** El primer día, en orden: [clave, qué hay que hacer, dónde, premio en €]. */
export const DIA = [
  ['solar', 'Ve a tu parcela: está al lado de casa, siguiendo el camino', 'Tu primera parcela', 0], ['piedra', 'Coge 60 de piedra del montón de al lado', 'El montón de piedra', 0], ['madera', 'Coge 40 de madera de la pila de troncos', 'La pila de troncos', 0],
  ['casa', 'Levanta la casa en tu parcela', 'Tu primera parcela', 500], ['coche', 'Súbete a uno de tus coches', 'Tu garaje', 300], ['taller', 'Cámbiale algo en la furgoneta naranja: color, llantas o motor', 'La furgoneta-taller', 400], ['arma', 'Abre la caja verde y monta tu primera arma', 'El banco de armero', 300], ['quedada', 'Queda con la gente en Canto el Guarro', 'Canto el Guarro', 1000],
];
export const PIDE = { piedra: 60, madera: 40 };
/** Por qué paso va. e: lo apuntado { solar, casa… }; v: lo que se ve en la partida. */
export function paso(e, v) { for (const [k] of DIA) if (!e[k] && !v[k]) return k; return null; }
/** Frío o caliente: de 0 (lejos) a 4 (encima). */
export const calor = (d) => d < 4 ? 4 : d < 14 ? 3 : d < 34 ? 2 : d < 80 ? 1 : 0;

export function creaRumores(g, op, { prog, guion: G, guia, finca, guerrilla, cantera, lugares }) {
  const S = g.S, p = g.player, OX = 6000, OZ = 4400, L = [], geos = {}, nx = () => { const n = prog.nx(); n.rum ??= {}; n.dia1 ??= {}; return n; };
  const di = (w, t, d = 3.2) => g.hint(`${w}: «${t}»`, d), paga = (id, extraTxt) => { const q = RUMORES.find((r) => r[0] === id); const n = nx(), ya = n.rum[id]; n.rum[id] = (ya || 0) + 1; prog.da(ya ? 60 : 180, 'rumor'); if (extraTxt) setTimeout(() => g.hint(extraTxt, 4), 3400); g.save(); return q; };

  // ---------- arañas ----------
  let ojos = null;
  function cuerpo() {
    if (geos.c) return; ojos = new T.MeshBasicMaterial({ color: '#ff3b1f' }); const m = new Molde(), PE = '#2a211c'; m.bola(0, .5, -.42, .42, '#241c18', .86, 14).bola(0, .74, -.5, .16, '#6d3a1d', .5, 10).bola(0, .44, .16, .26, PE, .8, 12); for (const s of [-1, 1]) { m.barra([s * .08, .4, .36], [s * .06, .18, .5], .045, '#0f0c0a', 6); m.barra([s * .16, .42, .32], [s * .24, .3, .62], .032, PE, 5); } for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .3; m.barra([Math.sin(a) * r, .55 + (i % 4) * .07, -.42 + Math.cos(a) * r], [Math.sin(a) * (r + .12), .66 + (i % 4) * .09, -.42 + Math.cos(a) * (r + .12)], .008, '#5a4636', 3); } geos.c = m.hecho();
    for (const k of [0, 1]) { const q = new Molde(); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { if ((i + (s > 0 ? 1 : 0)) % 2 !== k) continue; const a = -.75 + i * .5, dx = Math.cos(a) * s, dz = Math.sin(-a), A = [dx * .2, .44, .1 + dz * .16], B = [dx * .72, .92, .1 + dz * .72], C = [dx * 1.12, .42, .1 + dz * 1.12], D = [dx * 1.3, 0, .1 + dz * 1.32]; q.barra(A, B, .05, PE, 6).barra(B, C, .038, '#3a2c22', 6).barra(C, D, .024, '#171210', 5).bola(...B, .055, '#6d3a1d', 1, 6); } geos['p' + k] = q.hecho(); }
    const o = new Molde(); for (let i = 0; i < 6; i++) o.bola((i % 3 - 1) * .09, .5 + (i / 3 | 0) * .09, .37 - (i / 3 | 0) * .04, .03 + (i === 1 ? .015 : 0), '#ffffff', 1, 6); geos.o = o.hecho();
  }
  function arana(x, z, tam = 1, hp = 45, madre = false) {
    cuerpo(); const b = g.spawnFoes(x, z, 1, '', 'maquis', .1)[0]; g.scene.remove(b.g); const G1 = new T.Group(), I = new T.Group(), nada = () => new T.Object3D(); G1.userData = { arms: [nada(), nada()], legs: [nada(), nada()], nxP: true }; const M = [geos.c, geos.p0, geos.p1].map((q) => { const o = new T.Mesh(q, g.matCar); o.castShadow = true; o.userData.nxP = true; I.add(o); return o; }), e = new T.Mesh(geos.o, ojos); e.userData.nxP = true; I.add(e); I.scale.setScalar(tam); G1.add(I); G1.position.set(b.x, g.IY, b.z); g.scene.add(G1);
    Object.assign(b, { g: G1, hp, ara: I, M, tam, madre, armed: false, dropped: true, evt: true, st: 'fight', f: R() * 6, rot: null, cae: 1 }); L.push(b); return b;
  }
  const vivas = () => L.filter((b) => b.st !== 'down' && g.brawlers.includes(b));
  /** Bajan por su hilo, corren a tirones y mueren panza arriba con las patas encogidas. */
  function mueve(dt) {
    for (const b of L) {
      const I = b.ara, [, A, B] = b.M; if (b.st === 'down') { b.fin = Math.min(1, (b.fin || 0) + dt * 3.5); if (!b.chil) { b.chil = 1; g.beep(320, .3, 'sawtooth', .06); g.beep(1700, .12, 'square', .04); } I.rotation.set(0, 0, Math.PI * b.fin); I.position.y = .9 * b.tam * b.fin; A.scale.set(1 - .5 * b.fin, 1, 1 - .5 * b.fin); B.scale.copy(A.scale); continue; }
      if (b.cae > 0) { b.cae = Math.max(0, b.cae - dt * 1.1); I.position.y = b.cae * 4.6; } const d = Math.hypot(p.x - b.x, p.z - b.z), tir = Math.sin(b.f * .23) > -.35; b.f += dt * (d > 1.6 && tir ? 24 : 5); const v = Math.sin(b.f); A.rotation.set(0, v * .2, v * .05); B.rotation.set(0, -v * .2, -v * .05); A.position.y = Math.max(0, v) * .08; B.position.y = Math.max(0, -v) * .08;
      I.rotation.set(b.punchT > 0 ? -.55 : 0, 0, Math.sin(b.f * .5) * .04); if (d > 2 && d < 24 && tir && !b.cae) { b.x += Math.sin(b.yaw) * dt * (b.madre ? .8 : 2.1); b.z += Math.cos(b.yaw) * dt * (b.madre ? .8 : 2.1); }
    }
  }
  const oleada = (txt, F, dice) => { const echa = () => { for (const f of F) arana(OX + f[0], OZ + f[1], f[2] ?? .95 + R() * .3, f[3] ?? 45, f[4]); }; return G.haz(txt, () => { if (S.inside !== 'maquis') return; echa(); if (dice) di(...dice); }, (dt, st) => { if (S.inside !== 'maquis') return S.over > 0 ? 'fail' : false; if (!L.length) { echa(); return false; } const n = vivas().length; st.txt = `${txt} · ${n === 1 ? 'queda 1' : 'quedan ' + n}`; if (n) return false; g.clearEvtFoes(L); return true; }, 'Has salido corriendo. Normal'); };
  // ---------- cofre: un objeto que se abre ----------
  function cofre(x, y, z, room) { const m = new Molde(), o = new T.Group(); m.caja(0, 0, 0, 1, .5, .62, '#6b4524').caja(0, .5, 0, 1.04, .2, .66, '#4c2f18').caja(0, .3, .33, .16, .22, .04, '#d8a93a'); for (const s of [-1, 1]) m.caja(s * .36, 0, 0, .08, .72, .68, '#2c2a28'); const c = new T.Mesh(m.hecho(), g.matCar); c.castShadow = true; c.userData.nxP = true; o.add(c); o.position.set(x, y, z); o.userData.room = room; g.scene.add(o); return o; }
  let caja = null; const quita = () => { if (caja) g.scene.remove(caja); caja = null; };
  const coge = (txt, donde, alCoger) => G.haz(txt, (st) => { st.p = donde(); quita(); caja = cofre(st.p.x, st.p.y, st.p.z); if (!st.p.dentro) G.guia({ x: st.p.x, z: st.p.z }); }, (dt, st) => { if (Math.hypot(p.x - st.p.x, p.z - st.p.z) > 1.9 || Math.abs((st.p.dentro ? st.p.y : p.y) - st.p.y) > 2.5 || st.p.dentro && !S.inside) return false; quita(); g.uiSnd('success'); alCoger?.(); return G.fin(true); });

  // ---------- las cuatro historias ----------
  const lugar = (id) => id === 'cantera' ? cantera.sitio ?? { x: -325, z: 1548 } : id === 'tesoro' ? g.POI.castillo : g.POI[id];
  let oro = null; const escondite = () => { for (let i = 0; i < 60; i++) { const a = R() * 6.283, r = 160 + R() * 180, b = g.POI.cima1, x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r, o = { x, z }; g.collideCircle(o, 3, 0); if (Math.hypot(o.x - x, o.z - z) < .02 && !g.nearSeg(x, z, 14, (e) => e.drive) && Math.abs(g.hgt(x + 2, z) - g.hgt(x - 2, z)) < 1.6 && !window.__next.comarca.enLago?.(x, z)) return { x, z }; } return { x: g.POI.cima1.x + 60, z: g.POI.cima1.z + 60 }; };
  const PASOS = {
    aranas: () => [G.ve('maquis', 'Ve al Almodón y busca la boca de la cueva', { r: 16, charla: [['La Trini', 'La cueva está al pie de la pared de escalada, a la derecha.'], ['Tú', '¿Y lo de las arañas?'], ['La Trini', 'Exageraciones. Llévate algo contundente.']] }), G.haz('Entra en la cueva', () => { if (!Object.keys(S.weap).some((k) => k !== 'puno' && S.weap[k])) { S.weap.bate = true; g.updWeapHUD(); g.hint('Hay un bate apoyado en la entrada. Alguien también se lo pensó', 3); } }, () => S.inside === 'maquis'),
      oleada('Algo baja del techo', [[-3, -2], [3, -3], [0, -5]], ['Tú', 'No eran exageraciones.']), oleada('Vienen más', [[-7, 0], [7, 0], [-4, -5, 1.2, 60], [5, -5, 1.2, 60], [0, -6]]), oleada('La madre', [[0, -5, 2.5, op.directo ? 260 : 340, true], [-5, 1, .7, 25], [5, 1, .7, 25]], ['Tú', 'Señora, que ya me iba.']),
      coge('Coge el cofre del pastor', () => ({ x: OX - 1.5, y: g.IY + .02, z: OZ - 5.2, dentro: true }), () => { di('Tú', 'Una brújula, un queso petrificado y un fajo de billetes de los de antes.', 4); }), G.haz('Sal de la cueva', null, () => { if (S.inside) return false; paga('aranas', 'La pared de al lado se escala. Arriba hay 34 metros de vistas'); return true; })],
    carga: () => { const P1 = () => g.POI.cima2; return [G.ve('cima2', 'Ve al Risco del Resacón', { r: 24, charla: [['El Primo', 'Lo del avión no lo cuentes.'], ['Tú', '¿Qué hay en los fardos?'], ['El Primo', 'Herramienta. De la buena. ¿Qué va a haber?']] }),
      G.haz('Escala el risco: acércate a la roca y agárrate', () => g.hint(g.tactil && document.body.classList.contains('touch') ? 'Pega la nariz a la roca y toca ESCALAR' : 'Pega la nariz a la roca y pulsa E o haz clic', 5), () => p.y - g.hgt(P1().x + 11, P1().z + 11) > 12 && !p.ocupado && Math.hypot(p.x - P1().x, p.z - P1().z) < 9), coge('Recoge los fardos', () => ({ x: P1().x - 1, y: p.y, z: P1().z - 1 }), () => { guerrilla.coge({ hierro: 40, madera: 30 }, 'De los fardos'); di('Tú', 'Tres fardos de herramienta. Pues era verdad.', 3.4); }),
      G.haz('Baja del risco. Entero, a ser posible', () => g.hint('Salta y abre el ala delta o el paracaídas, o baja escalando', 4), () => p.y - g.hgt(p.x, p.z) < 1.5 && !p.ocupado && Math.hypot(p.x - P1().x, p.z - P1().z) > 9), G.ve('mecanico', 'Llévalo a El Chispas', { r: 16 }), G.haz('Hecho', () => paga('carga', 'Quedan siete riscos más, cada uno con su cofre'), () => true)]; },
    tesoro: () => [G.ve('castillo', 'Empieza en el castillo de la Coracera', { r: 26, charla: [['El Nano', 'Detrás de la puerta grande hay una marca. La hizo él, con una navaja.']] }), G.haz('Lee la marca', () => { oro = escondite(); G.guia({ x: g.POI.cima1.x, z: g.POI.cima1.z }); g.openDialog({ name: 'Una marca en la piedra', text: '«Desde la Muela Picada, donde no llega el camino. Si oyes el corazón, vas bien.» Cuanto más cerca, más deprisa pita.', opts: [['A la Muela', () => g.closeDlg()]] }); }, () => !g.uiOpen()),
      G.haz('Busca por el monte: cuanto más cerca, más pita', (st) => { oro ??= escondite(); st.t = 0; }, (dt, st) => { const d = Math.hypot(p.x - oro.x, p.z - oro.z), c = calor(d); st.txt = ['Helado. Acércate a la Muela Picada', 'Frío', 'Templado', '¡Caliente!', '¡Aquí! Cava'][c] + (c < 3 ? ` · ${Math.round(d / 10) * 10} m` : ''); if ((st.t -= dt) <= 0) { st.t = [2.6, 1.4, .8, .36, .16][c]; g.beep(420 + c * 170, .06, 'triangle', .1 + c * .03); } return c === 4 && !p.car; }),
      coge('Saca la caja', () => { const y = g.hgt(oro.x, oro.z); g.puff(g.smokeMat, oro.x, y + .3, oro.z, op.directo ? 3 : 8, { s0: .3, s1: 1.3, vy0: .6, vy1: 2, life: .9, spread: 2 }); return { x: oro.x + 1.4, y: y - .12, z: oro.z + 1.4 }; }, () => di('Tú', 'Dos alianzas, una foto y monedas. El suegro no llegó a enterarse.', 4)), G.haz('Hecho', () => { oro = null; paga('tesoro', 'La próxima vez estará en otro sitio'); }, () => true)],
    pan: () => [G.ve(() => lugar('cantera'), 'Ve a la cantera de Cadalso', { r: 26, charla: [['Bienve', 'Pico, dinamita o excavadora. Elige, que piedra sobra.']] }), G.haz('Tira seis bloques del frente', (st) => { st.n = cantera.B.filter((b) => b.vivo).length; if (st.n < 8) { cantera.llena?.(); st.n = cantera.B.filter((b) => b.vivo).length; } arsenalDinamita(); }, (dt, st) => { const v = cantera.B.filter((b) => b.vivo).length; st.n = Math.max(st.n, v); st.txt = `Tira seis bloques · ${Math.min(6, st.n - v)} de 6`; return st.n - v >= 6; }),
      G.haz('Recoge 100 de piedra pasando por encima', null, (dt, st) => { const n = guerrilla.junto().piedra || 0; st.txt = `Recoge piedra · ${Math.min(100, n)} de 100`; return n >= 100; }), G.haz('Hecho', () => { paga('pan', 'Con esa piedra ya puedes levantar un muro… o una casa entera'); guerrilla.coge({ madera: 40 }, 'De parte de Bienve'); }, () => true)],
  };
  const arsenalDinamita = () => { S.lanza ??= {}; if (!(S.lanza.dinamita > 0)) { cantera.dinamita(); } };
  function empieza(id) { const q = RUMORES.find((r) => r[0] === id); if (!q || S.inside) return false; if (S.mission) { g.hint('Termina antes lo que llevas entre manos', 2); return false; } g.clearEvtFoes(L); quita(); g.startMission2({ id: 'rum-' + id, hidden: 1, name: q[1], pay: nx().rum[id] ? Math.round(q[5] / 3) : q[5], steps: PASOS[id]() }); return true; }

  // ---------- el primer día ----------
  /** La parcela del primer día. Quien ya tenía el solar de la Estación a medias sigue con ese. */ const cual = () => { const F = prog.nx().fincas ?? {}; return F.solar && !F.primera && !nx().dia1.casa ? 'solar' : 'primera'; }, SOLAR = () => PARCELAS.find((q) => q.id === cual()), puerta = { x: 1e6, z: 1e6, r: 6, label: 'Levantar tu casa', short: 'CASA', act: () => levanta() }; g.DOORS.push(puerta);
  const cuenta = (k) => window.__next.logros?.est.c[k] || 0;
  const veo = () => { const f = prog.nx().fincas?.[cual()], m = guerrilla.junto(), c = f?.casa > 0; return { solar: !!f, piedra: c || (m.piedra || 0) >= PIDE.piedra, madera: c || (m.madera || 0) >= PIDE.madera, casa: c, coche: !!p.car?.ownId, arma: (window.__next.armeria?.hechas || 0) > 0, taller: cuenta('taller') > 0, quedada: cuenta('quedada') > 0 }; };
  let actual = null, tD = 0, tOf = 0; const visto = new Set();
  function adonde(k) { const s = SOLAR(); const e = window.__next.estreno, z = e ? { x: e.X, z: e.Z } : s; return { solar: s, casa: s, piedra: z, madera: z, coche: g.POI.mansion, taller: z, arma: z, quedada: null }[k]; }
  function lleva(k = actual) { if (!k) return; if (k === 'quedada') return lugares.queda('guarro'); const q = adonde(k); if (q) guia.ve({ x: q.rp?.x ?? q.x, z: q.rp?.z ?? q.z, n: DIA.find((d) => d[0] === k)[2] }); }
  function levanta() {
    const f = prog.nx().fincas?.[cual()]; if (!f || f.casa) return; const m = guerrilla.junto(); if ((m.piedra || 0) < PIDE.piedra || (m.madera || 0) < PIDE.madera) return g.openDialog({ name: 'Tu solar', text: `Para la casa hacen falta ${PIDE.piedra} de piedra y ${PIDE.madera} de madera. Llevas ${m.piedra || 0} y ${m.madera || 0}. Tienes un montón de piedra y una pila de troncos aquí al lado.`, opts: [['Vale', () => g.closeDlg()]] });
    if (!guerrilla.gasta({ ...PIDE })) return; f.casa = 1; f.suelo ||= 1; finca.rehace(cual()); g.uiSnd('success'); g.sacude(.3); const s = SOLAR(); for (let i = 0; i < 6; i++) g.puff(g.smokeMat, s.x + (R() - .5) * 8, g.hgt(s.x, s.z) + 1, s.z + (R() - .5) * 8, op.directo ? 1 : 4, { s0: .8, s1: 3, vy0: .5, vy1: 2, life: 1.4, spread: 3 }); g.banner('TU CASA, EN PIE', 'Entra, amuéblala y duerme. Es tuya', 4); g.save();
  }
  function hecho(k) { const q = DIA.find((d) => d[0] === k), n = nx(); n.dia1[k] = 1; if (q[3]) { S.money += q[3]; g.updMoney(); } prog.da(50, 'primer día'); const s = paso(n.dia1, veo()), i = DIA.findIndex((d) => d[0] === k) + 1; g.save(); if (!s) return g.banner('YA ERES DEL PUEBLO', 'Casa, coche y gente. Ahora, lo que tú quieras', 5); setTimeout(() => { if (!S.mission && !g.cine) g.hint(`Primer día, ${i} de ${DIA.length}${q[3] ? ` · +${q[3]} €` : ''}. Ahora: ${DIA.find((d) => d[0] === s)[1].toLowerCase()}`, 5); }, 2600); }
  function mira() {
    const n = nx(), v = veo(); /* quien ya tenía media vida hecha no empieza de cero */ if (!n.dia1.on) { n.dia1.on = 1; if ((S.chap || 0) > 2 || prog.nivel > 6) for (const [k] of DIA) n.dia1[k] = 1; } actual = null; for (const [k] of DIA) if (!n.dia1[k]) { actual = k; break; }
    if (actual === 'solar' && !n.dia1.di && !S.mission && !g.uiOpen() && !p.car && (tOf += .7) > 9) { n.dia1.di = 1; g.save(); guia.ofrece({ tipo: 'casa', n: 'Tienes una parcela', txt: 'Aquí al lado, con piedra, madera, un taller y un banco de armero. Ve cuando te apetezca: el pueblo es tuyo', si: 'Llévame', no: 'Luego', seg: 16, al: () => lleva() }); }
    const s = SOLAR(), d = Math.hypot(p.x - s.x, p.z - s.z), f = prog.nx().fincas?.[cual()]; if (!n.dia1.solar && !f && d < 26 && !S.inside && finca.listo) { prog.nx().fincas[cual()] = { casa: 0, suelo: 0, cosas: [] }; finca.rehace(cual()); g.uiSnd('success'); g.banner('ESTA PARCELA ES TUYA', 'Tu tía abuela lo dejó escrito. La casa la pones tú', 4); }
    const abre = f && !f.casa && !n.dia1.casa; puerta.x = abre ? s.x : 1e6; puerta.z = abre ? s.z : 1e6;
    for (const [k] of DIA) if (!n.dia1[k] && v[k]) { hecho(k); break; } // en el orden que sea
  }
  return {
    empieza, arana, paso: () => actual, lleva, levanta, veo, vivas, get L() { return L; }, get oro() { return oro; }, PASOS,
    /** Para la lista «¿Qué hago?» */
    filas() { const L1 = [], n = nx(); if (actual) { const i = DIA.findIndex((d) => d[0] === actual); L1.push([{ tipo: 'casa', n: `Tu primer día · ${i + 1} de ${DIA.length}`, txt: DIA[i][1] }, ['Llévame', () => lleva()]]); } for (const [id, nom, w, t] of RUMORES) { const q = lugar(id === 'pan' ? 'cantera' : id === 'aranas' ? 'maquis' : id === 'carga' ? 'cima2' : 'castillo'); L1.push([{ tipo: 'mision', n: nom, hecha: !!n.rum[id], txt: `${w}: «${t}»`, x: q?.x, z: q?.z }, [n.rum[id] ? 'Repetir' : 'Empezar', () => empieza(id)]]); } return L1; },
    /** Para las llamadas al móvil: algo que aún no hayas hecho. */
    llamada() { const n = nx(), q = RUMORES.filter(([id]) => !n.rum[id]); if (!q.length) return null; const [id, nom, w, t, , e] = g.pickM(q); return { n: 'Llama ' + w, txt: `«${t}» ${nom}.`, pay: e, si: 'Voy', al: () => empieza(id) }; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; if (L.length) { mueve(dt); if (!S.mission && !S.inside) g.clearEvtFoes(L); } if (caja && !S.mission) quita(); if ((tD -= dt) > 0) return; tD = .7; if (S.over > 0 || g.cine) return; mira();
      if (S.mission || S.inside || S.wanted || g.uiOpen() || p.car?.aire) return; for (const [id, nom, w, t] of RUMORES) { if (visto.has(id) || nx().rum[id]) continue; const q = lugar(id === 'pan' ? 'cantera' : id === 'aranas' ? 'maquis' : id === 'carga' ? 'cima2' : 'castillo'); if (!q || Math.hypot(q.x - p.x, q.z - p.z) > 55) continue; visto.add(id); guia.ofrece({ tipo: 'mision', n: nom, txt: `${w}: «${t}»`, si: 'Contad conmigo', no: 'Otro día', seg: 14, al: () => empieza(id) }); break; }
    },
  };
}
