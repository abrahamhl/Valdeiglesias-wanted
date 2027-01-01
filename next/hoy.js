// Motivos para ir a los sitios: cada día un negocio del pueblo tiene algo especial, el motor pide pasar por el garaje y en el concesionario se
// prueba y se vende. Nada caduca con castigo ni pide entrar a diario: es el día del juego, y si no vas, no pierdes nada.
/** [clave, sitio del mapa, título, qué pasa] */
export const DIAS = [['coches', 'pc_coches', 'Semana del motor', 'Todos los coches un 20 % más baratos'], ['chatarra', 'chatarra', 'La chatarra se paga', 'Eusebio paga la mitad más por el material'], ['caja', 'd_betsmv', 'Día del cliente', 'La Caja presta sin intereses'], ['garaje', 'pc_garaje', 'Puesta a punto', 'Gratis en el garaje'], ['cochera', 'cochera', 'Brigada extra', 'La cochera municipal paga el jornal doble'], ['subasta', 'deposito', 'Subasta del depósito', 'Un coche sin dueño, a menos de la mitad']];
/** El de cada día, sin repetir hasta que han salido todos. */
export const deHoy = (dia) => DIAS[((Math.floor(dia) * 5 + 2) % DIAS.length + DIAS.length) % DIAS.length];
/** Lo que rinde el motor: +5 % recién puesto a punto y hasta −10 % a los 60 km. */
export const motor = (km) => km < 12 ? 1.05 : Math.max(.9, 1 - Math.max(0, km - 24) * .0028);
/** Tasación: lo que te dan por tu coche según cómo esté. */
export const tasacion = (precio, hp = 100) => Math.round(precio * (.35 + .25 * Math.max(0, Math.min(100, hp)) / 100) / 10) * 10;

