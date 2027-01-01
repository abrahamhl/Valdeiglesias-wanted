// Mandos del móvil, en un solo sitio: dónde va cada botón en cada situación y qué hace el dedo. Como en los juegos de móvil de siempre:
// el pulgar izquierdo mueve y el derecho lo tiene todo en abanico, con lo que más se usa donde cae el dedo.
//  · A pie: pegar o disparar, grande; alrededor saltar, correr y apuntar. Estirando el joystick más allá del borde también se corre.
//  · En coche: freno, freno de mano y gas en fila. Sin levantar el dedo se pasa de uno a otro, y del gas al de mano no se suelta el gas: eso es derrapar.
//  · En avión: el joystick es la palanca (hacia delante baja el morro, hacia atrás sube) y a la derecha quedan gas y freno.
//  · En helicóptero: el joystick lo inclina y a la derecha van subir y bajar.
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Palanca de vuelo: zona muerta pequeña y suave en el centro. */
export const palanca = (v) => { const a = Math.abs(v); return a < .12 ? 0 : Math.sign(v) * Math.min(1, ((a - .12) / .8) ** 1.3); };
/**
 * Qué piden los mandos táctiles al volar. eje: joystick de -1 a 1 (1, hacia delante); pedal: gas menos freno.
 * Devuelve gas (motor, o avanzar en el helicóptero) y mando (1 sube, -1 baja).
 */
export function vuelo(clase, eje, pedal, sube = false) {
  if (clase === 'rotor') return { gas: palanca(eje), mando: pedal };
  const mando = palanca(eje) * (sube ? 1 : -1); return clase === 'delta' ? { gas: 0, mando } : { gas: pedal, mando };
}
/** Qué pedales pisa un dedo que está en x y empezó en `de`. L: [id, izquierda, derecha]. Del gas al de mano se pisan los dos. */
export function pisa(L, x, de) {
  let k = null, d = 1e9; for (const [id, a, b] of L) { const q = x < a ? a - x : x > b ? x - b : 0; if (q < d) { d = q; k = id; } }
  return k === 'bHand' && de === 'bGas' ? ['bGas', 'bHand'] : k ? [k] : [];
}
/** Se corre al estirar el joystick bastante más allá de su borde; para dejar de correr hay que volver dentro. */
export const estira = (d, radio, ya) => d > radio * (ya ? 1.15 : 1.6);

