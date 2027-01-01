// El arma, en la mano de verdad: en tercera persona se ve lo que llevas (antes colgaba del muñeco antiguo, que está escondido), los dedos se
// cierran sobre la empuñadura y, al apuntar, los dos brazos la sujetan y el cañón va adonde se mira. Vale para ti y para quien te dispara.
import { GESTOS, agarre, gestoDe } from './manos.js';
const T = globalThis.window?.THREE, ARRIBA = T && new T.Vector3(0, 1, 0);
/** Dónde se pone el codo: a y t son hombro y muñeca, l1 y l2 lo que miden brazo y antebrazo, polo hacia dónde cae. Escribe el codo en sale. */
export function codo(a, t, l1, l2, polo, sale) {
  const V3 = a.constructor, d = new V3().subVectors(t, a), L = Math.min(Math.max(d.length(), Math.abs(l1 - l2) + .01), (l1 + l2) * .999); d.normalize(); t.copy(a).addScaledVector(d, L); // si no llega, la mano se queda donde da el brazo
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), P = new V3().copy(polo).addScaledVector(d, -polo.dot(d)).normalize(); return sale.copy(a).addScaledVector(d, x).addScaledVector(P, h);
}
/** Culatazo de cada arma: [empuje hacia atrás en metros, cuánto se levanta el cañón en radianes, lo que tarda en volver]. */
export const COZ = { pistola: [.05, .2, 9], revolver: [.075, .34, 7], taser: [.02, .05, 12], subfusil: [.03, .06, 16], fusil: [.045, .075, 13], escopeta: [.12, .26, 5.5], precision: [.13, .2, 5] };
/** Avance suave de a hacia b, igual a 30 que a 120 imágenes por segundo. */
export const hacia = (a, b, v, dt) => a + (b - a) * (1 - Math.exp(-v * dt));
export function creaPorte(g, op, { arsenal, gente, vista, alza }) {
  const p = g.player, armas = new WeakMap(), AG = {}, repon = [], v = (() => { const L = Array.from({ length: 10 }, () => new T.Vector3()); let i = 0; return () => L[i++ % 10]; })(), Qa = new T.Quaternion(), Qb = new T.Quaternion(), Qc = new T.Quaternion(), QT = new T.Quaternion(), Qm = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), M = new T.Matrix4(), M2 = new T.Matrix4(), UNO = new T.Vector3(1, 1, 1), TILT = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -.95); let mia = null, ult = 0, dt = .016, balas = -1, eq0 = ''; const est = new WeakMap(), estado = (gr) => { let e = est.get(gr); if (!e) est.set(gr, e = { k: 0, coz: 0, t0: 0 }); return e; }, Qn = new T.Quaternion(), EJE = new T.Vector3();
  const guarda = (b) => repon.push([b, b.quaternion.clone()]);
  /** Gira un hueso (en el mundo) para que «hijo» quede en la dirección de t. */
  function apuntaA(b, hijo, t) { const o = b.getWorldPosition(v()), d = hijo.getWorldPosition(v()).sub(o).normalize(); Qa.setFromUnitVectors(d, v().copy(t).sub(o).normalize()); b.parent.getWorldQuaternion(Qb); b.getWorldQuaternion(Qc).premultiply(Qa); b.quaternion.copy(Qb.invert().multiply(Qc)); b.updateMatrixWorld(true); }
  function brazo(B, z, ag, X, q, polo, w = 1) {
    const i0 = repon.length;
    const U = B['upperarm_' + z], L = B['lowerarm_' + z], H = B['hand_' + z], a = U.getWorldPosition(v()), e = L.getWorldPosition(v()), m = H.getWorldPosition(v()), t = v().copy(ag.m).applyQuaternion(q).add(X); guarda(U); guarda(L); guarda(H);
    const c = codo(a, t, a.distanceTo(e), e.distanceTo(m), polo, new T.Vector3()); apuntaA(U, L, c); apuntaA(L, H, t); L.getWorldQuaternion(Qb).invert(); H.quaternion.copy(Qb.multiply(Qa.copy(q).multiply(ag.q))); if (w < .995) for (let i = i0; i < i0 + 3; i++) { const [b, de] = repon[i]; b.quaternion.slerpQuaternions(de, Qn.copy(b.quaternion), w); } U.updateMatrixWorld(true);
  }
  /** Inclina la espalda en el mundo alrededor del eje que va de hombro a hombro (positivo, hacia delante). */
  function espalda(B, yaw, ang) { const L = ['spine_01', 'spine_02', 'spine_03'].map((n) => B[n]).filter(Boolean); if (!L.length || Math.abs(ang) < .004) return; EJE.set(Math.cos(yaw), 0, -Math.sin(yaw)); for (const b of L) { guarda(b); Qa.setFromAxisAngle(EJE, ang / L.length); b.parent.getWorldQuaternion(Qb); b.getWorldQuaternion(Qc).premultiply(Qa); b.quaternion.copy(Qb.invert().multiply(Qc)); b.updateMatrixWorld(true); } }
  function lleva(gr, k, apunta, yaw, pit, suya) {
    const sk = gr.userData.sk; if (!sk?.on || !sk.root || !sk.nxN) return null; const mod = gente.M[sk.nxN], G = arsenal.forma(k); if (!mod || !G) return null;
    const B = sk.bones, W = arsenal.W[k], ge = gestoDe(k, W), K = sk.nxN + ge, ag = AG[K] ??= agarre(mod.root, GESTOS[ge]); let a = armas.get(sk.root); if (!a) { a = new T.Mesh(G, g.matCar); a.matrixAutoUpdate = false; a.castShadow = true; armas.set(sk.root, a); a.userData.de = sk.root; }
    if (a.parent !== B.hand_r) B.hand_r.add(a); a.geometry = G; a.visible = true; gr.updateWorldMatrix(true, false); sk.root.updateMatrixWorld(true);
    // el arma cuelga del hueso de la mano con el giro justo del agarre: vaya donde vaya la mano, va bien cogida
    const s = B.hand_r.getWorldScale(v()).x; M2.compose(ag.r.m, ag.r.q, UNO).invert(); if (ge === 'mango') M2.multiply(M.makeRotationFromQuaternion(TILT)); a.matrix.copy(M.makeScale(1 / s, 1 / s, 1 / s).multiply(M2)); a.matrixWorldNeedsUpdate = true;
    for (const [n, q] of ag.r.dedos) { guarda(B[n]); B[n].quaternion.copy(q); }
    const larga = ge === 'larga', e = estado(gr), z = COZ[k] ?? COZ.pistola; const rec = suya && window.__next?.cargador?.recargando ? 1 : 0; e.k = hacia(e.k, apunta ? 1 : rec * .86, apunta ? 15 : 9, dt); e.coz = e.coz < .002 ? 0 : e.coz * Math.exp(-z[2] * dt); const m = e.k * e.k * (3 - 2 * e.k); if (e.arma !== k) { if (e.arma) { e.k = 0; e.saca = 1; } e.arma = k; } e.saca = Math.max(0, (e.saca || 0) - dt * 3.2);
    // vivo: respira, el paso mueve el arma, al cambiarla sube desde la cadera y al recargar la mano baja a por el cargador
    e.v = hacia(e.v || 0, suya ? Math.hypot(p.vx || 0, p.vz || 0) : 0, 8, dt); e.p = (e.p || 0) + dt * (1.7 + e.v * 2.1); e.r = hacia(e.r || 0, rec, 9, dt); e.rt = rec ? (e.rt || 0) + dt : 0; const an = Math.min(1, e.v / 5), vy = Math.sin(e.p * 2) * (.004 + an * .016), vx = Math.cos(e.p) * (.004 + an * .014), giro = Math.sin(e.p * .7) * .008 + vx * .8;
    if (W?.gun && (m > .01 || larga)) {
      const c = e.coz * m; espalda(B, yaw, (.09 - pit * .3) * m - c * z[1] * .5); // se echa un poco adelante, la espalda acompaña a la mirada y encaja el golpe
      const C = B.upperarm_l.getWorldPosition(v()).add(B.upperarm_r.getWorldPosition(v())).multiplyScalar(.5).clone(), de = v().set(-Math.cos(yaw), 0, Math.sin(yaw)).clone();
      QT.setFromEuler(E.set(.62, yaw + .72, .1)); Qm.setFromEuler(E.set(-pit - c * z[1] + vy * .9 + e.r * .38 + e.saca * .7, yaw + giro + e.r * .22, giro * 1.6 - e.r * .3)); QT.slerp(Qm, m); const f = v().set(0, 0, 1).applyQuaternion(Qm).clone();
      const alto = C.clone().addScaledVector(f, (larga ? .33 : .44) - c * z[0]).addScaledVector(ARRIBA, (larga ? .055 : .13) + c * z[0] * .35 + vy - e.r * .07 - e.saca * .22).addScaledVector(de, (larga ? .13 : .03) + vx), X = C.addScaledVector(v().set(Math.sin(yaw), 0, Math.cos(yaw)), .2).addScaledVector(ARRIBA, -.27).addScaledVector(de, .13).lerp(alto, m), w = larga ? 1 : m;
      const polo = v().copy(ARRIBA).multiplyScalar(-1).addScaledVector(de, .55).clone(); brazo(B, 'r', ag.r, X, QT, polo, w); polo.set(0, -1, 0).addScaledVector(de, -.45); const XL = e.r > .02 ? X.clone().addScaledVector(ARRIBA, -.3 * e.r * Math.abs(Math.sin(e.rt * 4.2))).addScaledVector(de, -.1 * e.r) : X; brazo(B, 'l', ag.l, XL, QT, polo, w); if (w > .5) for (const [n, q] of ag.l.dedos) { guarda(B[n]); B[n].quaternion.copy(q); }
    }
    if (suya) mia = a; return a;
  }
  /** Bajo el paracaídas, las manos arriba en los mandos: con los brazos abiertos parecía un cristo. */
  function cuelga(gr, yaw) {
    const sk = gr.userData.sk, B = sk?.bones; if (!sk?.on || !sk.root || !B?.upperarm_r || !B.upperarm_l) return; gr.updateWorldMatrix(true, false); sk.root.updateMatrixWorld(true);
    for (const z of ['r', 'l']) {
      const U = B['upperarm_' + z], L = B['lowerarm_' + z], H = B['hand_' + z], k = z === 'r' ? 1 : -1, a = U.getWorldPosition(v()).clone(), l1 = a.distanceTo(L.getWorldPosition(v())), l2 = L.getWorldPosition(v()).distanceTo(H.getWorldPosition(v())), de = v().set(-Math.cos(yaw) * k, 0, Math.sin(yaw) * k).clone(); guarda(U); guarda(L);
      const t = a.clone().addScaledVector(ARRIBA, (l1 + l2) * .86).addScaledVector(de, .1).addScaledVector(EJE.set(Math.sin(yaw), 0, Math.cos(yaw)), .1), c = codo(a, t, l1, l2, de, new T.Vector3()); apuntaA(U, L, c); apuntaA(L, H, t);
    }
  }
  /** Dispara con una sola mano (z: 'r' o 'l'): por la ventanilla en X, o delante del hombro si no se dice dónde (en moto). Devuelve la punta del cañón. */
  function unaMano(gr, k, z, X, yaw, pit, w) {
    const sk = gr.userData.sk; if (!sk?.on || !sk.root || !sk.nxN) return null; const mod = gente.M[sk.nxN], G = arsenal.forma(k); if (!mod || !G) return null; const B = sk.bones, ag = AG[sk.nxN + 'corta'] ??= agarre(mod.root, GESTOS.corta), e = estado(gr), c = COZ[k] ?? COZ.pistola;
    if (!suelta1) { suelta1 = new T.Mesh(G, g.matCar); suelta1.castShadow = true; suelta1.frustumCulled = false; g.scene.add(suelta1); } e.coz = e.coz < .002 ? 0 : e.coz * Math.exp(-c[2] * dt); gr.updateWorldMatrix(true, false); sk.root.updateMatrixWorld(true);
    Qm.setFromEuler(E.set(-pit - e.coz * c[1] * .6, yaw, 0)); const f = v().set(0, 0, 1).applyQuaternion(Qm).clone(), de = v().set(-Math.cos(yaw), 0, Math.sin(yaw)).clone(), O = X ? X.clone() : B['upperarm_' + z].getWorldPosition(v()).clone().addScaledVector(f, .5).addScaledVector(ARRIBA, vista.primera ? -.06 : .06).addScaledVector(de, vista.primera ? .1 : 0); O.addScaledVector(f, -e.coz * c[0]);
    const polo = v().set(0, -1, 0).addScaledVector(de, z === 'r' ? .5 : -.5).clone(); const a = B['upperarm_' + z].getWorldPosition(v()).clone(), l = a.distanceTo(B['lowerarm_' + z].getWorldPosition(v())) + B['lowerarm_' + z].getWorldPosition(v()).distanceTo(B['hand_' + z].getWorldPosition(v())), t = v().copy(ag[z].m).applyQuaternion(Qm).add(O).clone(), falta = t.distanceTo(a) - l * .98; if (falta > 0) O.addScaledVector(t.sub(a).normalize(), -falta); // si no llega, el arma viene a la mano
    brazo(B, z, ag[z], O, Qm, polo, w); for (const [n, q] of ag[z].dedos) { guarda(B[n]); B[n].quaternion.copy(q); } suelta1.geometry = G; suelta1.position.copy(O); suelta1.quaternion.copy(Qm); suelta1.visible = w > .6; suelta1.updateMatrixWorld(true);
    return PUNTA.set(0, .025, /fusil|escopeta|precision/.test(k) ? .64 : .17).applyMatrix4(suelta1.matrixWorld);
  }
  /** Coge algo con una mano (z: 'r' o 'l') según un gesto de manos.js: el punto X, con el giro q de lo que se coge. polo: hacia dónde cae el codo. */
  function coge(gr, z, gesto, X, q, polo) { const sk = gr.userData.sk, mod = sk?.on && sk.nxN && gente.M[sk.nxN]; if (!mod) return; const ag = (AG[sk.nxN + gesto] ??= agarre(mod.root, GESTOS[gesto]))[z]; brazo(sk.bones, z, ag, X, q, polo); for (const [n, d] of ag.dedos) { const b = sk.bones[n]; if (b) { guarda(b); b.quaternion.copy(d); } } }
  let suelta1 = null; const PUNTA = new T.Vector3();
  const quita = (gr) => { const r = gr.userData.sk?.root, a = r && armas.get(r); if (a) a.visible = false; };
  return {
    unaMano, coge,
    /** Punta del cañón del arma que llevas, en el mundo. */
    get boca() { return mia?.visible && mia.parent ? new T.Vector3(0, .025, /fusil|escopeta|precision/.test(g.S.eq) ? .64 : .17).applyMatrix4(mia.matrixWorld) : null; },
    antes(cam) {
      const ya = performance.now(); dt = Math.min(.05, Math.max(0, (ya - ult) / 1000)); ult = ya; if (g.S.eq === eq0 && g.S.ammo < balas) estado(p.g).coz = 1; eq0 = g.S.eq; balas = g.S.ammo;
      if (suelta1) suelta1.visible = false; const S = g.S, W = arsenal.W[S.eq], lucha = p.g.userData.accion && !p.g.userData.accion.salto; mia = null;
      if (p.g.visible && S.eq !== 'puno' && W && !p.car && !p.ocupado && !p.cl && !p.nada && S.over <= 0 && !(vista.on && vista.modo === 'primera') && !document.body.classList.contains('nxTiro')) lleva(p.g, S.eq, !!W.gun && !lucha && (vista.apunta || vista.modo === 'hombro'), p.yaw, alza(g.camS.pitch), true); else quita(p.g); if (p.ocupado && p.g.visible && window.__next?.salto?.L?.m === 'para') cuelga(p.g, p.yaw);
      for (const b of g.brawlers) { if (!b.tira) continue; const e = b.g; if (!b.g.visible || b.st === 'down' || b.arma?.visible === false || (e.position.x - cam.position.x) ** 2 + (e.position.z - cam.position.z) ** 2 > (op.directo ? 900 : 2500)) { quita(e); continue; } { const s = estado(e), ti = b.punchT > .2; if (ti && !s.ti) s.coz = 1; s.ti = ti; } lleva(e, b.tira.k, b.st === 'fight', b.yaw ?? e.rotation.y, 0); }
    },
    despues() { for (let i = repon.length; i--;) repon[i][0].quaternion.copy(repon[i][1]); repon.length = 0; },
  };
}
