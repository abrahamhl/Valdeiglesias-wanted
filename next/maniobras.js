// El campo de maniobras: una pista americana con aros, marca y medallas, tirolina, y la noche de maniobras (llegar a la bandera sin que
// te cojan los focos). Es del juego: no consta que el ejército entrene ahí.
import { Molde } from './molde.js';
const T = globalThis.window?.THREE;
export const CAMPO = [2866, -4172];
/** Marca en segundos → medalla: 3 oro, 2 plata, 1 bronce, 0 nada. */
export const MEDALLAS = [['Oro', 48, 1200], ['Plata', 65, 600], ['Bronce', 95, 300]];
export const medalla = (t) => t <= MEDALLAS[0][1] ? 3 : t <= MEDALLAS[1][1] ? 2 : t <= MEDALLAS[2][1] ? 1 : 0;
/** Los aros, en orden: cada uno está encima de su obstáculo, así que no vale rodearlo. */
export const AROS = [[-31, 1.3, 19], [-13, 2, 19], [0, 3.2, 19], [18.5, 2.7, 19], [31, 1.3, 11], [19.5, 5.2, 3], [2, 3.4, 3], [-20, 1.3, 3], [-31, 1.3, -6], [-19, 9.2, -16], [27, 1.4, -16]];
/** Dónde está el foco i en el instante t (metros del campo). */
export const foco = (i, t) => [Math.sin(t * (.42 + i * .07) + i * 2.1) * (22 - i * 3), -2 + Math.sin(t * (.31 + i * .09) + i * 1.3) * 15];
/** ¿Te coge algún foco? (x, z) en metros del campo. */
export const vistoEn = (x, z, t, r = 4.2) => { for (let i = 0; i < 3; i++) { const [a, b] = foco(i, t); if (Math.hypot(a - x, b - z) < r) return true; } return false; };

