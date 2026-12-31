// Tu coche es de verdad: se queda donde lo dejas, te lo pueden robar y, si antes le montaste un GPS, lo ves en el mapa hasta que el ladrón
// se lo quite. Sin GPS queda preguntar, pedir las cámaras o denunciar. Nunca se pierde para siempre: acaba en el depósito y se paga por sacarlo.
// Todo va en S.nx.coche. El reloj es tiempo jugado (segundos): con el juego cerrado no te roban nada.
import { PARCELAS } from './obra.js';
const R = Math.random;
export const PRECIO = { gps: 400, alarma: 250, grua: 60, deposito: 120, pregunta: 40, camaras: 90 };
export const TIEMPO = { quieto: 300, tregua: 1500, busca: 1800, espera: 360, mira: 60 };
const NUM = (v, a, b, d) => Number.isFinite(+v) ? Math.max(a, Math.min(b, +v)) : d;

/** Lo guardado puede venir roto o de otra versión: siempre sale algo válido. st: c (calle), r (robado), d (depósito). */
export function sana(q) {
  const r = { t: NUM(q?.t, 0, 1e9, 0), ult: NUM(q?.ult, -1e9, 1e9, -1e9), L: {} };
  for (const [id, o] of Object.entries(q?.L && typeof q.L === 'object' ? q.L : {})) {
    if (!o || typeof o !== 'object') continue; const st = 'crdg'.includes(o.st) && o.st ? o.st : 'g', n = { st, gps: o.gps ? 1 : 0, ala: o.ala ? 1 : 0 };
    if (st === 'c' || st === 'r') { if (![o.x, o.z].every(Number.isFinite)) n.st = 'g'; else Object.assign(n, { x: o.x, z: o.z, yaw: NUM(o.yaw, -1e3, 1e3, 0), hp: NUM(o.hp, 1, 100, 100), h: NUM(o.h, 0, 1e9, 0) }); }
    if (n.st === 'r') Object.assign(n, { hasta: NUM(o.hasta, 0, 1e9, 0), den: NUM(o.den, 0, 1e9, 0), pre: NUM(o.pre, 0, 1e9, 0), cam: o.cam ? 1 : 0, pis: o.pis ? 1 : 0, x0: NUM(o.x0, -1e5, 1e5, o.x), z0: NUM(o.z0, -1e5, 1e5, o.z) });
    if (n.st === 'd') n.roto = o.roto ? 1 : 0; r.L[id] = n;
  }
  return r;
}
/** Probabilidad de que lo roben en un minuto. De noche y sin alarma, más; en un sitio con gente (cerca del centro), algo menos. */
export const peligro = (o, noche, centro) => (noche ? .05 : .012) * (o.ala ? .35 : 1) * (centro ? .7 : 1);
/** Lo que cuesta sacarlo del depósito: la tasa y, si acabó siniestro, un 15 % de lo que vale. */
export const tasa = (o, vale = 0) => PRECIO.deposito + (o.roto ? Math.round(Math.max(0, vale) * .15 / 10) * 10 : 0);
/** ¿Sabe el dueño dónde está? 'si' en la calle o con el GPS vivo, 'zona' con una pista, '' si no. */
export const sabe = (o, t) => o.st === 'c' || o.st === 'r' && o.gps && t < o.hasta ? 'si' : o.st === 'r' && o.pis ? 'zona' : '';