// Sitio de cada botón: centro desde la esquina de abajo a la derecha y tamaño (ancho, alto).
const PIE = { bPunch: [88, 74, 84], bJump: [34, 148, 60], bRun: [172, 46, 60], aim49: [120, 156, 56], bWeap: [188, 116, 50], bAct: [62, 210, 54], bCar: [126, 213, 50], bSkate: [240, 40, 46] };
const RUEDAS = { bGas: [40, 58, 80, 116], bHand: [119, 46, 62, 92], bBrk: [196, 42, 76, 84], bNitro: [40, 153, 54], bHorn: [104, 125, 44], bRadio: [158, 125, 44], bAct: [212, 125, 48] };
const AIRE = { bGas: [40, 58, 80, 116], bBrk: [128, 42, 76, 84], bRadio: [104, 125, 44], bAct: [158, 125, 48] };
const ARMADO = { bPunch: [44, 44, 88], bGas: [138, 52, 76, 104], bBrk: [218, 40, 68, 80], bRadio: [40, 122, 44], bAct: [98, 134, 48] };
const TANQUE = { bPunch: [44, 44, 88], bGas: [138, 52, 76, 104], bBrk: [218, 40, 68, 80], bRadio: [40, 122, 44], bAct: [98, 134, 48] };
const PLANEA = { bRadio: [104, 40, 44], bAct: [40, 40, 56] };
const CON_JOY = { bHand: [46, 46, 92], bNitro: [128, 36, 60], bHorn: [36, 125, 44], bRadio: [90, 125, 44], bAct: [144, 125, 48] };
const pon = (cuando, L) => Object.entries(L).map(([id, [x, y, w, h = w]]) => `body.nxh.touch${cuando} #${id}{position:absolute!important;margin:0!important;width:${w}px!important;height:${h}px!important;right:calc(var(--mr) + ${x - w / 2}px)!important;bottom:calc(var(--mb) + ${y - h / 2}px)!important;left:auto!important;top:auto!important}`).join('');
const CSS = `body.nxh.touch{--mr:max(14px,env(safe-area-inset-right));--mb:max(14px,env(safe-area-inset-bottom))}
body.nxh.touch:not(.nxBucea) #btns{display:contents!important}body.nxh.touch.incar:not(.drvjoy) #pedals,body.nxh.touch.nxVuela #pedals{display:contents!important}body.nxh.touch.incar.nxVuela.nxPlanea #pedals{display:none!important}
${pon(':not(.incar)', PIE)}${pon('.incar:not(.nxVuela):not(.drvjoy)', RUEDAS)}${pon('.incar.drvjoy:not(.nxVuela)', CON_JOY)}${pon('.incar.nxTanque:not(.nxVuela):not(.drvjoy)', TANQUE)}${pon('.incar.nxTanque.drvjoy:not(.nxVuela)', { bPunch: [44, 44, 88], bRadio: [40, 122, 44], bAct: [98, 134, 48] })}${pon('.nxVuela:not(.nxArma):not(.nxPlanea)', AIRE)}${pon('.nxVuela.nxArma', ARMADO)}${pon('.nxVuela.nxPlanea', PLANEA)}
body.nxh.touch.incar #bHand{border-radius:18px}@media (orientation:landscape){body.nxh.touch.incar #hint{max-width:38vw!important;bottom:62px!important}}
body.nxh.touch #bPunch::before{width:40%;height:40%}body.nxh.touch.incar #bAct{opacity:.8}
body.nxh.touch.nxVuela.nxArma #bPunch,body.nxh.touch.nxTanque.incar #bPunch{display:flex!important}body.nxh.touch.nxTanque.incar :is(#bHand,#bHorn,#bNitro){display:none!important}body.nxh.touch.nxVuela :is(#bHand,#bHorn,#bNitro){display:none!important}
body.nxh.touch.nxVuela #knob{width:120px!important;height:120px!important;border-radius:50%!important}body.nxh.touch.nxVuela #knob i{left:50%!important;top:50%!important;margin:-25px 0 0 -25px;width:50px;height:50px}
body.nxh.touch.nxVuela.dpad #joy{display:block}body.nxh.touch.nxVuela.dpad #dpad{display:none!important}
body.nxh.touch:not(.incar) #knob{transition:border-color .15s}body.nxh.touch #knob.corre{border-color:#ffd23f!important;box-shadow:0 0 0 4px #ffd23f55}
body.touch #nxOj{right:calc(max(14px,env(safe-area-inset-right)) + 217px);top:auto;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 144px)}body.touch.incar #nxOj{right:calc(max(14px,env(safe-area-inset-right)) + 18px);top:auto;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 188px)}
@media (orientation:portrait){body.nxh.touch.incar:not(.nxVuela):not(.drvjoy) #bGas{width:72px!important}body.nxh.touch.incar:not(.nxVuela):not(.drvjoy) #bHand{width:54px!important;right:calc(var(--mr) + 78px)!important}body.nxh.touch.incar:not(.nxVuela):not(.drvjoy) #bBrk{width:62px!important;right:calc(var(--mr) + 138px)!important}body.touch:not(.incar) #nxOj{right:max(14px,env(safe-area-inset-right));bottom:calc(max(14px,env(safe-area-inset-bottom)) + 266px)}body.nxh.touch:not(.incar) #bSkate{right:calc(var(--mr) + 165px)!important;bottom:calc(var(--mb) + 199px)!important}}`;

