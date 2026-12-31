// Los controles de la Guardia Civil y de la Policía Local, de principio a fin: se ven de lejos (señales, conos y luces), un agente te manda parar
// en un sitio concreto, te apagan el motor y te piden las llaves, y a partir de ahí toca colaborar: papeles, alcoholímetro y registro. Escaparse se
// puede, pero hay pinchos a la salida y un coche esperando con el motor en marcha. Lo listo es enterarse antes y dar la vuelta con tiempo.
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, R = Math.random, lim = (v, a, b) => Math.max(a, Math.min(b, v)), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Medidas a lo largo del carril, en metros desde el agente. */
export const MEDIDAS = { ve: 95, manda: 60, vuelta: 34, caja: 4.5, pasa: 9, pinchos: 24, coche: 34 };
/** [clave, nombre, x, z, cuerpo, siempre]. Los dos primeros son los de toda la vida. */
export const SITIOS = [
  ['avila', 'la Carretera de Ávila', -633, 95, 'gc', 1], ['ferro', 'la Avenida del Ferrocarril', -112, -301, 'gc', 1], ['costa', 'la entrada de Costa de Madrid', 820, -4146, 'gc'], ['curvas', 'Las Curvas de la Costa', 2390, -2720, 'gc'],
  ['sanramon', 'la Carretera de San Ramón', 4313, -1265, 'gc'], ['pantanos', 'la Carretera de los Pantanos', 2428, 619, 'gc'], ['pelayos', 'la entrada de Pelayos', 4977, 1446, 'gc'], ['pueblo', 'la entrada del pueblo', 440, -76, 'pl'],
];
/** Cuáles están montados en cada tramo de seis horas: los fijos y dos o tres más; de noche, casi siempre Costa de Madrid. */
export function montados(dia, hora) {
  const t = Math.floor(hora / 6), noche = hora >= 21 || hora < 6, V = SITIOS.filter((s) => !s[5]), L = SITIOS.filter((s) => s[5]).map((s) => s[0]), k = (dia * 7 + t * 3) % V.length; const n = noche ? 3 : 2;
  if (noche && (dia + t) % 4) L.push('costa'); for (let i = 0; L.length < 2 + n && i < V.length; i++) { const id = V[(k + i * 2 + (i >= V.length / 2 ? 1 : 0)) % V.length][0]; if (!L.includes(id)) L.push(id); } return L;
}
/** Probabilidad de que te paren: a mala fama, coche raro o prisa, más. */
export const paran = (o) => lim(.34 + (o.noche ? .2 : 0) + (o.fama < -20 ? .2 : o.fama > 40 ? -.15 : 0) + (o.raro ? .25 : 0) + (o.prisa ? .45 : 0), .1, .97);
/** Lo que encuentran en un registro: base según lo mosqueados que estén, escondido ayuda, el perro huele las drogas. */
export const encuentran = (que, o) => lim((que === 'droga' ? .55 : .62) + o.mosqueo / 250 - (o.escondido ? .38 : 0) + (o.perro && que === 'droga' ? .5 : 0), .08, .98);
/** Posición de un punto respecto al control según venga de un lado o del otro: l a lo largo (negativo = aún no ha llegado), a de través. */
export function carril(ck, x, z, s) { const dx = x - ck.x, dz = z - ck.z; return { l: (dx * ck.dx + dz * ck.dz) * s, a: (dx * ck.dz - dz * ck.dx) * -s }; }
/** ¿Pisa la banda de pinchos? Tapa la calzada menos un hueco de 1,5 m junto a la cuneta: quien sepa, cabe. */
export const pisa = (a0, a1, w) => { const h = w / 2 - 1.1; return Math.min(a0, a1) < h && Math.max(a0, a1) > -w / 2; };
/** El soplido: hay que mantener la aguja en su sitio. f aguja (0-1), pulsa: soplando. */
export const sopla = (f, pulsa, dt) => lim(f + (pulsa ? .62 : -.78) * dt, 0, 1);

