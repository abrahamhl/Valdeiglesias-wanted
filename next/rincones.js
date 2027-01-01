// Los rincones del pueblo: ocho placitas con jardín, banco, farola, fuente, mural y olivo. Cualquiera las puede destrozar (a golpes, con el
// coche o con una explosión) y cualquiera las puede arreglar, cuidar y ampliar con el mismo material de construir. Los vecinos echan una
// mano a quien arregla y llaman a la Guardia Civil por quien rompe. En una sala el rincón es de todos. Todo en S.nx.rin.
import { claro } from './claro.js';
const R = Math.random;
/** [clave, nombre, lugar del mapa junto al que está] */
export const RINCONES = [['r0', 'Rincón de la Corredera', 'corredera'], ['r1', 'Rincón de la Iglesia', 'iglesia'], ['r2', 'Mirador del Castillo', 'castillo'], ['r3', 'Rincón de los Toros', 'toros'], ['r4', 'Rincón de la Dueña', 'duena'], ['r5', 'Jardín de la Estación', 'estacion'], ['r6', 'Rincón del Polideportivo', 'deportes'], ['r7', 'Jardín del Instituto', 'ies']];
/** [nombre, x, z, lo que cuesta subirlo un punto] en el orden en que se guardan. */
export const COSAS = [['las flores', -3.1, .4, { madera: 4 }], ['el banco', 2.7, -1.5, { madera: 8 }], ['la farola', -3.7, 2.7, { hierro: 5 }], ['la fuente', 0, .5, { piedra: 10 }], ['el mural', 0, -2.9, { piedra: 6 }], ['el olivo', 3.4, 2.1, { madera: 4 }]];
/** Ampliaciones: [nombre, coste]. La primera, una pérgola; la segunda, un quiosco con luces. */
export const OBRAS = [['una pérgola', { madera: 60, hierro: 10 }], ['un quiosco con guirnaldas', { madera: 70, piedra: 50, hierro: 25 }]];
const INICIO = ['1121120', '2212220', '1202110', '0111010', '2122120', '1011020', '1110110', '2110110'];
/** Seis cifras de 0 (roto) a 3 (cuidado) y una de 0 a 2 con las ampliaciones. Lo que no encaje, como al empezar. */
export const lee = (v, i = 0) => typeof v === 'string' && /^[0-3]{6}[0-2]$/.test(v) ? v : INICIO[i];
export const cambia = (v, i, n) => v.slice(0, i) + Math.max(0, Math.min(i === 6 ? 2 : 3, +v[i] + n)) + v.slice(i + 1);
/** Cómo está, de 0 a 100. */
export const estado = (v) => Math.round([...v.slice(0, 6)].reduce((a, c) => a + +c, 0) / 18 * 100);
export const palabra = (e) => e < 25 ? 'destrozado' : e < 55 ? 'dejado' : e < 85 ? 'bien' : 'de postal';
/** Lo que reparte cada día un rincón cuidado: a más ampliado, más gente se para. */
export const renta = (v) => estado(v) < 70 ? 0 : 40 + +v[6] * 45 + (estado(v) > 90 ? 20 : 0);
/** Una noche: lo cuidado se queda en bien; nunca baja de ahí solo. */
export const noche = (v) => [...v.slice(0, 6)].map((c) => c === '3' ? '2' : c).join('') + v[6];

