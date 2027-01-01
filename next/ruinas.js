// Casas que se rompen: un cañonazo o un coche a toda velocidad abren boquetes en la pared; si la casa aguanta más de la cuenta, se
// viene abajo (derribo.js la suelta del pueblo y aquí se deja caer). Como mucho 4 a la vez. Las que tienen puerta o misión no se caen.
import { Molde } from './molde.js';
import { creaDerribo } from './derribo.js';
import { CASCO, fuerza, nivelCasa, pide } from './recio.js';
const T = globalThis.window?.THREE, R = Math.random, lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const MAXR = 4;
/** Lo que aguanta una casa, según lo que ocupa (m²) y sus plantas. Una caseta, unos 60; un bloque de pisos, 420. */
export const aguante = (area, plantas) => lim(35 + area * .45 + plantas * 22, 60, 420);
/** Daño que hace a una pared un vehículo de `t` toneladas que pierde `dv` m/s contra ella. */
export const embestida = (dv, t = 1.3) => dv < 7 ? 0 : .032 * t * dv * dv;
/** ¿Se puede tirar? Solo casas del Catastro sin puerta de juego ni sitio de misión pegados. */
export const cae = (b, puertas) => !!b.real && b.real.length >= 3 && !puertas.some((q) => !q.room && Math.abs((q.x - b.x) * b.c + (q.z - b.z) * b.s) < b.hw + 5 && Math.abs(-(q.x - b.x) * b.s + (q.z - b.z) * b.c) < b.hd + 5);
/** Punto de la pared más cercano a (x, z) y hacia dónde mira, con la planta de verdad. */
export function pared(P, x, z) {
  let m = 1e9, r = null, ar = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; ar += a[0] * b[1] - b[0] * a[1]; const ux = b[0] - a[0], uz = b[1] - a[1], l = Math.hypot(ux, uz); if (l < .4) continue; const t = lim(((x - a[0]) * ux + (z - a[1]) * uz) / l / l, Math.min(.5, .7 / l), Math.max(.5, 1 - .7 / l)), px = a[0] + ux * t, pz = a[1] + uz * t, d = Math.hypot(x - px, z - pz); if (d < m) { m = d; r = { x: px, z: pz, nx: uz / l, nz: -ux / l, d }; } }
  if (r && ar < 0) { r.nx = -r.nx; r.nz = -r.nz; } return r;
}

