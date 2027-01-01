// Ayuda para apuntar: al pulsar apuntar o disparar, la vista se va a quien te ataca (o a lo que tengas delante) y lo sigue. Con el dedo o el
// ratón mandas tú: un tirón hacia un lado suelta a este y coge al siguiente. En el móvil va completa; con ratón, solo ayuda un poco.
const T = globalThis.window?.THREE, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Abertura del cono (radianes) para cada clase de blanco. Lo hostil se busca lejos del centro; un vecino o un coche aparcado, solo si lo miras. */
export const CONO = { malo: .85, cosa: .3, gente: .34, coche: .4, quieto: .2 };
const PEGA = { malo: 0, cosa: 9, gente: 13, coche: 11, quieto: 26 };
/** Cuanto menos, mejor blanco; Infinity si queda fuera. ang: lo que hay que girar; d: metros; k: 1 completa, menos con ratón. */
export function nota(clase, ang, d, alcance, k = 1) { const a = Math.abs(ang), c = CONO[clase] * k + .5 / Math.max(1, d); return d > alcance || d < .6 || a > c ? Infinity : a * 34 + d * .3 + PEGA[clase]; }
/** Del ángulo de la vista a la inclinación de la cámara del juego (al revés que alza, en vista.js). */
export const cabeceo = (b) => .3 - b / 1.1;

