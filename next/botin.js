// Cofres por rarezas repartidos por todo el mapa: se ven con su color, los buenos echan un haz de luz, y dentro de las casas de piezas
// también los hay. Lo que sale se nota jugando (armas con más pegada y objetos que se llevan puestos). Las cuentas, en rareza.js.
import { recogido } from './icono.js';
import { listo, pieza } from './atrezo.js';
import { PEGA, RANURAS, RAREZAS, azar, contenido, efecto, equipa, nombre, parte, puesto, rareza, sana, valor } from './rareza.js';
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, LADO = 110, MAX = 48, EUR = (n) => Math.round(n).toLocaleString('es-ES') + ' €';
/** Sitios que merecen el viaje: siempre tienen un cofre, y nunca es básico. [punto del mapa, peor rareza] */
const SITIOS = [['castillo', 2], ['monasterio', 2], ['cantera', 1], ['mansion', 2], ['estacion', 1], ['chatarra', 1], ['mecanico', 1], ['toros', 1], ['pantano', 1], ['bola2', 1]];

export function creaBotin(g, op, { arsenal, armeria, guerrilla: G, suelto, prog, caserio, batalla, comarca }) {
  const p = g.player, S = g.S, W = arsenal.W, V = new Map(); /** Cofres puestos por otros módulos (zonas con historia): { id, x, z, y, min, solo } */ const fijos = []; let ref = null, E = sana(), con = {}, t = 0, malla = null, cerca = null, ab = null, hp = S.hp, cv = null, chp = 0, luzT = 0;
  const dia = () => S.dayN || 0;
  function est() { const n = prog.nx(); if (n.bot !== ref || !ref) { ref = E = n.bot = sana(n.bot); aplica(); } if (E.d !== dia()) { E.d = dia(); E.ab = []; V.clear(); } return E; }
  /** Lo que llevas puesto se nota: mochila, golpes, armas. */
  function aplica() { con = puesto(E); G.lleva = { hueco: con.zurron || 0, mas: con.cinto || 0, rompe: con.rueda || 0 }; armeria.extra = (k) => PEGA[E.ar[k] || 0] * (1 + (con.polvora || 0) / 100); armeria.calibra(); }
  const suerte = () => con.herradura || 0;

  // ---------- dónde hay ----------
  const libre = (x, z) => { const o = { x, z }; if (comarca.enLago?.(x, z)) return false; g.collideCircle(o, .9, 0); if (Math.hypot(o.x - x, o.z - z) > .02 || g.nearSeg(x, z, 6, (e) => e.drive && true)) return false; return Math.abs(g.hgt(x + .8, z) - g.hgt(x - .8, z)) < .8 && Math.abs(g.hgt(x, z + .8) - g.hgt(x, z - .8)) < .8; };
  function celda(i, j) {
    const k = `${i},${j}`; if (V.has(k)) return V.get(k); const d = dia(); let c = null; if (azar(i, j, d) < .34) for (let n = 0; n < 5 && !c; n++) { const x = (i + .1 + azar(i, j, d, n, 1) * .8) * LADO, z = (j + .1 + azar(i, j, d, n, 2) * .8) * LADO; if (libre(x, z)) c = { id: `${d}:${k}`, x, z, y: g.hgt(x, z), a: azar(i, j, d, 3) * 6.28, u: azar(i, j, d, 4), min: 0 }; } V.set(k, c); return c;
  }
  const cSitio = SITIOS.map(([id, min], i) => ({ id, min, i }));
  function sitio(s) { const d = dia(); if (s.d === d) return s.c; s.d = d; s.c = null; const q = g.POI[s.id]; if (!q) return null; for (let n = 0; n < 14 && !s.c; n++) { const a = azar(s.i, d, n) * 6.28, r = 12 + azar(s.i, d, n, 1) * 30, x = q.x + Math.sin(a) * r, z = q.z + Math.cos(a) * r; if (libre(x, z)) s.c = { id: `${d}:s${s.i}`, x, z, y: g.hgt(x, z), a, u: azar(s.i, d, 9), min: s.min }; } return s.c; }
  function casas(L) { const d = dia(); for (const h of caserio.montadas) { const s = h.sem; if (azar(s, d, 21) > .45 || !h.cofre) continue; L.push({ id: `${d}:${h.id}`, x: h.cofre[0], z: h.cofre[1], y: h.y + .1, a: h.ang + Math.PI * .2, u: azar(s, d, 22), min: 1 }); } }
  const calidad = (c) => rareza(c.u, suerte(), c.min), abierto = (c) => (c.solo ? !!E.u[c.id] : E.ab.includes(c.id));
  function lista() { const L = [], R = op.directo ? 150 : 230, a = Math.floor((p.x - R) / LADO), b = Math.floor((p.x + R) / LADO), c = Math.floor((p.z - R) / LADO), d = Math.floor((p.z + R) / LADO); let nuevas = 0; for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { if (!V.has(`${i},${j}`) && ++nuevas > 3) continue; const q = celda(i, j); if (q) L.push(q); } for (const s of cSitio) { const q = sitio(s); if (q && Math.hypot(q.x - p.x, q.z - p.z) < R) L.push(q); } casas(L); for (const q of fijos) if (Math.hypot(q.x - p.x, q.z - p.z) < R) L.push(q); return { L: L.filter((q) => !abierto(q) || q === ab?.c), nuevas }; }

  // ---------- verlos ----------
  function hazMalla() {
    const c = new Molde(), f = new Molde(), l = new Molde(), B = listo() && !op.recorta; if (B) for (const [m, k] of [[c, 'cofrec'], [f, 'cofref'], [l, 'cofret']]) m.pon(pieza(k)); else { c.caja(0, 0, 0, 1, .46, .62, '#5a3c22'); for (let i = -2; i < 3; i++) c.caja(i * .2, .02, 0, .012, .42, .635, '#3a2513'); c.caja(0, .455, 0, .9, .01, .52, '#1d120a'); for (const s of [-1, 1]) f.caja(0, .4, s * .3, 1.04, .07, .06, '#ffffff').caja(s * .49, .4, 0, .06, .07, .6, '#ffffff'); f.caja(0, .2, .32, .18, .2, .05, '#ffffff'); for (const s of [-1, 1]) f.caja(s * .42, -.01, 0, .09, .5, .65, '#ffffff'); l.caja(0, .0, .31, 1, .1, .62, '#6b4a2c').caja(0, .1, .31, .92, .08, .5, '#75512f').caja(0, .17, .31, .7, .05, .32, '#6b4a2c'); }
    const mk = (G_, m) => { const o = new T.InstancedMesh(G_, m, MAX); o.count = 0; o.frustumCulled = false; o.userData.nxP = true; o.visible = false; g.scene.add(o); return o; };
    malla = { c: mk(c.hecho(), g.matCar), f: mk(f.hecho(), g.matCar), l: mk(l.hecho(), g.matCar), h: mk(new T.CylinderGeometry(.16, .34, 16, 9, 1, true).translate(0, 8, 0), new T.MeshBasicMaterial({ transparent: true, opacity: .26, blending: T.AdditiveBlending, depthWrite: false, side: 2, fog: false })) }; malla.c.name = 'cofres'; malla.c.castShadow = !op.directo;
  }
  const O = T && new T.Object3D(), K = T && new T.Color(); let tarda = 0;
  function pinta(L) {
    if (!malla) { if (!op.recorta && !listo() && ++tarda < 40) return; hazMalla(); } let n = 0, h = 0; for (const c of L) { if (n >= MAX) break; const q = calidad(c), a = c === ab?.c ? Math.min(1, ab.t / .35) : 0; O.rotation.set(0, c.a, 0); O.position.set(c.x, c.y, c.z); O.scale.setScalar(1 + q * .06); O.updateMatrix(); malla.c.setMatrixAt(n, O.matrix); malla.f.setMatrixAt(n, O.matrix); malla.f.setColorAt(n, K.set(RAREZAS[q][1])); O.translateY(.46 * (1 + q * .06)); O.translateZ(-.31); O.rotateX(-a * 1.9); O.updateMatrix(); malla.l.setMatrixAt(n, O.matrix); n++; if (q > 1 && !a) { O.rotation.set(0, 0, 0); O.position.set(c.x, c.y + .4, c.z); O.scale.set(1, q > 3 ? 1.7 : q > 2 ? 1.25 : .8, 1); O.updateMatrix(); malla.h.setMatrixAt(h, O.matrix); malla.h.setColorAt(h++, K.set(RAREZAS[q][1])); } }
    for (const [o, k] of [[malla.c, n], [malla.f, n], [malla.l, n], [malla.h, h]]) { o.count = k; o.visible = k > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
  }

  // ---------- abrirlos ----------
  function da(c) {
    const e = est(), q = calidad(c), o = contenido(q); const T_ = [`+${EUR(o.euros)}`]; if (c.solo) e.u[c.id] = 1; else e.ab.push(c.id); e.n++; if (q > 3) e.l++; const dx = Math.sin(c.a), dz = Math.cos(c.a); if (S.inside) { recogido('euros', o.euros); S.money += o.euros; g.updMoney(); } else suelto.tira('euros', o.euros, c.x + dx * .7, c.y + .8, c.z + dz * .7, dx, dz, 1.6, 4);
    for (const [k, n] of Object.entries(o.mat)) suelto.tira(k, n, c.x + dx * .7, c.y + .8, c.z + dz * .7, dx, dz, 1.4); if (o.pieza) suelto.tira(o.pieza[0], o.pieza[1], c.x + dx * .7, c.y + .8, c.z + dz * .7, dx, dz, 1.4, 1);
    const ob = c.objeto ? [c.objeto, Math.max(q, 3)] : o.objeto; if (o.arma && !c.objeto) T_.push(arma(...o.arma)); else S.ammo += 6 + q * 6; if (ob) T_.push(recibe(ob.join(''))); g.updWeapHUD(); g.uiSnd(q > 2 ? 'success' : 'pickup'); for (let i = 0; i <= q; i++) setTimeout(() => g.beep(440 * 1.26 ** i, .12, 'triangle', .14), i * 90);
    g.puff(g.sparkMat, c.x, c.y + .7, c.z, 5 + q * 5, { s0: .06, s1: .02, vy0: 1.5, vy1: 4, life: .8, spread: 2 }); prog.da([4, 8, 15, 30, 80][q], 'cofre'); if (q > 2) g.banner(`COFRE ${RAREZAS[q][0].toUpperCase()}`, T_.slice(1).join(' · ') || T_[0], 4.2); else g.hint(T_.join(' · '), 3.6); g.save(); c.alAbrir?.(q); return { q, o };
  }
  const fem = (q) => RAREZAS[q][0].replace(/o$/, 'a');
  function arma(k, q) { const n = W[k]?.n ?? k; recogido(k, 1, `${n} ${fem(q)}`, RAREZAS[q][1]); if (S.weap[k] && (E.ar[k] || 0) >= q) { S.ammo += 18; return `${n} ${fem(q)}: la tuya es igual o mejor, te quedas las balas`; } arsenal.da(k, 24); E.ar[k] = q; aplica(); return `${n} ${fem(q)}: pega un ${Math.round((PEGA[q] - 1) * 100)} % más`; }
  /** Un objeto nuevo: si mejora lo que llevas o hay hueco, se pone solo. */
  function recibe(c) { const [k, q] = parte(c), y = E.on.find((o) => parte(o)[0] === k); recogido(k, 1, nombre(c), RAREZAS[q][1]); if (E.al.length >= 40) { const v = E.al.reduce((a, b) => valor(b) < valor(a) ? b : a); E.al.splice(E.al.indexOf(v), 1); S.money += valor(v); } E.al.push(c); if (y ? parte(y)[1] < q : E.on.length < RANURAS) { equipa(E, c); aplica(); return `${nombre(c)}, puesto. ${efecto(c)}`; } return `${nombre(c)}, a la bolsa (Teléfono, Botín)`; }
  g.DOORS.push({ get x() { return cerca ? cerca.x : 1e6; }, get z() { return cerca ? cerca.z : 1e6; }, get y() { return cerca ? cerca.y : 0; }, r: 2, get label() { return cerca ? `Abrir el cofre ${RAREZAS[calidad(cerca)][0]}` : ''; }, short: 'COFRE', act() { const c = cerca; if (!c || ab) return; cerca = null; ab = { c, t: 0 }; g.uiSnd('pickup'); p.yaw = Math.atan2(c.x - p.x, c.z - p.z); } });

  // ---------- la bolsa ----------
  function arcon(pag = 0) {
    est(); const L = [...new Set(E.al)].sort((a, b) => parte(b)[1] - parte(a)[1]), Q = L.slice(pag * 5, pag * 5 + 5), sobra = E.al.filter((c) => { const [k, q] = parte(c); return E.on.some((o) => parte(o)[0] === k && parte(o)[1] >= q); }), v = sobra.reduce((a, c) => a + valor(c), 0);
    g.openDialog({ name: 'Tu botín', text: `Llevas puesto: ${E.on.map((c) => `${nombre(c)} (${efecto(c)})`).join('. ') || 'nada todavía'}. Caben ${RANURAS}, uno de cada tipo.`, opts: [...Q.map((c) => [`Ponerse ${nombre(c)}: ${efecto(c)}`, () => { equipa(E, c); aplica(); g.uiSnd('success'); g.save(); arcon(pag); }]), ...(L.length > pag * 5 + 5 ? [['Ver más', () => arcon(pag + 1)]] : []), ...(v ? [[`Vender los ${sobra.length} que no mejoran lo que llevas: ${EUR(v)}`, () => { for (const c of sobra) E.al.splice(E.al.indexOf(c), 1); S.money += v; g.updMoney(); g.uiSnd('cash'); g.save(); arcon(); }]] : []), ['Cerrar', () => g.closeDlg()]] });
  }
  return {
    fijos, da, arma, recibe, arcon, est, calidad, celda, get puesto() { return con; }, get cerca() { return cerca; }, lista: () => lista().L,
    /** Lo del teléfono. */ ficha() { est(); return { on: E.on.map((c) => ({ k: c, n: nombre(c), e: efecto(c), c: RAREZAS[parte(c)[1]][1] })), al: E.al.length, n: E.n, l: E.l, armas: Object.entries(E.ar).filter(([k]) => S.weap[k]).map(([k, q]) => ({ k, n: W[k]?.n ?? k, q: fem(q), c: RAREZAS[q][1], d: Math.round((PEGA[q] - 1) * 100) })) }; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; est();
      { const v = S.hp; if (con.peto && v < hp && v > 0 && hp - v < 90) S.hp = Math.min(hp, v + (hp - v) * con.peto / 100); if (con.medalla && S.hp > 0 && S.hp < 100) S.hp = Math.min(100, S.hp + con.medalla * dt); hp = S.hp; const c = p.car; if (c && c === cv && con.chapa && c.hp < chp && c.hp > 0) c.hp = Math.min(chp, c.hp + (chp - c.hp) * con.chapa / 100); cv = c; chp = c?.hp ?? 0; }
      if (ab) { const a = ab.t; ab.t += dt; if (a < .35 && ab.t >= .35) da(ab.c); if (ab.t > 1.6) { ab = null; t = 0; } else if (a < .4) t = 0; } if ((t -= dt) > 0) return; t = .25; if (S.inside || batalla?.on || !caserio.listo) { cerca = null; if (malla) for (const o of [malla.c, malla.f, malla.l, malla.h]) o.visible = false; return; }
      const { L, nuevas } = lista(); cerca = null; let m = 2.4; if (!p.car && !ab) for (const c of L) { const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < m && Math.abs(c.y - p.y) < 1.8) { m = d; cerca = c; } } pinta(L); if (nuevas > 3) t = .05; luzT += .25; if (malla) malla.h.material.opacity = .22 + Math.sin(luzT * 2) * .06;
    },
  };
}