const ESCONDITES = ['pantano', 'pelayos', 'estacion', 'barrio', 'piscina', 'penon', 'toros', 'chopera', 'cristo', 'campillo', 'nave', 'valley', 'supeco'];
/** ¿Está en casa? En la mansión o en un terreno tuyo no te lo roban. */
const CASA = { x: 490, z: 1690 };
export function creaCoche(g, op, { prog, extra }) {
  void op; const S = g.S, p = g.player, euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €', logro = (k, n) => window.__next?.logros?.apunta(k, n); let ref = null, D = sana(), t = 0, tR = 0, fuerza = false, ladrones = [], de = '', tG = 0, puertas = false;
  const carga = () => { const n = prog.nx(); if (n.coche !== ref || !ref) ref = D = n.coche = sana(n.coche); return D; }, nom = (id) => S.cars[id]?.n ?? 'coche', vivo = (id) => g.cars.find((c) => c.ownId === id && !c.burnt), ficha = (id) => D.L[id] ??= { st: 'g', gps: 0, ala: 0 };
  const enCasa = (o) => Math.hypot(o.x - (g.POI.mansion?.x ?? CASA.x), o.z - (g.POI.mansion?.z ?? CASA.z)) < 130, segura = (o) => PARCELAS.some((q) => prog.nx().fincas[q.id] && Math.hypot(q.x - o.x, q.z - o.z) < 32);
  const guarda = () => g.save(), lejos = (o) => Math.hypot(o.x - p.x, o.z - p.z), noche = () => g.hora > 21 || g.hora < 7, puesto = () => g.POI.gc?.rp ?? g.POI.gc;
  const quita = (id) => { const c = vivo(id); if (c && c !== p.car) g.removeCar(c); };
  /** Lo saca exactamente donde estaba. */
  function saca(id, o) { fuerza = true; try { g.spawnOwned(id, o.x, o.z); } finally { fuerza = false; } const h = document.getElementById('hint'); if (h) { h.textContent = ''; h.style.opacity = 0; }; /* sin el «te espera aquí al lado» del juego */ const c = vivo(id); if (!c) return null; if (o.yaw !== undefined) Object.assign(c, { x: o.x, z: o.z, yaw: o.yaw }); c.hp = o.hp ?? 100; c.mode = 'parked'; c.vx = c.vz = 0; g.placeCar(c); return c; }
  function paga(n) { if (S.money < n) { g.hint(`Hacen falta ${euros(n)}`, 2.2); return false; } S.money -= n; g.updMoney(); g.uiSnd('cash'); return true; }

  // ---------- el robo ----------
  /** Dónde lo esconden: un sitio conocido, ni encima ni en la otra punta. */
  function escondite(o) { const L = ESCONDITES.map((k) => g.POI[k]).filter((q) => q && Math.hypot(q.x - o.x, q.z - o.z) > 220 && Math.hypot(q.x - p.x, q.z - p.z) > 150), q = L[R() * L.length | 0]; if (!q) return null; const v = { x: q.x + (R() - .5) * 90, z: q.z + (R() - .5) * 90 }, r = g.roadPointNear(v) ?? v; return { x: r.x, z: r.z }; }
  function roban(id) {
    const o = D.L[id]; if (!o || o.st !== 'c' || vivo(id) === p.car) return false; const q = escondite(o); if (!q) return false; quita(id);
    Object.assign(o, { st: 'r', x0: o.x, z0: o.z, x: q.x, z: q.z, yaw: R() * 6, h: D.t, hasta: D.t + 420 + R() * 420, den: 0, pre: 0, cam: 0, pis: 0 }); D.ult = D.t; guarda();
    if (o.gps) { g.uiSnd('notif'); g.banner('TU COCHE SE MUEVE', `El GPS de tu ${nom(id).toLowerCase()} avisa. Está en el mapa hasta que se lo quiten`, 4.5); } else if (o.ala) { g.uiSnd('notif'); g.hint(`Ha saltado la alarma de tu ${nom(id).toLowerCase()}. Mira en el móvil: Garaje`, 4); } return true;
  }
  function recupera(id) { const o = D.L[id]; Object.assign(o, { st: 'c', h: D.t }); de = id; tG = 45; guarda(); g.uiSnd('success'); g.banner('COCHE RECUPERADO', nom(id), 3); prog.da(60, 'coche recuperado'); logro('recuperado'); if (window.__next?.mapa) g.ruta = null; }
  const alDeposito = (id, roto = 0) => { const o = ficha(id); D.L[id] = { st: 'd', gps: o.gps, ala: o.ala, roto }; guarda(); };

  // ---------- el depósito, junto al cuartel ----------
  function deposito(ya) {
    const H = window.__next?.hoy; if (ya !== true && H?.es('subasta')) return H.subasta(() => deposito(true));
    const L = Object.keys(D.L).filter((id) => D.L[id].st === 'd' && S.cars[id]); if (!L.length) return g.openDialog({ name: 'Depósito municipal', text: 'Aquí no hay nada tuyo. Si te roban el coche, denúncialo desde el móvil y lo buscamos.', opts: [['Gracias', () => g.closeDlg()]] });
    g.openDialog({ name: 'Depósito municipal', text: L.length > 1 ? 'Tienes varios aquí. ¿Cuál te llevas?' : `Aquí está tu ${nom(L[0]).toLowerCase()}. Hay que pagar la tasa.`, opts: [...L.map((id) => { const n = tasa(D.L[id], vale(id)); return [`${nom(id)} · ${euros(n)}${D.L[id].roto ? ' (con la reparación)' : ''}`, () => { if (!paga(n)) return; g.closeDlg(); const q = D.L[id]; Object.assign(q, { st: 'c', x: p.x, z: p.z, yaw: undefined, h: D.t, roto: 0 }); saca(id, { x: p.x, z: p.z }); mira(); guarda(); }]; }), ['Ahora no', () => g.closeDlg()]] });
  }
  const vale = (id) => g.CARSHOP.find((q) => q.id === id)?.price ?? 2000, irDeposito = () => { g.routeTo(puesto()); g.hint('Depósito marcado: al lado del cuartel', 2.4); };

  // ---------- desde el móvil ----------
  function denuncia(id) { const o = D.L[id]; if (o.den) return g.hint('Ya está denunciado. Lo están buscando', 2.4); if (S.wanted > 0) return g.hint('Con la Guardia Civil detrás de ti no es buen momento para denunciar', 3); o.den = D.t + 420 + R() * 480; guarda(); g.hint('Denuncia puesta. Si lo encuentran, irá al depósito', 3); }
  function pregunta(id) { const o = D.L[id]; if (o.pre && D.t - o.pre < 150) return g.hint('Acabas de preguntar. Deja que corra la voz un rato', 2.6); if (!paga(PRECIO.pregunta)) return; o.pre = D.t; if (R() < .55) { o.pis = 1; g.hint('«Ese coche lo vi pasar por ahí…» Tienes la zona en el mapa', 3.2); } else g.hint('Nadie ha visto nada. O no quieren líos', 2.8); guarda(); }
  function camaras(id) { const o = D.L[id]; if (o.cam) return g.hint('Ya has visto esas grabaciones', 2.4); if (Math.hypot(o.x0 - g.POI.corredera.x, o.z0 - g.POI.corredera.z) > 700) return g.hint('Donde lo dejaste no hay cámaras: solo las hay en el centro', 3); if (!paga(PRECIO.camaras)) return; o.cam = o.pis = 1; logro('camaras'); guarda(); g.hint('Se ve la matrícula y hacia dónde tira. Zona marcada en el mapa', 3.2); }
  function monta(id, k) { const o = ficha(id); if (o[k === 'gps' ? 'gps' : 'ala'] || !paga(PRECIO[k])) return; o[k === 'gps' ? 'gps' : 'ala'] = 1; logro(k); guarda(); g.hint(k === 'gps' ? 'GPS escondido debajo del salpicadero' : 'Alarma puesta. Pita que da gusto', 2.6); }
  function grua(id) { const c = p.car || S.inside; if (c) return g.hint('Bájate del coche y sal a la calle', 2.4); if (!g.nearSeg(p.x, p.z, 60, (s) => s.drive)) return g.hint('Aquí no llega la grúa: acércate a una calle', 2.6); if (!paga(PRECIO.grua)) return; const o = D.L[id]; saca(id, { x: p.x, z: p.z, hp: o.hp }); o.h = D.t; mira(); guarda(); }
  const va = (o) => { g.routeTo({ x: o.x, z: o.z }); g.hint('Marcado en el mapa', 2); };
  /** Lo que enseña la aplicación Garaje de cada coche: [texto, [[botón, acción]…]] */
  function linea(id) {
    carga(); const o = ficha(id), c = vivo(id), al = c && Math.hypot(c.x - p.x, c.z - p.z) < 14, B = [], extras = [o.gps && 'GPS', o.ala && 'alarma'].filter(Boolean).join(' y '); if (al) { if (!o.gps) B.push([`GPS · ${euros(PRECIO.gps)}`, () => monta(id, 'gps')]); if (!o.ala) B.push([`Alarma · ${euros(PRECIO.alarma)}`, () => monta(id, 'alarma')]); }
    if (o.st === 'c') { if (!al) B.unshift(['Ir', () => va(o), 1], [`Grúa · ${euros(PRECIO.grua)}`, () => grua(id), 1]); return [`Donde lo dejaste, a ${Math.round(lejos(o))} m${extras ? ' · con ' + extras : ' · sin GPS ni alarma'}`, B]; }
    if (o.st === 'd') return [`En el depósito · ${euros(tasa(o, vale(id)))}`, [['Ir', irDeposito, 1]]];
    if (o.st === 'r') { const s = sabe(o, D.t); if (s) B.push([s === 'si' ? 'Ir a por él' : 'Ir a la zona', () => va(s === 'si' ? o : zona(o)), 1]); if (!s) B.push([`Preguntar · ${PRECIO.pregunta} €`, () => pregunta(id)], [`Cámaras · ${PRECIO.camaras} €`, () => camaras(id)]); if (!o.den) B.push(['Denunciar', () => denuncia(id)]); return [`ROBADO · ${s === 'si' ? 'el GPS aún funciona' : s === 'zona' ? 'lo han visto por una zona' : 'sin rastro'}${o.den ? ' · denunciado' : ''}`, B]; }
    return ['En el garaje' + (extras ? ' · con ' + extras : ''), []];
  }
  const zona = (o) => ({ x: o.x + Math.sin(o.h) * 70, z: o.z + Math.cos(o.h) * 70 });
  const pinta0 = extra.pintaZonas; extra.pintaZonas = (c, W2S, ve, pill, u) => { pinta0?.(c, W2S, ve, pill, u); for (const id in D.L) { const o = D.L[id], s = S.cars[id] && sabe(o, D.t); if (!s || vivo(id) === p.car) continue; const q = s === 'zona' ? zona(o) : o, [x, y] = W2S(q.x, q.z); if (!ve(x, y)) continue; if (s === 'zona') { const r = Math.abs(W2S(q.x + 150, q.z)[0] - x); c.save(); c.globalAlpha = .3; c.fillStyle = '#ffb020'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore(); } pill(c, o.st === 'c' ? 'TU COCHE' : s === 'zona' ? 'VISTO POR AQUÍ' : 'GPS · TU COCHE', x, y, '#fff', o.st === 'c' ? '#2f5f9e' : '#c8471f', 11 * u); } };

  /** Apunta dónde está cada coche tuyo y saca los que tienes cerca. */
  function mira() {
    for (const c of g.cars) { const id = c.ownId; if (!id || !S.cars[id]) continue; const o = ficha(id); if (c.burnt || c.dead) { if (o.st !== 'd') { alDeposito(id, 1); g.hint(`La grúa se lleva lo que queda de tu ${nom(id).toLowerCase()} al depósito`, 3.4); } c.ownId = null; c.mine = false; continue; } if (o.st === 'r') { if (c === p.car) recupera(id); continue; } if (c.aire || c.agua) continue; if (c !== p.car && o.st !== 'd' && enCasa(c)) { o.st = 'g'; c.garaje = true; continue; } if (c !== p.car && c.garaje) continue; if (c === p.car || o.st !== 'c' || Math.hypot(c.x - o.x, c.z - o.z) > 1) o.h = D.t; Object.assign(o, { st: 'c', x: c.x, z: c.z, yaw: c.yaw, hp: Math.max(1, Math.round(c.hp)) }); }
    for (const id in D.L) {
      const o = D.L[id]; if (!S.cars[id]) { delete D.L[id]; continue; } const c = vivo(id);
      if (o.st === 'c' && !c && lejos(o) < 170 && !S.inside) { saca(id, o); return; }
      if (o.st === 'r') { if (o.den && D.t > o.den || D.t - o.h > TIEMPO.busca) { if (c === p.car && c) continue; quita(id); alDeposito(id); g.uiSnd('notif'); g.hint(`Han encontrado tu ${nom(id).toLowerCase()}. Está en el depósito`, 4); } else if (!c && lejos(o) < 90 && !S.inside && !S.mission && !extra.asalto) { saca(id, o); if (ladrones.length) g.clearEvtFoes(ladrones); ladrones = g.spawnFoes(o.x, o.z, 1 + (R() * 2 | 0), 'Ladrón', undefined, 4); de = id; tG = 0; g.hint('¡Ese es tu coche! Y no están solos', 3); } }
    }
  }
  return {
    linea, roban, deposito, mira, get est() { return carga(); }, sabe: (id) => sabe(ficha(id), D.t),
    /** El juego quiere sacar un coche tuyo aquí al lado: si no está en el garaje, no se puede hacer magia. Devuelve true si se encarga este módulo. */
    corta(id) {
      if (fuerza || !S.cars[id]) return false; carga(); const o = ficha(id); if (o.st === 'g') return false; const c = vivo(id); if (o.st === 'c' && c && Math.hypot(c.x - p.x, c.z - p.z) < 40) return false;
      const [txt, B] = linea(id); g.openDialog({ name: nom(id), text: o.st === 'c' ? `No está en el garaje: ${txt[0].toLowerCase() + txt.slice(1)}.` : txt, opts: [...B.map(([n, f]) => [n, () => { g.closeDlg(); f(); }]), ['Vale', () => g.closeDlg()]] }); return true;
    },
    /** ¿Lo tienes fuera del garaje (en la calle, robado o en el depósito)? */ fuera: (id) => { carga(); return !fuerza && !!D.L[id] && D.L[id].st !== 'g'; },
    /** Lo has metido en un garaje tuyo. */
    guarda(id) { carga(); Object.assign(ficha(id), { st: 'g' }); },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; carga(); D.t += dt; if (!puertas && puesto()) { puertas = true; const q = puesto(); let x = q.x + 5, z = q.z + 5; /* el primer sitio junto al puesto donde se cabe de pie: a cinco metros justos podía caer dentro de una casa */ for (let i = 0; i < 90; i++) { const r = 5 + (i / 15 | 0) * 1.5, a = .785 + (i % 15) * .419, o = { x: q.x + Math.sin(a) * r, z: q.z + Math.cos(a) * r }, X = o.x, Z = o.z; g.collideCircle(o, .6, 0, g.hgt(X, Z) + .6); if (Math.hypot(o.x - X, o.z - Z) < .02 && !g.roadHitEx?.(X, Z, .6)) { x = X; z = Z; break; } } g.DOORS.push({ x, z, r: 2.4, label: 'Depósito municipal de coches', short: 'DEPÓSITO', act: deposito }); g.POI.deposito = { id: 'deposito', name: 'Depósito municipal', x, z, kind: 'q', rp: q }; }
      if (tG > 0 && (tG -= dt) <= 0 && ladrones.length) g.clearEvtFoes(ladrones); if (ladrones.length && D.L[de]?.st === 'r' && lejos(D.L[de]) > 260) { g.clearEvtFoes(ladrones); quita(de); }
      if ((t -= dt) <= 0) { t = 1.5; mira(); }
      if ((tR -= dt) > 0) return; tR = TIEMPO.mira; if (D.t - D.ult < TIEMPO.tregua || S.mission) return;
      for (const id in D.L) { const o = D.L[id]; if (o.st !== 'c' || !S.cars[id] || segura(o) || lejos(o) < 130 || D.t - o.h < TIEMPO.quieto) continue; if (R() < peligro(o, noche(), Math.hypot(o.x - g.POI.corredera.x, o.z - g.POI.corredera.z) < 260)) { roban(id); return; } }
    },
  };
}