export function creaHoy(g, { prog, ley }) {
  const S = g.S, p = g.player, euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €'; let dia = -1, tA = 6, prueba = null, ax = 0, az = 0, con = null, t = 0;
  const km = () => prog.nx().km ??= {}, hoy = () => deHoy(S.dayN || 0), es = (k) => hoy()[0] === k, ir = () => { const q = g.POI[hoy()[1]]; if (q) g.routeTo(q.rp ?? q); }, no = ['Ahora no', () => g.closeDlg()];
  // ---------- subasta ----------
  const lote = () => { const L = g.CARSHOP.filter((c) => c.price > 2000 && !c.gang && !S.cars[c.id]); return L.length ? L[(S.dayN || 0) * 7 % L.length] : null; };
  function subasta(volver) {
    const c = lote(), n = prog.nx(); if (!c || n.sub === S.dayN) return volver(); const v = Math.round(c.price * .45 / 10) * 10;
    g.openDialog({ name: 'Subasta del depósito', text: `Hoy sale un ${c.n.toLowerCase()} que nadie ha reclamado. En la tienda, ${euros(c.price)}. Aquí, ${euros(v)}.`, opts: [[`Me lo quedo · ${euros(v)}`, () => { if (S.money < v) return g.hint(`Te faltan ${euros(v - S.money)}`, 2.2); S.money -= v; n.sub = S.dayN; S.cars[c.id] = { n: c.n }; g.updMoney(); g.save(); g.uiSnd('cash'); g.closeDlg(); prog.da(30, 'subasta'); g.banner('ADJUDICADO', c.n, 2.8); g.spawnOwned(c.id, p.x, p.z); }], ['Vengo a por un coche mío', volver], no] });
  }
  // ---------- concesionario ----------
  function pruebaCoche(c, px, pz) {
    if (prueba) return g.hint('Ya tienes uno de prueba', 2); const q = g.makeCar('civil', c.color); if (c.nx) q.nxQ = [c.nx, c.color]; q.acc = c.acc; q.max = c.max; q.keep = true; q.unlocked = true; q.secOk = true; q.mode = 'parked'; q.driver = false; const s = g.nearSeg(px, pz, 40, (e) => e.drive); if (s) { const w = s.s, f = w.w / 2 - .95; q.x = w.ax + w.dx * s.t - w.dz * f; q.z = w.az + w.dz * s.t + w.dx * f; q.yaw = Math.atan2(w.dx, w.dz); } else { q.x = px; q.z = pz; } g.cars.includes(q) || g.cars.push(q); g.placeCar(q); prueba = { q, c, x: q.x, z: q.z, t: 100 }; g.closeDlg(); g.hint(`${c.n}: 100 segundos de prueba. Devuélvelo entero y hoy te lo dejan un 10 % más barato`, 5);
  }
  function acabaPrueba(bien) { const a = prueba; prueba = null; if (bien) { prog.nx().desc = { d: S.dayN, id: a.c.id }; g.uiSnd('success'); g.hint(`Devuelto. Hoy el ${a.c.n.toLowerCase()} es un 10 % más barato para ti`, 3.4); if (p.car === a.q) baja(); g.removeCar?.(a.q); } else { a.q.keep = false; if (Math.hypot(a.q.x - p.x, a.q.z - p.z) < 60) { g.hint('El concesionario ha denunciado el coche', 3); ley.mueve(-4); g.setWanted(Math.max(S.wanted, 2)); } else g.removeCar?.(a.q); } }
  function baja() { const c = p.car; if (!c) return; p.x = c.x + Math.cos(c.yaw) * 2; p.z = c.z - Math.sin(c.yaw) * 2; g.collideCircle(p, .45, 0); p.y = g.hgt(p.x, p.z); c.mode = 'parked'; c.driver = false; c.vx = c.vz = 0; p.car = null; p.g.visible = true; document.body.classList.remove('incar'); const b = document.getElementById('bAct'); if (b) b.textContent = 'ENTRAR'; }
  const precio = (c) => { const d = prog.nx().desc; return Math.round(c.price * (es('coches') ? .8 : 1) * (d?.d === S.dayN && d.id === c.id ? .9 : 1) / 10) * 10; };
  function vende(volver) {
    const L = Object.keys(S.cars).map((id) => [id, g.CARSHOP.find((c) => c.id === id)]).filter(([, c]) => c); if (!L.length) return g.hint('No tienes coches a tu nombre', 2);
    g.openDialog({ name: 'Tasación', text: 'Te lo compramos y nos ocupamos de los papeles. Cuanto más entero, más vale.', opts: [...L.slice(0, 8).map(([id, c]) => { const m = g.cars.find((q) => q.ownId === id && !q.burnt), v = tasacion(c.price, m?.hp ?? 100); return [`${c.n} · ${euros(v)}`, () => { if (window.__next?.coche?.corta?.(id)) return g.hint('Ese no lo tienes en el garaje: tráelo antes', 2.4); if (m && p.car === m) baja(); if (m) g.removeCar?.(m); delete S.cars[id]; S.money += v; g.updMoney(); g.save(); g.uiSnd('cash'); prog.da(15, 'coche vendido'); g.closeDlg(); g.banner('VENDIDO', `${c.n} · +${euros(v)}`, 2.6); }]; }), ['Volver', volver]] });
  }
  // ---------- garaje ----------
  const clave = (c) => c?.ownId ?? null, kms = (c) => { const k = clave(c); return k ? km()[k] ?? 13 : 13; };
  function puesta(c) { const n = es('garaje') ? 0 : 120; if (S.money < n) return g.hint(`Hacen falta ${n} €`, 2); S.money -= n; km()[clave(c)] = 0; g.updMoney(); g.save(); g.uiSnd('success'); g.closeDlg(); prog.da(12, 'puesta a punto'); g.banner('MOTOR A PUNTO', 'Tira un 5 % más los próximos 12 km', 2.8); }
  return {
    es, hoy, ir, precio, subasta, lote, vende, prueba: pruebaCoche, puesta, kms, get enPrueba() { return prueba; }, tira: (c) => clave(c) ? motor(kms(c)) : 1, baja,
    lista: () => { const h = hoy(); return { n: h[2], txt: h[3], ir }; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; const c = p.car; if (c && c === con && clave(c)) { const d = Math.hypot(c.x - ax, c.z - az); if (d < 5) { const k = km(), a = k[c.ownId] ?? 13; k[c.ownId] = a + d / 1000; if (a < 36 && k[c.ownId] >= 36) g.hint('El motor empieza a ir pesado: pásate por el garaje', 3); } } con = c; if (c) { ax = c.x; az = c.z; }
      if (prueba) { const a = prueba, d = Math.hypot(a.q.x - a.x, a.q.z - a.z), antes = a.t; a.t -= dt; if (d > 40) a.fuera = true; if (!g.cars.includes(a.q) || a.q.burnt) { prueba = null; ley.mueve(-3); g.hint('Has destrozado el coche de prueba. Te lo van a recordar', 3); } else if (a.fuera && d < 16 && Math.hypot(a.q.vx, a.q.vz) < 1.5) acabaPrueba(a.q.hp > 80); else if (antes > 30 && a.t <= 30) g.hint('Quedan 30 segundos: vuelve al concesionario', 3); else if (a.t <= 0) acabaPrueba(d < 24 && a.q.hp > 80); }
      if ((t -= dt) > 0) return; t = 1; if (dia !== S.dayN) { if (tA > 0 || window.__next?.facil?.calma || S.mission || g.uiOpen() || S.wanted > 0 || +(document.getElementById('banner')?.style.opacity || 0) > 0) { tA -= 1; return; } dia = S.dayN; tA = 6; const h = hoy(); if ((S.chap || 0) > 0 && g.POI[h[1]]) g.hint(`Hoy: ${h[2].toLowerCase()}. ${h[3]}`, 4.5); }
    },
  };
}