export function creaIman(g, op, { vista, arsenal, choca }) {
  const p = g.player, S = g.S, tac = document.body.classList.contains('touch'), D = T && new T.Vector3(), O = T && new T.Vector3(), B = { x: 0, y: 0, z: 0 }, fuentes = []; let o = null, que = '', t = 0, libre = 0, yP = 0, pP = 0, tiron = 0, tironP = 0, dura = 0, veo = 0, antes = null;
  const fuerza = () => op.iman === false ? 0 : tac ? 1 : .42, hostil = (q) => q.st === 'fight' || q.mission || q.gate || (q.cop && S.wanted > 0);
  /** Dónde se le apunta: al pecho; a un coche, a la carrocería. */
  function centro(q, c) { if (c === 'coche' || c === 'quieto') { B.x = q.x; B.y = q.mesh.position.y + (q.bike ? .9 : .75); B.z = q.z; } else if (c === 'cosa') { B.x = q.x; B.y = q.y; B.z = q.z; } else { B.x = q.x; B.y = (q.y0 ?? (S.inside ? p.y : g.groundAt?.(q.x, q.z, 1e9) ?? g.hgt(q.x, q.z))) + 1.18; B.z = q.z; } return B; }
  const vivo = (q, c) => c === 'coche' || c === 'quieto' ? !q.burnt && !q.hidden && q.hp > 0 && g.cars.includes(q) : c === 'cosa' ? !q.fuera : q.st !== 'down' && !!q.g?.visible && (q.room || null) === (S.inside || null) && !q.moto;
  /** ¿Hay pared entre tus ojos y eso? */
  function seVe(b) { if (S.inside) return true; O.set(p.x, p.y + 1.6, p.z); D.set(b.x - O.x, b.y - O.y, b.z - O.z); const d = D.length(); D.divideScalar(d || 1); return choca(O, D, d) > d - 1.2; }
  function busca(desdeYaw, no = null, lado = 0, coche = false) {
    const A = arsenal.W[S.eq], R = Math.min(120, (A?.range ?? 40) * 1.15), k = fuerza(), L = []; if (!A?.gun || !k) return null;
    const mira = (q, c) => { if (q === no || !vivo(q, c)) return; const dx = q.x - p.x, dz = q.z - p.z; if (Math.abs(dx) > R || Math.abs(dz) > R) return; const a = gira(Math.atan2(dx, dz) - desdeYaw); if (lado && Math.sign(a) !== lado) return; const n = nota(c, a, Math.hypot(dx, dz), R, lado ? 1.2 : k); if (n < Infinity) L.push([n, q, c]); };
    for (const q of g.brawlers) mira(q, hostil(q) ? 'malo' : 'gente'); for (const q of g.peds) mira(q, hostil(q) ? 'malo' : 'gente'); if (!coche) for (const f of fuentes) for (const q of f()) mira(q, 'cosa');
    if (!S.inside) for (const c of g.cars) if (c !== p.car && !(coche && !c.driver && !c.police && !(c.agua && c.noSteal))) mira(c, c.driver || c.police || coche ? 'coche' : 'quieto');
    L.sort((a, b) => a[0] - b[0]); for (let i = 0; i < Math.min(5, L.length); i++) if (seVe(centro(L[i][1], L[i][2]))) return L[i]; return null;
  }
  function coge(q) { o = q?.[1] ?? null; que = q?.[2] ?? ''; dura = 0; veo = 0; tiron = tironP = 0; if (o) { yP = g.camS.yaw; pP = g.camS.pitch; } }
  /** Hacia dónde hay que mirar para que la cruz caiga encima, desde donde está la cámara. */
  function rumbo() { const b = centro(o, que), v = vista.activa ? vista.O : null, a = g.camS.yaw, der = innerWidth < innerHeight ? .4 : .52, x = v ? v.x : p.x - Math.cos(a) * der, y = v ? v.y : p.y + 1.66, z = v ? v.z : p.z + Math.sin(a) * der, dx = b.x - x, dz = b.z - z; return [Math.atan2(dx, dz), cabeceo(Math.atan2(b.y - y, Math.hypot(dx, dz)))]; }
  return {
    get o() { return o; }, get que() { return que; }, /** Más cosas a las que apuntar: f() devuelve [{ x, y, z, fuera }]. */ mas(f) { fuentes.push(f); },
    /** Justo antes de cada tiro: si no hay nadie cogido, se coge ya. En el móvil la vista salta al blanco para que el primer tiro no se pierda. */
    ya() { if (p.car || !arsenal.W[S.eq]?.gun || S.eq === 'precision' && !vista.activa) return; if (!o && libre <= 0) coge(busca(g.camS.yaw)); if (o && tac && dura < .12) { const [a, b] = rumbo(); g.camS.yaw = yP = a; g.camS.pitch = pP = lim(b, -.15, 1.1); p.yaw = a; dura = .12; } },
    /** Desde un vehículo: a quién se dispara. Los que te atacan entran en un cono ancho; nadie a través de una pared, ni un coche aparcado. */
    auto() { const q = busca(g.camS.yaw, null, 0, true); return q && [q[1], q[2] === 'coche' ? 'c' : 'p', Math.hypot(q[1].x - p.x, q[1].z - p.z)]; }, get puesto() { return !!fuerza(); },
    /** Endereza el tiro (O + F) hacia el blanco cogido, si la cruz ya va casi encima. */
    endereza(O2, F) { if (!o) return false; const b = centro(o, que); D.set(b.x - O2.x, b.y - O2.y, b.z - O2.z); const d = D.length(); D.divideScalar(d || 1); if (D.dot(F) < Math.cos((tac ? .16 : .035) + .35 / Math.max(1, d))) return false; F.copy(D); return true; },
    antes(dt) {
      if (!(dt > 0)) return; libre -= dt; const apunta = !p.car && !!fuerza() && (vista.apunta || vista.modo === 'primera' && !!arsenal.W[S.eq]?.gun && (!!g.AIM49?.on || vista.tirando)); if (!apunta) { if (o) coge(null); antes = null; return; }
      const C = g.camS; if (antes === null) { antes = 1; coge(busca(C.yaw)); }
      if (o && !vivo(o, que)) { coge(null); t = .12; } // ha caído: a por el siguiente
      if (!o) { if ((t -= dt) <= 0 && libre <= 0) { t = .2; const q = busca(C.yaw); if (q && (q[2] === 'malo' || tac && dura <= 0)) coge(q); } if (!o) return; }
      // lo que has movido tú desde la última vez (el retroceso también entra, pero es poco y se perdona solo)
      const mio = gira(C.yaw - yP), mioP = C.pitch - pP; tiron = (tiron + mio) * Math.exp(-3.2 * dt); tironP = (tironP + mioP) * Math.exp(-3.2 * dt);
      const suelta = tac ? .3 : .11; if (Math.abs(tiron) > suelta || Math.abs(tironP) > suelta * 1.1) { const otro = Math.abs(tiron) > suelta ? busca(C.yaw, o, Math.sign(tiron)) : null; coge(otro); libre = otro ? 0 : .7; return; }
      if ((veo += dt) > .35) { veo = 0; if (!seVe(centro(o, que))) { coge(null); libre = .15; return; } }
      dura += dt; const [a, b] = rumbo(), v = tac ? dura < .3 ? 16 : 11 : dura < .22 ? 11 : 3.2, e = 1 - Math.exp(-v * dt); C.yaw = gira(C.yaw + gira(a - C.yaw) * e); C.pitch += (lim(b, -.15, 1.1) - C.pitch) * e; yP = C.yaw; pP = C.pitch; C.lastLook = performance.now();
    },
  };
}