export function creaManiobras(g, op, { comarca, obrador: O, prog, guion: G, tanque, estrellas }) {
  const S = g.S, p = g.player; if (!comarca.on) return { on: false, antes() {}, tapa: () => false }; const est = () => { const n = prog.nx(); return n.mil && typeof n.mil === 'object' ? n.mil : (n.mil = {}); }, dlg = (name, text, opts = []) => g.openDialog({ name, text, opts: [...opts, ['Hasta luego', () => g.closeDlg()]] }), SA = 'Sargento Cuesta';
  let s = null, C = null, aro = null, tir = null, N = null, focos = null; const TI = [[-19, 8.4, -18.6], [27, 2.2, -16]];
  g.POI.maniobras = { id: 'maniobras', name: 'Campo de maniobras', x: CAMPO[0], z: CAMPO[1], kind: 'nx', rp: { x: CAMPO[0] - 36, z: CAMPO[1] + 24 } };
  O.pon({ id: 'maniobras', n: 'Campo de maniobras', x: CAMPO[0], z: CAMPO[1], yaw: 0, r: 40, lejos: 480, haz(k) {
    const m = k.mol(''), VE = '#4f5a3a', MA = '#7a5632', AR = '#b59f78'; k.mol('tierra').caja(0, -.7, 0, 82, .74, 56, '#8f7f5e'); k.suelo(0, .05, 0, 82, 56); k.valla([[-40.5, 27], [-40.5, -27.5], [40.5, -27.5], [40.5, 27], [-28, 27]], 2, '#59634a'); k.cartel('CAMPO DE MANIOBRAS', -34, 3.4, 27, 8, VE, '#f3ead8'); for (const x of [-38, -30]) k.caja('', x, 0, 27, .3, 3.8, .3, MA); for (const z of [11, -6.5]) for (let x = -26; x < 26; x += 2.6) k.mol('raya').caja(x, .03, z, 1.5, .04, .16, '#e9e2cf');
    const aqui = (x, y, z, w, h, d, c, mo = '') => { k.caja(mo, x, y, z, w, h, d, c, { piso: 0 }); k.planta(x, y + h, z, w, d); };
    // 1 · neumáticos y vallas
    for (let i = 0; i < 6; i++) for (const b of [-.75, .75]) m.pon(new T.TorusGeometry(.48, .17, 6, 12).rotateX(Math.PI / 2), '#1c1e21', -26 + i * 1.15, .16, 19 + b); for (const x of [-17, -13, -9]) { aqui(x, 0, 19, .35, .95, 5, MA); m.caja(x, .95, 19, .5, .08, 5.1, '#c22a20'); }
    // 2 · el muro: se sube agarrándose
    aqui(0, 0, 19, 1.4, 2.05, 6, '#a59b8b', 'ladrillo'); m.barra([-.75, 2.05, 18], [-.75, .2, 18], .035, '#d8c9a0', 5).barra([-.75, 2.05, 20], [-.75, .2, 20], .035, '#d8c9a0', 5);
    // 3 · tocones sobre el barro
    k.mol('tierra').caja(14, .02, 19, 17, .05, 7, '#4a3a28'); k.sube('', 4, 0, 19, 6.6, 1.3, 19, 2.6, MA); aqui(7.5, 0, 19, 1.8, 1.3, 2.6, MA); for (let i = 0; i < 5; i++) { const x = 10.3 + i * 2.3, z = 19 + (i % 2 ? 1.1 : -1.1); k.tubo('', x, 0, z, .62, .56, 1.3, '#8a6440', 10); k.planta(x, 1.3, z, 1.15, 1.15); } aqui(22.4, 0, 19, 2, 1.3, 2.6, MA);
    // 4 · la A, con red
    k.sube('', 25, 0, 3, 20.4, 4.1, 3, 4.6, MA, true); k.planta(19.5, 4.1, 3, 1.9, 4.6); m.caja(19.5, 4, 3, 1.9, .1, 4.6, MA); k.sube('', 14, 0, 3, 18.6, 4.1, 3, 4.6, MA, true); for (const z of [.6, 5.4]) m.barra([25, 0, z], [19.5, 4.1, z], .09, VE, 6).barra([14, 0, z], [19.5, 4.1, z], .09, VE, 6);
    // 5 · la viga
    k.sube('', 11.5, 0, 3, 8.4, 2.3, 3, 1.4, MA, true); k.planta(7.6, 2.3, 3, 1.7, 1.7); m.caja(7.6, 2.2, 3, 1.7, .1, 1.7, MA); k.planta(2, 2.3, 3, 10, .62); m.caja(2, 2.12, 3, 10, .18, .42, '#c9a227'); for (const x of [-2.4, 2, 6.4]) m.barra([x, 0, 1.8], [x, 2.15, 3], .07, VE, 6).barra([x, 0, 4.2], [x, 2.15, 3], .07, VE, 6);
    // 6 · zigzag de sacos
    for (const [x, z, w] of [[-7, 5.4, 5], [-11, .6, 5], [-15, 5.4, 5]]) { k.muro(x, z, .8, w, 1.5); for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) m.pon(new T.SphereGeometry(.5, 8, 5).scale(.85, .5, .95), f % 2 ? AR : '#a48f6a', x, .25 + f * .45, z - w / 2 + .4 + i * .84 + (f % 2 ? .3 : 0)); } for (const x of [-7, -11, -15]) { k.muro(x, 3 + (x === -11 ? -4.6 : 4.6), .3, 3, 1.5); }
    // 7 · la torre y la tirolina
    const tx = -19, tz = -16, H = 7.6; for (const a of [-2, 2]) for (const b of [-2, 2]) k.caja('', tx + a, 0, tz + b, .3, H + 3, .3, VE); k.sube('', -33, 0, -16, -25.5, 3.8, -16, 1.8, MA, true); k.planta(-24, 3.8, -16, 3.2, 3.4); m.caja(-24, 3.7, -16, 3.2, .1, 3.4, MA); k.sube('', -24, 3.8, -18.4, -24, H, -23.4, 1.6, MA, true); k.planta(-22.6, H, -24, 4.4, 1.8); m.caja(-22.6, H - .1, -24, 4.4, .1, 1.8, MA); k.sube('', -20.3, H, -23.4, -20.3, H, -18, 1.4, MA, true); k.planta(-20.3, H, -21, 1.4, 6); m.caja(-20.3, H - .1, -21, 1.4, .1, 6, MA); for (const [x, z, w, d] of [[-22.2, -24.95, 5.4, .1], [-19.55, -21.6, .1, 6.6], [-21.05, -20.5, .1, 4.6]]) { k.muro(x, z, w, d, H + 1, 0, H); m.caja(x, H + .9, z, w, .1, d, '#c9a227'); for (const e of [-.5, .5]) m.caja(x + w * e * .96, H, z + d * e * .96, .09, 1, .09, MA); } k.planta(tx, H, tz, 4.6, 4.6); m.caja(tx, H - .1, tz, 4.6, .1, 4.6, MA); k.mol('tejado').caja(tx, H + 3, tz, 5.2, .16, 5.2, VE); m.barra([tx + 1.8, H + 2.5, -16], [27.4, 2.6, -16], .03, '#1b1d20', 5).caja(27.6, 0, -16, .4, 3, .4, VE); aqui(28.9, 0, -16, 1.4, .3, 4, MA); k.puerta(tx + 1.6, tz, 1.5, 'Tirarse por la tirolina', 'TIROLINA', tirolina, H);
    // bandera, tiendas y sargento
    m.barra([tx - 1.6, H, tz - 1.6], [tx - 1.6, H + 2.8, tz - 1.6], .05, '#d9dcdf', 6); k.suelto(new Molde().caja(.6, 0, 0, 1.2, .75, .04, '#c22a20'), '', tx - 1.6, H + 2, tz - 1.6, (o, dt, w) => { o.rotation.y = Math.sin(w * 1.6) * .3; }); for (const [x, z] of [[33, 20], [33, -4]]) { for (const q of [-1, 1]) m.caja(x, 1.1, z + q * 1.05, 5, .08, 3, VE, 0, q * .82); k.muro(x, z, 5, 3.4, 2.2); } k.caja('', -36, 0, 19, 1.2, 1, 1.2, MA); k.persona(-35.4, 15.6, .8, 'Hablar', ['#4f5a3a', '#b98262', '#3d4630', '#2a2320'], 0, { gorra: '#3d4630' }); k.puerta(-34.6, 16.6, 2.4, 'Hablar con el sargento Cuesta', 'SARGENTO', sargento);
  }, alHacer(q) { s = q; }, cada(q, dt) { if (C) corre(dt); } });

  // ---------- la pista ----------
  function pista() { if (S.mission) return g.hint('Termina antes la misión', 2); if (p.car) g.enterExit(); C = { i: 0, t: 0, p: 0 }; if (!aro) { aro = new T.Mesh(new T.TorusGeometry(1.15, .1, 8, 28), new T.MeshBasicMaterial({ color: '#ffc62e', toneMapped: false })); aro.userData.nxP = true; g.scene.add(aro); } g.hint('El reloj empieza en el primer aro. A los bordes te agarras solo', 3.6); }
  function corre(dt) {
    const c = C, q = AROS[c.i], [x, z] = s.k.W(q[0], q[2]), y = s.k.Y0 + q[1]; if (c.i) c.t += dt; aro.visible = true; aro.position.set(x, y, z); aro.rotation.y += dt * 1.6; if ((c.p -= dt) < 0) { c.p = .3; g.hint(`${c.t.toFixed(0)} s · aro ${c.i + 1} de ${AROS.length}`, .6); }
    if (Math.abs(p.x - s.x) > 48 || Math.abs(p.z - s.z) > 36 || p.car || S.over > 0) { C = null; aro.visible = false; return g.hint('Pista abandonada', 2); } if (Math.hypot(p.x - x, p.z - z) > 2 || Math.abs(p.y + 1 - y) > 1.7) return; c.i++; g.beep(700 + c.i * 50, .1, 'triangle', .2); if (c.i < AROS.length) return; C = null; aro.visible = false; const e = est(), m = medalla(c.t), a = e.m ?? 0, r = !e.t || c.t < e.t; if (r) e.t = Math.round(c.t * 10) / 10; let eu = 40; if (m > a) { for (let i = a + 1; i <= m; i++) eu += MEDALLAS[3 - i][2]; e.m = m; } S.money += eu; g.updMoney(); prog.da(m > a ? 90 : 20, 'maniobras'); g.uiSnd(m ? 'success' : 'click'); g.banner(m ? `MEDALLA DE ${MEDALLAS[3 - m][0].toUpperCase()}` : 'PISTA HECHA', `${c.t.toFixed(1)} s${r ? ' · marca nueva' : ''} · +${eu} €`, 4); g.save();
  }
  function tirolina() { if (tir || p.car) return; tir = { u: 0, v: 3 }; p.ocupado = true; p.vx = p.vz = p.vy = 0; g.uiSnd('door'); }
  function cuelga(dt) { const a = TI[0], b = TI[1]; tir.v = Math.min(17, tir.v + dt * 9); tir.u = Math.min(1, tir.u + tir.v * dt / 46); const u = tir.u, [x, z] = s.k.W(a[0] + 2.4 + (b[0] - a[0] - 2.4) * u, -16); p.x = x; p.z = z; p.y = s.k.Y0 + 7.9 + (.5 - 7.9) * u - Math.sin(u * Math.PI) * .5; p.vx = p.vz = p.vy = 0; p.yaw = s.yaw + Math.PI / 2; if (tir.u >= 1 || S.over > 0) { tir = null; p.ocupado = false; g.sacude(.25); } }

  // ---------- la noche de maniobras ----------
  function noche() {
    const sal = () => { const [x, z] = s.k.W(-34, 22); return { x, z }; }, ban = () => { const [x, z] = s.k.W(-19, -16); return { x, z }; };
    return [G.ve(sal, 'Ponte en la salida', { r: 5, pie: true, al: () => { if (g.hora > 6 && g.hora < 21.5) { g.fade?.(); g.setClock(.93); } }, charla: [[SA, 'La bandera está arriba de la torre. Tres focos y ninguna gana de hacerte amigo'], [SA, 'Si te alumbran, vuelves aquí. Con las manos en la cabeza, por el teatro']] }),
      G.haz('Llega a la bandera sin que te cojan los focos', (st) => { st.v = 0; N = { t: 0, pillado: 0 }; G.guia({ ...ban(), y: s.k.Y0 + 7.6 }); }, (dt, st) => {
        N.t += dt; const x = p.x - s.x, z = p.z - s.z; if (Math.abs(x) > 70 || Math.abs(z) > 60) { N = null; return 'fail'; } if (p.y < s.k.Y0 + 6.5 && vistoEn(x, z, N.t)) { st.v += dt; if (st.v > .35) { st.v = 0; N.pillado++; const q = sal(); g.fade?.(); g.uiSnd('fail'); p.x = q.x; p.z = q.z; p.y = g.hgt(q.x, q.z) + .1; p.vx = p.vz = 0; g.hint('¡Alto! Te han visto. Otra vez desde la salida', 2.6); } } else st.v = Math.max(0, st.v - dt);
        if (p.y > s.k.Y0 + 6.5 && Math.hypot(x + 19, z + 16) < 3) { const l = !N.pillado; N = null; st.limpio = l; if (l) { S.money += 400; g.updMoney(); g.hint('Ni una vez. +400 € de propina', 3); } g.uiSnd('pickup'); return G.fin(true); } return false;
      }, 'Te has ido del campo'),
      G.pelea(sal, 5, 'Equipo azul', 'El equipo azul quiere su bandera', { r: 9 }), G.haz('Bandera entregada', null, () => { const e = est(); e.n = (e.n || 0) + 1; e.d = S.dayN || 0; return true; })];
  }
  function sargento() {
    const e = est(), m = e.m ?? 0, L = [['Hacer la pista', () => { g.closeDlg(); pista(); }]]; if (S.mission?.id === 'man1') return dlg(SA, 'En unas maniobras no se habla con el sargento. Es la primera norma.'); if (m) L.push([e.d === (S.dayN || 0) ? 'Repetir la noche de maniobras (mañana)' : 'La noche de maniobras', () => { if (e.d === (S.dayN || 0)) return g.hint('Una por noche, que luego no hay quien os levante', 2.4); g.closeDlg(); if (S.mission) return g.hint('Termina antes la misión', 2); g.startMission2({ id: 'man1', hidden: 1, name: 'La noche de maniobras', pay: e.n ? 500 : 1500, steps: noche() }); }]);
    if (m === 3) L.push(['Sacar el tanque un rato', () => { g.closeDlg(); const [x, z] = s.k.W(-46, 10); tanque.monta(x, z, Math.PI); g.hint('Con cuidado, que lo firma el sargento', 3); }]); if (estrellas?.est && (prog.nx().luz?.c ?? 0) > 0) L.push(['¿Y la luz del pantano?', () => dlg(SA, 'Nosotros no hemos visto nada. Y si lo hubiéramos visto, sería un globo. Y si no fuera un globo, no estaría usted autorizado. ¿Era redondo?', [['Redondo, sí', () => dlg(SA, 'Entonces era un globo.')]])]);
    dlg(SA, m ? `Medalla de ${MEDALLAS[3 - m][0].toLowerCase()}, ${String(e.t).replace('.', ',')} segundos. ${m < 3 ? `La siguiente está en ${MEDALLAS[2 - m][1]}.` : 'Con el oro te dejo hasta el tanque.'}` : `Once aros, siete obstáculos y un sargento sin prisa. Bronce en ${MEDALLAS[2][1]} segundos, plata en ${MEDALLAS[1][1]} y oro en ${MEDALLAS[0][1]}. ¿Alguna queja?`, L);
  }
  function pintaFocos() {
    if (!focos) { focos = []; const c = new T.CircleGeometry(4.2, 26).rotateX(-Math.PI / 2), h = new T.CylinderGeometry(.3, 4.2, 1, 18, 1, true).translate(0, -.5, 0); for (let i = 0; i < 3; i++) { const G1 = new T.Group(), a = new T.Mesh(c, new T.MeshBasicMaterial({ color: '#fff2b8', transparent: true, opacity: .42, blending: T.AdditiveBlending, depthWrite: false })), b = new T.Mesh(h, new T.MeshBasicMaterial({ color: '#fff2b8', transparent: true, opacity: .07, blending: T.AdditiveBlending, depthWrite: false, side: 2 })); a.position.y = .14; b.position.y = 13; b.scale.y = 13; for (const o of [G1, a, b]) o.userData.nxP = true; G1.add(a, b); g.scene.add(G1); focos.push(G1); } }
    focos.forEach((o, i) => { o.visible = !!N; if (N) { const [x, z] = foco(i, N.t); o.position.set(s.x + x, s.k.Y0, s.z + z); } });
  }
  return {
    on: true, est, pista, noche, sargento, tirolina, get C() { return C; }, get N() { return N; }, get tir() { return tir; }, get s() { return s; }, tapa: (x, z) => Math.abs(x - CAMPO[0]) < 42 && Math.abs(z - CAMPO[1]) < 30,
    antes(dt) { if (!(dt > 0)) return; if (tir) cuelga(dt); if (N && S.mission?.id !== 'man1') N = null; if (N || focos?.[0].visible) pintaFocos(); },
  };
}