export function creaTactil(g, op, clase) {
  if (!document.body.classList.contains('touch') || !g.tactil) return { antes() { }, vuela: null };
  const M = g.tactil, B = document.body, $ = (id) => document.getElementById(id), st = document.createElement('style'), P = ['bBrk', 'bHand', 'bGas'], dedos = new Map(); st.textContent = CSS; document.head.append(st);
  let cajas = null, antes = null, tipo = '';
  const mide = () => P.map((id) => [id, $(id).getBoundingClientRect()]).filter(([, r]) => r.width > 0).map(([id, r]) => [id, r.left, r.right]);
  function pinta() { const S = new Set(); for (const d of dedos.values()) for (const k of d.k) S.add(k); M.ped.gas = +S.has('bGas'); M.ped.brk = +S.has('bBrk'); M.mano = S.has('bHand'); for (const id of P) $(id).classList.toggle('on', S.has(id)); }
  const quita = (e) => { if (dedos.delete(e.pointerId)) pinta(); }, suelta = () => { if (dedos.size) { dedos.clear(); pinta(); } };
  for (const id of P) { const b = $(id); // en captura: manda esto y no los botones sueltos de antes
    b.addEventListener('pointerdown', (e) => { if (!g.player.car) return; e.preventDefault(); e.stopImmediatePropagation(); cajas = mide(); dedos.set(e.pointerId, { de: id, k: pisa(cajas, e.clientX, id) }); try { b.setPointerCapture(e.pointerId); } catch { /* el dedo ya no está */ } pinta(); }, true);
    b.addEventListener('pointermove', (e) => { const d = dedos.get(e.pointerId); if (!d) return; const k = pisa(cajas, e.clientX, d.de); if (k.join() !== d.k.join()) { if (k[0] !== 'bGas') d.de = k[0]; d.k = k; pinta(); } });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, (e) => { if (dedos.has(e.pointerId)) e.stopImmediatePropagation(); quita(e); }, true);
  }
  addEventListener('blur', suelta); document.addEventListener('visibilitychange', suelta);
  // correr estirando el joystick
  const J = $('joy'), K = $('knob'), corre = (v) => { if (M.corre !== v) { M.corre = v; K.classList.toggle('corre', v); } };
  J.addEventListener('pointermove', (e) => { if (e.pointerId === M.joy.id) corre(M.fijo || op.estira === true && !g.player.car && estira(Math.hypot(e.clientX - M.joy.x0, e.clientY - M.joy.y0), 50, M.corre)); });
  for (const t of ['pointerup', 'pointercancel']) J.addEventListener(t, () => { M.fijo = false; corre(false); });
  // un toque corto a CORRER lo deja puesto hasta que sueltes el joystick; manteniéndolo, solo mientras lo pisas
  let desde = 0; $('bRun').addEventListener('pointerdown', () => { desde = performance.now(); }); $('bRun').addEventListener('pointerup', () => { if (performance.now() - desde < 280 && M.joy.id !== null) { M.fijo = !M.corre; corre(M.fijo); } });
  return {
    /** Mandos de vuelo a partir del joystick y los pedales. gas: lo que ya pide el juego, con el teclado incluido. */
    vuela(c, gas) { const pedal = M.ped.gas - M.ped.brk, tecla = lim(gas - pedal, -1, 1), v = vuelo(clase(c), M.joy.y, pedal, op.arribaSube === true); v.gas = lim(v.gas + tecla, -1, 1); return v; },
    /** La palanca de subir o bajar, de -1 a 1. */
    palanca() { const c = g.player.car; return c?.aire ? vuelo(clase(c), M.joy.y, 0, op.arribaSube === true).mando : 0; },
    antes() {
      const c = g.player.car; if (c !== antes) { antes = c; suelta(); corre(false); const k = c?.aire && !c.tren ? clase(c) : ''; if (k !== tipo) { tipo = k; B.classList.toggle('nxPlanea', k === 'delta'); B.classList.toggle('nxRotor', k === 'rotor'); } B.classList.toggle('nxArma', !!k && ['heli', 'caza', 'guerra', 'hidro'].includes(c.tipo)); }
    },
  };
}