export function creaRincones(g, op, { obrador, guerrilla, prog, ley, salas, conquista }) {
  /** En la calidad más baja, sin capas de luz aparte: cada capa es un dibujo más. */
  const poco = () => op.nivel === 'minimo';
  const S = g.S, p = g.player, E = {}, movil = op.recorta; let listo = -1, faena = null, t1 = 0, dia = -1, pT = 0, cuad = null, ev = null, tEv = 70, tVer = 0;
  const est = () => { const n = prog.nx(); return n.rin && typeof n.rin === 'object' ? n.rin : (n.rin = {}); }, enSala = () => salas.estado === 'dentro';
  const de = (i) => { const id = RINCONES[i][0], r = enSala() ? salas.rincones?.[id]?.v : null; return lee(r ?? est()[id], i); };
  function pon(i, v) { const id = RINCONES[i][0]; if (de(i) === v) return; est()[id] = v; if (enSala()) { const D = salas.rincones; if (D) D[id] = { ...D[id], v }; salas.rincon?.(id, v)?.catch?.(() => { }); } pinta(i); g.save(); }
  const euros = (n) => n.toLocaleString('es-ES') + ' €';

  // ---------- cómo se ve ----------
  const FLOR = ['#d8344f', '#f2c230', '#8d5fc4', '#ffffff', '#ef7fa4', '#e8792b'], PINTA = ['#ff3d7f', '#27c4ff', '#8dff3a', '#ffd21f', '#b46bff'];
  function haz(k, i) {
    const v = de(i), n = [...v].map(Number), m = k.mol(''), pi = k.mol('empedrado'), P = E[i]; pi.caja(0, -P.hondo, 0, 10, P.hondo, 7.6, '#b8ab98'); if (!k.solo) k.suelo(0, 0, 0, 10, 7.6); m.caja(0, 0, 3.75, 10, .1, .14, '#8d8374').caja(-4.95, 0, 0, .14, .1, 7.6, '#8d8374').caja(4.95, 0, 0, .14, .1, 7.6, '#8d8374');
    const az = (a) => { const q = Math.sin(a * 91.7 + i * 13.1) * 43758.5; return q - Math.floor(q); };
    { // flores
      const [, x, z] = COSAS[0]; m.caja(x, 0, z, 1.5, .34, 3.4, n[0] ? '#a29b8d' : '#7d776b').caja(x, .34, z, 1.24, .06, 3.14, '#4a3422'); const N = [4, 9, 18, 30][n[0]]; for (let j = 0; j < N; j++) { const a = x + (az(j) - .5) * 1.05, b = z + (az(j + 40) - .5) * 2.9, h = .14 + az(j + 80) * (n[0] > 1 ? .32 : .12); m.bola(a, .4, b, .1 + h * .28, n[0] > 1 ? '#4d8a3c' : '#7c7a45', 1.1, 5); if (n[0] > 1) m.bola(a, .46 + h, b, .075, FLOR[(j + i) % 6], 1, 5); } if (!n[0]) for (let j = 0; j < 5; j++) m.caja(x + (az(j + 5) - .5) * 2.4, .02, z + (az(j + 9) - .5) * 4, .3, .12, .2, '#7d776b', az(j) * 6); }
    { // banco: tablones sobre dos patas de piedra; roto, los tablones por el suelo
      const [, x, z] = COSAS[1], c = n[1] > 2 ? '#a5532f' : n[1] > 1 ? '#8f6434' : '#6f5a43'; for (const s of [-1, 1]) m.caja(x + s * .85, 0, z, .22, .42, .5, '#8e887c'); for (let j = 0; j < 3; j++) if (n[1] > 0 || j === 1) m.caja(x + (n[1] ? 0 : .3), n[1] ? .42 : .06, z - .17 + j * .17, 2.1, .06, .15, c, n[1] ? 0 : .5, 0, n[1] === 1 && j === 2 ? .16 : 0); for (let j = 0; j < 2; j++) if (n[1] > 1) m.caja(x, .62 + j * .2, z - .32, 2.1, .14, .05, c, 0, -.14); if (n[1] < 2) for (let j = 0; j < 3; j++) m.caja(x + (az(j + 3) - .5) * 2.4, .03, z + .6 + az(j) * .7, 1.1, .05, .14, '#6f5a43', az(j + 6) * 6); }
    { // farola
      const [, x, z] = COSAS[2], h = 3.5; m.tubo(x, 0, z, .24, .16, .4, '#22262a', 0, 0, 0, 10); if (n[2]) { m.tubo(x, .4, z, .075, .055, h - .4, '#22262a', 0, 0, n[2] === 1 ? .09 : 0, 8).tubo(x - (n[2] === 1 ? .3 : 0), h + .45, z, .3, .05, .25, '#22262a', 0, 0, 0, 6); const l = n[2] > 1 ? k.mol(poco() ? '' : 'luz') : m; l.tubo(x - (n[2] === 1 ? .3 : 0), h, z, .16, .25, .45, n[2] > 1 ? '#ffe6a8' : '#5a5a4e', 0, 0, 0, 6); if (n[2] > 1) if (!poco()) k.halo(x, .03, z, 3.4, '#ffcf8a'); } else m.barra([x + .2, .12, z], [x + 2.6, .1, z + 1.3], .07, '#22262a').caja(x + 2.8, 0, z + 1.4, .4, .3, .4, '#5a5a4e', .6); k.foco(x, h, z, 9, '#ffcf8a', 2.4); }
    { // fuente
      const [, x, z] = COSAS[3], c = n[3] ? '#c9bfae' : '#8d857a'; for (let j = 0; j < 12; j++) { const a = j / 12 * 6.283; if (!n[3] && j % 4 === 1) continue; m.caja(x + Math.sin(a) * 1.15, 0, z + Math.cos(a) * 1.15, .66, .5, .24, j % 2 ? c : '#b8ae9c', a); } m.tubo(x, 0, z, 1.08, 1.08, .06, '#57606a', 0, 0, 0, 14); if (n[3] > 1) k.mol('cristal').tubo(x, .3, z, 1.05, 1.05, .05, '#58b4d0', 0, 0, 0, 16); m.tubo(x, 0, z, .3, .2, n[3] ? 1.15 : .5, c, 0, 0, 0, 10); if (n[3]) m.tubo(x, 1.1, z, .2, .62, .2, c, 0, 0, 0, 12).bola(x, 1.5, z, .2, '#b8ae9c', 1.4, 8); if (n[3] > 1) for (let j = 0; j < 6; j++) { const a = j / 6 * 6.283, r = .62; k.mol('cristal').tubo(x + Math.sin(a) * r, .33, z + Math.cos(a) * r, .035, .02, .95, '#cdeefa', 0, 0, 0, 5); } if (n[3] < 2) for (let j = 0; j < 6; j++) m.caja(x + (az(j + 20) - .5) * 3.2, .01, z + (az(j + 30) - .5) * 3, .3, .16, .22, '#8d857a', az(j) * 6); if (!k.solo) k.tubo('', x, 0, z, 1.2, 1.2, .02, '#57606a', 8); }
    { // mural de azulejos: el castillo, las viñas y el pantano. Con pintadas encima cuando está mal
      const [, x, z] = COSAS[4], W = 6.2, H = 2.5; k.caja('', x, 0, z - .2, W + .3, H + .3, .3, '#d9cfbc'); const nx = movil ? 16 : 26, ny = movil ? 7 : 11, a = W / nx, b = H / ny; for (let u = 0; u < nx; u++) for (let w = 0; w < ny; w++) { const X = (u + .5) / nx, Y = (w + .5) / ny, r = az(u * 31 + w * 7); if (!n[4] && r > .5) continue; const mon = .42 + .16 * Math.sin(X * 7 + i), cas = Math.abs(X - .68) < .11 && Y < .78 && Y > .4 || Math.abs(X - .6) < .035 && Y < .92 && Y > .4 || Math.abs(X - .77) < .035 && Y < .86 && Y > .4; const c = cas ? ['#d9a45c', '#c98f45'][r > .5 ? 1 : 0] : Y > mon ? ((X - .2) ** 2 * 5 + (Y - .8) ** 2 < .012 ? '#ffd23f' : ['#7cc3e6', '#8fd0ec', '#6bb5dc'][r * 3 | 0]) : Y > mon - .16 ? ['#5d8a4a', '#4d7a3d'][r > .5 ? 1 : 0] : X < .4 && Y < .2 ? ['#2f8fb8', '#3aa0c8'][w % 2] : w % 2 ? '#7a3f63' : '#6f9a4c'; m.caja(x - W / 2 + a * (u + .5), .15 + b * w, z - .03, a * .94, b * .94, .05, c); }
      if (n[4] < 2) { const q = k.mol(''); for (let j = 0; j < (n[4] ? 9 : 17); j++) q.caja(x + (az(j + 50) - .5) * 5, .5 + az(j + 60) * 1.5, z + .015, .5 + az(j + 70) * .9, .13, .02, PINTA[j % 5], 0, 0, (az(j + 90) - .5) * 2.6); } }
    { // olivo
      const [, x, z] = COSAS[5]; m.tubo(x, 0, z, .75, .75, .2, '#a29b8d', 0, 0, 0, 10).tubo(x, .2, z, .62, .62, .03, '#4a3422', 0, 0, 0, 10); if (n[5]) { m.tubo(x, .15, z, .24, .15, 1.3, '#6b5a45', 0, .1, .08, 7).barra([x, 1.2, z], [x + .5, 1.9, z + .2], .1, '#6b5a45', 5).barra([x, 1.2, z], [x - .45, 2, z - .2], .1, '#6b5a45', 5); const N = [0, 4, 9, 13][n[5]]; for (let j = 0; j < N; j++) m.bola(x + (az(j + 2) - .5) * 1.9, 2 + az(j + 12) * .9, z + (az(j + 22) - .5) * 1.8, .38 + az(j) * .24, ['#6f8a5c', '#7f9a68', '#5f7a4e'][j % 3], .8, 6); } else m.tubo(x, .15, z, .24, .22, .3, '#c9a877', 0, 0, 0, 7).barra([x + .5, .2, z], [x + 1.9, .25, z + .8], .16, '#6b5a45', 6); if (!k.solo) k.tubo('', x, .1, z, .3, .3, 1.6, '#6b5a45', 6); }
    if (n[6] > 0) k.nuevo('per', () => { const [, x, z] = COSAS[1]; for (const a of [-1.4, 1.4]) for (const b of [-.9, 1.1]) k.tubo('', x + a, 0, z + b, .1, .09, 2.6, '#6b4a2c', 6); for (const b of [-.9, 1.1]) m.caja(x, 2.55, z + b, 3.4, .14, .12, '#5f4122'); for (let j = 0; j < 8; j++) m.caja(x - 1.5 + j * .43, 2.69, z + .1, .09, .13, 2.7, j % 2 ? '#8f6434' : '#a9793f'); for (let j = 0; j < 12; j++) m.bola(x - 1.4 + az(j) * 2.9, 2.86, z - 1 + az(j + 7) * 2.2, .26, j % 3 ? '#4d8a3c' : '#a34bd0', .5, 5); });
    if (n[6] > 1) k.nuevo('qui', () => { const x = -.6, z = 2.6; k.caja('', x, 0, z, 2, 1, .7, '#8f6434', { alto: 1 }); for (let j = 0; j < 8; j++) m.caja(x - .88 + j * .25, .05, z + .36, .2, .9, .03, j % 2 ? '#a9793f' : '#b98a4c'); m.caja(x, 1, z, 2.2, .07, .9, '#5f4122'); for (const s of [-1, 1]) m.tubo(x + s * 1, 1, z, .05, .05, 1.35, '#2a2d31', 0, 0, 0, 6); for (let j = 0; j < 8; j++) m.caja(x - 1.05 + j * .3, 2.35, z, .3, .06, 1.7, j % 2 ? '#f3ead8' : '#a3203a', 0, .14); for (let j = 0; j < 4; j++) m.tubo(x - .7 + j * .3, 1.07, z, .06, .05, .24, ['#8c1d3a', '#d8a91e', '#2f7d4a', '#f3f1ec'][j], 0, 0, 0, 7); for (const [a, b, c, d] of [[-4.6, 3.5, 4.6, 3.5], [-4.6, -2.6, -4.6, 3.5], [4.6, -2.6, 4.6, 3.5]]) for (let j = 0; j <= 9; j++) { const u = j / 9; k.mol(poco() ? '' : 'luz').bola(a + (c - a) * u, 3.1 - Math.sin(u * 3.14) * .5, b + (d - b) * u, .08, ['#ffd23f', '#ff6b4a', '#8dff9a', '#6bc7ff'][j % 4], 1, 5); } for (const [a, b] of [[-4.6, 3.5], [4.6, 3.5]]) m.tubo(a, 0, b, .06, .05, 3.2, '#2a2d31', 0, 0, 0, 6); });
  }
  function levanta(i) {
    const [id, n, poi] = RINCONES[i], q = g.POI[poi]; if (!q) return; const c = claro(g, q, { obrador, conquista }); if (!c) { E[i] = { no: true }; return; } E[i] = c;
    c.s = obrador.pon({ id: 'rin_' + id, n, x: c.x, z: c.z, y: c.y, yaw: c.yaw, r: 6, lejos: poco() ? 80 : movil ? 130 : 260, haz: (k) => haz(k, i) }); window.__next?.hierba?.limpia(); g.POI['rin_' + id] = { id: 'rin_' + id, name: n, x: c.x, z: c.z, kind: 'nx' }; const co = Math.cos(c.yaw), se = Math.sin(c.yaw);
    c.p = COSAS.map(([nom, x, z, coste], j) => { const o = { j, nom, coste, x: c.x + x * co + z * se, z: c.z - x * se + z * co }; const f = j === 4 ? 1.1 : 0; o.dx = o.x + f * se; o.dz = o.z + f * co; g.DOORS.push({ x: o.dx, z: o.dz, r: 1.75, get label() { const v = +de(i)[j]; return faena ? 'Trabajando…' : v < 2 ? `Arreglar ${nom} · ${guerrilla.texto(coste)}` : v < 3 ? `Cuidar ${nom}` : `${nom[0].toUpperCase() + nom.slice(1)}, de postal`; }, short: 'CUIDAR', act: () => cuida(i, j) }); return o; });
    const a = { x: c.x + 0 * co + 4.6 * se, z: c.z + 4.6 * co }; g.DOORS.push({ ...a, r: 1.9, get label() { return `${n}: ${palabra(estado(de(i)))}`; }, short: 'RINCÓN', act: () => tablon(i) });
  }
  const pinta = (i) => { const s = E[i]?.s; if (s?.hecho) obrador.repinta(s); };

  // ---------- cuidar ----------
  function cuida(i, j) {
    if (faena) return; const v = +de(i)[j]; if (v > 2) return g.hint('Así está perfecto', 1.8); if (ev?.i === i && ev.L.some((b) => b.st !== 'down')) return g.hint('Primero echa a esos de aquí', 2);
    const o = E[i].p[j]; if (v < 2 && !guerrilla.gasta(o.coste, null)) return g.openDialog({ name: RINCONES[i][1], text: `Para arreglar ${o.nom} hacen falta ${guerrilla.texto(o.coste)}. Se saca talando, picando, desguazando o comprándolo en la chatarrería. O pagas a la brigada.`, opts: [['Que lo arregle la brigada · 40 €', () => { if (S.money < 40) return g.hint('Hacen falta 40 €', 2); S.money -= 40; g.updMoney(); g.closeDlg(); empieza(i, j); }], ['Luego', () => g.closeDlg()]] }); empieza(i, j);
  }
  function empieza(i, j) { const o = E[i].p[j]; faena = { i, j, t: +de(i)[j] < 2 ? 2.4 : 1.7, x: p.x, z: p.z }; p.yaw = Math.atan2(o.x - p.x, o.z - p.z); p.g.userData.accion = { n: 'Interactuar', bucle: true, t: 0, v: 1.1 }; }
  function sube(i, j, yo) {
    const antes = estado(de(i)), v = cambia(de(i), j, 1), o = E[i].p[j]; pon(i, v); g.puff(g.sparkMat, o.x, E[i].y + 1, o.z, 5, { s0: .06, s1: .16, vy0: .6, vy1: 1.8, life: .7, spread: 1.6 }); const d = estado(v); if (!yo) return;
    g.uiSnd('success'); prog.da(8, 'rincón'); window.__next?.municipal?.cuido(); ley.mueve(1); if (antes < 85 && d >= 85) { const z = ley.zonaDe(E[i].x, E[i].z); if (z && ley.est.z[z[0]]) ley.est.z[z[0]] *= .5; S.money += 250; g.updMoney(); prog.da(70, 'rincón de postal'); ley.mueve(4); g.banner(RINCONES[i][1].toUpperCase(), 'De postal. Los vecinos han hecho bote: +250 €', 3.6); } else if (!cuad) cuadrilla(i);
  }
  /** Si te ven arreglando, se suman: dos vecinos que van haciendo lo que falta. */
  function cuadrilla(i) {
    if (ley.est.a < -20 || movil && g.peds.length > 14) return; const L = []; for (let n = 0; n < 2; n++) { const m = g.personMesh(g.pickM(g.SHIRTS), g.pickM(g.SKINS), g.pickM(g.PANTS), '#1d1613', { mujer: n === 1 }); g.scene.add(m); L.push({ m, j: -1, t: 0 }); } cuad = { i, L, t: 95 }; for (const o of L) coloca(o); g.hint('Dos vecinos se ponen a ayudarte', 2.6);
  }
  function coloca(o) { const c = E[cuad.i], v = de(cuad.i), libre = COSAS.map((_, j) => j).filter((j) => +v[j] < 3 && !cuad.L.some((q) => q !== o && q.j === j) && faena?.j !== j); if (!libre.length) { o.j = -1; o.m.userData.accion = { n: 'Hablar', bucle: true, t: 0, v: 1 }; return; } o.j = libre[R() * libre.length | 0]; o.t = 7 + R() * 4; const q = c.p[o.j], a = c.yaw + (R() - .5) * 1.2, d = o.j === 3 ? 1.75 : o.j === 4 ? .9 : 1.15; o.m.position.set(q.x + Math.sin(a) * d, c.y + .05, q.z + Math.cos(a) * d); o.m.rotation.y = a + Math.PI; o.m.userData.accion = { n: 'Interactuar', bucle: true, t: R(), v: .9 }; }
  function despide() { if (!cuad) return; for (const o of cuad.L) g.scene.remove(o.m); cuad = null; }
  function tablon(i) {
    const v = de(i), e = estado(v), o = OBRAS[+v[6]], L = []; if (o) L.push([`Construir ${o[0]} · ${guerrilla.texto(o[1])}`, () => { if (e < 70) return g.hint('Antes hay que arreglar lo que hay: al 70 %', 2.6); if (!guerrilla.gasta(o[1], null)) return g.hint(`Hace falta ${guerrilla.texto(o[1])}, en la mochila o en un camión al lado`, 3.2); g.closeDlg(); pon(i, cambia(de(i), 6, 1)); g.uiSnd('success'); prog.da(120, 'ampliación'); ley.mueve(6); g.banner(RINCONES[i][1].toUpperCase(), `Ahora tiene ${o[0]}`, 3.4); }]); L.push(['Cerrar', () => g.closeDlg()]);
    g.openDialog({ name: RINCONES[i][1], text: `Está ${palabra(e)}, al ${e} %. ${renta(v) ? `Trae gente: ${euros(renta(v))} al día para quien lo cuida.` : 'Del 70 % para arriba empieza a traer gente y dinero.'} Se cuida por piezas: acércate a cada una.`, opts: L });
  }

  // ---------- romper ----------
  function rompe(i, j, n, quien) {
    const v = de(i); if (v[j] === '0') return false; const o = E[i].p[j]; pon(i, cambia(v, j, -n)); g.puff(g.smokeMat, o.x, E[i].y + .8, o.z, movil ? 2 : 5, { s0: .3, s1: 1.1, vy0: .4, vy1: 1.4, life: .8, spread: 2.4 }); window.__next?.solidos?.restos?.(o.x, E[i].y + .8, o.z, 0, 0, 5, ['#4d8a3c', '#8f6434', '#22262a', '#c9bfae', '#7cc3e6', '#6b5a45'][j]); g.uiSnd('crash');
    if (quien === 'yo') { prog.da(3, 'vandalismo'); ley.mueve(-2); ley.delito(1); if (cuad?.i === i) { despide(); g.hint('Los vecinos se van corriendo', 2); } } return true;
  }
  const cerca = (x, z, r) => { let b = null, m = r; for (const i in E) { const c = E[i]; if (!c.p || Math.abs(c.x - x) > 12 || Math.abs(c.z - z) > 12) continue; for (const o of c.p) { const d = Math.max(0, Math.hypot(o.x - x, o.z - z) - (o.j === 3 ? 1 : o.j === 0 ? .7 : 0)); if (d < m) { m = d; b = [+i, o.j]; } } } return b; };

  // ---------- gamberros ----------
  function gamberros() {
    if (ev || S.mission || S.inside || S.wanted > 0 || p.car?.aire || enSala()) return; for (const i in E) { const c = E[i]; if (!c.s?.hecho) continue; const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < 38 || d > 120 || estado(de(+i)) < 40) continue;
      const L = g.spawnFoes(c.x, c.z, movil ? 2 : 3, 'Gamberro', undefined, 3.4); for (const b of L) { b.st = 'idle'; b.hx = b.x; b.hz = b.z; b.g.userData.accion = { n: 'Brazos', bucle: true, t: R(), v: 1.2 }; } ev = { i: +i, L, t: 5, n: 0 }; g.hint(`Se oyen golpes en ${RINCONES[i][1]}`, 3); return; }
  }
  function sigueEv(dt) {
    const c = E[ev.i], vivos = ev.L.filter((b) => b.st !== 'down' && g.brawlers.includes(b)), d = Math.hypot(c.x - p.x, c.z - p.z); if (!vivos.length) { const L = ev.L; ev = null; tEv = 260; setTimeout(() => g.clearEvtFoes(L), 4000); S.money += 180; g.updMoney(); prog.da(60, 'rincón a salvo'); ley.mueve(5); return g.banner('A SALVO', 'La panadera te da 180 € de parte de todos', 3); }
    if (d > 190 || S.over > 0) { g.clearEvtFoes(ev.L); ev = null; tEv = 200; return; } if (vivos.some((b) => b.st === 'fight')) return; if ((ev.t -= dt) <= 0) { ev.t = 6; const v = de(ev.i), J = COSAS.map((_, j) => j).filter((j) => v[j] > '0'); if (J.length && ev.n++ < 6) rompe(ev.i, J[R() * J.length | 0], 1, 'ellos'); else { g.clearEvtFoes(ev.L); ev = null; tEv = 240; } }
  }

  /** Aquí no crece hierba: es suelo empedrado. */
  const tapa = (x, z) => { for (let i = 0; i < E.length; i++) { const c = E[i]; if (!c?.s) continue; const dx = x - c.x, dz = z - c.z; if (dx * dx + dz * dz < 45 && Math.abs(dx * Math.cos(c.yaw) - dz * Math.sin(c.yaw)) < 5.3 && Math.abs(dx * Math.sin(c.yaw) + dz * Math.cos(c.yaw)) < 4.1) return true; } return false; };
  return { tapa,
    RINCONES, E, de, estado: (i) => estado(de(i)), get pueblo() { let a = 0, n = 0; RINCONES.forEach((_, i) => { if (!E[i]?.no) { a += estado(de(i)); n++; } }); return n ? Math.round(a / n) : 0; }, cuida, sube, rompe, tablon, gamberros, cuadrilla, get cuad() { return cuad; }, get evento() { return ev; }, get faena() { return faena; }, get listo() { return listo >= RINCONES.length; },
    lista: () => RINCONES.map(([id, n], i) => ({ i, id, n, no: !!E[i]?.no, e: estado(de(i)), txt: palabra(estado(de(i))), renta: renta(de(i)), ir: () => E[i]?.x !== undefined && g.routeTo({ x: E[i].x, z: E[i].z }) })),
    onda(x, y, z, r) { for (const i in E) { const c = E[i]; if (!c.p || Math.hypot(c.x - x, c.z - z) > r + 7) continue; for (const o of c.p) if (Math.hypot(o.x - x, o.z - z) < r * .8) rompe(+i, o.j, 3, 'yo'); } },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; if (listo < RINCONES.length) { if (!g.POI.chatarra) return; if (listo < 0) listo = 0; if ((t1 -= dt) <= 0) { t1 = .4; levanta(listo++); } return; }
      if (faena) { if (Math.hypot(p.x - faena.x, p.z - faena.z) > 1.2 || p.car || S.over > 0) { faena = null; p.g.userData.accion = null; } else if ((faena.t -= dt) <= 0) { const f = faena; faena = null; p.g.userData.accion = null; sube(f.i, f.j, true); } }
      if (!S.inside) { // a golpes y a coche
        const pt = p.punchT || 0; if (pt > pT + .1 && !p.car && !(g.brawlers.some((b) => b.st === 'fight' && Math.hypot(b.x - p.x, b.z - p.z) < 3.4))) { const k = cerca(p.x + Math.sin(p.yaw) * .9, p.z + Math.cos(p.yaw) * .9, 1.25); if (k) { rompe(...k, 1, 'yo'); g.sacude(.16); } } pT = pt;
        const c = p.car; if (c && !c.aire && !c.agua) { const v = Math.hypot(c.vx, c.vz); if (v > 4.5) { const k = cerca(c.x + Math.sin(c.yaw) * 1.6 * Math.sign(c.fw || 1), c.z + Math.cos(c.yaw) * 1.6 * Math.sign(c.fw || 1), 1.3); if (k && rompe(...k, 3, 'yo')) { c.vx *= .86; c.vz *= .86; g.sacude(.3); } } if (c.riega && v < 14) { const k = cerca(c.x, c.z, 7); if (k && +de(k[0])[k[1]] < 3 && (tVer -= dt) <= 0) { tVer = .7; sube(...k, true); } } }
      }
      if (cuad) { const c = E[cuad.i]; cuad.t -= dt; if (cuad.t <= 0 || Math.hypot(c.x - p.x, c.z - p.z) > 90) despide(); else for (const o of cuad.L) { if (o.j < 0) continue; if ((o.t -= dt) <= 0) { if (+de(cuad.i)[o.j] < 3) sube(cuad.i, o.j, false); coloca(o); } } }
      if (ev) sigueEv(dt); else if ((tEv -= dt) <= 0) { tEv = 45; if (R() < .4) gamberros(); }
      if ((t1 -= dt) > 0) return; t1 = 1; if (dia < 0) dia = S.dayN; if (dia !== S.dayN) { dia = S.dayN; let n = 0; RINCONES.forEach((_, i) => { if (E[i]?.no) return; const v = de(i); n += renta(v); if (!enSala()) pon(i, noche(v)); }); if (n) { S.money += n; g.updMoney(); g.hint(`Los rincones que cuidas dejan ${euros(n)}`, 3.2); } }
      if (enSala()) RINCONES.forEach((_, i) => { const c = E[i], v = de(i); if (c?.s && c.v !== v) { c.v = v; pinta(i); } });
    },
  };
}
