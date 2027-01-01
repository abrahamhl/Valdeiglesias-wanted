// El material que sueltan los árboles, las rocas, los muros y las voladuras: sale despedido, rebota, rueda y se queda en el suelo.
// Se recoge pasando por encima (a pie o en coche) y va al camión que tengas cerca o a la mochila. Sin huecos, se queda donde está.
import { Molde } from './molde.js';
import { atlas, recogido } from './icono.js';
const T = globalThis.window?.THREE, R = Math.random, MAX = 72;
/** En cuántos trozos se parte una cantidad: ni un montón de astillas ni una sola pieza enorme. */
export function trozos(n, tope = 5) { n = Math.round(n); if (n <= 0) return []; const k = Math.max(1, Math.min(tope, Math.ceil(n / 4))), a = Math.floor(n / k); return Array.from({ length: k }, (_, i) => a + (i < n % k ? 1 : 0)); }
/** Un paso de un trozo en el aire (o = {x,y,z,vx,vy,vz}); s, el suelo que tiene debajo. true cuando se ha parado. */
export function rueda(o, s, dt) {
  o.vy -= 15 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; if (o.y > s) return false; o.y = s; const f = Math.exp(-7 * dt); if (o.vy < -1.6) { o.vy *= -.34; o.vx *= .62; o.vz *= .62; return false; } o.vy = 0; o.vx *= f; o.vz *= f; return Math.hypot(o.vx, o.vz) < .18;
}
/** Hasta dónde te llama el botín (m): a pie, en coche o con la pala de una máquina. Cerca, no desde la otra acera. */
export const IMAN = { pie: 3.6, coche: 4.2, pala: 5 };
/** El vuelo de un trozo hasta ti: u de 0 a 1. Sale despacio, hace un arco y entra de golpe. Devuelve [cuánto ha avanzado, cuánto sube]. */
export const vuelo = (u) => [u * u * (1.7 - .7 * u), Math.sin(Math.PI * Math.min(1, u)) * .7];
const FORMA = {
  piedra: (m) => { m.pon(new T.DodecahedronGeometry(.19, 0), '#a9a295', 0, .03, 0, .4, .7).pon(new T.DodecahedronGeometry(.11, 0), '#c9c3b6', .15, .01, .08, 1, .2); },
  hierro: (m) => { m.pon(new T.DodecahedronGeometry(.18, 0), '#6f5145', 0, .03, 0, .9, .3).pon(new T.DodecahedronGeometry(.1, 0), '#c8743a', .1, .1, .05, .2, .5).pon(new T.DodecahedronGeometry(.07, 0), '#e0964e', -.1, .1, .06); },
  madera: (m) => { m.tubo(-.3, .02, 0, .1, .095, .6, '#6d4a2b', 0, 0, -Math.PI / 2, 8).tubo(-.31, .02, 0, .088, .088, .62, '#d8ad73', 0, 0, -Math.PI / 2, 8); },
  cuero: (m) => { m.tubo(-.22, .02, 0, .12, .12, .44, '#8f5a34', 0, 0, -Math.PI / 2, 10).caja(-.1, -.1, 0, .04, .25, .26, '#4a2f1c').caja(.1, -.1, 0, .04, .25, .26, '#4a2f1c'); },
  gasolina: (m) => { m.caja(0, -.1, 0, .3, .36, .17, '#b8321f').caja(.06, .26, 0, .12, .05, .05, '#7d2014').tubo(-.09, .25, 0, .035, .03, .09, '#1f2226', 0, 0, 0, 8); },
  canon: (m) => { m.tubo(-.28, .02, 0, .035, .035, .56, '#565d64', 0, 0, -Math.PI / 2, 12).tubo(.2, .02, 0, .05, .05, .1, '#22262a', 0, 0, -Math.PI / 2, 12).tubo(-.3, .02, 0, .05, .05, .07, '#c79a3a', 0, 0, -Math.PI / 2, 12); },
  mecanismo: (m) => { m.caja(0, -.05, 0, .34, .12, .1, '#7d858c').caja(.05, .06, 0, .18, .04, .07, '#c79a3a').caja(-.1, -.13, 0, .1, .1, .07, '#22262a').tubo(.12, 0, -.09, .03, .03, .18, '#b9bec4', Math.PI / 2, 0, 0, 10); },
  culata: (m) => { m.caja(0, -.04, 0, .36, .1, .07, '#74451f', 0, 0, .12).caja(-.17, -.08, 0, .1, .19, .08, '#5a3418').caja(-.225, -.08, 0, .02, .2, .085, '#15171a'); },
  saco: (m) => { m.bola(0, 0, 0, .15, '#8f7a52', .85, 7).tubo(0, .1, 0, .04, .07, .09, '#6b5836', 0, 0, 0, 7); },
  euros: (m) => { m.caja(0, -.05, 0, .34, .1, .18, '#4f9a55').caja(0, -.055, 0, .07, .112, .185, '#efe6c8'); },
  cuarzo: (m) => { for (const [x, z, h, a] of [[0, 0, .42, .1], [.1, .05, .28, -.4], [-.09, .06, .3, .5], [.02, -.1, .24, .2]]) m.tubo(x, -.1, z, .06, .015, h, '#ffc3dc', a, 0, a, 6); },
};
/** El color del aro que señala cada cosa en el suelo. */
const ARO = { madera: '#c08a52', piedra: '#c9c5bb', hierro: '#d8792e', cuero: '#c98a4e', gasolina: '#e0523a', cuarzo: '#ff9cc8', euros: '#6fd36a', balas: '#ffd35a', turbo: '#6fb8ff', llanta: '#ffcf3f', emisora: '#7fe0ff' };
/** Los iconos que quedan en el suelo: uno por cosa, siempre de cara, flotando sobre un aro de su color. Todos en una sola orden de dibujo. */
function creaIconos(g) {
  const { lienzo, casilla } = atlas(), tx = new T.CanvasTexture(lienzo), hora = { value: 0 }, G = new T.InstancedBufferGeometry(); tx.colorSpace = T.SRGBColorSpace; tx.magFilter = tx.minFilter = T.NearestFilter; tx.generateMipmaps = false;
  // cuatro esquinas del icono (z = 0) y cuatro del aro (z = 1)
  G.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0, -.5, -.5, 1, .5, -.5, 1, .5, .5, 1, -.5, .5, 1]), 3)); G.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1]), 2)); G.setIndex([0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6]);
  const sitio = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), tono = new T.InstancedBufferAttribute(new Float32Array(MAX * 3), 3), K = new T.Color(); sitio.setUsage(T.DynamicDrawUsage); G.setAttribute('aSitio', sitio); G.setAttribute('aTono', tono); G.instanceCount = 0;
  const m = new T.MeshBasicMaterial({ map: tx, alphaTest: .5, side: T.DoubleSide }); m.onBeforeCompile = (s) => {
    s.uniforms.uHora = hora; s.vertexShader = 'attribute vec4 aSitio; attribute vec3 aTono; uniform float uHora; varying vec3 vTono;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n{ float k = position.z > .5 ? 63. : aSitio.w; vec2 c = vec2(mod(k, 8.), floor(k / 8.)); vMapUv = vec2((c.x + uv.x) / 8., 1. - (c.y + 1. - uv.y) / 8.); vTono = position.z > .5 ? aTono : vec3(1.); }')
      .replace('#include <project_vertex>', 'float bo = sin(uHora * 2.6 + aSitio.x * 3.) * .06; vec4 mvPosition; if (position.z > .5) mvPosition = viewMatrix * vec4(aSitio.xyz + vec3(position.x, 0., position.y) * .95, 1.); else { mvPosition = viewMatrix * vec4(aSitio.xyz + vec3(0., .52 + bo, 0.), 1.); mvPosition.xy += position.xy * .72; } gl_Position = projectionMatrix * mvPosition;');
    s.fragmentShader = 'varying vec3 vTono;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vTono;');
  };
  const o = new T.Mesh(G, m); o.name = 'botín del suelo'; o.frustumCulled = false; o.userData.nxP = true; o.visible = false; g.scene.add(o);
  // el destello: un halo de neón del color de cada cosa, que late y sigue al trozo mientras vuela hacia ti. Otra orden de dibujo, y solo si hay botín
  const lz = document.createElement('canvas'); lz.width = lz.height = 64; const x2 = lz.getContext('2d'), gr = x2.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.22, '#9a9a9a'); gr.addColorStop(.55, '#2c2c2c'); gr.addColorStop(1, '#000'); x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64);
  const G2 = new T.InstancedBufferGeometry(), lu = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4), tl = new T.InstancedBufferAttribute(new Float32Array(MAX * 3), 3); lu.setUsage(T.DynamicDrawUsage); G2.setAttribute('position', new T.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); G2.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); G2.setIndex([0, 1, 2, 0, 2, 3]); G2.setAttribute('aSitio', lu); G2.setAttribute('aTono', tl); G2.instanceCount = 0;
  const m2 = new T.MeshBasicMaterial({ map: new T.CanvasTexture(lz), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }); m2.onBeforeCompile = (s) => {
    s.uniforms.uHora = hora; s.vertexShader = 'attribute vec4 aSitio; attribute vec3 aTono; uniform float uHora; varying vec3 vTono;\n' + s.vertexShader.replace('#include <project_vertex>', 'vTono = aTono * (1.35 + .55 * sin(uHora * 4.2 + aSitio.x * 2.)); vec4 mvPosition = viewMatrix * vec4(aSitio.xyz, 1.); mvPosition.xy += position.xy * aSitio.w; gl_Position = projectionMatrix * mvPosition;');
    s.fragmentShader = 'varying vec3 vTono;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vTono;');
  };
  const o2 = new T.Mesh(G2, m2); o2.name = 'destello del botín'; o2.frustumCulled = false; o2.userData.nxP = true; o2.visible = false; o2.renderOrder = 3; g.scene.add(o2);
  const halos = (P) => { let n = 0; for (const q of P) { if (!q.quieto && !(q.va > 0)) continue; if (n >= MAX) break; lu.setXYZW(n, q.x, q.va > 0 ? q.y : q.y + .44, q.z, q.va > 0 ? 1.1 : 1.9); K.set(ARO[q.k] ?? '#ffe28a'); tl.setXYZ(n++, K.r, K.g, K.b); } G2.instanceCount = n; o2.visible = n > 0; lu.needsUpdate = tl.needsUpdate = true; };
  return { hora, halos, pinta(P) { let n = 0; for (const q of P) { if (!q.quieto || q.va > 0) continue; sitio.setXYZW(n, q.x, q.y - .06, q.z, casilla[q.k] ?? 0); K.set(ARO[q.k] ?? '#ffe28a'); tono.setXYZ(n++, K.r, K.g, K.b); } G.instanceCount = n; o.visible = n > 0; sitio.needsUpdate = tono.needsUpdate = true; } };
}
export function creaSuelto(g, op, { coge, cabe }) {
  const p = g.player, P = [], I = {}, M = T && new T.Object3D(), bolsa = {}, propio = {}, sinPeso = (k) => k === 'cuarzo' || !!propio[k]; let tB = 0, tono = 0, aviso = 0, cola = 0; const poco = op.nivel === 'minimo';
  const iconos = creaIconos(g); let sucios = false; const F3 = (k) => FORMA[k] ?? FORMA.saco;
  const malla = (k) => { if (I[k]) return I[k]; const m = new Molde(); F3(k)(m); const o = I[k] = new T.InstancedMesh(m.hecho(), g.matCar, MAX); o.frustumCulled = false; o.count = 0; o.castShadow = !op.directo; o.userData.nxP = true; o.sucia = false; g.scene.add(o); return o; };
  /** Suelta n de k en un punto. (dx, dz): hacia dónde sale; f: con qué fuerza. */
  function tira(k, n, x, y, z, dx = 0, dz = 0, f = 2.4, cuantos = poco ? 3 : 5) {
    if (!FORMA[k] && !propio[k]) return; malla(k); for (const c of trozos(n, cuantos)) { if (P.length >= MAX) { const v = P.find((o) => o.quieto && o.k === k) ?? null; if (v) { v.n += c; continue; } P.splice(0, 1); }
      const a = R() * 6.283, q = .4 + R() * .8; P.push({ k, n: c, x: x + Math.sin(a) * .25, y, z: z + Math.cos(a) * .25, vx: dx * f * q + Math.sin(a) * f * .55 * q, vz: dz * f * q + Math.cos(a) * f * .55 * q, vy: 2.2 + R() * f, a: R() * 6, w: (R() - .5) * 9, e: .85 + Math.min(.7, c / 14), t: 0, quieto: false, va: 0 }); }
  }
  function mio(o) { recogido(o.k, o.n); if (o.k === 'cuarzo') { const e = 90 * o.n; g.S.money += e; g.updMoney(); g.hint(`Cuarzo rosa: +${e} €`, 2); } else if (propio[o.k]) propio[o.k](o.n); else bolsa[o.k] = (bolsa[o.k] || 0) + o.n; tB = .12; tono = Math.min(9, tono + 1); g.beep(420 + tono * 55, .05, 'triangle', .1); }
  const api = {
    /** Lo que no va a la mochila de material: clave → qué hacer al cogerlo. */ propio,
    tira, get lista() { return P; }, get quietos() { return P.filter((o) => o.quieto).length; },
    antes(dt) {
      if (!(dt > 0)) return; if (tB > 0 && (tB -= dt) <= 0) { coge({ ...bolsa }); for (const k in bolsa) delete bolsa[k]; } if (tono > 0) tono = Math.max(0, tono - dt * 2.2); aviso -= dt; if (!P.length && !api.pinta) return;
      const c = p.car, cerca = c ? (c.aire ? 0 : c.pala ? IMAN.pala : IMAN.coche) : IMAN.pie, py = c ? c.mesh.position.y : p.y; let hueco = -1, volando = false; cola = Math.max(0, cola - dt);
      for (let i = P.length; i--;) { const o = P[i]; o.t += dt; if (o.t > 240) { P.splice(i, 1); sucios = true; continue; }
        const dx = p.x - o.x, dz = p.z - o.z, d = Math.abs(dx) + Math.abs(dz);
        if (o.va > 0) { o.va += dt * 3.2; const u = Math.min(1, o.va - 1), [av, al] = vuelo(u); volando = true; o.x = o.de[0] + (p.x - o.de[0]) * av; o.z = o.de[2] + (p.z - o.de[2]) * av; o.y = o.de[1] + (py + .9 - o.de[1]) * av + al; I[o.k].sucia = true; if (u >= 1) { P.splice(i, 1); mio(o); } continue; }
        if (o.t > .45 && d < cerca * 1.5 && !g.S.inside && dx * dx + dz * dz < cerca * cerca && Math.abs(o.y - py) < 2.2) { if (cola > 0) continue; /* de uno en uno: llegan en cadena */ if (hueco < 0) { hueco = cabe(); for (const q of P) if (q.va > 0 && !sinPeso(q.k)) hueco -= q.n; } if (sinPeso(o.k) || hueco >= o.n) { hueco -= sinPeso(o.k) ? 0 : o.n; cola = .06; o.va = 1; o.de = [o.x, o.y, o.z]; sucios = true; continue; } if (aviso <= 0) { aviso = 6; g.hint('No te cabe más: déjalo en un almacén o acerca un camión', 2.6); } }
        if (o.quieto) continue; I[o.k].sucia = true; if (o.t < 1.2) g.collideCircle(o, .16, .3, o.y); o.a += o.w * dt; const s = g.groundAt(o.x, o.z, o.y + .4) + .1; if (rueda(o, s, dt)) { o.quieto = true; o.w = 0; sucios = true; } else if (o.y <= s + .01) o.w *= Math.exp(-6 * dt);
      }
      iconos.hora.value = (iconos.hora.value + dt) % 1000; if (sucios || api.pinta) { sucios = false; iconos.pinta(P); iconos.halos(P); } else if (volando) iconos.halos(P);
      api.pinta = false; for (const k in I) { const m = I[k]; if (!m.sucia) continue; m.sucia = false; let n = 0; for (const o of P) if (o.k === k && (!o.quieto || o.va > 0)) { M.position.set(o.x, o.y, o.z); M.rotation.set(o.quieto || o.y > 1e5 ? 0 : Math.sin(o.a) * .7, o.a, 0); M.scale.setScalar(o.e * (o.va > 1.5 ? .7 : 1)); M.updateMatrix(); m.setMatrixAt(n++, M.matrix); } m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; }
    },
  };
  return api;
}
