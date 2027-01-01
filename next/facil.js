// Para quien no ha jugado nunca (y para quien viene de una consola): pocos botones y con su nombre debajo, una cosa cada vez, flechas en el
// suelo hasta donde toca ir y, al reaparecer, una tarjeta que dice dónde estás y qué puedes hacer. Nadie se queda mirando un pueblo sin saber a dónde ir.
import { MATS, NMAT } from './fortin.js';
import { pisador, senda } from './anda.js';
const largo = (L) => L.reduce((a, q, i) => i ? a + Math.hypot(q.x - L[i - 1].x, q.z - L[i - 1].z) : 0, 0), ALTO = .4, T = globalThis.window?.THREE, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Sitio de cada botón a pie, contado desde la esquina de abajo a la derecha: centro y tamaño. Saltar manda; disparar y apuntar solo salen con el arma en la mano. */
export const FACIL = { bJump: [50, 50, 96], bPunch: [142, 44, 68], bWeap: [48, 138, 60], bRun: [218, 40, 56], aim49: [122, 124, 62], nxRec: [194, 108, 54] };
/** Los pasos de aprender: [clave, texto en el móvil, texto en el ordenador, botón que se ilumina]. */
export const PASOS = [
  ['anda', 'Pon el pulgar a la izquierda y arrástralo para andar', 'Anda con W, A, S y D', 'joy', 'Anda con la palanca izquierda'], ['mira', 'Arrastra por la derecha para mirar alrededor', 'Mueve el ratón para mirar alrededor', '', 'Mira con la palanca derecha'],
  ['salta', 'Toca SALTAR', 'Salta con la barra espaciadora', 'bJump', 'Salta con A'], ['coche', 'Sigue las flechas del suelo hasta el coche y toca el botón amarillo', 'Sigue las flechas del suelo hasta el coche y pulsa F', '', 'Sigue las flechas del suelo hasta el coche y pulsa Y'],
  ['conduce', 'Pisa ACELERAR, gira con el pulgar izquierdo y sigue las flechas', 'Acelera con W, gira con A y D y sigue las flechas', 'bGas', 'Acelera con RT, frena con LT, gira con la palanca y sigue las flechas'],
];
/** Parte del daño que se perdona según el capítulo: la mitad en los cinco primeros, un tercio en los dos siguientes y luego nada. */
export const perdona = (cap) => cap < 5 ? .5 : cap < 7 ? .33 : 0;
/** Dónde se despierta: el sitio de confianza más cercano; si todos quedan lejos, por allí mismo. L: [{ id, x, z }]. */
export function despierta(x, z, L, tope = 900) { let m = null, d = tope; for (const q of L) { const e = Math.hypot(q.x - x, q.z - z); if (e < d) { d = e; m = q; } } return m; }
/** n puntos repartidos cada `paso` metros por la ruta, empezando a `desde`: [x, z, rumbo]. */
export function migas(R, desde, paso, n) {
  const L = []; if (!R || R.length < 2) return L; let falta = desde; for (let i = 1; i < R.length && L.length < n; i++) { const a = R[i - 1], b = R[i], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz); if (l < 1e-3) continue; let s = falta; for (; s <= l && L.length < n; s += paso) L.push([a.x + dx / l * s, a.z + dz / l * s, Math.atan2(dx, dz)]); falta = s - l; } return L;
}
const CSS = `#nxQh,#nxPa{position:fixed;left:50%;transform:translateX(-50%);z-index:9;display:none;color:#fff;font:600 18px/1.25 "Barlow Condensed","Arial Narrow",sans-serif;text-shadow:none}#nxQh.on,#nxPa.on{display:block}body:is(.cine,.menuopen,.phoneon,.incar.nxNoPa) #nxQh,body:is(.cine,.menuopen,.phoneon) #nxPa,body:has(.ov.on,.gta.on) :is(#nxQh,#nxPa){display:none}
#nxQh{top:max(14px,env(safe-area-inset-top));width:min(430px,56vw);background:#101319f2;border-radius:16px;padding:12px 14px 14px;box-shadow:0 10px 30px #0009}#nxQh h3{margin:0;font:400 25px/1.1 Anton,"Arial Narrow",sans-serif}#nxQh p{margin:2px 0 10px;color:#d5d9e0}
#nxQh button{display:flex;width:100%;align-items:center;justify-content:space-between;gap:12px;min-height:50px;margin-top:7px;padding:4px 16px;border:0;border-radius:12px;background:#ffffff1f;color:#fff;font:700 20px/1.1 "Barlow Condensed","Arial Narrow",sans-serif;text-align:left;cursor:pointer}#nxQh button small{font-size:16px;font-weight:600;opacity:.85;text-align:right}#nxQh button:first-of-type{background:#ff7b00;color:#170b00}#nxQh .ay{min-height:40px;background:none;justify-content:center;font-size:17px;color:#ffd23f;margin-top:2px}
#nxPa{top:max(14px,env(safe-area-inset-top));width:max-content;max-width:min(460px,56vw);background:#ffd23f;color:#17120a;border-radius:16px;padding:10px 16px;font-size:22px;font-weight:700;text-align:center;box-shadow:0 8px 26px #0008}#nxPa small{display:block;font-size:15px;font-weight:600;opacity:.75}#nxPa button{border:0;background:none;color:#17120a;font:700 16px "Barlow Condensed",sans-serif;text-decoration:underline;min-height:40px;padding:0 12px;cursor:pointer}
@media (max-height:430px){#nxQh{padding:8px 14px 8px}#nxQh h3{font-size:22px}#nxQh p{margin:0 0 4px}#nxQh button{min-height:46px;margin-top:5px;font-size:19px}}
@media (orientation:portrait){#nxQh,#nxPa{top:calc(max(12px,env(safe-area-inset-top)) + 172px);width:88vw;max-width:88vw;box-sizing:border-box}}
.nxLuz{animation:nxLuz 1s ease-in-out infinite!important}@keyframes nxLuz{50%{box-shadow:0 0 0 7px #ffd23fcc,0 0 26px #ffd23f}}@media (prefers-reduced-motion:reduce){.nxLuz{animation:none!important;box-shadow:0 0 0 6px #ffd23f!important}}
body.nxCalma :is(#feed,#banner){opacity:0!important}body:has(.ov.on) #mira49{display:none!important}
#nxMt{margin:-4px 0 8px;font-size:16px;color:#ffd9a0}body.touch #ovInv .panel{width:min(760px,94vw)!important;max-width:none!important;max-height:94vh!important;box-sizing:border-box;padding:14px 18px 12px!important;position:relative;overflow:auto}body.touch #ovInv h2{font-size:30px!important;margin:0 60px 2px 0!important}body.touch #ovInv #invClose{position:absolute!important;right:12px;top:10px;bottom:auto!important;left:auto!important;width:auto!important;height:44px!important;margin:0!important;padding:0 18px!important;font-size:17px!important;z-index:2}body:has(.ov.on) #nxMo{visibility:hidden}body.touch #invL .icard{width:calc(25% - 6px)!important;min-height:92px;justify-content:center}body.touch #invL .icard b{font-size:16px}body.touch #invL .icard small{font-size:14px}@media(orientation:portrait){body.touch #invL .icard{width:calc(50% - 4px)!important}}
#nxMo{display:none}body.nxFa #nxMo{display:flex;position:fixed;right:max(8px,env(safe-area-inset-right));top:calc(max(8px,env(safe-area-inset-top)) + 50px);width:58px;height:54px;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:0;border-radius:14px;background:#0c0b106b;color:#fff;font:700 12px/1 "Barlow Condensed",sans-serif;z-index:6;padding:0;text-shadow:0 1px 3px #000}#nxMo svg{width:28px;height:28px}body.nxFa:is(.cine,.menuopen,.phoneon,.taller,.pelea) #nxMo{display:none}
body.nxFa:not(.incar) #nxOj{display:none!important}body.nxFa:not(.nxGun):not(.incar) :is(#aim49,#nxRec),body.nxFa:not(.incar) #nxRec:not(.falta),body.nxFa.nxSin #bWeap{display:none!important}
body.nxFa:not(.incar) :is(#bJump,#bPunch,#bWeap,#bRun,#aim49).nxi{flex-direction:column;gap:2px;font:700 12px/1 "Barlow Condensed","Arial Narrow",sans-serif!important;letter-spacing:0}body.nxFa:not(.incar) #bJump.nxi{font-size:16px!important}body.nxFa:not(.incar) :is(#bJump,#bPunch,#bWeap,#bRun,#aim49).nxi::before{margin:0;flex:none;width:38%;height:38%}
body.nxFa:not(.incar) #bJump{background:rgba(255,210,63,.88)!important;border-color:#fff!important;color:#17120a!important;text-shadow:none!important}body.nxFa.nxGun:not(.incar) #bPunch{background:rgba(214,52,38,.82)!important}
body.nxFa:not(.incar) #bWeap.nxi{font-size:0!important}body.nxFa:not(.incar) #bWeap.nxi::after{content:"SACAR ARMA";font-size:11px;text-align:center;line-height:1}body.nxFa.nxGun:not(.incar) #bWeap.nxi::after{content:"GUARDAR"}
body.nxFa.incar #nxOj{display:none!important}body.nxFa.incar:not(.nxVuela) :is(#bGas,#bBrk,#bHand,#bAct,#bNitro).nxi{flex-direction:column;gap:3px}body.nxFa.incar:not(.nxVuela) :is(#bGas,#bBrk,#bHand,#bAct,#bNitro).nxi::before{margin:0;flex:none}body.nxFa.incar:not(.nxVuela) :is(#bGas,#bBrk,#bHand,#bAct,#bNitro).nxi::after{content:'ACELERAR';font:700 13px/1 "Barlow Condensed","Arial Narrow",sans-serif}body.nxFa.incar:not(.nxVuela) #bBrk.nxi::after{content:'FRENAR'}body.nxFa.incar:not(.nxVuela) #bHand.nxi::after{content:'DERRAPAR';font-size:12px}body.nxFa.incar:not(.nxVuela) #bAct.nxi::after{content:'BAJAR';font-size:11px}body.nxFa.incar:not(.nxVuela) #bNitro.nxi::after{content:'TURBO';font-size:11px}body.nxFa.incar:not(.nxVuela) #bGas{background:rgba(47,174,77,.78)!important}
body.nxh.touch.nxFa #weap{margin-right:62px}@media(orientation:landscape){body.touch.nxFa:not(.cine) #banner{bottom:126px!important}}body.nxFa #top{right:calc(max(12px,env(safe-area-inset-right)) + 58px)}`;
const SITIO = Object.entries(FACIL).map(([id, [x, y, w]]) => `body.nxh.touch.nxFa:not(.incar) #${id}{position:absolute!important;margin:0!important;width:${w}px!important;height:${w}px!important;right:calc(var(--mr) + ${x - w / 2}px)!important;bottom:calc(var(--mb) + ${y - w / 2}px)!important;left:auto!important;top:auto!important}`).join('') + 'body.nxh.touch.nxFa:not(.incar) #bSkate{right:calc(var(--mr) + 252px)!important}';

