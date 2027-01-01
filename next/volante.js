// El cuerpo de quien conduce: las manos en el aro del volante (giran con él), y al disparar desde el coche el brazo sale por la ventanilla
// con el arma, o por encima del techo si el blanco queda al otro lado. En moto dispara la derecha y la izquierda no suelta el manillar.
const T = globalThis.window?.THREE;
/** Centro y radio del volante de cada modelo, medidos en su interior: [x, y, z, radio]. */
export const VOLANTE = {
  conquer: [.31, .97, .52, .15], riverside: [.33, .78, .4, .15], milano: [.32, .82, .26, .16], ace: [.36, .96, .39, .17], sigil: [.32, .91, .62, .16], compact: [.32, .95, .21, .15], lasley: [.29, .8, .35, .15],
  asti: [.35, .78, .33, .14], bav2: [.47, .75, .78, .16], padel: [.41, .79, .69, .16], kiri86: [.33, .79, .39, .16], kiri10: [.43, .97, .57, .15], libeccio: [.37, .69, .3, .15], gourami: [.42, .77, 1.21, .16], bav3: [.47, .76, .93, .16],
  exter: [.34, .8, .33, .16], saba: [.37, .76, .65, .17], roadster: [.39, .72, .22, .13], pleya: [.43, .79, .77, .17], zaeta: [.37, .73, .73, .14], horiz: [.39, .74, .71, .15],
};
/** El timón de las lanchas (la barca de pesca no lleva). */
export const TIMON = { sport: [-.45, .85, .25, .17], rib: [0, 1.08, -.08, .17], policia: [0, 1.08, -.08, .17] };
/** Volante de un coche: el medido, o donde suele estar según su alto y su asiento. */
export const volanteDe = (n, x, z, alto) => VOLANTE[n] ?? [x, alto * .57, z + .52, .16];
/** La postura de conducir va recostada (los hombros quedan 25 cm detrás): el cuerpo se arrima al volante si queda lejos; con los brazos estirados no se llegaba y las manos se quedaban en el aire. */
export const arrima = (z, zv) => Math.min(zv - .24, Math.max(z, zv - .3));
/** Dónde va la mano del volante: lado 1 (izquierda) o -1, giro en radianes. Devuelve [x, y, z] en medidas del coche; el aro va tumbado 25°. */
export function manoAro(v, lado, giro) { const a = (lado > 0 ? .32 : Math.PI - .32) - Math.max(-.75, Math.min(.75, giro)), u = Math.sin(a) * v[3]; return [v[0] + Math.cos(a) * v[3], v[1] + u * .9, v[2] + u * .42 - .03]; }
/** Por dónde asoma el arma: rel es hacia dónde se dispara respecto al morro (positivo, a la izquierda). [x, y, z] en medidas del coche. */
export function asoma(rel, ancho, alto, zs) { const der = Math.max(0, Math.min(1, (-rel - .25) / .5)); return [ancho / 2 + .16 - der * .1, alto - .36 + der * .5, zs + .16 + Math.cos(rel) * .18]; }
/** Lo mismo por dentro, delante de los ojos y hacia el lado del copiloto. s: el asiento [x, y, z]. */
export function porDentro(rel, alto, s) { return [s[0] - .16 + Math.sin(rel) * .3, alto - .42, s[2] + .1 + Math.max(0, Math.cos(rel)) * .34]; }

