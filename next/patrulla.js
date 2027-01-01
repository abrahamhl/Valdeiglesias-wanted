// La pareja se baja del coche, da el alto y habla. Con una o dos estrellas quieren hablar: se colabora, se explica uno o se sale corriendo;
// solo con tres o más, o si les pegas o les disparas, van a por ti. Y detener lleva su tiempo: de rodillas, esposas y al cuartel.
const R = Math.random, lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Lo que cuesta la broma, en euros, según las estrellas y lo que lleves encima. */
export const multa = (w, dinero) => Math.min(Math.max(0, Math.round(dinero)), [0, 60, 150, 400, 900, 1500][w] ?? 60);
/** Probabilidad de que te crean: ayuda la buena fama y estorban los antecedentes. */
export const creen = (w, fama = 0, ant = 0) => lim((w <= 1 ? .55 : .3) + fama / 250 - Math.min(.3, ant * .03), .05, .9);
/** ¿Hablan o van a por ti? */
export const hablan = (w, resiste) => w > 0 && w <= 2 && !resiste;
/** De quién es la culpa de un choque: del que más empujaba hacia el otro. */
export const culpa = (mio, suyo) => mio > 3 && mio > suyo;
/** Saca un punto de dentro de un coche por el lado más corto. Devuelve [x, z] o null si no estaba dentro. */
export function fueraDe(c, x, z, w = 1.35, h = 2.6) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), dx = x - c.x, dz = z - c.z, l = dx * s + dz * k, a = dx * k - dz * s; if (Math.abs(l) >= h || Math.abs(a) >= w) return null; const pl = h - Math.abs(l), pa = w - Math.abs(a); return pa <= pl ? [x + k * pa * (a < 0 ? -1 : 1), z - s * pa * (a < 0 ? -1 : 1)] : [x + s * pl * (l < 0 ? -1 : 1), z + k * pl * (l < 0 ? -1 : 1)]; }

