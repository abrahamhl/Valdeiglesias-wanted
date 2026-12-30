// Cosas que pasan yendo por ahí, sobre todo por el campo. Cada suceso es una ficha suelta: si una falla, se quita sola y el juego sigue.
// Para añadir otro: una función en SUCESOS que devuelva { sigue(dt) → true al acabar, fin() }. No hace falta tocar nada más.
import { Molde } from './molde.js';
const T = globalThis.window?.THREE, R = Math.random;
/** [mínimo, añadido] en segundos hasta el siguiente. En el campo pasan más cosas que en el pueblo. */
export const PAUSA = { campo: [70, 80], pueblo: [200, 200] };
export const enCampo = (x, z) => Math.hypot(x + 80, z - 60) > 900;
/** Elige uno sin repetir el último. */
export const elige = (L, ultimo, azar) => { const Q = L.length > 1 ? L.filter((k) => k !== ultimo) : L; return Q[Math.floor(azar * Q.length)] ?? null; };

export function creaSucesos(g, op, { prog, extra, comercio }) {
  const S = g.S, p = g.player, euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €', rotos = {}, puerta = { x: 1e6, z: 1e6, r: 3.6, label: '', short: '', act() { } }; g.DOORS.push(puerta);
  const pieza = (m) => { const o = new T.Mesh(m.hecho(), g.matCar); o.castShadow = true; o.userData.nxP = true; g.scene.add(o); return o; }, fuera = (o) => { g.scene.remove(o); o.geometry?.dispose(); }, ofrece = (x, z, label, short, act) => Object.assign(puerta, { x, z, label, short, act }), nada = () => { puerta.x = puerta.z = 1e6; }, paga = (n, por) => { S.money += n; g.updMoney(); prog.da(35, por); g.uiSnd('success'); g.save(); };
  const persona = (x, z, yaw, n, o = {}) => { const m = g.personMesh(g.pickM(g.SHIRTS), g.pickM(g.SKINS), g.pickM(g.PANTS), '#1d1613', o); m.position.set(x, g.hgt(x, z) + .05, z); m.rotation.y = yaw; m.userData.accion = { n, bucle: true, t: R() * 2, v: .95 }; g.scene.add(m); return m; };
  let oveja = null; const lana = () => oveja ??= (() => { const m = new Molde(), c = '#e4ddcc', d = '#3b322b'; m.bola(0, .62, 0, .36, c, .9, 8).bola(0, .64, -.28, .32, c, .9, 8).bola(0, .64, .24, .3, c, .9, 8).bola(0, .82, .52, .15, d, 1.1, 7); for (const s of [-1, 1]) for (const z of [-.32, .28]) m.caja(s * .16, 0, z, .08, .4, .08, d); return m.hecho(); })();
  const SUCESOS = {
    /** Un rebaño cruza la carretera: los coches paran. Con el claxon, espabilan. */
    rebano(s, x, z) {
      const N = op.directo ? 9 : 16, I = new T.InstancedMesh(lana(), g.matCar, N), L = [], ux = s.dz, uz = -s.dx, M = new T.Object3D(), corte = []; I.frustumCulled = false; I.castShadow = !op.directo; g.scene.add(I); for (let i = 0; i < N; i++) L.push({ a: -13 - R() * 9, b: (R() - .5) * 7, f: R() * 6, v: 1 + R() * .35 }); for (const u of [-2, 2]) { const c = { x: x + ux * u, z: z + uz * u }; corte.push(c); g.CORTES?.push(c); } const pastor = persona(x + s.dx * 5 + ux * 5, z + s.dz * 5 + uz * 5, Math.atan2(-ux, -uz), 'Brazos'); g.hint('«¡Espere, que cruzan las ovejas!»', 3.2); let t = 0, mal = false;
      return { x, z, sigue(dt) { t += dt; let q = 0; const c = p.car, prisa = performance.now() - (window.__game.pito ?? -1e9) < 2500 ? 2.2 : 1; L.forEach((o, i) => { const X = x + ux * o.a + s.dx * o.b, Z = z + uz * o.a + s.dz * o.b; let v = o.v * prisa; if (c && Math.hypot(c.x - X, c.z - Z) < 5 && Math.hypot(c.vx, c.vz) > 3) { v = 5; o.b += Math.sign(o.b || 1) * dt * 2; if (!mal && Math.hypot(c.x - X, c.z - Z) < 1.8 && Math.hypot(c.vx, c.vz) > 6) { mal = true; const n = Math.min(120, S.money); S.money -= n; g.updMoney(); c.vx *= .5; c.vz *= .5; g.hint(`El pastor te cobra el susto: −${n} €`, 3); } } o.a += v * dt; if (o.a > 13) q++; M.position.set(X, g.hgt(X, Z) + Math.abs(Math.sin(t * 7 * v + o.f)) * .06, Z); M.rotation.y = Math.atan2(ux, uz) + Math.sin(t + o.f) * .15; M.updateMatrix(); I.setMatrixAt(i, M.matrix); }); I.instanceMatrix.needsUpdate = true; return q === N || t > 50; }, fin() { g.scene.remove(I, pastor); I.dispose(); for (const c of corte) { const i = g.CORTES?.indexOf(c); if (i >= 0) g.CORTES.splice(i, 1); } if (!mal && t > 12 && Math.hypot(p.x - x, p.z - z) < 60) paga(60, 'paciencia'); } };
    },
    /** Alguien tirado con el coche: se le echa una mano… o es una trampa. */
    averia(s, x, z) {
      const c = g.makeCar('civil'), l = s.w / 2 + .6, ux = s.dz, uz = -s.dx; c.x = x + ux * l; c.z = z + uz * l; c.yaw = Math.atan2(s.dx, s.dz); c.mode = 'parked'; c.keep = true; g.placeCar(c); const px = c.x + s.dx * 3.4, pz = c.z + s.dz * 3.4, m = persona(px, pz, Math.atan2(-s.dx, -s.dz), 'Brazos'), trampa = R() < .3; let L = [], hecho = false, t = 0; g.hint('Hay alguien parado con el capó humeando', 2.8);
      ofrece(px, pz, 'Echar una mano con el coche', 'AYUDAR', () => { nada(); hecho = true; if (trampa) { L = g.spawnFoes(px, pz, 3, 'Salteador', null, 4); g.banner('¡ERA UNA TRAMPA!', 'Quieren tu cartera', 2.4); } else { paga(180, 'buena persona'); g.hint('«¡Eres un sol! Era el manguito.» +180 €', 3); } });
      return { x, z, sigue(dt) { t += dt; if (L.length && !L.some((b) => b.st !== 'down' && g.brawlers.includes(b))) { paga(350, 'emboscada'); g.hint('Llevaban 350 € de otros', 2.8); return true; } return hecho && !L.length && t > 6 || t > 150; }, fin() { nada(); g.scene.remove(m); const Q = L; setTimeout(() => g.clearEvtFoes(Q), 2500); if (p.car !== c) { c.keep = false; if (Math.hypot(p.x - c.x, p.z - c.z) > 90) g.removeCar(c); } } };
    },
    /** Se le ha caído una caja a un camión. Lo que lleva dentro puede ir firmado por un patrocinador. */
    caja(s, x, z) {
      const m = new Molde(); m.caja(0, 0, 0, 1.1, .8, .8, '#a97b4c').caja(0, .8, 0, 1.14, .06, .84, '#8a6239').caja(0, .25, .41, .7, .3, .01, '#efe6cf').caja(1.1, 0, .5, .6, .5, .5, '#b78a58', .5); const o = pieza(m), l = s.w / 2 - .8; const X = x + s.dz * l, Z = z - s.dx * l; o.position.set(X, g.hgt(X, Z), Z); let t = 0, ya = false; const f = comercio?.de?.('caja'); g.hint('Se ha caído algo de un camión', 2.6);
      ofrece(X, Z, 'Abrir la caja', 'ABRIR', () => { nada(); ya = true; const n = 80 + Math.round(R() * 24) * 10; paga(n, 'hallazgo'); g.banner('CAJA ABIERTA', f ? `${f.nombre}${f.lema ? ': ' + f.lema : ''} (Publicidad) · +${n} €` : `Dentro había ${euros(n)} en vino y embutido`, 3); });
      return { x: X, z: Z, sigue: (dt) => (t += dt) > 160 || ya, fin() { nada(); fuera(o); } };
    },
    /** Furtivos con una furgoneta entre los pinos. */
    furtivos(s, x, z) {
      const X = x + s.dz * 16, Z = z - s.dx * 16, L = g.spawnFoes(X, Z, 3, 'Furtivo', null, 3); window.__next.cuadrilla.corro(L, X, Z); let t = 0; g.hint('Se oyen tiros: furtivos junto a la carretera', 3);
      return { x: X, z: Z, sigue(dt) { t += dt; if (!L.some((b) => b.st !== 'down' && g.brawlers.includes(b))) { paga(420, 'furtivos'); g.banner('FURTIVOS FUERA', 'El guarda forestal invita: +420 €', 2.8); return true; } return t > 150; }, fin() { setTimeout(() => g.clearEvtFoes(L), 2500); } };
    },
    /** De noche, luces raras sobre el monte. Aguantar debajo tiene premio… y la gravedad, un poco menos de seriedad. */
    luces: Object.assign(function (s, x, z) {
      const m = new Molde(); m.tubo(0, 0, 0, 3.2, 3.2, .5, '#8ff7ff', 0, 0, 0, 24).tubo(0, .5, 0, 2.2, .8, .9, '#d9fbff', 0, 0, 0, 20); for (let i = 0; i < 8; i++) m.bola(Math.sin(i * .785) * 2.9, -.05, Math.cos(i * .785) * 2.9, .22, i % 2 ? '#ff5ad1' : '#8dff5a', 1, 6); const o = new T.Mesh(m.hecho(), new T.MeshBasicMaterial({ vertexColors: true })), cono = new T.Mesh(new T.ConeGeometry(4, 22, 20, 1, true), new T.MeshBasicMaterial({ color: '#a8f6ff', transparent: true, opacity: .13, depthWrite: false, side: T.DoubleSide })); cono.position.y = -11; o.add(cono); g.scene.add(o); const X = x + s.dz * 22, Z = z - s.dx * 22, y = g.hgt(X, Z); let t = 0, d = 0; g.hint('¿Qué son esas luces?', 3);
      return { x: X, z: Z, sigue(dt) { t += dt; o.position.set(X + Math.sin(t * .5) * 3, y + 22 + Math.sin(t * 1.3), Z + Math.cos(t * .4) * 3); o.rotation.y = t * 1.2; if (Math.hypot(p.x - X, p.z - Z) < 7) d += dt; if (d > 5) { paga(700, 'encuentro'); g.banner('NADIE TE VA A CREER', 'Vendes el vídeo a Daperez: +700 €', 3.4); return true; } return t > 110; }, fin() { g.scene.remove(o); o.geometry.dispose(); o.material.dispose(); cono.geometry.dispose(); cono.material.dispose(); } };
    }, { noche: true }),
  };
  let A = null, espera = PAUSA.campo[0] * .7, ultimo = '', nombre = '';
  const pausa = () => { const [a, b] = PAUSA[enCampo(p.x, p.z) ? 'campo' : 'pueblo']; return a + R() * b; };
  /** Un tramo de carretera por delante de ti, a la distancia justa para verlo venir. */
  function sitio() { const c = p.car, a = c ? Math.atan2(c.vx || Math.sin(c.yaw), c.vz || Math.cos(c.yaw)) : g.camS.yaw; for (const d of c ? [130, 100, 160] : [60, 45, 80]) for (const k of [0, .35, -.35, .7, -.7]) { const q = g.nearSeg(p.x + Math.sin(a + k) * d, p.z + Math.cos(a + k) * d, 22, (s) => s.drive && s.w > 3.4 && s.len > 6); if (q) return { s: q.s, x: q.s.ax + q.s.dx * q.t, z: q.s.az + q.s.dz * q.t }; } return null; }
  function acaba() { const a = A; A = null; espera = pausa(); try { a?.fin(); } catch (e) { console.warn('suceso', nombre, e); } nada(); }
  /** Lo que falle dentro de un suceso se queda en el suceso: se quita y no vuelve a salir en esta partida. */
  function falla(e) { console.warn('suceso', nombre, e); rotos[nombre] = 1; acaba(); }
  function lanza(k) { if (A || !SUCESOS[k] || rotos[k]) return false; const q = sitio(); if (!q) return false; nombre = ultimo = k; try { A = SUCESOS[k](q.s, q.x, q.z); } catch (e) { falla(e); return false; } return true; }
  return {
    SUCESOS, lanza, acaba, rotos, get en() { return A && nombre; }, get sitio() { return A && { x: A.x, z: A.z }; }, get espera() { return espera; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; if (A) { let f; try { f = A.sigue(dt); } catch (e) { return falla(e); } if (f || S.mission || S.inside || Math.hypot(p.x - A.x, p.z - A.z) > 420) acaba(); return; }
      if (S.mission || S.inside || g.cine || g.evt?.cur || extra.asalto || S.over > 0 || S.wanted > 1 || p.car?.aire || p.car?.agua || p.car?.tren || window.__next?.grupo?.on || window.__next?.carreras?.on) return; if ((espera -= dt) > 0) return;
      const noche = g.hora > 21 || g.hora < 6, campo = enCampo(p.x, p.z), L = Object.keys(SUCESOS).filter((k) => !rotos[k] && (!SUCESOS[k].noche || noche) && (campo || k === 'caja' || k === 'averia')); if (!lanza(elige(L, ultimo, R()))) espera = 12;
    },
  };
}
