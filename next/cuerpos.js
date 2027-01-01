// Cuerpos con peso: cuando el juego tumba a alguien, en vez de girarlo como un tablón cae con sus articulaciones.
// El juego sigue mandando en dónde está la persona y cuándo se levanta; aquí solo se colocan los huesos.
import { P, creaCuerpo, mueveCuerpo } from './fisica.js';

const T = window.THREE, MAX = 14;
const HUESO = ['pelvis', 'spine_03', 'head', 'lowerarm_l', 'hand_l', 'lowerarm_r', 'hand_r', 'calf_l', 'foot_l', 'calf_r', 'foot_r', 'upperarm_l', 'upperarm_r', 'thigh_l', 'thigh_r'];
const APUNTA = [['neck_01', 'head', P.pecho, P.cabeza], ['upperarm_l', 'lowerarm_l', P.homI, P.codoI], ['lowerarm_l', 'hand_l', P.codoI, P.manoI], ['upperarm_r', 'lowerarm_r', P.homD, P.codoD], ['lowerarm_r', 'hand_r', P.codoD, P.manoD],
  ['thigh_l', 'calf_l', P.cadI, P.rodI], ['calf_l', 'foot_l', P.rodI, P.pieI], ['thigh_r', 'calf_r', P.cadD, P.rodD], ['calf_r', 'foot_r', P.rodD, P.pieD]];

