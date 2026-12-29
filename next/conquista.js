// La guerra de los pueblos: Pelayos, Cadalso y El Tiemblo pueden quitarle San Martín barrio a barrio. Quien manda en un barrio corta sus
// calles con barricadas, pone torre, altavoces y la figura de su banda. Las antenas de radio (como en los juegos de puestos avanzados)
// enseñan en el mapa cómo está defendido cada barrio y chivan el próximo ataque. En una sala de amigos el mapa es el mismo para todos.
import { Molde } from './molde.js';
const T = globalThis.window?.THREE;
/** f: fuerza de la banda · c: color · m: quién es de allí. Las figuras son inventadas: no son los escudos de los ayuntamientos. */
export const PUEBLOS = {
  sanmartin: { n: 'San Martín', m: 'Sanmartineño', c: '#8c1d3a', f: 5, fig: 'Racimo de garnacha' }, pelayos: { n: 'Pelayos', m: 'Pelayero', c: '#7d3c98', f: 3, fig: 'Pez del pantano' },
  cadalso: { n: 'Cadalso', m: 'Cadalseño', c: '#1d7a6c', f: 3, fig: 'Botella de vidrio' }, tiemblo: { n: 'El Tiemblo', m: 'Tembleño', c: '#b5651d', f: 3, fig: 'Toro de granito' },
};
export const BARRIOS = [['corredera', 'La Corredera'], ['castillo', 'El Castillo'], ['iglesia', 'La Iglesia'], ['duena', 'Fuente de la Dueña'], ['cristo', 'Ermita del Cristo'], ['sangre', 'Entrada sur']];
/** [id, nombre, desplazamiento desde su sitio, barrios que cubre] */
export const ANTENAS = [['castillo', 'Antena del Castillo', 48, ['castillo', 'corredera']], ['cristo', 'Antena del Cristo', 42, ['cristo', 'iglesia']], ['ies', 'Antena del Instituto', 50, ['duena', 'sangre']]];
/** Lo que se monta: letra → [nombre, precio, defensa, euros al día]. Las barricadas van de una en una, hasta tres. */
export const OBRAS = { b: ['Barricada', 300, 1, 0], s: ['Altavoces', 500, 1, 40], t: ['Torre de vigilancia', 800, 2, 0], f: ['Figura de la banda', 1500, 1, 60] };
export const RENTA = 120, TOPE = 3;
/** Lo que llega de la sala no es de fiar: solo pueblos que existen y obras bien escritas. */
export function lee(v) { const p = v && PUEBLOS[v.p] ? v.p : 'sanmartin', o = typeof v?.o === 'string' && /^[0-3]s?t?f?$/.test(v.o) ? v.o : '0'; return { p, o }; }
export const barricadas = (o) => +o[0] || 0, defensa = (o) => barricadas(o) + (o.includes('s') ? 1 : 0) + (o.includes('t') ? 2 : 0) + (o.includes('f') ? 1 : 0);
/** Añade una obra al texto del barrio, o null si ya no cabe. */
export function monta(o, k) { const n = barricadas(o); if (k === 'b') return n >= TOPE ? null : (n + 1) + o.slice(1); if (!OBRAS[k] || o.includes(k)) return null; return n + ['s', 't', 'f'].filter((q) => q === k || o.includes(q)).join(''); }
/** Oleadas para tomar un barrio y cuántos vienen en cada una. */
export const asalto = (p, o, movil) => { const d = defensa(o), olas = (PUEBLOS[p].f > 4 ? 3 : 2) + (d >= 4 ? 1 : 0); return { olas, n: (i) => Math.min(movil ? 6 : 8, 3 + i + (d >> 1)) }; };
export const ingresos = (L) => L.reduce((a, o) => a + RENTA + (o.includes('s') ? OBRAS.s[3] : 0) + (o.includes('f') ? OBRAS.f[3] : 0), 0);
/** Si nadie acude a defender: ¿aguanta el barrio? */
export const aguanta = (o, atacante, azar) => azar < (defensa(o) + 1) / (defensa(o) + 1 + PUEBLOS[atacante].f);