export function creaRuinas(g, op, { pueblo, solidos, detalle, pinta }) {
  const S = g.S, p = g.player, ruinas = [], casas = new WeakMap(), derribo = creaDerribo(g, pinta), movil = op.recorta; let geoB = null, matB = null, bi = 0, ant = null; const huecos = [];
  function textura() { // boquete: negro por dentro, ladrillo roto en el borde
    const q = document.createElement('canvas'); q.width = q.height = 128; const C = q.getContext('2d'), borde = (r, k) => { C.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * 6.283, d = r * (.82 + .18 * Math.sin(i * 12.9 + k) * Math.cos(i * 4.1)); C.lineTo(64 + Math.cos(a) * d, 64 + Math.sin(a) * d); } C.closePath(); };
    borde(62, 1); C.fillStyle = 'rgba(60,52,44,.55)'; C.fill(); borde(54, 2); C.fillStyle = '#7d4a33'; C.fill(); C.save(); C.clip(); C.strokeStyle = '#4a2b1e'; C.lineWidth = 2; for (let y = 0; y < 128; y += 9) { C.beginPath(); C.moveTo(0, y); C.lineTo(128, y); C.stroke(); for (let x = (y / 9 & 1) * 8; x < 128; x += 16) { C.beginPath(); C.moveTo(x, y); C.lineTo(x, y + 9); C.stroke(); } } C.restore(); borde(41, 3); C.fillStyle = '#0b0a09'; C.fill();
    const X = new T.CanvasTexture(q); X.colorSpace = T.SRGBColorSpace; return X;
  }
  function boquete(w, y, r) {
    if (!matB) { matB = new T.MeshLambertMaterial({ map: textura(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); geoB = new T.PlaneGeometry(1, 1); }
    let o = huecos[bi]; if (!o) { o = huecos[bi] = new T.Mesh(geoB, matB); o.userData.nxP = true; g.scene.add(o); } bi = (bi + 1) % (movil ? 10 : 24); o.visible = true; o.position.set(w.x + w.nx * .14, y, w.z + w.nz * .14); o.rotation.set(0, Math.atan2(w.nx, w.nz), 0); o.rotateZ(R() * 6.28); o.scale.set(r * 2, r * 2, 1); return o;
  }
  const polvo = (x, y, z, n, k = 1) => { g.puff(g.smokeMat, x, y, z, movil ? Math.ceil(n / 2) : n, { s0: 1.1 * k, s1: 3 * k, vy0: .3, vy1: 2.2, life: 2.4, grow: 1.5, spread: 3.5 * k }); };
  function escombro(b, y0) { // un montón de cascotes, vigas y tejas: una sola malla
    const m = new Molde(), n = Math.round(lim(b.hw * b.hd * .55, 14, movil ? 26 : 60)), C = ['#b9ad98', '#8f8272', '#a06a4c', '#7d4a33', '#d2c8b4', '#6d655a'];
    for (let i = 0; i < n; i++) { const x = (R() * 2 - 1) * (b.hw + .5), z = (R() * 2 - 1) * (b.hd + .5), s = .35 + R() * 1.2; m.caja(x, R() * .7 - .1, z, s, s * (.3 + R() * .6), s * (.5 + R() * .7), C[R() * C.length | 0], R() * 6, R() * .8 - .4, R() * .8 - .4); }
    for (let i = 0; i < (movil ? 3 : 7); i++) m.caja((R() * 2 - 1) * b.hw * .8, .5 + R() * .5, (R() * 2 - 1) * b.hd * .8, .16, .16, 2 + R() * 2.5, '#4a3526', R() * 6, R() * .9 - .45);
    const o = new T.Mesh(m.hecho(), g.matCar); o.position.set(b.x, y0, b.z); o.rotation.y = Math.atan2(-b.s, b.c); o.castShadow = !movil; o.receiveShadow = true; o.userData.nxP = true; o.scale.y = .01; g.scene.add(o); return o;
  }
  function desnuda(r) { // balcones, bajantes, cables y farolas de la casa: se van con ella, y se guardan para cuando la levanten
    r.fuera = []; const b = r.b, m = Math.hypot(r.hw, r.hd) + 2, tipos = detalle?.tipos ?? {}; for (const k in tipos) { if (k === 'bordillo' || k === 'tapa') continue; for (const L of tipos[k].c.values()) { if (!L.subarray || !L.length || Math.hypot(L[12] - b.x, L[14] - b.z) > m + 90) continue; for (let j = 0; j < L.length; j += 16) { if (!L[j + 15]) continue; const dx = L[j + 12] - b.x, dz = L[j + 14] - b.z; if (Math.abs(dx * b.c + dz * b.s) < r.hw + .6 && Math.abs(-dx * b.s + dz * b.c) < r.hd + .6) { r.fuera.push([L, j, L.slice(j, j + 16)]); L.fill(0, j, j + 16); } } } } if (r.fuera.length) detalle.refresca();
  }
  function levanta(r) { // vuelven a construirla
    const b = r.b; Object.assign(b, r.ant); for (const [L, j, q] of r.fuera ?? []) L.set(q, j); if (r.fuera?.length) detalle.refresca(); r.casa.repone(); r.casa.tira(); g.scene.remove(r.o); r.o.geometry.dispose(); ruinas.splice(ruinas.indexOf(r), 1); casas.delete(b); solidos.olvida?.(b.x, b.z, Math.hypot(b.hw, b.hd));
  }
  function derrumba(b) {
    if (ruinas.some((r) => r.b === b)) return false; if (ruinas.length >= MAXR) { const lejos = [...ruinas].sort((x, y) => Math.hypot(y.b.x - p.x, y.b.z - p.z) - Math.hypot(x.b.x - p.x, x.b.z - p.z))[0]; if (Math.hypot(lejos.b.x - p.x, lejos.b.z - p.z) < 60) return false; levanta(lejos); }
    const y0 = Math.min(...b.real.map(([x, z]) => g.hgt(x, z))), alto = (b.top ?? y0 + 6) - y0;
    const casa = derribo.arranca(b, y0, pueblo.tiene); g.scene.add(casa.piezas);
    const r = { b, casa, giro: R() * .16 - .08, y0, alto, k: 0, t: 0, o: escombro(b, y0), ant: { hw: b.hw, hd: b.hd, top: b.top }, hw: b.hw, hd: b.hd }; ruinas.push(r);
    for (const o of huecos) if (o?.visible && Math.abs((o.position.x - b.x) * b.c + (o.position.z - b.z) * b.s) < b.hw + .5 && Math.abs(-(o.position.x - b.x) * b.s + (o.position.z - b.z) * b.c) < b.hd + .5) o.visible = false;
    desnuda(r); b.hw = b.hd = -30; solidos.olvida?.(b.x, b.z, Math.hypot(r.hw, r.hd)); g.sfxShot('explosion', b.x, b.z); g.sacude(lim(1 - Math.hypot(b.x - p.x, b.z - p.z) / 70, 0, .8)); // ya no choca: se pasa por encima de los cascotes
    for (const q of [...g.peds, ...g.brawlers]) if (q.st !== 'down' && Math.abs((q.x - b.x) * b.c + (q.z - b.z) * b.s) < r.hw + 1.5 && Math.abs(-(q.x - b.x) * b.s + (q.z - b.z) * b.c) < r.hd + 1.5) g.hitPerson(q, b.x, b.z, 80);
    if (S.wanted < 4) g.crime(3); return true;
  }
  let tD = 0; const dice = (t) => { if (performance.now() < tD) return; tD = performance.now() + 5000; g.hint(t, 3); };
  /** El casco histórico no se cae: solo se fuerzan sus puntos débiles (flacos.js). */
  const casco = (b) => { const a = g.POI.castillo, i = g.POI.iglesia; return !!a && !!i && Math.hypot(b.x - (a.x + i.x) / 2, b.z - (a.z + i.z) / 2) < CASCO; };
  const api = {
    ruinas, casco, derrumba, levanta, de: (x, z, m = 1.2) => { let q = null, d = 1e9; g.bGrid.each(x - m, z - m, x + m, z + m, (b) => { if (!b.real) return; const dx = x - b.x, dz = z - b.z, a = Math.max(0, Math.abs(dx * b.c + dz * b.s) - b.hw), c = Math.max(0, Math.abs(-dx * b.s + dz * b.c) - b.hd), e = Math.hypot(a, c); if (e <= m && e < d) { d = e; q = b; } }); return q; },
    /** Golpe a la casa que haya en (x, z), a la altura y. Devuelve la casa tocada, o null. */
    golpea(x, y, z, dano, radio = 1, nivel = 9) {
      if (S.inside || !(dano > 0)) return null; const b = api.de(x, z, 1.6); if (!b) return null; const tira = cae(b, g.DOORS) && !casco(b) && !window.__next?.sabotaje?.firme(b), n = nivelCasa(aguante(b.hw * b.hd * 4, b.fl ?? 2)); if (nivel < 9 && (!tira || nivel < n)) { if (nivel && dano > 6) dice(tira ? `Esta casa: ${pide(n).toLowerCase()}` : casco(b) ? 'Las casas del casco aguantan. Busca una puerta tapiada' : 'Esta casa no se puede tirar'); return b; } const w = pared(b.real, x, z), Y = Math.max(y, g.hgt(x, z) + .7); if (w && w.d < 5) { boquete(w, Y, lim(radio, .5, 2.6)); solidos.restos?.(w.x + w.nx * .4, Y, w.z + w.nz * .4, w.nx * 5, w.nz * 5, movil ? 0 : 7, '#a98f78', 3); polvo(w.x + w.nx, Y, w.z + w.nz, 6, .8); }
      if (!tira) return b; let e = casas.get(b); if (!e) casas.set(b, e = { v: aguante(b.hw * b.hd * 4, b.fl ?? 2) }); if ((e.v -= dano) <= 0) derrumba(b); return b;
    },
    /** Una explosión cerca: daña las casas de alrededor. */
    onda(x, y, z, r, dano) { if (S.inside || r < 6) return; const b = api.de(x, z, r * .35); if (b) api.golpea(x, y, z, dano * .45, r * .17); },
    antes(dt) {
      if (!(dt > 0)) return; const c = p.car;
      if (c && !c.aire && !c.agua && !c.tren && !S.inside) { if (ant?.c === c) { const dx = ant.vx - c.vx, dz = ant.vz - c.vz, dv = Math.hypot(dx, dz), v = Math.hypot(ant.vx, ant.vz), t = c.tanque ? 26 : c.isTruck || c.camion ? 9 : c.bike ? .3 : 1.3; if (v > 4 && dv > 3 + 25 * dt && dv < 60) { const s = 2.6 / v; const f = embestida(c.tanque ? Math.max(dv, 7.2) : dv, t); if (f) api.golpea(c.x + ant.vx * s, g.hgt(c.x, c.z) + 1, c.z + ant.vz * s, f, c.tanque ? 2 : .7 + dv * .04, fuerza(c, window.__next?.delantera?.(c))); } } else ant = { c }; ant.vx = c.vx; ant.vz = c.vz; } else ant = null;
      for (const r of [...ruinas]) {
        r.t += dt; if (r.k < 1) { r.k = Math.min(1, r.k + dt * (.25 + r.k * 1.9)); { const P = r.casa.piezas; P.position.y = r.y0 - (r.alto + 1.6) * r.k * r.k; P.rotation.set(r.giro * r.k, 0, -r.giro * r.k); if (r.k >= 1) r.casa.tira(); } r.o.scale.y = Math.max(.01, lim(r.k * 1.6 - .6, 0, 1)); if ((r.po = (r.po ?? 0) - dt) < 0) { r.po = .07; const a = (R() * 2 - 1) * r.hw, d = (R() * 2 - 1) * r.hd; polvo(r.b.x + a * r.b.c - d * r.b.s, r.y0 + .6 + R() * r.alto * (1 - r.k), r.b.z + a * r.b.s + d * r.b.c, 4, 1.4); } if (g.sun?.shadow) g.renderer.shadowMap.needsUpdate = true; }
        else if (r.t > 240 && Math.hypot(r.b.x - p.x, r.b.z - p.z) > 220) levanta(r); // a los cuatro minutos, y sin que la veas, la vuelven a hacer
      }
    },
  };
  return api;
}