export function creaCuerpos(g, op) {
  const vivos = new Map(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), M = new T.Matrix4(), q = new T.Quaternion(), qp = new T.Quaternion();
  const vec = (v, p) => v.set(p[0], p[1], p[2]);
  // giro del tronco, sacado de cadera, pecho y hombros
  function tronco(p, out) {
    vec(a, p[P.pecho]).sub(vec(c, p[P.pelvis])).normalize();
    b.set(p[P.homI][0] - p[P.homD][0] + p[P.cadI][0] - p[P.cadD][0], p[P.homI][1] - p[P.homD][1] + p[P.cadI][1] - p[P.cadD][1], p[P.homI][2] - p[P.homD][2] + p[P.cadI][2] - p[P.cadD][2]);
    b.addScaledVector(a, -b.dot(a)).normalize(); c.crossVectors(b, a);
    return out.setFromRotationMatrix(M.makeBasis(b, a, c));
  }
  function nace(o, sk) {
    if (HUESO.some((h) => !sk.bones[h]) || !sk.bones.neck_01) return null;
    o.g.updateWorldMatrix(true, true);
    const pts = HUESO.map((h) => sk.bones[h].getWorldPosition(a).toArray());
    let coche = null, dc = 5; for (const k of g.cars) { const d = Math.hypot(k.x - o.x, k.z - o.z); if (d < dc && Math.hypot(k.vx, k.vz) > 4) { dc = d; coche = k; } }
    const base = pts[P.pelvis][1] - .9, gira = (Math.random() - .5) * 3;
    // un coche pega abajo (las piernas salen antes que la cabeza); un puñetazo, arriba
    const cuerpo = creaCuerpo(pts, (i) => { const alto = Math.max(0, Math.min(1, (pts[i][1] - base) / 1.7)), k = o.lanza ? .75 + .5 * alto : coche ? 1.7 - 1.35 * alto : .35 + .9 * alto; return [o.vx * k - (pts[i][2] - pts[0][2]) * gira, Math.max(0, o.vy) * (o.lanza ? 1.1 : coche ? .9 : .4), o.vz * k + (pts[i][0] - pts[0][0]) * gira]; });
    cuerpo.q0 = tronco(cuerpo.p, new T.Quaternion()).invert().multiply(sk.bones.pelvis.getWorldQuaternion(new T.Quaternion()));
    return cuerpo;
  }
  function coloca(sk, cuerpo) {
    const pel = sk.bones.pelvis, padre = pel.parent;
    padre.updateWorldMatrix(true, false);
    pel.position.copy(padre.worldToLocal(vec(a, cuerpo.p[P.pelvis])));
    tronco(cuerpo.p, q).multiply(cuerpo.q0); padre.getWorldQuaternion(qp).invert(); pel.quaternion.copy(qp.multiply(q));
    pel.updateMatrixWorld(true);
    for (const [h, hijo, i, j] of APUNTA) {
      const B = sk.bones[h]; B.getWorldPosition(a); sk.bones[hijo].getWorldPosition(b).sub(a).normalize();
      vec(c, cuerpo.p[j]).sub(vec(a, cuerpo.p[i])).normalize(); q.setFromUnitVectors(b, c);
      B.parent.getWorldQuaternion(qp); B.quaternion.premultiply(qp.clone().invert().multiply(q).multiply(qp)); B.updateMatrixWorld(true);
    }
  }
  // ---------- los que se quedan ----------
  const TOPE = document.body.classList.contains('touch') ? 7 : 14, restos = [], vistos = new Set(); let ta = 0;
  const lejos = (o) => (o.x - g.player.x) ** 2 + (o.z - g.player.z) ** 2, hay = () => { let n = restos.length; for (const o of g.peds) if (o.st === 'down') n++; return n; };
  /** Quien ha caído y el juego quita de la lista (se acaba la pelea, se va la patrulla…) sigue en el suelo mientras puedas verlo. */
  function guarda() {
    for (const b of vistos) if (!g.brawlers.includes(b)) { vistos.delete(b); if (b.g.parent || b.boss || b.room || g.S.inside || g.cine || lejos(b) > 8100) continue; g.scene.add(b.g); b.g.visible = true; restos.push(b); }
    for (const b of g.brawlers) if (b.st === 'down') { if (!b.boss && !b.room && !b.juego && b.g.userData.sk) vistos.add(b); } else if (vistos.size) vistos.delete(b);
  }
  function limpia() { for (let i = restos.length; i--;) { const b = restos[i], d = lejos(b); if (g.brawlers.includes(b)) { restos.splice(i, 1); continue; } b.g.visible = d < 40000 && !g.S.inside; if (d > 8100 && !g.seVeria(b.x, b.z, false) || d > 40000 || restos.length > TOPE && !g.seVeria(b.x, b.z, false)) { g.scene.remove(b.g); restos.splice(i, 1); } } }
  const api = {
    restos, /** Los que ocupan sitio en el suelo sin contar como vecinos de paseo. */ get n() { return Math.min(TOPE, hay()); },
    /** ¿Puede levantarse este vecino e irse a otra parte del mapa? Solo si nadie lo ve, y ha pasado un buen rato o hay demasiados. */
    recoge(o) { if ((o.nxRe = (o.nxRe ?? 0) + 1) % 20) return false; if (g.seVeria(o.x, o.z, false)) return false; const d = lejos(o); if (d > 8100 || o.tm < -170 || hay() > TOPE) { o.nxRe = 0; return true; } return false; },
    vivos, /** Tú, cuando sales despedido (choques.js): { g, x, z, y, vx, vy, vz, st: 'down', lanza: true }. */ yo: null,
    antes(dt, cam) {
      guarda(); if ((ta -= dt) < 0) { ta = .5; limpia(); } if (!op.cuerpos && !api.yo) { vivos.clear(); return; }
      for (const lista of [op.cuerpos ? g.peds : [], op.cuerpos ? g.brawlers : [], op.cuerpos ? restos : [], api.yo ? [api.yo] : []]) for (const o of lista) {
        const caido = o.st === 'down' || o.st === 'stun', sk = o.g?.userData.sk;
        if (!caido || !sk?.on || !sk.bones || !o.g.visible) { if (vivos.has(o)) vivos.delete(o); continue; }
        let cu = vivos.get(o);
        if (cu === undefined) {
          if (vivos.size >= MAX || o.g.position.distanceToSquared(cam.position) > 3600 || (o.y <= 0 && Math.abs(o.vx) + Math.abs(o.vz) < .05)) continue; // lejos o ya en el suelo: como siempre
          cu = nace(o, sk); vivos.set(o, cu);
        }
        if (!cu) continue;
        const plano = o.g.position.y - (o.y || 0) - .15, dentro = !!g.S.inside;
        if (dt > 0) mueveCuerpo(cu, Math.min(dt, .05), dentro ? () => plano : (x, z) => Math.max(plano - .6, g.hgt(x, z) + .04), { x: o.x, z: o.z });
        if (!cu.p.every((p) => p.every(Number.isFinite))) { vivos.set(o, null); continue; }
        coloca(sk, cu);
      }
      for (const o of vivos.keys()) if (o !== api.yo && !g.peds.includes(o) && !g.brawlers.includes(o) && !restos.includes(o)) vivos.delete(o);
    },
  };
  return api;
}