export function creaConquista(g, op, { bandas, salas, prog, extra }) {
  const S = g.S, p = g.player, E = {}, M = {}, euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €', est = () => { const q = prog.nx().conquista ??= {}; q.b ??= {}; q.ant ??= {}; return q; }, enSala = () => salas.estado === 'dentro';
  const de = (id) => lee(enSala() ? salas.zonas?.[id] : est().b[id]), mio = () => est().p ?? null, mia = (id) => mio() === de(id).p, nom = (id) => BARRIOS.find((b) => b[0] === id)[1], oye = (id) => ANTENAS.some((a) => est().ant[a[0]] && a[3].includes(id));
  for (const [id, n] of BARRIOS) E[id] = { id, n, z: { poi: id }, c: null, cortes: null, g: null, firma: '', cir: [], pared: [], gente: [], ley: '' };
  const centro = (e) => e.c ??= bandas.hueco(e.z), fin = (e) => BARRIOS.every(([id]) => mia(id));
  let A = null, X = null, dia = -1, t1 = 0, tx = null, lejos = 0, vAnt = 0;

  // ---------- lo que se ve ----------
  /** Cuatro pancartas en una sola textura. */
  function telas() { if (tx) return tx; const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); Object.values(PUEBLOS).forEach((q, i) => { x.fillStyle = q.c; x.fillRect(0, i * 128, 512, 128); x.fillStyle = '#fff'; x.fillRect(0, i * 128 + 8, 512, 5); x.fillRect(0, i * 128 + 115, 512, 5); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 38px "Barlow Condensed","Arial Narrow",sans-serif'; x.fillText('AQUÍ MANDA', 256, i * 128 + 36); x.font = '400 58px Anton,Impact,sans-serif'; x.fillText(q.n.toUpperCase(), 256, i * 128 + 84, 480); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return tx = new T.MeshLambertMaterial({ map: t, side: T.DoubleSide }); }
  function tela(k, w, h, x, y, z, ry = 0) { const G = new T.PlaneGeometry(w, h), u = G.attributes.uv, i = Object.keys(PUEBLOS).indexOf(k); for (let j = 0; j < u.count; j++) u.setY(j, 1 - (i + 1 - u.getY(j)) / 4); const m = new T.Mesh(G, telas()); m.position.set(x, y, z); m.rotation.y = ry; return m; }
  const pieza = (m) => { const o = new T.Mesh(m.hecho(), g.matCar); o.castShadow = true; o.userData.nxP = true; return o; };
  function figura(k) {
    const m = new Molde(), c = PUEBLOS[k].c, pi = '#9a958b'; m.caja(0, 0, 0, 2.2, .35, 2.2, pi).caja(0, .35, 0, 1.7, .9, 1.7, '#b3ada1').caja(0, 1.25, 0, 1.9, .14, 1.9, pi);
    if (k === 'sanmartin') { for (let f = 0; f < 6; f++) { const r = .62 * (1 - f * .15), n = Math.max(1, Math.round(r * 11)); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + f; m.bola(Math.sin(a) * r, 3.35 - f * .3, Math.cos(a) * r, .2, i % 3 ? '#5a1734' : '#74264a', 1, 8); } } m.barra([0, 3.4, 0], [.12, 3.95, 0], .06, '#6b4a2c'); m.caja(.45, 3.62, 0, .9, .05, .7, '#4d7a35', .4, .3).caja(-.4, 3.66, .1, .7, .05, .6, '#5c8b40', -.5, -.3); }
    else if (k === 'pelayos') { m.pon(new T.SphereGeometry(.62, 14, 9).scale(.42, .72, 1.7), '#6f8f9f', 0, 2.55, 0, 0, -.35); m.pon(new T.ConeGeometry(.55, .8, 4).scale(.25, 1, 1), c, 0, 2.05, -1.25, 0, -1.9); m.caja(0, 2.95, -.1, .06, .5, .7, c, 0, -.35); for (const s of [-1, 1]) m.bola(s * .2, 2.98, .72, .08, '#111', 1, 6); m.tubo(0, 1.39, 0, .5, .16, .8, '#4f8aa3'); }
    else if (k === 'cadalso') { m.tubo(0, 1.39, 0, .55, .55, 1.5, '#2f8f74', 0, 0, 0, 16).tubo(0, 2.89, 0, .55, .17, .5, '#2f8f74', 0, 0, 0, 16).tubo(0, 3.39, 0, .17, .17, .6, '#3aa587', 0, 0, 0, 12).tubo(0, 3.99, 0, .21, .21, .16, '#c9a24a', 0, 0, 0, 12).tubo(0, 1.8, 0, .57, .57, .65, '#efe6cf', 0, 0, 0, 16); }
    else { const q = '#8d8a83'; m.caja(0, 2.1, 0, .85, .95, 2, q).caja(0, 2.2, 1.15, .6, .7, .6, '#97948c').caja(0, 1.39, 0, .6, .72, 1.7, '#7f7c75'); for (const s of [-1, 1]) { m.barra([s * .25, 2.85, 1.2], [s * .55, 3.1, 1.35], .07, '#a8a49a'); for (const z of [-.75, .75]) m.caja(s * .28, 1.39, z, .28, .8, .32, q); } }
    return pieza(m);
  }
  function torre(k) { const m = new Molde(), h = 5.4; for (const a of [-1, 1]) { for (const b of [-1, 1]) m.barra([a * 1.1, 0, b * 1.1], [a * .95, h + 1, b * .95], .07, '#6b5337'); for (let i = 0; i < 3; i++) { m.barra([a * 1.08, .3 + i * 1.7, -1.05], [a * 1.0, 1.9 + i * 1.7, 1.0], .035, '#7d6344'); m.barra([-1.05, .3 + i * 1.7, a * 1.08], [1.0, 1.9 + i * 1.7, a * 1.0], .035, '#7d6344'); } } m.caja(0, h - .12, 0, 2.4, .12, 2.4, '#8a6d49'); for (const a of [-1, 1]) m.caja(a * 1.1, h, 0, .06, .8, 2.3, PUEBLOS[k].c).caja(0, h, a * 1.1, 2.3, .8, .06, PUEBLOS[k].c); m.caja(0, h + 2.1, 0, 2.7, .1, 2.7, '#4c4f52'); for (const a of [-1, 1]) for (const b of [-1, 1]) m.barra([a * .95, h, b * .95], [a * .95, h + 2.1, b * .95], .05, '#6b5337'); return pieza(m); }
  function altavoces() { const m = new Molde(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { m.caja(s * .75, i * .98, 0, 1.2, .94, .9, '#15171a'); m.tubo(s * .75, .47 + i * .98, .46, .36, .3, .05, '#40464c', 0, Math.PI / 2, 0, 14); } return pieza(m); }
  /** Barricada de lado a lado con un hueco de 2,6 m por el que pasa una moto (o un coche con cuidado). */
  function barricada(k, ancho) { const m = new Molde(), w = Math.max(2.4, ancho - 2.6), x0 = -ancho / 2, n = Math.max(1, Math.round(w / 1.9)), a = w / n; for (let i = 0; i < n; i++) { const x = x0 + a * (i + .5); if (i % 3 === 1) { for (let j = 0; j < 4; j++) m.tubo(x - .35, j * .22, 0, .36, .36, .21, '#1b1c1e', 0, 0, 0, 12).tubo(x + .4, j * .22, (j % 2) * .1, .36, .36, .21, '#232427', 0, 0, 0, 12); } else { m.caja(x, 0, 0, a * .97, .28, .62, '#a9a59b').caja(x, .28, 0, a * .97, .55, .26, '#bbb7ac').caja(x, .5, .14, a * .9, .16, .02, i % 2 ? '#e9e6dc' : PUEBLOS[k].c); } } m.tubo(x0 + w + .15, 0, .1, .3, .3, .88, '#b8301c', 0, 0, 0, 12); for (const x of [x0 + .1, x0 + w - .1]) m.barra([x, 0, -.35], [x, 2.7, -.35], .05, '#6f5a3e'); const G = new T.Group(); G.add(pieza(m), tela(k, w - .3, Math.min(1.1, (w - .3) / 4 + .25), x0 + w / 2, 2.1, -.3)); G.userData = { x0, w }; return G; }
  /** Tres calles alrededor del barrio, separadas entre sí. */
  function cortes(e) { if (e.cortes) return e.cortes; const c = centro(e), L = []; for (const s of g.segs) { if (!s.drive || s.w < 4.5 || s.w > 13 || s.len < 9) continue; const x = s.ax + s.dx * s.len / 2, z = s.az + s.dz * s.len / 2, d = Math.hypot(x - c.x, z - c.z); if (d > 16 && d < 95) L.push({ s, x, z, d }); } L.sort((a, b) => Math.abs(a.d - 42) - Math.abs(b.d - 42)); const R = []; for (const q of L) { if (R.length === TOPE) break; if (R.every((r) => Math.hypot(r.x - q.x, r.z - q.z) > 34)) R.push(q); } return e.cortes = R; }
  function libra(L) { for (const c of L.splice(0)) { c.r = 0; window.__next?.solidos?.quitaCirc?.(c); } }
  function limpia(e) { if (e.g) { e.g.traverse((o) => o.geometry?.dispose()); g.scene.remove(e.g); e.g = null; } for (const q of e.pared.splice(0)) libra(q.cir); libra(e.cir); if (g.CORTES) for (let i = g.CORTES.length; i--;) if (g.CORTES[i].b === e.id) g.CORTES.splice(i, 1); }
  function levanta(e) {
    const q = de(e.id), f = q.p + q.o; if (f === e.firma) return; e.firma = f; limpia(e); if (q.o === '0' && q.p === 'sanmartin') return; const c = centro(e), G = e.g = new T.Group(), y = (x, z) => g.hgt(x, z); g.scene.add(G);
    const pon = (o, dx, dz, r, ry = 0) => { const x = c.x + dx, z = c.z + dz; o.position.set(x, y(x, z), z); o.rotation.y = ry; G.add(o); if (r) e.cir.push(g.addCirc(x, z, r, y(x, z) + 6)); };
    if (q.o.includes('f')) pon(figura(q.p), 0, 0, 1.2); else { const m = new Molde(); m.tubo(0, 0, 0, .06, .05, 5.6, '#cfd3d6'); const o = pieza(m); o.add(tela(q.p, 2.1, 1.1, 1.1, 4.9, 0)); pon(o, 0, 0, .15); }
    if (q.o.includes('t')) pon(torre(q.p), -4.4, -1.5, 1.3); if (q.o.includes('s')) pon(altavoces(), 4, -2.2, 1.1);
    cortes(e).slice(0, barricadas(q.o)).forEach((k) => { const o = barricada(q.p, k.s.w), ry = Math.atan2(k.s.dx, k.s.dz), h = y(k.x, k.z), { x0, w } = o.userData, cir = []; o.position.set(k.x, h, k.z); o.rotation.y = ry; G.add(o); for (let u = x0 + .45; u < x0 + w; u += .85) cir.push(g.addCirc(k.x + u * Math.cos(ry), k.z - u * Math.sin(ry), .45, h + 1.1)); e.pared.push({ x: k.x, z: k.z, ry, x0, w, cir, o }); if (g.CORTES) for (const u of [-k.s.w / 4, k.s.w / 4]) g.CORTES.push({ x: k.x + u * Math.cos(ry), z: k.z - u * Math.sin(ry), b: e.id }); });
  }
  const fuera = (e) => { for (const m of e.gente.splice(0)) g.scene.remove(m); };
  function guardia(e) { const c = centro(e), n = op.directo ? 2 : 3; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .6, x = c.x + Math.sin(a) * 3.1, z = c.z + Math.cos(a) * 3.1, m = g.personMesh(PUEBLOS[de(e.id).p].c, g.pickM(g.SKINS), g.pickM(g.PANTS), '#1d1613', {}); m.position.set(x, g.hgt(x, z) + .05, z); m.rotation.y = a; m.userData.accion = { n: ['Hablar', 'Telefono', 'Bebe'][i % 3], bucle: true, t: i, v: .9 }; g.scene.add(m); e.gente.push(m); } }

  // ---------- cambiar de manos ----------
  async function pon(id, v) { const e = E[id]; if (enSala()) { try { await salas.zona(id, v); } catch { g.hint('La sala no ha guardado el cambio: hay que publicar las reglas nuevas del online', 3.5); return false; } } else { est().b[id] = v; g.save(); } levanta(e); fuera(e); return true; }
  const cobra = (n) => { if (S.money < n) { g.hint(`Hacen falta ${euros(n)}`, 2.2); return false; } S.money -= n; g.updMoney(); return true; };
  async function construye(id, k) { const q = de(id), o = monta(q.o, k); if (!o || !mia(id) || !cobra(OBRAS[k][1])) return false; if (!await pon(id, { p: q.p, o })) { S.money += OBRAS[k][1]; g.updMoney(); return false; } g.uiSnd('success'); g.hint(`${OBRAS[k][0]} en ${nom(id)}`, 2.4); return true; }
  function ataca(id) {
    const q = de(id); if (A || extra.asalto || !mio() || mia(id) || S.mission || S.inside) return false; const c = centro(E[id]); A = { id, de: q.p, por: mio(), c, ...asalto(q.p, q.o, op.directo), i: 0, L: [], t: 0, defiendo: false }; extra.asalto = true; fuera(E[id]); g.banner(`¡A POR ${nom(id).toUpperCase()}!`, `${PUEBLOS[q.p].n} se defiende: ${A.olas} oleadas`, 3); oleada(); return true;
  }
  function oleada() { const a = Math.random() * 6.283, k = A.defiendo ? A.por : A.de; A.L = g.spawnFoes(A.c.x + Math.sin(a) * 11, A.c.z + Math.cos(a) * 11, A.n(A.i), PUEBLOS[k].m, null, 4); A.i++; if (A.i > 1) g.banner('¡VIENEN MÁS!', `Oleada ${A.i} de ${A.olas}`, 1.8); g.uiSnd('notif'); }
  async function acaba(si) {
    const a = A; if (!a) return; A = null; extra.asalto = false; lejos = 0; const L = a.L; setTimeout(() => g.clearEvtFoes(L), si ? 2500 : 0); if (a.antena) { if (si) { est().ant[a.antena] = 1; prog.da(80, 'antena'); g.banner('ANTENA TUYA', 'Ves en el mapa cómo están defendidos esos barrios y te chiva los ataques', 4); g.uiSnd('success'); g.save(); } else g.banner('LA ANTENA SIGUE SUYA', '', 2.6); return; }
    if (a.defiendo) { X = null; if (si) { S.money += 600; g.updMoney(); prog.da(90, 'barrio defendido'); g.banner('NO HAN PASADO', `${nom(a.id)} sigue siendo tuyo · +600 €`, 3.4); g.save(); } else await cae(a.id, a.por); return; }
    if (!si) return g.banner('TE HAN ECHADO', `${nom(a.id)} sigue siendo de ${PUEBLOS[a.de].n}`, 3); if (!await pon(a.id, { p: a.por, o: '0' })) return;
    S.money += 900; g.updMoney(); prog.da(160, 'barrio conquistado'); g.uiSnd('success'); const n = BARRIOS.filter(([id]) => mia(id)).length; g.banner(`${nom(a.id).toUpperCase()} ES DE ${PUEBLOS[a.por].n.toUpperCase()}`, `${n} de ${BARRIOS.length} barrios · ahora fortifícalo`, 4); window.__next?.fuegos?.lanza(a.c.x, a.c.z - 25, 10);
    if (fin() && a.por !== 'sanmartin' && !est().rey) { est().rey = a.por; S.money += 30000; g.updMoney(); setTimeout(() => g.banner('SAN MARTÍN HA CAÍDO', `${PUEBLOS[a.por].n} manda en todo el pueblo · +30.000 €`, 5), 4600); } g.save();
  }
  async function cae(id, por) { const q = de(id); await pon(id, { p: por, o: Math.max(0, barricadas(q.o) - 1) + '' }); g.banner(`HAS PERDIDO ${nom(id).toUpperCase()}`, `Ahora es de ${PUEBLOS[por].n}`, 3.4); }

  // ---------- la otra parte también juega (solo fuera de las salas) ----------
  function planea() { const m = BARRIOS.filter(([id]) => mia(id)), r = Object.keys(PUEBLOS).filter((k) => k !== mio()); est().plan = m.length && Math.random() < .65 ? { b: g.pickM(m)[0], p: mio() === 'sanmartin' ? g.pickM(r) : 'sanmartin' } : null; }
  function asedia() { const q = est().plan; if (!q || !PUEBLOS[q.p] || !E[q.b] || !mia(q.b) || enSala()) return; X = { ...q, t: oye(q.b) ? 240 : 150 }; g.banner(`¡ATACAN ${nom(q.b).toUpperCase()}!`, `${PUEBLOS[q.p].n} llega en ${X.t} s. Ve a defenderlo`, 4); g.uiSnd('notif'); g.routeTo(centro(E[q.b])); }
  const escucha = () => { const q = est().plan; return !q || !E[q.b] ? 'Solo se oye a un señor cantando jota. Mañana no hay ataque.' : oye(q.b) ? `«…mañana, ${nom(q.b)}. Los de ${PUEBLOS[q.p].n}, con todo.» Tienes un día para fortificarlo.` : 'Traman algo, pero se oye mal: te falta la antena que cubre ese barrio.'; };

  // ---------- hablar con el barrio y con la antena ----------
  function elige(k) { if (!PUEBLOS[k] || A) return false; const c = est(); c.p = k; X = null; planea(); g.save(); g.banner(`ERES DE ${PUEBLOS[k].n.toUpperCase()}`, k === 'sanmartin' ? 'Los pueblos vienen a por ti. Que no pasen' : 'Ve a un barrio de San Martín y quítaselo', 3.6); return true; }
  function menu(id) {
    const q = de(id), no = ['Ahora no', () => g.closeDlg()], d = defensa(q.o), ab = (f) => () => { g.closeDlg(); f(); };
    if (!mio()) return g.openDialog({ name: nom(id), text: 'La guerra de los pueblos. San Martín manda, pero Pelayos, Cadalso y El Tiemblo se lo quieren quitar. ¿De quién eres?', opts: [...Object.entries(PUEBLOS).map(([k, v]) => [v.n, ab(() => elige(k))]), no] });
    if (!mia(id)) return g.openDialog({ name: nom(id), text: `Manda ${PUEBLOS[q.p].n}. ${oye(id) ? `Defensa ${d} de 7: serán ${asalto(q.p, q.o, op.directo).olas} oleadas.` : 'Sin la antena de la zona no sabes con qué se defienden.'}`, opts: [['Atacar el barrio', ab(() => ataca(id))], no] });
    const o = Object.entries(OBRAS).filter(([k]) => monta(q.o, k)).map(([k, v]) => [`${k === 'f' ? PUEBLOS[q.p].fig : v[0]} · ${euros(v[1])}`, ab(() => construye(id, k))]); g.openDialog({ name: nom(id), text: `Es tuyo. Defensa ${d} de 7, ${ingresos([q.o])} € al día. ${o.length ? '¿Qué montas?' : 'No cabe nada más.'}`, opts: [...o, no] });
  }
  const anuncio = () => { const co = window.__next?.comercio, f = co?.de('antena'); if (!f) return ''; co.visita('antena'); return `\nY ahora, publicidad: ${f.nombre}. ${f.oferta || f.lema}`; };
  function antena(a) { if (est().ant[a[0]]) return g.openDialog({ name: a[1], text: escucha() + anuncio(), opts: [['Apagar la radio', () => g.closeDlg()]] }); if (A || S.mission) return g.hint('Termina antes lo que llevas entre manos', 2); if (!mio()) return menu(a[0] in E ? a[0] : 'duena'); const c = M[a[0]].c, k = mio() === 'sanmartin' ? g.pickM(['pelayos', 'cadalso', 'tiemblo']) : 'sanmartin'; A = { antena: a[0], de: k, por: mio(), c, olas: 1, n: () => 4, i: 0, L: [], t: 0 }; extra.asalto = true; oleada(); g.banner('TE HAN VISTO', `${PUEBLOS[k].n} no suelta la antena sin pelea`, 2.6); }
  for (const [id] of BARRIOS) g.DOORS.push({ get x() { return E[id].c && !A ? E[id].c.x : 1e6; }, get z() { return E[id].c ? E[id].c.z : 1e6; }, r: 4.2, get label() { return `${nom(id)}: ${mia(id) ? 'fortificar' : mio() ? 'atacar' : 'elegir pueblo'}`; }, short: 'BARRIO', act: () => menu(id) });
  for (const a of ANTENAS) { M[a[0]] = { c: null, m: null }; g.DOORS.push({ get x() { return M[a[0]].c && !A ? M[a[0]].c.x : 1e6; }, get z() { return M[a[0]].c ? M[a[0]].c.z : 1e6; }, r: 3.4, get label() { return est().ant[a[0]] ? 'Escuchar la radio' : 'Hacerse con la antena'; }, short: 'ANTENA', act: () => antena(a) }); }
  function ponAntena(a) { const q = g.POI[a[0]]; if (!q) return; const w = M[a[0]], ang = Math.atan2(q.x, q.z), c = w.c = bandas.hueco({ xz: [q.x + Math.sin(ang) * a[2], q.z + Math.cos(ang) * a[2]] }), m = new Molde(), h = 17; for (let i = 0; i < 3; i++) { const u = i / 3 * 6.283, v = (i + 1) / 3 * 6.283, P = (k, y) => [Math.sin(k) * (1.1 - y / h * .85), y, Math.cos(k) * (1.1 - y / h * .85)]; m.barra(P(u, 0), P(u, h), .06, '#c9cdd0', 5); for (let y = 0; y < h - 1; y += 2) { m.barra(P(u, y), P(v, y + 2), .03, y % 4 ? '#e8e6e0' : '#b8301c', 4); } } m.barra([0, h, 0], [0, h + 3, 0], .035, '#dfe2e4').caja(1.7, 0, 0, .8, 1.5, .6, '#5c666d').caja(1.7, 1.1, .31, .5, .25, .02, '#8dff9a'); m.pon(new T.SphereGeometry(.7, 12, 6, 0, 6.283, 0, 1.1), '#e6e4dd', .5, h - 5, .5, .8, 1.6); m.bola(0, h + 3, 0, .13, '#ff3b30'); w.m = pieza(m); w.m.position.set(c.x, g.hgt(c.x, c.z), c.z); g.scene.add(w.m); g.addCirc(c.x, c.z, .9, w.m.position.y + h); }

  // ---------- mapa ----------
  const pinta0 = extra.pintaZonas; extra.pintaZonas = (c, W2S, ve2, pill, u) => { pinta0?.(c, W2S, ve2, pill, u); if (!mio()) return; for (const [id, n] of BARRIOS) { const q = E[id].c; if (!q) continue; const d = de(id), [x, y] = W2S(q.x, q.z), r = Math.abs(W2S(q.x + 62, q.z)[0] - x); if (!ve2(x, y)) continue; c.save(); c.globalAlpha = .28; c.fillStyle = PUEBLOS[d.p].c; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = (X?.b === id ? 5 : 2) * u; c.stroke(); c.restore(); if (r > 20 * u) pill(c, `${n.toUpperCase()} · ${PUEBLOS[d.p].n.toUpperCase()}${mia(id) || oye(id) ? ' ' + defensa(d.o) + '/7' : ' ¿?'}`, x, y, '#fff', PUEBLOS[d.p].c, 11 * u); } for (const a of ANTENAS) { const q = M[a[0]].c; if (!q) continue; const [x, y] = W2S(q.x, q.z); if (ve2(x, y)) pill(c, 'ANTENA', x, y, '#17120a', est().ant[a[0]] ? '#8dff9a' : '#f2c230', 11 * u); } };

  /** Embestir una barricada de otro a más de 9 m/s la revienta (también la tuya: con cuidado). */
  function embiste() { const c = p.car; if (!c || c.aire || c.agua) { vAnt = 0; return; } const v = Math.max(vAnt, Math.hypot(c.vx, c.vz)); vAnt = Math.hypot(c.vx, c.vz); if (v < 9) return; for (const id in E) { const e = E[id]; if (!e.pared.length || Math.abs(e.c.x - c.x) > 130 || Math.abs(e.c.z - c.z) > 130) continue; for (const q of e.pared) { const dx = c.x - q.x, dz = c.z - q.z, s = Math.sin(q.ry), k = Math.cos(q.ry), u = dx * k - dz * s, w = dx * s + dz * k; if (Math.abs(w) > 3 || u < q.x0 - .8 || u > q.x0 + q.w + .8) continue; revienta(e, q, c); return; } } }
  function revienta(e, q, c) { libra(q.cir); c.vx *= .6; c.vz *= .6; c.hp = Math.max(5, c.hp - 9); g.uiSnd('crash'); g.hint('¡Barricada reventada!', 1.8); const o = de(e.id); pon(e.id, { p: o.p, o: Math.max(0, barricadas(o.o) - 1) + o.o.slice(1) }); }

  return {
    PUEBLOS, BARRIOS, ANTENAS, defensa, de, mia, mio, oye, elige, ataca, construye, menu, escucha, acaba, asedia, planea, levanta: () => { for (const id in E) { centro(E[id]); levanta(E[id]); } }, E, M, get asalto() { return A; }, get asedio() { return X; }, ingresos: () => ingresos(BARRIOS.filter(([id]) => mia(id)).map(([id]) => de(id).o)),
    ir: (id) => g.routeTo(centro(E[id])), reto: () => { const k = mio() ?? 'sanmartin', n = BARRIOS.filter(([id]) => mia(id)).length; return `${PUEBLOS[k].n} tiene ${n} de ${BARRIOS.length} barrios de San Martín en Valdeiglesias Wanted. ¿Vienes a quitárnoslos?`; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; if (p.car) embiste(); else vAnt = 0;
      if (A) { A.t += dt; const vivos = A.L.some((b) => b.st !== 'down' && g.brawlers.includes(b)), d = Math.hypot(p.x - A.c.x, p.z - A.c.z); lejos = d > 130 || S.inside ? lejos + dt : 0; if (S.over > 0 || lejos > 18) return void acaba(false); if (!vivos && A.t > .5) { const L = A.L; if (A.i < A.olas) { setTimeout(() => g.clearEvtFoes(L), 2500); oleada(); } else acaba(true); } }
      if ((t1 -= dt) > 0) return; t1 = .5; if (S.inside) return;
      const c = est(); if (dia < 0) dia = S.dayN; if (S.dayN !== dia) { dia = S.dayN; if (c.p) { const n = ingresos(BARRIOS.filter(([id]) => mia(id) && (c.p !== 'sanmartin' || de(id).o !== '0')).map(([id]) => de(id).o)); if (n) { S.money += n; g.updMoney(); g.hint(`Tus barrios dejan ${euros(n)}`, 3); } if (!S.mission && !A) asedia(); planea(); g.save(); } }
      if (X && !A) { X.t -= .5; const e = E[X.b]; if (Math.hypot(p.x - e.c.x, p.z - e.c.z) < 45 && !extra.asalto && !S.mission && !p.car?.aire) { const q = de(X.b), a = asalto(X.p, '0', op.directo); A = { id: X.b, de: q.p, por: X.p, c: e.c, olas: a.olas, n: (i) => Math.max(2, a.n(i) - (defensa(q.o) >> 1)), i: 0, L: [], t: 0, defiendo: true }; extra.asalto = true; fuera(e); g.banner('¡YA ESTÁN AQUÍ!', `Que ${PUEBLOS[X.p].n} no pase`, 2.4); oleada(); } else if (X.t <= 0) { const q = X; X = null; if (aguanta(de(q.b).o, q.p, Math.random())) g.banner(`${nom(q.b).toUpperCase()} HA AGUANTADO`, 'Las defensas han hecho su trabajo', 3); else cae(q.b, q.p); } }
      for (const a of ANTENAS) if (!M[a[0]].c) { ponAntena(a); return; } // de una en una: buscar hueco cuesta
      for (const id in E) { const e = E[id]; if (!e.c) { centro(e); return; } const q = de(id), d = Math.hypot(p.x - e.c.x, p.z - e.c.z); if (d < 420 || !e.firma) { const antes = e.ley; levanta(e); if (antes && antes !== q.p && enSala() && antes === c.p) g.banner(`¡OS HAN QUITADO ${nom(id).toUpperCase()}!`, `Ahora es de ${PUEBLOS[q.p].n}`, 4); e.ley = q.p; } if (e.g) e.g.visible = d < (op.directo ? 260 : 520); const cerca = d < 90 && !A && !S.mission && (q.o !== '0' || q.p !== 'sanmartin'); if (cerca && !e.gente.length) guardia(e); else if (!cerca && e.gente.length) fuera(e); }
      for (const a of ANTENAS) { const w = M[a[0]]; w.m.visible = Math.hypot(p.x - w.c.x, p.z - w.c.z) < (op.directo ? 350 : 1200); }
    },
  };
}