export function creaControl(g, op, { ley, tropa, prog, extra }) {
  const S = g.S, p = g.player, nx = () => prog.nx().ctl ??= { n: 0, ok: 0 }, M = new Map(), D = document; let tG = 0, X = null, aviso = {}, tA = 40, pin = null;
  const hora = () => g.hora ?? 12, noche = () => { const h = hora(); return h >= 21 || h < 7; }, v = (c) => Math.hypot(c.vx, c.vz), aplica = (c) => c && !c.aire && !c.agua && !c.tren && !c.alto && !c.tanque, vivo = (b) => b && b.st !== 'down' && g.brawlers.includes(b);
  const H = D.createElement('div'); H.id = 'nxCtl'; H.innerHTML = '<b></b><i><u></u></i><span></span><button type="button"></button>'; D.body.append(H); const [hB, hI, hS, hK] = H.children, hU = hI.firstChild; let boton = null, pulsa = false;
  hK.addEventListener('pointerdown', (e) => { e.preventDefault(); pulsa = true; boton?.(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) hK.addEventListener(k, () => { pulsa = false; });
  addEventListener('keydown', (e) => { if (!H.classList.contains('on') || hK.hidden || !['Space', 'KeyH'].includes(e.code) || e.repeat) return; e.preventDefault(); e.stopImmediatePropagation(); pulsa = true; boton?.(); }, true); addEventListener('keyup', (e) => { if (e.code === 'Space' || e.code === 'KeyH') pulsa = false; }, true);
  function panel(b, s, k = null, u = null, f = null) { H.classList.toggle('on', !!b); if (!b) return; if (hB.textContent !== b) hB.textContent = b; if (hS.textContent !== s) hS.textContent = s; hI.hidden = u === null; if (u !== null) hU.style.width = (u * 100).toFixed(0) + '%'; hK.hidden = !k; if (k && hK.textContent !== k) hK.textContent = k; boton = f; }

  // ---------- montar el control ----------
  let geo = null, matS = null; const gorro = (m, x, z, y, yaw) => { m.position.set(x, y, z); m.rotation.y = yaw; };
  function piezas() {
    if (geo) return; const c = document.createElement('canvas'); c.width = 512; c.height = 256; const q = c.getContext('2d'); q.fillStyle = '#f5c400'; q.fillRect(0, 0, 512, 256); q.strokeStyle = '#111'; q.lineWidth = 12; q.strokeRect(10, 10, 492, 236); q.fillStyle = '#111'; q.textAlign = 'center'; q.font = '700 78px "Arial Narrow",Arial,sans-serif'; q.fillText('CONTROL', 256, 104); q.font = '700 56px "Arial Narrow",Arial,sans-serif'; q.fillText('REDUZCA A 20', 256, 190);
    matS = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c) }); matS.map.colorSpace = T.SRGBColorSpace; matS.color.setScalar(.85); geo = { cono: new Molde().caja(0, 0, 0, .42, .05, .42, '#26282b').tubo(0, .05, 0, .16, .035, .62, '#ff5a1f', 0, 0, 0, 10).tubo(0, .3, 0, .115, .085, .14, '#f4f4f2', 0, 0, 0, 10).hecho(), pie: new Molde().barra([-.75, 0, 0], [-.75, 1.35, 0], .03, '#777f86', 6).barra([.75, 0, 0], [.75, 1.35, 0], .03, '#777f86', 6).caja(0, 1.3, -.03, 1.72, .9, .04, '#33383d').hecho(), cara: new T.PlaneGeometry(1.64, .82) };
  }
  function pinchos(w) { const m = new Molde(), n = Math.round((w - 1.1) / .34); for (let i = 0; i < n; i++) { m.caja(i * .34, .02, 0, .3, .03, .34, i % 2 ? '#1c1f22' : '#30363b', 0, 0, i % 2 ? .05 : -.05); for (const z of [-.1, .1]) m.tubo(i * .34, .04, z, .025, .003, .11, '#c9ced2', 0, 0, 0, 5); } return m.hecho(); }
  function levanta(id) {
    const q = SITIOS.find((s) => s[0] === id), cl = g.CHECKS.find((k) => k.s && Math.hypot(k.x - q[2], k.z - q[3]) < 40), n = cl ? { s: cl.s, t: (cl.x - cl.s.ax) * cl.s.dx + (cl.z - cl.s.az) * cl.s.dz } : g.nearSeg(q[2], q[3], 160, (s) => s.drive && s.len > 26); if (!n) return null; piezas();
    const s = n.s, t = cl ? n.t : lim(n.t, Math.min(12, s.len / 2), Math.max(s.len - 12, s.len / 2)), x = s.ax + s.dx * t, z = s.az + s.dz * t, G = new T.Group(), ck = { id, n: q[1], x, z, dx: s.dx, dz: s.dz, w: s.w ?? 7, gc: q[4] === 'gc', G, conos: [], cars: [], L: [], cl, cd: 0, perro: !op.directo && (id === 'costa' || id === 'pantanos' || id === 'sanramon'), dec: null };
    const P = (l, a) => ({ x: x + s.dx * l - s.dz * a, z: z + s.dz * l + s.dx * a }); ck.P = P; const yaw = Math.atan2(s.dx, s.dz), h = ck.w / 2;
    for (const sd of [1, -1]) { for (let i = 0; i < 6; i++) { const c = P(sd * (-34 + i * 5), i * .04 * sd); ck.conos.push({ ...c, y: 0, vx: 0, vz: 0, vy: 0, r: 0 }); } const c = P(sd * -52, sd * (h + .9)), y = g.hgt(c.x, c.z), m = new T.Mesh(geo.pie, g.matCar), f = new T.Mesh(geo.cara, matS), a = yaw + (sd > 0 ? Math.PI : 0); gorro(m, c.x, c.z, y, a); f.position.set(0, 1.75, .01); m.add(f); G.add(m); }
    ck.im = new T.InstancedMesh(geo.cono, g.matCar, ck.conos.length); ck.im.castShadow = !op.directo; ck.im.frustumCulled = false; G.add(ck.im); mueve(ck, 0);
    if (cl) { ck.L = cl.cops; ck.cars = g.cars.filter((c) => c.checkCar && Math.hypot(c.x - x, c.z - z) < 24); } else { for (const sd of [1, -1]) { const c = g.makeCar(q[4] === 'gc' ? 'gc' : 'pl'), o = P(sd * MEDIDAS.coche, sd * (h + 1.3)); c.x = o.x; c.z = o.z; c.yaw = yaw + (sd > 0 ? 0 : Math.PI) + .12; Object.assign(c, { mode: 'parked', driver: true, keep: true, checkCar: true, noSteal: true }); g.placeCar(c); ck.cars.push(c); } for (const sd of [1, -1]) { const o = P(sd * -1.5, sd * (h + .5)), b = g.newCop(o.x, o.z, ck.gc); b.st = 'check'; b.patrol = true; b.yaw = Math.atan2(-s.dx * sd, -s.dz * sd); ck.L.push(b); } }
    ck.casa = ck.L.map((b) => ({ x: b.x, z: b.z, yaw: b.yaw })); ck.luz = [0, 1].map((i) => { const m = new T.Mesh(new T.BoxGeometry(.22, .16, .22), new T.MeshBasicMaterial({ color: '#1b5cff' })), o = P(0, (i ? 1 : -1) * (h + 1.6)); m.position.set(o.x, g.hgt(o.x, o.z) + 1.1, o.z); G.add(m); return m; }); g.scene.add(G); M.set(id, ck); return ck;
  }
  function quita(id) { const ck = M.get(id); if (!ck || X?.ck === ck) return; M.delete(id); g.scene.remove(ck.G); ck.im.dispose(); ck.tira?.geometry.dispose(); if (!ck.cl) { for (const c of ck.cars) if (g.cars.includes(c) && c !== p.car && c.mode !== 'chase') g.removeCar(c); for (const b of ck.L) { const i = g.brawlers.indexOf(b); if (i >= 0 && b.st !== 'fight') { g.brawlers.splice(i, 1); g.scene.remove(b.g); } } } }
  const M4 = T && new T.Matrix4(), Q4 = T && new T.Quaternion(), E4 = T && new T.Euler(), V4 = T && new T.Vector3(), U4 = T && new T.Vector3(1, 1, 1);
  /** Los conos salen volando si los atropellas. */
  function mueve(ck, dt) {
    let vivo2 = dt === 0; const c = p.car, vc = c ? v(c) : 0; ck.conos.forEach((o, i) => {
      if (c && vc > 1.5 && Math.abs(c.x - o.x) < 3 && Math.abs(c.z - o.z) < 3 && o.y < .5) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), l = (o.x - c.x) * s + (o.z - c.z) * k, a = (o.x - c.x) * k - (o.z - c.z) * s; if (Math.abs(l) < 2.4 && Math.abs(a) < 1.05) { o.vx = c.vx * 1.15 + k * a * 2; o.vz = c.vz * 1.15 - s * a * 2; o.vy = 1.5 + vc * .16; o.w = 4 + R() * 8; g.uiSnd('punch'); if (X?.ck === ck && X.f === 'manda') X.mosq += 6; } }
      if (o.vy || o.y > 0 || o.vx) { vivo2 = true; o.vy -= 14 * dt; o.y += o.vy * dt; o.x += o.vx * dt; o.z += o.vz * dt; o.r += (o.w ?? 0) * dt; if (o.y <= 0) { o.y = 0; o.vy = o.vy < -2 ? -o.vy * .35 : 0; o.vx *= .6; o.vz *= .6; o.r = 1.45; if (Math.hypot(o.vx, o.vz) < .3) o.vx = o.vz = o.vy = 0; } }
      if (vivo2) { ck.im.setMatrixAt(i, M4.compose(V4.set(o.x, g.hgt(o.x, o.z) + o.y + (o.r ? .12 : .02), o.z), Q4.setFromEuler(E4.set(o.r, i, 0)), U4)); ck.im.instanceMatrix.needsUpdate = true; }
    });
  }

  // ---------- lo que pasa contigo ----------
  const lleva = () => ({ drogas: Object.keys(S.inv).filter((k) => S.inv[k] > 0 && g.ITEMS[k]?.k === 'droga'), armas: Object.keys(S.weap).filter((k) => S.weap[k] && k !== 'puno') }), propio = (c) => c.mine || c.ownId || c.checkCar;
  const jefe = () => X.ck.L.find(vivo), quien = () => X.ck.gc ? 'Guardia Civil' : 'Policía Local', dice = (text, opts) => g.openDialog({ name: quien(), text, opts });
  function manda(ck, s) {
    const c = p.car, pr = v(c) * 3.6 > 55, o = { noche: noche(), fama: ley.est?.a ?? 0, raro: !!(c.blin || c.coraza || !propio(c)), prisa: pr }; ck.cd = 75; if (R() > paran(o)) { ck.dec = 'pasa'; return; }
    ck.dec = 'para'; X = { ck, s, f: 'manda', t: 0, mosq: pr ? 25 : 0, exceso: pr, esc: false, c, pas: [], w: ck.w }; g.uiSnd('notif'); g.hint(pr ? 'Vienes muy deprisa. El agente te da el alto' : 'El agente levanta la mano: para a su altura', 2.6); nx().n++;
    const o2 = ck.P(s * MEDIDAS.pinchos, 0); ck.tira ??= new T.Mesh(pinchos(ck.w), g.matCar); const a = Math.atan2(ck.dx * s, ck.dz * s); ck.tira.rotation.y = a; ck.tira.position.set(o2.x + ck.dz * s * (ck.w / 2), g.hgt(o2.x, o2.z) + .05, o2.z - ck.dx * s * (ck.w / 2)); ck.tira.rotation.y = Math.atan2(ck.dx * s, ck.dz * s) + Math.PI; ck.tira.visible = true; ck.G.add(ck.tira);
  }
  const suelta = (ck, t = 75) => { ck.dec = null; ck.cd = t; if (ck.tira) ck.tira.visible = false; vuelve(ck); }, vuelve = (ck) => ck.L.forEach((b, i) => { if (vivo(b) && ck.casa[i] && b.st !== 'fight') b.vaA = ck.casa[i]; });
  function acaba() { const q = X; X = null; p.ocupado = false; panel(''); if (q) suelta(q.ck); }
  function fuga(txt) { const q = X; if (!q) return; const ck = q.ck; panel(''); p.ocupado = false; g.closeDlg(); q.f = 'fuga'; q.t = 0; S.grace = 0; g.setWanted(Math.max(S.wanted, 2)); ley.mueve?.(-4); g.banner('¡TE HAS SALTADO EL CONTROL!', txt ?? 'Pinchos a la salida: busca el hueco de la cuneta', 3); for (const c of ck.cars) if (g.cars.includes(c) && !c.burnt) { c.mode = 'chase'; c.checkCar = false; c.keep = false; c.noSteal = false; } for (const b of ck.L) if (vivo(b)) { b.vaA = null; b.st = 'fight'; } }
  function pincha(c) { if (c.pinch) return; c.pinch = 1; g.sacude(.5); g.uiSnd('crash'); g.puff(g.smokeMat, c.x, c.mesh.position.y + .2, c.z, 8, { s0: .3, s1: 1.2, vy0: .5, vy1: 2, life: .8, spread: 2 }); g.banner('RUEDAS PINCHADAS', 'Corre menos y se va de lado. Escóndete y cámbialas', 3); }

  // la parada: de aquí en adelante mandan ellos
  function parado() {
    X.f = 'parado'; X.t = 0; X.c.vx = X.c.vz = 0; const b = jefe(), c = X.c; if (!b) return acaba(); const k = Math.cos(c.yaw), s = Math.sin(c.yaw); b.vaA = { x: c.x + k * 1.75 + s * .3, z: c.z - s * 1.75 + k * .3, yaw: c.yaw - Math.PI / 2 }; X.b = b; panel(quien(), 'Se acerca a la ventanilla. Quieto y con las manos en el volante');
  }
  const FR = ['Buenas noches. Pare el motor y deme las llaves y la documentación.', 'Buenas. Motor apagado, llaves en el salpicadero y la documentación, por favor.'];
  function papeles() {
    X.f = 'habla'; const c = X.c; if (X.exceso) X.pas.push(['Circular a más del doble de lo permitido al llegar a un control', 300, 1]);
    dice(noche() ? FR[0] : FR[1], [
      ['Apagar el motor y darle los papeles', () => { X.llaves = true; if (!propio(c)) return ajeno(); sigue('Todo a su nombre. Un momento.'); }],
      ['Preguntar por qué me paran', () => { X.mosq += 10; dice('Porque es un control y le ha tocado. Las llaves, por favor.', [['Dárselas', () => { X.llaves = true; if (!propio(c)) return ajeno(); sigue('Gracias.'); }], ['Pisar a fondo', () => fuga()]]); }],
      ['Pisar a fondo', () => fuga()]]);
  }
  function ajeno() { dice('Este coche no está a su nombre. ¿De quién es?', [['De mi primo, me lo ha dejado', () => { if (R() < lim(.5 + (ley.est?.a ?? 0) / 200 - X.mosq / 200, .1, .85)) sigue('Pues dígale que lleve los papeles en regla.'); else { X.pas.push(['Vehículo sustraído: queda inmovilizado', 900, 3]); X.robado = true; X.mosq += 20; sigue('Pues su primo ha denunciado el robo esta mañana.'); } }], ['La verdad: no es mío', () => { X.pas.push(['Vehículo sustraído, reconocido por el conductor', 450, 2]); X.robado = true; sigue('Al menos lo reconoce. Constará.'); }]]); }
  function sigue(t) { const b = g.multas.bac(), al = noche() || b > .1; dice(t + (al ? ' Ahora va a soplar. Aire sin parar y sin soltar.' : ' Vamos a echar un vistazo al vehículo.'), al ? [['Soplar', () => { g.closeDlg(); X.f = 'sopla'; X.sf = .2; X.ok = 0; X.t = 0; }], ['Negarme a soplar', () => { X.pas.push(['Negarse a la prueba de alcoholemia: es delito', 1500, 3]); X.mosq += 30; antes(); }]] : [['Adelante', antes], ['No tienen derecho', () => { X.mosq += 25; dice('Lo tenemos. Y ahora vamos a mirar con más ganas.', [['Vale, vale', antes]]); }]]); }
  function antes() { dice('Salga despacio, abra el maletero y quédese aquí con mi compañero.', [['Abrir el maletero y colaborar', registra], ['Avisar de lo que llevo antes de que lo encuentren', () => { X.avisa = true; registra(); }], ['Empujarle y salir corriendo', () => { g.closeDlg(); X.sinCoche = true; g.pullOut(); fuga('Se han quedado con las llaves y con el coche'); }]]); }
  function registra() { g.closeDlg(); X.f = 'registro'; X.t = 0; X.paso = 0; X.hall = { drogas: [], armas: [] }; X.lleva = lleva(); g.uiSnd('door'); const b = jefe(); X.b = b; vaPuesto(); if (X.ck.perro && !X.can) X.can = ponPerro(); }
  const PUESTOS = [['la guantera', 1.7, .7], ['debajo de los asientos', 1.7, -.5], ['el maletero', 0, -3], ['las ruedas y los bajos', -1.8, -1]];
  function vaPuesto() { const c = X.c, [, a, l] = PUESTOS[X.paso], k = Math.cos(c.yaw), s = Math.sin(c.yaw), x = c.x + k * a + s * l, z = c.z - s * a + k * l; if (X.b) X.b.vaA = { x, z, yaw: Math.atan2(c.x - x, c.z - z), acc: X.paso === 2 ? 'Interactuar' : 'Agachado' }; X.tp = 0; }
  function ponPerro() { const G2 = extra.perro?.(0) ?? window.__next?.bancal?.perro?.(0); if (!G2) return null; const m = new T.Mesh(G2, g.matCar); m.scale.setScalar(.8); g.scene.add(m); return { m, a: 0 }; }
  function mira1() {
    const i = X.paso, o = { mosqueo: X.mosq, escondido: X.esc, perro: !!X.can }, dr = X.lleva.drogas.filter((k) => !X.hall.drogas.includes(k)), ar = X.lleva.armas.filter((k) => !X.hall.armas.includes(k)); if (i === 3 && X.mosq < 30) return;
    for (const [L, q, que] of [[dr, X.hall.drogas, 'droga'], [ar, X.hall.armas, 'arma']]) for (const k of L) if (X.avisa || R() < encuentran(que, o) * [.3, .4, .6, .5][i]) { q.push(k); if (!X.avisa) g.hint(`«¿Y esto?» Ha encontrado algo en ${PUESTOS[i][0]}`, 2); g.uiSnd('notif'); }
  }
  function resuelve() {
    if (X.can) { g.scene.remove(X.can.m); X.can = null; } panel(''); const q = X, b = q.alc ?? 0, L = g.multas.items({ bac: b, drugs: q.hall.drogas, arms: q.hall.armas, extra: q.pas }), sev = Math.max(0, ...L.map((i) => i[2])), arma = q.hall.armas.some((k) => g.WEAP[k]?.gun), preso = q.robado && sev >= 3 || arma && !q.avisa || L.filter((i) => i[2] >= 3).length > 1, st = q.mosq > 45 && !L.length;
    if (!L.length) { X = null; p.ocupado = false; suelta(q.ck, 240); nx().ok++; ley.mueve?.(1); prog.da(20, 'control pasado'); g.openDialog({ name: q.ck.gc ? 'Guardia Civil' : 'Policía Local', text: st ? 'Está limpio. La próxima vez, con mejor educación acabamos antes. Circule.' : 'Todo en orden. Tenga las llaves. Buen viaje, y despacio.', opts: [['Arrancar', () => g.closeDlg()]] }); return; }
    const mitad = q.avisa ? 'Ha colaborado, y consta en la denuncia.\n\n' : ''; if (q.avisa) for (const i of L) i[1] = Math.round(i[1] * .6 / 10) * 10; X = null; p.ocupado = false; suelta(q.ck, 240); const inm = sev >= 3 || b > .25 || q.robado;
    g.multas.dlg(quienDe(q.ck), L, { pre: (q.alc !== undefined ? `El alcoholímetro marca ${b.toFixed(2)} mg/l.\n\n` : '') + mitad + (preso ? 'Queda detenido. Primero la denuncia, y luego al cuartel.\n\n' : ''), drugs: q.hall.drogas, arms: q.hall.armas, walk: inm, done: () => { if (preso) setTimeout(() => { if (!S.inside && S.over <= 0) { g.closeDlg(); g.detener(); } }, 2600); } });
  }
  const quienDe = (ck) => ck.gc ? 'Guardia Civil' : 'Policía Local';

  // ---------- cambiar las ruedas ----------
  const puerta = { x: 0, z: 0, r: 0, label: 'Cambiar las ruedas pinchadas', short: 'CAMBIAR RUEDAS', act: () => { if (pin) return; const c = puerta.c; if (!c || S.wanted > 1) return g.hint('Con la policía encima no hay quien cambie una rueda', 2.4); pin = { c, t: 0 }; p.ocupado = true; p.g.userData.accion = { n: 'Agachado', bucle: true, t: 0, v: 1 }; g.uiSnd('door'); } }; g.DOORS.push(puerta);
  function rueda(dt) {
    const c = p.car; if (c?.pinch && !c.bike) { const w = v(c); if (w > 8) { const k = Math.exp(-dt * (w - 8) * .16); c.vx *= k; c.vz *= k; } c.yaw += Math.sin(performance.now() / 260) * dt * .22 * lim(w / 8, 0, 1); if (w > 5 && R() < dt * 9) g.puff(g.sparkMat, c.x - Math.sin(c.yaw) * 1.4, c.mesh.position.y + .15, c.z - Math.cos(c.yaw) * 1.4, 1, { s0: .06, s1: .14, vy0: .5, vy1: 1.6, life: .25, spread: 1 }); puerta.c = c; }
    if (pin) { pin.t += dt; p.vx = p.vz = 0; panel('Cambiando las ruedas', 'Que no pase nadie', null, pin.t / 6); if (pin.t > 6 || S.wanted > 1) { if (pin.t > 6) { pin.c.pinch = 0; g.hint('Como nuevas', 1.8); g.uiSnd('success'); } pin = null; p.ocupado = false; p.g.userData.accion = null; panel(''); } }
    const q = puerta.c; puerta.r = q?.pinch && !p.car && g.cars.includes(q) ? 3.2 : 0; if (q) { puerta.x = q.x; puerta.z = q.z; }
  }

  function agentes(ck, dt) {
    ck.L.forEach((b, i) => {
      if (!vivo(b) || b.st === 'fight' || b.st === 'stun') return; if (b.vaA) { const o = b.vaA; if (Math.hypot(o.x - b.x, o.z - b.z) > .5) { b.st = 'flee2'; b.nx ??= { tN: 9e9, esq: null, ato: 0, des: 0, lado: 1 }; const a = Math.atan2(o.x - b.x, o.z - b.z) + (X?.c && Math.hypot(X.c.x - b.x, X.c.z - b.z) < 2.2 ? .5 : 0); b.yaw += gira(a - b.yaw) * (1 - Math.exp(-9 * dt)); const w = 2.2 * dt; b.x += Math.sin(a) * w; b.z += Math.cos(a) * w; b.ph += w * 3; b.g.userData.accion = null; g.animWalk(b.g, b.ph, .45, 0); b.g.position.set(b.x, g.hgt(b.x, b.z) + .06, b.z); b.g.rotation.y = b.yaw; b.lle = false; return; } if (!b.lle) { b.lle = true; b.st = 'check'; b.yaw = o.yaw ?? b.yaw; b.g.userData.accion = o.acc ? { n: o.acc, bucle: true, t: 0, v: 1 } : null; if (o === ck.casa[i]) b.vaA = null; } return; }
      const [l, r] = b.g.userData.arms ?? []; if (r && ck.dec && p.car && i === 0) { b.yaw = Math.atan2(p.x - b.x, p.z - b.z); if (ck.dec === 'para') { r.rotation.x = -2.9; r.rotation.z = 0; l.rotation.x = 0; } else { r.rotation.x = -1.4; r.rotation.z = Math.sin(performance.now() / 160) * .6; } }
    });
    const f = Math.floor(performance.now() / 260) % 2; ck.luz.forEach((m, i) => { m.visible = f === i; });
  }
  function lleva1(dt) {
    const { ck, c, s } = X, q = carril(ck, c.x, c.z, s); X.t += dt;
    if (X.f === 'fuga') { const a = X.la ?? q; if (p.car === c && a.l < MEDIDAS.pinchos && q.l >= MEDIDAS.pinchos && pisa(q.a - .8, q.a + .8, X.w) && !c.bike) pincha(c); X.la = q; if (X.t > 8 || q.l > 70 || p.car !== c) { const k = X; X = null; suelta(k.ck, 300); } return; }
    if (S.wanted > 0 || !vivo(jefe()) || S.mission && !S.mission.control || S.over > 0) { if (X.can) g.scene.remove(X.can.m); return acaba(); }
    if (X.f === 'manda') {
      if (p.car !== c) { X.sinCoche = true; return fuga('Bajarse y correr también es saltárselo'); } const w = v(c), falta = -q.l; X.min = Math.min(X.min ?? 99, falta);
      if (falta > X.min + 8 && falta > 8 && w > 3) { if (X.min > MEDIDAS.vuelta) { g.hint('Has dado la vuelta a tiempo. Te has escaqueado', 3); prog.da(15, 'escaqueo'); nx().esc = (nx().esc ?? 0) + 1; return acaba(); } return fuga('Te han visto dar la vuelta'); }
      if (falta < -MEDIDAS.pasa) return fuga(); if (Math.abs(falta) < MEDIDAS.caja && w < .7 && Math.abs(q.a) < X.w) return parado();
      const L = lleva(), algo = L.drogas.length || L.armas.length; panel(falta > 0 ? `Alto en ${Math.max(0, Math.round(falta))} m` : 'Para aquí mismo', w * 3.6 > 40 ? 'Frena: más despacio' : 'Para a la altura del agente', algo && !X.esc ? 'Esconder lo que llevo (H)' : null, null, () => { if (X?.esc) return; X.esc = true; if (falta < 16) { X.mosq += 30; g.hint('Te ha visto agacharte. Mal asunto', 2.4); } else g.hint('Bajo el asiento. Que no miren mucho', 2.2); }); return;
    }
    if (p.car === c) { c.vx = c.vz = 0; c.fw = 0; } p.ocupado = X.f !== 'manda';
    if (X.f === 'parado') { if (X.b?.lle || X.t > 7) { panel(''); papeles(); } return; }
    if (X.f === 'sopla') { X.sf = sopla(X.sf, pulsa, dt); const bien = X.sf > .55 && X.sf < .85; if (bien) X.ok += dt; else if (X.t > 1) X.ok = Math.max(0, X.ok - dt * .5); panel('Alcoholímetro', X.ok > 0 ? `Sigue así: ${Math.max(0, 3 - X.ok).toFixed(1)} s` : 'Mantén la aguja en la franja', 'Soplar (Espacio)', X.sf); H.classList.add('sop'); if (X.ok >= 3) { X.alc = g.multas.bac(); H.classList.remove('sop'); panel(''); antes(); } else if (X.t > 14) { X.t = 0; X.fa = (X.fa ?? 0) + 1; X.mosq += 15; if (X.fa > 1) { H.classList.remove('sop'); X.pas.push(['No completar la prueba de alcoholemia', 1000, 2]); antes(); } else g.hint('«Eso no es soplar. Otra vez.»', 2.2); } return; }
    if (X.f === 'registro') {
      if (X.can) { X.can.a += dt * 1.3; const a = X.can.a, x = c.x + Math.sin(a) * 2.9, z = c.z + Math.cos(a) * 2.9; X.can.m.position.set(x, g.hgt(x, z) + .04 + Math.abs(Math.sin(a * 9)) * .04, z); X.can.m.rotation.y = a + Math.PI / 2; }
      X.tp += dt; panel(`Registran ${PUESTOS[X.paso][0]}`, X.can ? 'El perro da vueltas al coche' : X.mosq > 40 ? 'Van a conciencia' : 'Un vistazo rápido', null, (X.paso + lim(X.tp / 3.4, 0, 1)) / 4); if (X.tp > 3.4 || X.tp > 1.6 && X.b?.lle && X.mosq < 20) { mira1(); if (++X.paso > 3) return resuelve(); vaPuesto(); }
    }
  }
  /** Alguien avisa por el grupo si vas hacia uno. */
  function chiva() { for (const id of montados(S.dayN ?? 0, hora())) { const q = SITIOS.find((s) => s[0] === id), d = Math.hypot(p.x - q[2], p.z - q[3]); if (q[5] || d > 900 || d < 160 || aviso[id] === Math.floor(hora() / 6)) continue; aviso[id] = Math.floor(hora() / 6); if (R() < .65) { g.hint(`${g.pickM(['El Primo', 'Fonsi', 'La Fabiola'])}: «Ojo, hay control en ${q[1]}. Da la vuelta o ve limpio»`, 4.5); return; } } }
  const api = {
    SITIOS, M, get X() { return X; }, levanta, quita, manda, fuga, montados: () => montados(S.dayN ?? 0, hora()), pincha,
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; rueda(dt); if (X) lleva1(dt); for (const ck of M.values()) { if (Math.hypot(ck.x - p.x, ck.z - p.z) > 130) continue; mueve(ck, dt); agentes(ck, dt); if (X?.ck !== ck) ck.cd -= dt; }
      if ((tG -= dt) > 0) return; tG = .3; for (const k of g.CHECKS) k.cd = 1e9;
      const L = S.inside ? [] : api.montados(); if (S.mission?.control && !L.includes(S.mission.control)) L.push(S.mission.control); for (const id of L) { const q = SITIOS.find((s) => s[0] === id); if (!M.has(id) && Math.hypot(q[2] - p.x, q[3] - p.z) < 260) { levanta(id); break; } } for (const [id, ck] of M) if (Math.hypot(ck.x - p.x, ck.z - p.z) > (L.includes(id) ? 340 : 170)) quita(id);
      const c = p.car; if (!X) for (const ck of M.values()) { const d = Math.hypot(ck.x - p.x, ck.z - p.z); if (ck.dec === 'pasa' && d > 40) ck.dec = null; if (!aplica(c) || S.wanted > 0 || ck.cd > 0 || ck.dec || S.mission && !S.mission.control || g.uiOpen() || d > MEDIDAS.manda || !vivo(ck.L[0])) continue; const s = c.vx * ck.dx + c.vz * ck.dz >= 0 ? 1 : -1, q = carril(ck, c.x, c.z, s); if (q.l < -14 && q.l > -MEDIDAS.manda && Math.abs(q.a) < ck.w && v(c) > 2) { manda(ck, s); break; } }
      if (c && (tA -= .3) <= 0) { tA = 25; if (!S.mission) chiva(); }
    },
  };
  return api;
}