export function creaPatrulla(g, op, { ley }) {
  const S = g.S, p = g.player, U = new Map(), D = document; let quieto = 0, avisado = 0, resiste = 0, fin = null, tF = 0, balas = S.ammo, pausa = 0;
  const v = document.createElement('div'); v.id = 'nxDet'; v.innerHTML = '<i></i><b></b><i></i>';
  const st = D.createElement('style'); st.textContent = '#nxDet{position:fixed;inset:0;z-index:8;pointer-events:none;opacity:0;transition:opacity .35s;display:flex;flex-direction:column;justify-content:space-between}#nxDet.on{opacity:1}#nxDet i{height:11vh;background:#000}#nxDet b{align-self:center;font:400 clamp(17px,2.6vw,28px)/1.2 Anton,"Arial Narrow",sans-serif;color:#fff;text-shadow:0 2px 8px #000;letter-spacing:.04em}'; D.head.append(st); D.body.append(v);
  const lejos = (o) => Math.hypot(o.x - p.x, o.z - p.z), vel = () => p.car ? Math.hypot(p.car.vx, p.car.vz) : Math.hypot(p.vx, p.vz), vivos = (u) => u.L.filter((b) => b.st !== 'down' && g.brawlers.includes(b));
  const quita = (b) => { const i = g.brawlers.indexOf(b); if (i >= 0) { g.brawlers.splice(i, 1); g.scene.remove(b.g); } };
  const lado = (c, i) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), a = i ? -1.75 : 1.75; return [c.x + k * a + s * .35, c.z - s * a + k * .35]; };
  function baja(c) {
    c.mode = 'parked'; c.driver = false; c.vx *= .2; c.vz *= .2; const L = [0, 1].map((i) => { const [x, z] = lado(c, i), b = g.newCop(x, z, c.kind === 'gc'); b.yaw = Math.atan2(p.x - x, p.z - z); b.evt = true; b.coche = c; b.quieto = .7; b.cd = 1.6; return b; });
    U.set(c, { L, t: 0 }); g.uiSnd('door');
  }
  /** Vuelven al coche (o se van a pie si ya no hay coche) y siguen con lo suyo. */
  function sube(c, u) { const n = vivos(u).length; for (const b of vivos(u)) quita(b); U.delete(c); if (!n || c.burnt || c.hp <= 0 || !g.cars.includes(c)) return; c.driver = true; c.mode = S.wanted > 0 ? 'chase' : 'free'; c.idle = 2; }
  const api = {
    U, get detenido() { return !!fin; }, get resiste() { return resiste > 0; },
    /** Si ya hay una pareja en el suelo, los demás coches paran detrás: nadie atropella a los suyos. */
    espera(c, d) { if (S.inside || d > 60) return false; const w = Math.hypot(c.vx, c.vz); if (vel() < (p.car ? 2.2 : 7.5) && d < 8 + w * w / 14) return true; if (d > 24 || !U.size) return false; for (const u of U.values()) for (const b of vivos(u)) if (Math.hypot(b.x - c.x, b.z - c.z) < 15) return true; return false; },
    /** ¿Este agente se queda a hablar en vez de pegar? */
    paciente: (b) => !!fin || (!b.mission && hablan(S.wanted, resiste > 0)), culpa,
    /** El juego pregunta en cada paso si toca detenerte. */
    mira(dt) {
      if (fin || pausa > 0 || g.uiOpen()) return; const cerca = g.brawlers.filter((b) => b.cop && !b.mission && b.st === 'fight' && lejos(b) < (p.car ? 5.5 : 4.6)), va = vel() < 1.4;
      if (!cerca.length || !va || p.car?.alto) { quieto = Math.max(0, quieto - dt * 2); return; } quieto += dt;
      if (hablan(S.wanted, resiste > 0)) { if (quieto > .8) { quieto = 0; habla(cerca[0]); } } else if (p.car) { if (quieto > 1.6) { quieto = 0; g.pullOut(); } } else if (quieto > 2.8 && cerca.some((b) => lejos(b) < 2.4)) g.detener();
    },
    /** Una detención con principio y fin. Devuelve false si ya estaba en ello o ha terminado (entonces sigue el juego). */
    arresta(sigue) {
      if (fin) return true; if (p.car) g.pullOut(); fin = sigue; tF = 0; p.ocupado = true; p.vx = p.vz = 0; p.g.userData.accion = { n: 'Agachado', bucle: true, t: 0, v: .5 }; if (S.eq && g.equip) g.equip('puno'); v.children[1].textContent = 'Quedas detenido'; v.classList.add('on'); g.uiSnd('door');
      let k = 0; for (const b of g.brawlers) if (b.cop && b.st !== 'down' && !b.room && lejos(b) < 14 && k < 2) { const a = p.yaw + Math.PI + (k ? 1.1 : 0), d = k ? 1.9 : .62; b.x = p.x + Math.sin(a) * d; b.z = p.z + Math.cos(a) * d; b.yaw = Math.atan2(p.x - b.x, p.z - b.z); b.quieto = 9; b.g.userData.accion = { n: k ? 'Hablar' : 'Interactuar', bucle: true, t: 0, v: 1 }; k++; }
      return true;
    },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; pausa -= dt; avisado -= dt; if (S.ammo < balas) resiste = 9; balas = S.ammo; if (resiste > 0) resiste -= dt;
      if (fin) { tF += dt; p.vx = p.vz = 0; if (tF > 1.6) v.children[1].textContent = 'Al cuartel'; if (tF > 3) { const f = fin; for (const [c, u] of [...U]) { for (const b of vivos(u)) quita(b); U.delete(c); } fin = null; v.classList.remove('on'); p.ocupado = false; p.g.userData.accion = null; for (const b of g.brawlers) if (b.cop) { b.quieto = 0; b.g.userData.accion = null; } f(); } return; }
      if (S.wanted > 0 && !S.inside && S.over <= 0) {
        const lento = vel() < (p.car ? 2.2 : 7.5); let n = 0; for (const u of U.values()) if (vivos(u).length) n++;
        for (const c of g.cars) if (c.police && c.mode === 'chase' && !U.has(c) && c !== p.car && n < (op.recorta ? 1 : 2) && lento && !c.burnt && lejos(c) < 17 && Math.hypot(c.vx, c.vz) < 3) { baja(c); n++; }
      }
      for (const [c, u] of U) {
        u.t += dt; const L = vivos(u); for (const b of L) if (b.hp < 100) resiste = Math.max(resiste, 12); if (!L.length) { if (lejos(c) > 60) U.delete(c); continue; }
        const d = Math.min(...L.map(lejos)); if (d < 9 && avisado <= 0 && S.wanted > 0) { avisado = 14; g.hint(hablan(S.wanted, resiste > 0) ? '¡Alto! Quieto ahí, que solo queremos hablar' : '¡Al suelo! ¡Ahora!', 2.4); }
        if (S.wanted === 0 && u.t > 1.5 || S.inside && u.t > 6 || d > 46 || p.car && vel() > 9 && d > 16) sube(c, u);
      }
      for (const b of g.brawlers) { if (b.st === 'down' || b.room || lejos(b) > 45) continue; for (const c of g.cars) { if (Math.abs(c.x - b.x) > 4 || Math.abs(c.z - b.z) > 4 || c.bike || c.aire || c.agua || c.tren) continue; const q = fueraDe(c, b.x, b.z); if (q) { b.x = q[0]; b.z = q[1]; } } }
    },
  };
  function suelta(txt) { pausa = 6; g.setWanted(0); g.closeDlg(); if (txt) g.hint(txt, 3); }
  function habla(b) {
    const w = S.wanted, m = multa(w, S.money), n = b.gc ? 'Guardia Civil' : 'Policía Local', L = ley.est; b.yaw = Math.atan2(p.x - b.x, p.z - b.z); b.g.userData.accion = { n: 'Hablar', bucle: true, t: 0, v: 1 }; const calla = () => { b.g.userData.accion = null; };
    const huye = ['Salir corriendo', () => { calla(); g.closeDlg(); pausa = 5; S.grace = 0; g.setWanted(Math.min(5, w + 1)); S.grace = 3.5; for (const q of g.brawlers) if (q.cop) q.quieto = 1.6; g.hint('¡Corre!', 1.6); }];
    const paga = [m > 0 ? `Pagar la multa (${m} €)` : 'Disculparme (no llevo un euro)', () => { calla(); S.money -= m; g.updMoney(); ley.mueve(1); g.save(); suelta(m > 0 ? `${m} € menos y cada uno por su lado` : '«Anda, tira. Y que no te vuelva a ver.»'); }];
    g.openDialog({ name: n, text: w > 1 ? 'Quieto ahí. Las manos donde yo las vea. ¿Me explicas qué ha pasado?' : 'Buenas. Nos han dado un aviso y encajas con la descripción. ¿Algo que contarme?', opts: [
      ['Explicarme con calma', () => { calla(); if (R() < creen(w, L.a, L.ant)) { ley.mueve(1); return suelta('«Vale. Circula, y tranquilito.»'); } g.openDialog({ name: n, text: 'Eso no te lo crees ni tú. O la multa, o te vienes con nosotros.', opts: [paga, ['Ir con ellos', () => { g.closeDlg(); g.detener(); }], huye] }); }],
      paga, huye] });
  }
  return api;
}