export function creaFacil(g, op, { guia, prog, camino: ruta }) {
  const S = g.S, p = g.player, D = document, B = D.body, tac = B.classList.contains('touch'), $ = (id) => D.getElementById(id), st = D.createElement('style'); st.textContent = CSS + SITIO; D.head.append(st);
  const qh = D.createElement('div'), pa = D.createElement('div'); qh.id = 'nxQh'; pa.id = 'nxPa'; qh.setAttribute('role', 'dialog'); qh.setAttribute('aria-label', 'Qué hago ahora'); pa.setAttribute('aria-live', 'polite'); B.append(qh, pa);
  let t = 0, tF = 0, quieto = 0, over = 0, dentro = false, ult = '', ab = null, pas = -1, m = null, luz = null, alFin = null, flechas = null, reap = null;
  const lejos = (d) => d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km', dist = (q) => Math.hypot(q.x - p.x, q.z - p.z);
  const mo = D.createElement('button'); mo.id = 'nxMo'; mo.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V10a7 7 0 0 1 14 0v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1zM9 4.500V3.500a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 3.500v1M8 21v-6h8v6M8 17.500h8M9 10h6"/></svg>MOCHILA'; mo.onclick = (e) => { e.stopPropagation(); if (!g.uiOpen()) $('mInv')?.click(); }; if (tac) B.append(mo);

  // en la mochila también se ve lo que llevas para construir, no solo armas y comida
  const abre = () => { const e = $('invStats'), mt = $('nxMt') ?? D.createElement('p'), o = prog.nx().gue?.mo ?? {}, L = MATS.filter((k) => o[k] > 0); mt.id = 'nxMt'; mt.textContent = L.length ? 'Para construir: ' + L.map((k) => `${NMAT[k].toLowerCase()} ${o[k]}`).join(' · ') : 'Para construir: nada todavía. Pica piedras y tala pinos'; e?.after(mt); };
  $('mInv')?.addEventListener('click', abre); addEventListener('keydown', (e) => { if (e.code === 'KeyI') setTimeout(abre, 0); });

  // ---------- el arma: un toque la saca y otro la guarda; dejándolo pulsado se elige cuál ----------
  const W = () => g.WEAP ?? {}, tiene = () => Object.keys(W()).filter((k) => k !== 'puno' && S.weap?.[k]);
  function saca() { const L = tiene(); if (!L.length) return; g.equip(S.eq === 'puno' ? L.includes(ult) ? ult : L.find((k) => W()[k].gun) ?? L[0] : 'puno'); }
  const bw = $('bWeap'); if (tac && bw) { let a = 'puno'; bw.addEventListener('pointerdown', () => { a = S.eq; }, true); bw.addEventListener('pointerdown', () => { if (!op.facil) return; S.eq = a; saca(); }); }

  // ---------- flechas en el suelo ----------
  /** Al coche de aprender, en línea recta: dar la vuelta por la calle para andar quince metros marea. */ const pisa = pisador(g); let pie = null, pieT = 0;
  const camino = () => { // a pie se rodean los muros: hasta el coche de la lección, o hasta que se coge la calle que dice el GPS
    const R = m?.c ? null : g.recorrido, M = p.car || S.inside ? null : m?.c ?? R?.find((q, i) => i && Math.hypot(q.x - p.x, q.z - p.z) > 5); if (!M) return R; const ms = performance.now();
    if (!pie || ms > pieT && (pie.M !== M || Math.hypot(p.x - pie.x, p.z - pie.z) > 2.5)) { pieT = ms + 700; pie = { M, x: p.x, z: p.z, L: senda({ x: p.x, z: p.z, y: p.y }, M, pisa) }; }
    const L = pie.L ? [{ x: p.x, z: p.z }, ...pie.L.slice(1)] : [{ x: p.x, z: p.z }, M]; return R ? [...L, ...R.slice(R.indexOf(M) + 1)] : L;
  };
  const N = 10, ejes = T && { M: new T.Matrix4(), P: new T.Vector3(), Q: new T.Quaternion(), E: new T.Euler(0, 0, 0, 'YXZ'), S: new T.Vector3() };
  function malla() {
    const s = new T.Shape(); s.moveTo(-.62, -.35); s.lineTo(0, .3); s.lineTo(.62, -.35); s.lineTo(.62, .1); s.lineTo(0, .75); s.lineTo(-.62, .1); s.closePath(); const G = new T.ShapeGeometry(s); G.rotateX(Math.PI / 2); // la punta mira a +z
    flechas = new T.InstancedMesh(G, new T.MeshBasicMaterial({ color: '#ff2f86', transparent: true, opacity: .9, depthWrite: false, side: 2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, toneMapped: false }), N); flechas.frustumCulled = false; flechas.renderOrder = 3; flechas.count = 0; flechas.userData.nxP = true; g.scene.add(flechas);
  }
  function pinta(ms) {
    const R = !S.inside && !g.cine && !g.uiOpen() && S.over <= 0 && !p.car?.aire && !p.car?.agua && camino(), c = p.car; if (!R || R.length < 2) { if (flechas) flechas.visible = false; return; } flechas ?? malla();
    const v = c ? Math.hypot(c.vx || 0, c.vz || 0) : 0, k = c ? 1.7 : 1, L = migas(R, c ? 7 + v * .35 : 2.6, c ? 6.5 : 3.2, N), { M, P, Q, E, S: z } = ejes; L.forEach(([x, w, yaw], i) => { const y = g.groundAt?.(x, w, p.y + 2.5) ?? g.hgt(x, w), h = ALTO, a = g.hgt(x + Math.sin(yaw), w + Math.cos(yaw)) - g.hgt(x - Math.sin(yaw), w - Math.cos(yaw)); E.set(-Math.atan2(a, 2), yaw, 0); Q.setFromEuler(E); const e = k * (.82 + .26 * Math.max(0, Math.sin(ms / 170 - i * .8))); M.compose(P.set(x, y + h, w), Q, z.set(e, e, e)); flechas.setMatrixAt(i, M); });
    flechas.count = L.length; flechas.visible = L.length > 0; flechas.instanceMatrix.needsUpdate = true;
  }

  // ---------- ¿y ahora qué? ----------
  function cierra() { qh.classList.remove('on'); ab = null; }
  let capi = null, hpA = 0;
  const historia = () => { guia.junta(); return guia.puntos.filter((q) => q.tipo === 'historia').sort((a, b) => dist(a) - dist(b))[0]; };
  function pregunta(tit, txt) {
    if (S.mission || S.inside) return; const h = historia(), c = g.STORY?.[S.chap || 0], casa = guia.sitios().find((q) => q.tipo === 'casa'); qh.innerHTML = ''; const h3 = D.createElement('h3'), par = D.createElement('p'); h3.textContent = tit; par.textContent = txt; qh.append(h3, par);
    const pon = (n, s, f, cl) => { const b = D.createElement('button'), e = D.createElement('small'); b.textContent = n; if (s) { e.textContent = s; b.append(e); } if (cl) b.className = cl; b.onclick = (ev) => { ev.stopPropagation(); cierra(); quieto = 30; f(); }; qh.append(b); };
    if (h && c) pon('Seguir la historia', `${c.title} · a ${lejos(dist(h))}`, () => { guia.ve({ ...h, n: c.title }); setTimeout(encara, 150); }); if (casa && dist(casa) > 60) pon('Ir a mi casa', 'a ' + lejos(dist(casa)), () => { guia.ve(casa); setTimeout(encara, 150); }); const ca = ruta?.toca; if (ca) pon(ca.n, `${ruta.hechos + 1} de ${ruta.total}`, () => { const s = ca.sitio(); if (s) { guia.ve(s); setTimeout(encara, 150); } g.hint(ca.txt, 7); }); pon('Dar una vuelta', 'A mi aire', () => g.hint('Cuando quieras saber qué hacer, toca el texto de debajo del mapa', 4)); pon('Enséñame a jugar', '', () => aprende(), 'ay');
    ab = { x: p.x, z: p.z }; qh.classList.add('on');
  }

  // ---------- aprender, de uno en uno ----------
  function dejaCoche(d = 9) { // un coche abierto y parado a la vista, en la calle y sin tapar el paso
    const e = g.CARSHOP?.filter((q) => q.nx && q.price < 9000)[0] ?? g.CARSHOP?.find((q) => q.nx), c = g.makeCar('civil', e?.color ?? '#c8511f'); if (e) { c.nxQ = [e.nx, e.color]; c.acc = e.acc; c.max = e.max; } const r = g.nearSeg(p.x, p.z, 60, (s) => s.drive); c.mode = 'parked'; c.driver = false; c.secOk = c.unlocked = true;
    if (r) { const s = r.s, l = Math.hypot(s.bx - s.ax, s.bz - s.az), q = r.t + d < l - 2 ? r.t + d : Math.max(2, r.t - d), o = Math.max(0, s.w / 2 - 1.3); c.x = s.ax + s.dx * q - s.dz * o; c.z = s.az + s.dz * q + s.dx * o; c.yaw = Math.atan2(s.dx, s.dz); } else { c.x = p.x + d; c.z = p.z; c.yaw = 0; } g.placeCar(c); return c;
  }
  const cochePara = () => { const V = []; for (const c of g.cars) { if (c.mode !== 'parked' || c.driver || c.aire || c.agua || c.tren || c.tanque || c.police || c.burnt || c.hidden || c.isTruck) continue; const e = dist(c); if (e < 45) V.push([e, c]); } V.sort((a, b) => a[0] - b[0]); for (const [, c] of V.slice(0, 6)) { const L = senda({ x: p.x, z: p.z, y: p.y }, c, pisa, { cerca: 3.2 }); if (L && largo(L) < 60) return c; } return dejaCoche(14); }; // al que se llega andando, no el de detrás del muro
  function ilumina(id) { luz?.classList.remove('nxLuz'); luz = id ? $(id) : null; if (id !== 'joy') luz?.classList.add('nxLuz'); }
  function paso(i) {
    pas = i; const q = PASOS[i]; if (!q) return finPasos(true); m = { x: p.x, z: p.z, yaw: g.camS.yaw, a: 0, c: null }; if (q[0] === 'coche') { if (p.car) return paso(i + 1); m.c = cochePara(); setTimeout(encara, 150); } if (q[0] === 'conduce') { const h = historia(); if (h) guia.ve({ ...h, n: g.STORY?.[S.chap || 0]?.title ?? h.n }); } pa.innerHTML = ''; const s = D.createElement('small'), b = D.createElement('button'); s.textContent = `${i + 1} de ${PASOS.length}`; b.textContent = 'Ya sé jugar'; b.onclick = (e) => { e.stopPropagation(); finPasos(false); }; pa.append(s, window.__next?.pad?.uso ? q[4] : tac ? q[1] : q[2], D.createElement('br'), b); pa.classList.add('on'); ilumina(tac ? q[3] : '');
  }
  function finPasos(bien) { pas = -1; pa.classList.remove('on'); ilumina(''); prog.nx().ense = 1; g.save(); m = null; if (bien) { g.uiSnd('success'); g.hint('Ya sabes lo básico. Lo demás, según vaya saliendo', 3); } const f = alFin; alFin = null; setTimeout(() => f ? f() : pregunta('¿Qué te apetece?', 'Elige y sigue las flechas del suelo.'), 900); }
  function mira(dt) {
    const q = PASOS[pas][0], c = p.car; if (q === 'anda' && Math.hypot(p.x - m.x, p.z - m.z) > 3 || q === 'mira' && (m.a += Math.abs(gira(g.camS.yaw - m.yaw)), m.yaw = g.camS.yaw, m.a > .9) || q === 'salta' && (p.jumpT > 0 || p.vy > 4) || q === 'coche' && c || q === 'conduce' && c && (m.a += Math.hypot(c.vx, c.vz) * dt) > 35) { g.uiSnd('click'); paso(pas + 1); } else if (q === 'conduce' && !c) paso(pas - 1); else if (q === 'coche' && dist(m.c) > 140) { m.c = cochePara(); }
  }
  /** Se mira hacia donde empieza el camino, para que las flechas salgan delante y no a la espalda. */
  function encara(n = 0) { const L = migas(camino(), 8, 4, 1)[0]; if (!L) return n < 8 && void setTimeout(() => encara(n + 1), 120); if (p.car || S.mission) return; g.camS.yaw = p.yaw = Math.atan2(L[0] - p.x, L[1] - p.z); g.camS.pitch = .26; }
  function aprende(f = null) { cierra(); alFin = f; paso(0); }

  /** Al abrir el juego: por dónde ibas, en una línea. */
  const resumen = () => { const G = window.__next?.mensajes?.banda ?? [], c = S.chap || 0, n = g.STORY.length; return [c < n ? `Vas por el capítulo ${c + 1} de ${n}` : 'Historia terminada', G.length ? `conoces a ${G.filter((q) => q.ya).length} de la banda` : '', `nivel ${prog.nivel}`, `${Math.round(S.money).toLocaleString('es-ES')} €`].filter(Boolean).join(' · '); };
  return {
    pregunta, aprende, cierra, dejaCoche, camino, get coche() { return m?.c ?? null; }, get paso() { return pas; }, get abierta() { return !!ab; },
    /** Mientras aprendes, eliges o acabas de reaparecer, el pueblo no te cuenta nada más. */ get calma() { return pas >= 0 || !!ab || quieto > 0; },
    /** La primera vez, antes de la historia: cómo se juega. Devuelve true si se encarga él. */ estrena(f) { if (prog.nx().ense) return false; aprende(f); return true; },
    /** Dónde se reaparece: { x, z }. Lo pide el juego cuando te llevan al médico. */
    vuelve(where) { if (where !== 'salud') return null; const L = ['salud', 'mansion'].filter((k) => g.POI[k]).map((k) => ({ id: k, x: g.POI[k].x, z: g.POI[k].z })), q = despierta(p.x, p.z, L); reap = q ? { id: q.id } : { id: '' }; if (q) return g.POI[q.id]; const a = Math.random() * 6.283; return { x: p.x + Math.sin(a) * 90, z: p.z + Math.cos(a) * 90 }; },
    antes(dt) {
      const si = tac && op.facil !== false; if (B.classList.contains('nxFa') !== si) B.classList.toggle('nxFa', si); if (!(dt > 0)) return; quieto -= dt; if (B.classList.contains('nxCalma') !== (pas >= 0 || !!ab)) B.classList.toggle('nxCalma');
      if (!dentro && g.running !== false && $('start')?.style.display === 'none') { dentro = true; if (si) { ult = S.eq; if (S.eq !== 'puno') g.equip('puno'); } if ((S.chap || 0) > 0 && !S.mission) { quieto = 25; setTimeout(() => { if (!S.mission && !S.inside && !g.cine) pregunta('¿Qué hacemos hoy?', resumen()); }, 2600); } }
      if (S.eq !== 'puno') ult = S.eq; if (S.over > 0) { over = 1; cierra(); if (pas >= 0) { pas = -1; pa.classList.remove('on'); ilumina(''); } } else if (over) { over = 0; quieto = 40; const r = reap; reap = null; if (!S.inside && !p.car) { const c = dejaCoche(9); g.camS.yaw = p.yaw = Math.atan2(c.x - p.x, c.z - p.z); g.camS.pitch = .22; pregunta(r?.id === 'mansion' ? 'Te despiertas en casa' : r?.id === 'salud' ? 'Estás en el Centro de Salud' : 'Ya estás en pie', 'Curado y sin policía. Te han dejado un coche delante.'); } }
      if (ab && (S.mission || S.inside || g.cine || Math.hypot(p.x - ab.x, p.z - ab.z) > 30)) cierra(); if (pas >= 0 && g.cine && m && !m.c) { m.x = p.x; m.z = p.z; m.yaw = g.camS.yaw; } else if (pas >= 0 && !g.uiOpen()) mira(dt);
      const pd = perdona(S.chap || 0); if (pd && S.hp > 0 && S.hp < hpA && S.over <= 0) S.hp += (hpA - S.hp) * pd; hpA = S.hp;
      // al acabar un capítulo, el GPS ya marca el siguiente (si no has puesto tú otro destino)
      if (capi === null) capi = S.chap || 0; else if ((S.chap || 0) > capi && !g.storyMk?.escena && !S.mission && !S.inside && !g.cine && !g.uiOpen() && S.over <= 0) { capi = S.chap; if (!g.ruta) { const h = historia(); if (h) guia.ve({ ...h, n: g.STORY?.[capi]?.title ?? h.n }); } }
      if ((t -= dt) <= 0) { t = .3; B.classList.toggle('nxSin', !tiene().length); const pel = si && S.eq === 'puno' && pas < 0 && tiene().length > 0 && !p.car && g.brawlers.some((b) => b.st === 'fight' && b.armed && !b.ally && Math.hypot(b.x - p.x, b.z - p.z) < 28); if (bw && bw.classList.contains('nxLuz') !== pel) bw.classList.toggle('nxLuz', pel); }
      if ((tF -= dt) <= 0) { tF = .05; pinta(performance.now()); }
    },
  };
}
