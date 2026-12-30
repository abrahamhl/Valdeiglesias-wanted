// Parque comercial La Garnacha (garaje, concesionario, inmobiliaria y súper) y las vallas publicitarias del pueblo.
// Quién se anuncia está en patrocinios.json: cambiar una marca es cambiar ese archivo, sin tocar código. Formato y precios: docs/patrocinio.md.
// Todo lo pagado lleva «Publicidad» a la vista. Lo que se cuenta (segundos mirando y visitas) se queda en la partida: no se manda a nadie.
import { Molde } from './molde.js';
const T = globalThis.window?.THREE;
export const VALLAS = [['iglesia', 'Avenida de Madrid, junto a la iglesia', 169.7, 161.3, -.282], ['carpinteros', 'Calle Carpinteros, frente al taller', -842.9, 320.5, -1.975], ['madrid', 'Avenida de Madrid, zona de compras', 617.4, 434.5, 2.445], ['toros', 'Corredera Alta, plaza de toros', -307.4, 187.7, 2.978], ['felix', 'Félix Rodríguez de la Fuente, castillo', -257.8, -109.5, -2.987], ['duena', 'Calle de la Dueña', -197.1, 82.6, 2.807], ['fraguas', 'Calle de las Fraguas', -51.1, 146.9, 2.955], ['mansion', 'Subida a la mansión', 390.6, 1680, 2.92], ['meridional', 'Calle Meridional', -127, 287.6, -.134], ['garnacha', 'Entrada del parque comercial', 0, 0, 0]];
export const PARQUE = { x: 481.2, z: -429.5, yaw: .541 };
export const LOCALES = { pc_garaje: ['Garaje La Garnacha', -16, '#e0a020'], pc_coches: ['Automóviles La Garnacha', -2, '#1f6fd0'], pc_casas: ['Terrenos y Casas', 8.5, '#1b7a43'], pc_super: ['Súper La Garnacha', 17.5, '#b3203a'] };
/** Anuncios que no son un sitio fijo: el premio de la caja perdida, la radio de las antenas y el mecánico de tu garaje. */
export const SUELTOS = { caja: 'Caja perdida del reparto', antena: 'Radio de las antenas', mecanico: 'Mecánico de casa' };
const txt = (v, n) => typeof v === 'string' ? v.replace(/[<>\s]+/g, ' ').trim().slice(0, n) : '';
/** Deja una ficha de patrocinador en lo que se puede pintar, o null si no vale. */
export function ficha(q) {
  if (!q || typeof q !== 'object' || !txt(q.nombre, 28)) return null; const col = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d;
  return { nombre: txt(q.nombre, 28), lema: txt(q.lema, 44), oferta: txt(q.oferta, 90), fondo: col(q.fondo, '#14213d'), tinta: col(q.tinta, '#ffffff'), web: /^https:\/\/[^\s"'<>]+$/.test(q.web ?? '') ? q.web : '', hasta: /^\d{4}-\d\d-\d\d$/.test(q.hasta ?? '') ? q.hasta : '' };
}
/** ¿Sigue contratado? Sin fecha, siempre. */
export const vigente = (f, hoy) => !!f && (!f.hasta || hoy <= f.hasta);
/** ¿Se está viendo la valla? Delante de ella, a menos de 55 m y dentro de la pantalla. */
export function seVe(v, x, z, fx, fz) { const dx = v.x - x, dz = v.z - z, d = Math.hypot(dx, dz); return d > 2 && d < 55 && (dx * fx + dz * fz) / d > .8 && -(dx * Math.sin(v.yaw) + dz * Math.cos(v.yaw)) / d > .35; }
/** Clases de sitios del móvil: [título, qué ids o nombres entran]. */
export const CLASES = [['Garajes y talleres', /^pc_garaje$|dealer|mecanico|taller|garaje/i], ['Concesionarios', /^pc_coches$|^d_dealer$/], ['Casas y terrenos', /^pc_casas$|hogares|^solar_/], ['Supermercados', /^pc_super$|supeco|mercadona|d_dia|d_ayu|covir|alimentaci|iris|despensa/i], ['Clubes y pubs', /lillos|cueva|gorito|pub\b|disco|club/i], ['Bares y restaurantes', /\bbar\b|caf[eé]|kebab|pizz|burg|restaur|parrilla|tapas|coffee|taco|churrer/i]];
export const clase = (id, n) => CLASES.findIndex(([, r]) => r.test(id) || r.test(n));

export function creaComercio(g, op, { obrador: O, taller, promotor, mecanico, prog }) {
  const S = g.S, p = g.player, F = {}, vallas = VALLAS.map(([id, n, x, z, yaw]) => ({ id, n, x, z, yaw })), c0 = Math.cos(PARQUE.yaw), s0 = Math.sin(PARQUE.yaw); { const v = vallas.at(-1); v.x = PARQUE.x - 21 * c0 + 15 * s0; v.z = PARQUE.z + 21 * s0 + 15 * c0; v.yaw = PARQUE.yaw; }
  let X = null, C = null, hecho = false, tM = 0, dentro = false; const euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €', cuenta = () => prog.nx().anun ??= {}, de = (id) => { const f = F[id]; return vigente(f, new Date().toISOString().slice(0, 10)) ? f : null; };
  const visita = (id) => { const q = cuenta()[id] ??= { s: 0, v: 0 }; q.v++; }, nombre = (id) => de(id)?.nombre ?? LOCALES[id][0];
  function letra(t, x, y, w, px, peso = 700) { let f = px; do C.font = `${peso} ${f}px "Barlow Condensed","Arial Narrow",sans-serif`; while (C.measureText(t).width > w && (f -= 3) > 14); C.fillText(t, x, y); }
  function pinta() { // las diez vallas en una sola textura
    vallas.forEach((v, i) => {
      const x = i % 2 * 512, y = (i >> 1) * 204, f = de('v_' + v.id); C.save(); C.beginPath(); C.rect(x, y, 512, 204); C.clip(); C.textAlign = 'center'; C.textBaseline = 'middle';
      C.fillStyle = f?.fondo ?? ['#f2c230', '#efe9dc'][i % 2]; C.fillRect(x, y, 512, 204); C.fillStyle = f?.tinta ?? '#17120a';
      if (f) { letra(f.nombre, x + 256, y + 78, 470, 92); if (f.lema) letra(f.lema, x + 256, y + 146, 460, 40, 500); C.textAlign = 'right'; C.globalAlpha = .8; letra('Publicidad', x + 500, y + 188, 120, 20, 500); } else { letra('ESTE SITIO ES TUYO', x + 256, y + 82, 460, 78); letra('Anuncia aquí tu negocio de San Martín', x + 256, y + 146, 450, 36, 500); }
      C.restore();
    }); X.needsUpdate = true;
  }
  function monta() {
    hecho = true; const q = document.createElement('canvas'); q.width = 1024; q.height = 1024; C = q.getContext('2d'); X = new T.CanvasTexture(q); X.colorSpace = T.SRGBColorSpace; X.anisotropy = op.directo ? 1 : 4; pinta(); document.fonts?.load('700 40px "Barlow Condensed"').then(pinta, () => { });
    const m = new Molde(), P = [], U = [], N = []; vallas.forEach((v, i) => {
      const c = Math.cos(v.yaw), s = Math.sin(v.yaw), y = g.hgt(v.x, v.z), W = (u, h, e) => [v.x + u * c + e * s, y + h, v.z - u * s + e * c]; for (const u of [-1.9, 1.9]) { const [a, , b] = W(u, 0, -.22); m.tubo(a, y - .4, b, .09, .09, 5, '#4a4f55', 0, 0, 0, 7); g.addCirc(a, b, .18, y + 5); } { const [a, b, e] = W(0, 2.35, -.06); m.caja(a, b, e, 5.3, 2.25, .1, '#33383d', v.yaw); }
      const x0 = i % 2 * .5, y1 = 1 - (i >> 1) * 204 / 1024, y0 = y1 - 204 / 1024, A = W(-2.55, 2.44, .01), B = W(2.55, 2.44, .01), D = W(2.55, 4.5, .01), E = W(-2.55, 4.5, .01); P.push(...A, ...B, ...D, ...A, ...D, ...E); U.push(x0, y0, x0 + .5, y0, x0 + .5, y1, x0, y0, x0 + .5, y1, x0, y1); for (let j = 0; j < 6; j++) N.push(s, 0, c);
    });
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); const a = new T.Mesh(G, new T.MeshLambertMaterial({ map: X })), b = new T.Mesh(m.hecho(), g.matCar); a.name = 'vallas'; b.name = 'vallas-pies'; a.userData.nxP = b.userData.nxP = true; b.castShadow = !op.recorta; g.scene.add(a, b);
  }

  const cierra = ['Nada, gracias', () => g.closeDlg()], [bx, bz] = [PARQUE.x - 16 * c0 - 8 * s0, PARQUE.z + 16 * s0 - 8 * c0], [px, pz] = [PARQUE.x - 2 * c0 + 5 * s0, PARQUE.z + 2 * s0 + 5 * c0];
  const oferta = (id, t) => { const f = de(id); return f ? `${t}\n${f.oferta || f.lema} (Publicidad)` : t; };
  function garaje() {
    visita('pc_garaje'); const c = mecanico.cerca(12), o = []; if (c && !c.burnt && c.hp < 99) o.push([`Arreglar el coche · ${euros(mecanico.presupuesto(c.hp))}`, () => { g.closeDlg(); mecanico.repara(c); }]);
    if (c && !c.burnt && !c.bike) o.push(['Pintura, ruedas y motor', () => { g.closeDlg(); if (p.car !== c) return g.hint('Súbete al coche y mételo dentro', 2.4); taller.abre(c); }]);
    const H = window.__next?.hoy; if (H && c?.ownId && !c.burnt && H.kms(c) >= 1) o.push([`Puesta a punto del motor · ${H.es('garaje') ? 'hoy gratis' : euros(120)}`, () => H.puesta(c)]);
    o.push(['Sacar uno de mis coches', () => { const L = Object.keys(S.cars); g.openDialog({ name: nombre('pc_garaje'), text: L.length ? '¿Cuál te saco?' : 'Todavía no tienes ninguno. Al lado los venden.', opts: [...L.map((id) => [S.cars[id].n, () => { g.closeDlg(); g.spawnOwned(id, px, pz); }]), cierra] }); }], cierra);
    g.openDialog({ name: nombre('pc_garaje'), text: oferta('pc_garaje', c && c.hp < 99 ? `Lo traes al ${Math.max(1, Math.round(c.hp))} %. En un rato está nuevo.` : 'Aquí se arregla todo menos la forma de conducir.'), opts: o });
  }
  function coches() {
    visita('pc_coches'); g.openDialog({ name: nombre('pc_coches'), text: oferta('pc_coches', 'Se entregan aquí mismo, con el depósito lleno.'), opts: [['Vender uno mío', () => hoy().vende(coches)], ...g.CARSHOP.map((c) => [`${c.n} · ${euros(hoy().precio(c))}${S.cars[c.id] ? ' (ya es tuyo)' : ''}`, () => {
      const v = hoy().precio(c); if (!S.cars[c.id]) return g.openDialog({ name: c.n, text: `${euros(v)}. ¿Lo pruebas antes? Son 100 segundos, y si vuelve entero te lo dejamos un 10 % más barato.`, opts: [['Me lo llevo', () => compra(c)], ['Probarlo', () => hoy().prueba(c, px, pz)], ['Volver', coches]] }); compra(c);
    }]), cierra] });
  }
  const hoy = () => window.__next.hoy;
  function compra(c) {
    const v = hoy().precio(c); if (!S.cars[c.id]) { if (c.gang && (S.gang || 0) < c.gang) return g.hint('Este solo se vende a gente con más respeto en el pueblo', 2.6); if (S.money < v) return g.hint(`Te faltan ${euros(v - S.money)}`, 2.4); S.money -= v; S.cars[c.id] = { n: c.n }; g.updMoney(); g.save(); g.uiSnd('cash'); g.banner('¡COCHE NUEVO!', c.n, 2.6); } g.closeDlg(); g.spawnOwned(c.id, px, pz);
  }
  function casas() {
    visita('pc_casas'); g.openDialog({ name: nombre('pc_casas'), text: oferta('pc_casas', 'Terrenos para construir y casas para vivir. ¿Qué buscas?'), opts: [['Comprar un terreno', () => g.openDialog({ name: nombre('pc_casas'), text: 'El precio cambia cada día según el barrio.', opts: [...promotor.SOLARES.map((s) => { const f = promotor.de(s.id), m = promotor.mercado(s.id, S.dayN); return [`${s.n} · ${f.mio ? 'ya es tuyo' : m > 1.18 ? 'hoy caro' : m < .86 ? 'hoy barato' : 'precio normal'}`, () => { g.closeDlg(); promotor.abre(s); }]; }), cierra] })], ['Comprar una casa', () => { g.closeDlg(); g.hogaresDlg(); }], cierra] });
  }
  function tienda() { visita('pc_super'); g.SHOPS.garnacha = { t: nombre('pc_super'), sub: de('pc_super') ? `${de('pc_super').oferta || de('pc_super').lema} · Publicidad` : 'Supermercado', items: ['agua', 'bebidaE', 'bocata', 'refresco', 'cafe', 'botiquin'].filter((i) => g.ITEMS[i]) }; g.openShop('garnacha'); }

  let alto = 0, bajo = 0; const mide = () => { alto = -1e9; bajo = 1e9; for (let a = -23; a <= 23; a += 4.6) for (let b = -16.5; b <= 17; b += 4.7) { const h = g.hgt(PARQUE.x + a * c0 + b * s0, PARQUE.z - a * s0 + b * c0); alto = Math.max(alto, h); bajo = Math.min(bajo, h); } return alto + .06; }; // el terreno llega después: se mide al levantarlo
  const enSolar = (x, z) => { const dx = x - PARQUE.x, dz = z - PARQUE.z; return Math.abs(dx * c0 - dz * s0) < 25.5 && Math.abs(dx * s0 + dz * c0) < 18.5; };
  function tala() { // fuera los árboles y las piedras del solar, con sus choques
    let w = 0; for (const a of g.TSP) if (!enSolar(a.x, a.z)) g.TSP[w++] = a; g.TSP.length = w; g.cGrid.each(PARQUE.x - 32, PARQUE.z - 32, PARQUE.x + 32, PARQUE.z + 32, (c) => { if (enSolar(c.x, c.z)) c.x = c.z = 1e7; });
    for (const o of g.scene.children) if (o.isInstancedMesh && o.boundingSphere && Math.hypot(o.boundingSphere.center.x - PARQUE.x, o.boundingSphere.center.z - PARQUE.z) < o.boundingSphere.radius + 32) { const A = o.instanceMatrix.array; let n = 0; for (let q = 0; q < o.count * 16; q += 16) if (enSolar(A[q + 12], A[q + 14]) && (A[q] || A[q + 5])) { for (let k = 0; k < 11; k++) A[q + k] = 0; n++; } if (n) o.instanceMatrix.needsUpdate = true; }
  }
  const sitio = O.pon({ id: 'garnacha', n: 'Parque comercial La Garnacha', x: PARQUE.x, z: PARQUE.z, y: mide, yaw: PARQUE.yaw, r: 30, lejos: op.directo ? 260 : 420, haz(k) {
    if (!k.solo) tala(); const hondo = alto - bajo + 1, m = k.mol(''), rv = k.mol('revoco'), H = 4.6, z0 = -16.5, z1 = -4; m.caja(0, -hondo, 0, 47.4, hondo, 34, '#6d6f70'); k.suelo(0, 0, 0, 47.4, 34);
    { const [a, b] = k.W(0, 21.5), y = g.hgt(a, b) - k.Y0 + .03, L = Math.hypot(4.5, y), an = Math.atan2(-y, 4.5); m.caja(0, y / 2 - .3, 19.25, 47.4, .3, L + .1, '#6d6f70', 0, an); k.rampa(0, 0, 17, 0, y, 21.5, 47.4); }
    for (let i = 0; i <= 11; i++) m.caja(-20 + i * 3.1, .005, 12, .1, .012, 4.6, '#e8e6df'); // aparcamiento
    const pared = (x, z, w, d, col) => { rv.caja(x, 0, z, w, H, d, col); k.muro(x, z, w, d, H); }, medio = (z0 + z1) / 2, fondo = z1 - z0;
    pared(0, z0, 47, .3, '#d9cfbc'); for (const x of [-23.4, -9, 5, 12, 23.4]) pared(x, medio, .3, fondo, '#d9cfbc'); rv.caja(0, H, medio, 47.6, .35, fondo + .8, '#c9bda6'); k.muro(0, medio, 47.6, fondo + .8, H + .35, 0, H); k.planta(0, H + .35, medio, 47.6, fondo + .8); m.caja(0, H - .9, z1 + .25, 47.4, 1.25, .35, '#2a2d31');
    for (const id in LOCALES) { const [, x, col] = LOCALES[id], f = de(id), w = id === 'pc_casas' ? 6 : 9; k.cartel(f?.nombre ?? LOCALES[id][0].toUpperCase(), x, H - .82, z1 + .45, w * .72, f?.fondo ?? col, f?.tinta ?? '#ffffff'); k.foco(x, 3.1, z1 + 2, 8, col, 2.2); k.halo(x, .03, z1 + 2.4, 3.4, col); }
    // garaje: abierto por delante, con elevador, banco y neumáticos
    for (const s of [-1, 1]) { k.tubo('', -16 + s * 1.75, 0, -12.6, .13, .13, 3, '#c5362b', 8); m.caja(-16 + s * 1.1, .02, -9.4, .5, .05, 5, '#d8a91e'); } m.caja(-22.4, 0, -10, 1, .95, 6, '#5b6470'); k.muro(-22.4, -10, 1, 6, .95); m.caja(-23.1, 1.4, -10, .08, 1.3, 5.4, '#8a5a3a'); for (let i = 0; i < 9; i++) m.caja(-23, 1.65 + i % 3 * .34, -12.2 + i * .54, .06, .26, .09, '#cfd3d6'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) m.tubo(-10.2, j * .24, -15.2 + i * .85, .36, .36, .22, '#17181a', 0, 0, 0, 12); m.caja(-19.5, 0, -15.9, 2.2, 1.7, .6, '#c5362b'); for (const x of [-20, -12]) k.mol('luz').caja(x, H - .12, -10, .2, .06, 5, '#fff4dc');
    // cristaleras de los otros tres
    const vidrio = (x0, x1, puerta) => { const w = x1 - x0; k.mol('cristal').caja((x0 + x1) / 2, .3, z1, w, H - 1.2, .06, '#9fc4d0'); m.caja((x0 + x1) / 2, 0, z1, w, .3, .2, '#2a2d31'); k.muro((x0 + x1) / 2, z1, w, .3, H); for (let x = x0; x <= x1 + .01; x += w / Math.round(w / 2.2)) m.caja(x, 0, z1 + .02, .09, H - .9, .12, '#2a2d31'); m.caja(puerta, 0, z1 + .08, 1.5, 2.3, .06, '#1a1c1f').caja(puerta + .5, 1, z1 + .14, .06, .4, .05, '#d9c26a'); k.mol('luz').caja((x0 + x1) / 2, H - .1, medio, w * .7, .05, .3, '#fff4dc'); };
    vidrio(-8.8, 4.8, -2); vidrio(5.2, 11.8, 8.5); vidrio(12.2, 23.2, 17.5); m.caja(-2, .02, medio, 13.4, .03, fondo - .5, '#e6e3dc').caja(8.5, .02, medio, 6.6, .03, fondo - .5, '#8a6a45').caja(17.7, .02, medio, 11, .03, fondo - .5, '#dfe5e6');
    m.caja(8.5, 0, -10, 2.4, .8, .9, '#7a5636'); for (let i = 0; i < 6; i++) m.caja(6 + i * 1, 1.5, z0 + .22, .75, .95, .05, ['#5d7d8a', '#c48c4f', '#6b7e4c'][i % 3]);
    for (let e = 0; e < 3; e++) { const z = -14.4 + e * 3; m.caja(18, 0, z, 8.6, 1.7, .5, '#e9e9e4'); for (let y = 0; y < 3; y++) for (let i = 0; i < 14; i++) m.caja(14 + i * .6, .22 + y * .5, z + .3, .44, .34, .16, ['#c9301f', '#e0a020', '#1f6fd0', '#1b7a43', '#f3f1ec', '#8b4dff'][(i * 5 + y * 3 + e) % 6]); }
    k.persona(-13, -6.4, 0, 'Hablar', ['#2f4a6b', '#c98e68', '#2f4a6b', '#2b1d14', { avatar: 'Construction_Male_05' }]); k.persona(-4.4, -2.6, .3, 'Hablar', ['#1c1f2b', '#e0ac83', '#1c1f2b', '#2b1d14']); if (!op.directo) k.persona(10.8, -2.6, -.3, 'Hablar', ['#1b7a43', '#c98e68', '#20242b', '#1d1613']);
    k.puerta(-16, -5, 3.4, nombre('pc_garaje'), 'GARAJE', garaje); k.puerta(-2, z1 + 1.4, 2.2, nombre('pc_coches'), 'COCHES', coches); k.puerta(8.5, z1 + 1.4, 2, nombre('pc_casas'), 'CASAS', casas); k.puerta(17.5, z1 + 1.4, 2.2, nombre('pc_super'), 'SÚPER', tienda);
  } });
  { const L = []; if (sitio) sitio.alHacer = () => { if (L.length || S.inside) return; for (const [x, col, y] of [[-6, '#8e1b17', .5], [2, '#1469d6', -.5]]) { const c = g.makeCar('civil', col); Object.assign(c, { x: PARQUE.x + x * c0 - 10 * s0, z: PARQUE.z - x * s0 - 10 * c0, yaw: PARQUE.yaw + y, mode: 'parked', keep: true, expo: true }); g.placeCar(c); L.push(c); } }; }
  for (const id in LOCALES) { const x = LOCALES[id][1]; g.POI[id] = { id, get name() { return nombre(id); }, x: PARQUE.x + x * c0, z: PARQUE.z - x * s0, kind: 'nx', rp: { x: PARQUE.x + x * c0 + 24 * s0, z: PARQUE.z - x * s0 + 24 * c0 } }; }
  fetch(new URL('./patrocinios.json', import.meta.url)).then((r) => r.ok ? r.json() : {}).then((j) => { for (const id in j.vallas ?? {}) F['v_' + id] = ficha(j.vallas[id]); for (const id in j.locales ?? {}) F[id] = ficha(j.locales[id]); for (const id in j.sueltos ?? {}) if (SUELTOS[id]) F[id] = ficha(j.sueltos[id]); if (hecho) pinta(); }, () => { });
  const D = new T.Vector3();
  return {
    vallas, F, de, visita, garaje, coches, casas, tienda, pinta, CLASES, clase, get informe() { return structuredClone(cuenta()); },
    /** Sitios del pueblo por clases, los cercanos primero y los que patrocinan arriba. */
    sitios() { const R = CLASES.map(([n]) => ({ n, L: [] })); for (const id in g.POI) { const q = g.POI[id]; if (!q?.name || id.startsWith('q_')) continue; const i = clase(id, q.name); if (i >= 0) R[i].L.push({ id, n: q.name, d: Math.hypot(q.x - p.x, q.z - p.z), f: de(id) }); } for (const r of R) r.L.sort((a, b) => !!b.f - !!a.f || a.d - b.d); return R; },
    antes(dt, cam) {
      if (!hecho) monta(); if (!(dt > 0) || S.inside || (tM -= dt) > 0) return; tM = .5; cam.getWorldDirection(D); const h = Math.hypot(D.x, D.z) || 1;
      for (const v of vallas) if (seVe(v, cam.position.x, cam.position.z, D.x / h, D.z / h)) (cuenta()['v_' + v.id] ??= { s: 0, v: 0 }).s += .5;
      const c = p.car, ya = c && !c.aire && !c.tanque && Math.hypot(c.x - bx, c.z - bz) < 4; if (ya && !dentro && Math.hypot(c.vx, c.vz) < 1.2 && !S.mission && !g.uiOpen()) { dentro = true; garaje(); } else if (!ya) dentro = false;
    },
  };
}