export function creaVolante(g, op, { flota, postura, porte, arsenal, vista, jinete }) {
  const p = g.player, V = new T.Vector3(), C = new T.Vector3(), Q = new T.Quaternion(), Q2 = new T.Quaternion(), EJE = new T.Vector3(0, 0, 1); let cruza = false, saca = 0, boca = null; const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  /** Las dos manos (o una) de una persona sentada al volante de c. */
  function agarra(per, c, solo = 0) {
    const sk = postura.lista(per), F = c.nxF; if (!sk || !F) return; const s = flota.sitio(c), v = volanteDe(F.n, s[0], s[2], F.e.alto), gi = (c === p.car ? c.steer : F.vol ?? 0) * 1.5;
    c.mesh.getWorldQuaternion(Q); Q.multiply(Q2.setFromAxisAngle(EJE, -gi * .6));
    for (const l of solo ? [solo] : [1, -1]) { V.set(...manoAro(v, l, gi)).applyMatrix4(c.mesh.matrixWorld); C.set(l * .55, -1, -.2).transformDirection(c.mesh.matrixWorld); porte.coge(per, l > 0 ? 'l' : 'r', 'aro', V, Q, C); }
  }
  /** Las dos manos en el timón de la lancha; la barca de pesca se lleva sin volante. */
  function timon(c) { const v = TIMON[c.tipo]; if (!v || !p.g.visible || !postura.lista(p.g)) return; const gi = (c.steer ?? 0) * 1.2; c.mesh.getWorldQuaternion(Q); Q.multiply(Q2.setFromAxisAngle(EJE, -gi * .6)); for (const l of [1, -1]) { V.set(...manoAro(v, l, gi)).applyMatrix4(c.mesh.matrixWorld); C.set(l * .55, -1, -.2).transformDirection(c.mesh.matrixWorld); porte.coge(p.g, l > 0 ? 'l' : 'r', 'aro', V, Q, C); } }
  /** Los puños del manillar: los brazos ya los ha estirado jinete.js, aquí se cierran las manos en su sitio. */
  function punos(c, sinDer) { const m = jinete.manillar(c), sk = m && postura.lista(p.g); if (!sk) return; c.mesh.getWorldQuaternion(Q); for (const l of sinDer ? [1] : [1, -1]) { V.set(m[0] * l, m[1], m[2]).applyMatrix4(c.mesh.matrixWorld); C.set(l * .75, -1, -.25).transformDirection(c.mesh.matrixWorld); porte.coge(p.g, l > 0 ? 'l' : 'r', 'manillar', V, Q, C); } }
  return {
    /** ¿Tiene que verse el cuerpo dentro del coche también en el móvil? */
    get visto() { return !!p.car && (vista.primera || saca > .02); }, get boca() { return saca > .5 ? boca : null; },
    antes(dt) {
      const c = p.car, W = arsenal.W[g.S.eq], tira = !!(c && W?.gun && vista.tirando && !c.aire && !c.agua && !c.tren && !c.tanque && !c.maq && g.S.eq !== 'precision'); saca = Math.max(0, Math.min(1, saca + (tira ? 6 : -4) * dt)); boca = null;
      for (const [per, q] of flota.sentados()) if (q !== c) agarra(per, q);
      if (!c) { if (saca) saca = 0; return; } if (c.agua) { timon(c); return; } const yo = c.bike ? p.g : flota.yo; if (!yo?.visible || yo.userData.accion) return; if (c.bike) punos(c, saca > .3); const F = c.nxF; if (saca < .05 || !W?.gun) { if (!c.bike) agarra(yo, c); return; }
      // hacia dónde: a quien se acaba de disparar, o adonde mira la cámara
      const m = arsenal.blanco, rec = m && performance.now() - m.t < 900; let yaw = g.camS.yaw, pit = 0; if (rec) { const dx = m.x - c.x, dz = m.z - c.z; yaw = Math.atan2(dx, dz); pit = Math.atan2(m.y - c.mesh.position.y - 1.1, Math.max(3, Math.hypot(dx, dz))); }
      if (c.bike) { boca = porte.unaMano(yo, g.S.eq, 'r', null, yaw, pit, saca); return; }
      const s = flota.sitio(c), rel = gira(yaw - c.yaw); if (!F) return;
      // desde los ojos, a la derecha se dispara por la ventanilla del copiloto con la mano derecha: por encima del techo no se vería ni el brazo
      if (vista.primera && s[0] > .1) { if (rel < (cruza ? -.12 : -.32)) cruza = true; else cruza = false; } else cruza = false;
      if (saca > .3) agarra(yo, c, cruza ? 1 : -1); else agarra(yo, c);
      V.set(...(cruza ? porDentro(rel, F.e.alto, s) : asoma(rel, F.e.ancho, F.e.alto, s[2]))); V.applyMatrix4(c.mesh.matrixWorld); boca = porte.unaMano(yo, g.S.eq, cruza ? 'r' : 'l', V, yaw, pit, saca);
    },
  };
}
