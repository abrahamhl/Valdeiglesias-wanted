// El mando de consola (Xbox, PlayStation y los que se les parecen): jugar y moverse por las pantallas sin soltar el sofá.
// Los botones se convierten en las teclas de siempre, así que todo lo que ya se hace con el teclado se hace con el mando.
const D = globalThis.document;
/** Palanca sin temblor en el centro y fina al principio. */
export function palanca(x, y, muerta = .17, curva = 1.5) { const l = Math.hypot(x, y); if (l <= muerta) return [0, 0]; const m = Math.pow(Math.min(1, (l - muerta) / (.96 - muerta)), curva); return [x / l * m, y / l * m]; }
/** El siguiente botón en esa dirección: el más cercano, y mejor si está en línea. cajas: [{x,y,w,h}] */
export function vecino(cajas, i, dx, dy) {
  if (!cajas[i]) return cajas.length ? 0 : -1; const c = (r) => [r.x + r.w / 2, r.y + r.h / 2], [a, b] = c(cajas[i]); let m = -1, mejor = Infinity;
  cajas.forEach((r, k) => { if (k === i) return; const [x, y] = c(r), av = (x - a) * dx + (y - b) * dy; if (av < 4) return; const solapa = dx ? r.y < cajas[i].y + cajas[i].h && r.y + r.h > cajas[i].y : r.x < cajas[i].x + cajas[i].w && r.x + r.w > cajas[i].x, d = av + Math.abs((x - a) * dy + (y - b) * dx) * (solapa ? .3 : 2.2); if (d < mejor) { mejor = d; m = k; } });
  return m < 0 ? i : m;
}
// orden estándar de los navegadores: A B X Y LB RB LT RT Back Start L3 R3 ↑ ↓ ← →
export const A_PIE = { 0: 'Space', 2: 'KeyE', 3: 'KeyE', 1: 'KeyB', 4: 'KeyX', 5: 'KeyR', 7: 'KeyV', 8: 'KeyM', 10: 'ShiftLeft', 11: 'KeyC', 12: 'KeyP', 13: 'KeyZ', 14: 'KeyI', 15: 'KeyJ' };
export const EN_COCHE = { 0: 'Space', 1: 'KeyH', 3: 'KeyE', 4: 'KeyN', 5: 'KeyV', 8: 'KeyM', 11: 'KeyC', 12: 'KeyP', 14: 'KeyI', 15: 'KeyJ' };
export const AYUDA = [['Palancas', 'andar o girar · mirar'], ['RT · LT', 'gas y freno; a pie, disparar y apuntar'], ['A', 'saltar · freno de mano'], ['Y', 'coche, puertas y hablar'], ['B', 'gestos · claxon'], ['X', 'hablar y coger · nitro'], ['L3', 'correr'], ['RB · LB', 'arma · objeto'], ['Cruceta', 'móvil, usar, inventario y misiones'], ['Back · Start', 'mapa · pausa']];
const TECLA = { Space: ' ', Enter: 'Enter', Escape: 'Escape', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight' };

export function creaPad(g, { avisa, pausa }) {
  const puestas = new Set(), antes = []; let foco = null, rep = 0, dir = '', uso = false, corre = false, dicho = false, menuAntes = false, vib = 0; const C = D.querySelector('canvas'), st = D.createElement('style');
  st.textContent = '.nxFoco{outline:4px solid #ffd23f!important;outline-offset:3px!important;box-shadow:0 0 0 8px #000a!important}body.nxPad{cursor:none}'; D.head.append(st);
  const manda = (code, baja) => (D.activeElement && D.activeElement !== D.body && baja && !/INPUT|TEXTAREA/.test(D.activeElement.tagName) ? D.activeElement : D.body).dispatchEvent(new KeyboardEvent(baja ? 'keydown' : 'keyup', { code, key: TECLA[code] ?? code.replace('Key', '').toLowerCase(), bubbles: true, cancelable: true }));
  const pon = (code, si) => { if (!code || puestas.has(code) === si) return; if (si) puestas.add(code); else puestas.delete(code); manda(code, si); }, suelta = () => { for (const c of [...puestas]) pon(c, false); }, toca = (c) => { manda(c, true); manda(c, false); };
  const portada = () => { const s = D.getElementById('start'); return !!s && s.style.display !== 'none'; }, juegos = () => !!(g.mini || g.mg || g.juegoAbierto);
  let hoja = false, mira = 0; // ventanas de Next que no paran el juego: se miran seis veces por segundo, que leer la página cuesta
  const ventana = (dt) => { if ((mira -= dt) <= 0) { mira = .16; hoja = [...D.querySelectorAll('[role=dialog]')].some((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .1); } return hoja; };
  const enMenu = (dt) => portada() || g.uiOpen() || g.pausado || !!g.cine || ventana(dt);
  /** Lo que se puede pulsar ahora: lo que de verdad está encima y no tapado. */
  function botones() {
    const L = []; for (const e of D.querySelectorAll('button,a[href],input,select,summary,[role=button],[data-i],canvas#bigmap')) {
      if (e.disabled || e.closest('#btns,#joy,#menu:not(.abierto)') && !D.body.classList.contains('menuopen')) continue; const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
      const s = e.closest('.panel,.p,#dlg,#phone,.ov') ?? e, x = Math.min(innerWidth - 2, Math.max(1, r.x + r.width / 2)), y = r.y + r.height / 2; const fuera = y < 2 || y > innerHeight - 2, t = fuera ? null : D.elementFromPoint(x, y);
      if (fuera ? !(s !== e && s.scrollHeight > s.clientHeight + 4 && getComputedStyle(e).visibility !== 'hidden') : !(t && (e.contains(t) || t.closest('label')?.contains(e)))) continue; L.push({ e, x: r.x, y: r.y, w: r.width, h: r.height });
    } return L;
  }
  const marca = (e) => { if (foco === e) return; foco?.classList.remove('nxFoco'); foco = e ?? null; if (!e) return; e.classList.add('nxFoco'); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  function mueve(dx, dy) {
    if (foco?.type === 'range' && dx) { foco.value = +foco.value + dx * (((+foco.max || 100) - (+foco.min || 0)) / 20); for (const t of ['input', 'change']) foco.dispatchEvent(new Event(t, { bubbles: true })); return; }
    const L = botones(); if (!L.length) return; const i = L.findIndex((q) => q.e === foco); marca(L[i < 0 ? Math.max(0, L.findIndex((q) => /^(go|pResume)$/.test(q.e.id))) : vecino(L, i, dx, dy)].e);
  }
  function pulsa() { if (!foco || !foco.isConnected || !botones().some((q) => q.e === foco)) { marca(null); mueve(0, 1); if (!foco) { toca('Enter'); C?.click(); } return; } const e = foco; if (e.tagName === 'INPUT' && /text|search|password|email/.test(e.type)) { e.focus(); return; } for (const t of ['pointerdown', 'pointerup']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true })); e.click(); }
  function vuelve() { const x = botones().map((q) => q.e).find((e) => /^(mapClose|mClose|invClose|shopClose|phClose|pResume|dlgX)$/.test(e.id) || e.matches('.close,.cerrar,[aria-label=Cerrar]')); if (x?.id === 'pResume') pausa(false); else if (x) x.click(); else toca('Escape'); marca(null); }
  /** Lo mueve la física: gas, freno y giro con todo su recorrido. */
  function analogico(lx, ly, lt, rt, coche) { const T = g.tactil; if (!T) return; if (coche) { T.joy.x = lx; const vuela = g.player.car.aire; T.ped.gas = rt; T.ped.brk = lt; T.joy.y = vuela ? -ly : rt - lt; } else { T.ped.gas = T.ped.brk = 0; T.joy.x = lx; T.joy.y = -ly; } }
  function nada() { if (!uso) return; uso = false; suelta(); corre = false; analogico(0, 0, 0, 0, false); g.apunta?.(false); marca(null); D.body.classList.remove('nxPad'); }
  addEventListener('gamepadconnected', () => { if (!dicho) { dicho = true; avisa?.('Mando listo: Start para la pausa y los controles'); } });
  for (const t of ['mousemove', 'pointerdown']) addEventListener(t, (e) => { if (uso && e.isTrusted && (t !== 'mousemove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 6)) { marca(null); D.body.classList.remove('nxPad'); } }, true);
  let ult = performance.now(); const bucle = (t) => { requestAnimationFrame(bucle); const dt = Math.min(.1, (t - ult) / 1000); ult = t; if (dt > 0) yo.antes(dt); }; // con reloj propio: en la portada y en pausa el juego no dibuja
  const yo = {
    get uso() { return uso; }, botones, get foco() { return foco; },
    /** Golpe en las manos: fuerza 0-1. */
    golpe(k, ms = 180) { if (!uso || g.S?.nxVib === false) return; const p = [...(navigator.getGamepads?.() ?? [])].find(Boolean), t = performance.now(); if (t < vib) return; vib = t + ms * .6; p?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: Math.min(1, k), weakMagnitude: Math.min(1, k * .6) })?.catch?.(() => {}); },
    antes(dt) {
      const p = [...(navigator.getGamepads?.() ?? [])].find((q) => q?.connected && q.buttons.length > 9); if (!p || D.hidden) return nada();
      const B = p.buttons.map((b) => b.pressed || b.value > .5), eje = p.axes, algo = B.some(Boolean) || eje.slice(0, 4).some((v) => Math.abs(v) > .35); if (!uso) { if (!algo) return; uso = true; D.body.classList.add('nxPad'); for (const id of ['pKeys', 'keys']) { const k = D.getElementById(id); if (k && !D.getElementById('nxPk' + id)) { const q = D.createElement('div'); q.id = 'nxPk' + id; q.className = k.className || 'keys'; q.style.marginBottom = '8px'; q.innerHTML = AYUDA.map(([a, b]) => `<span class="kh"><kbd>${a}</kbd>${b}</span>`).join(''); k.before(q); } } } else if (algo) D.body.classList.add('nxPad');
      const [lx, ly] = palanca(eje[0] ?? 0, eje[1] ?? 0, .17, 1.25), [rx, ry] = palanca(eje[2] ?? 0, eje[3] ?? 0, .14, 1.7), lt = p.buttons[6]?.value ?? 0, rt = p.buttons[7]?.value ?? 0, nuevo = (i) => B[i] && !antes[i], menu = enMenu(dt);
      if (menu !== menuAntes) { menuAntes = menu; suelta(); analogico(0, 0, 0, 0, false); g.apunta?.(false); corre = false; if (!menu) marca(null); for (let i = 0; i < B.length; i++) antes[i] = B[i]; return; }
      if (menu) {
        const d = B[12] || ly < -.5 ? 'u' : B[13] || ly > .5 ? 'd' : B[14] || lx < -.5 ? 'l' : B[15] || lx > .5 ? 'r' : ''; rep -= dt; const salta = d && (d !== dir || rep <= 0); if (salta) rep = d !== dir ? .38 : .12; dir = d;
        if (window.__next?.pelea?.on && !D.getElementById('dlg')?.classList.contains('on')) { for (const [i, c] of [[2, 'KeyJ'], [3, 'KeyK'], [1, 'KeyL'], [0, 'KeyI'], [5, 'KeyU'], [4, 'ShiftLeft'], [7, 'Space']]) pon(c, B[i]); if (nuevo(8)) toca('Escape'); } // en el ring, los golpes directos
        else if (juegos()) { pon('ArrowUp', d === 'u'); pon('ArrowDown', d === 'd'); pon('ArrowLeft', d === 'l'); pon('ArrowRight', d === 'r'); pon('Space', B[0]); if (nuevo(1)) toca('Escape'); if (nuevo(3)) pulsa(); }
        else { if (salta) mueve(d === 'l' ? -1 : d === 'r' ? 1 : 0, d === 'u' ? -1 : d === 'd' ? 1 : 0); if (nuevo(0)) { if (g.cine && !D.getElementById('dlg')?.classList.contains('on')) D.getElementById('cineSkip')?.click(); else pulsa(); } if (nuevo(1)) vuelve(); if (Math.abs(ry) > .05 && foco) { let q = foco.parentElement; while (q && q.scrollHeight <= q.clientHeight + 4) q = q.parentElement; if (q) q.scrollTop += ry * dt * 900; } if (nuevo(9)) { if (g.pausado) vuelve(); else if (portada()) D.getElementById('go')?.click(); } if (nuevo(8) && D.getElementById('ovMap')?.classList.contains('on')) vuelve(); }
      } else {
        const coche = !!g.player.car, T = coche ? EN_COCHE : A_PIE; if (nuevo(10)) corre = !corre; if (Math.hypot(lx, ly) < .1 || coche) corre = false;
        for (const i in { ...A_PIE, ...EN_COCHE }) { const c = T[i]; if (+i === 10) continue; if (c && nuevo(i)) pon(c, true); else if (!B[i] && antes[i]) { pon(A_PIE[i], [...Object.keys(T)].some((k) => k !== i && T[k] === A_PIE[i] && B[k])); pon(EN_COCHE[i], false); } }
        const k = g.player.car, raro = !!(k?.aire || k?.maq); if (raro && nuevo(2)) toca('KeyR'); pon('ShiftLeft', corre || coche && !raro && B[2]); // X: nitro, o figura si vuelas
        analogico(lx, ly, lt > .04 ? lt : 0, rt > .04 ? rt : 0, coche); g.apunta?.(!coche && lt > .4);
        if (rx || ry) { const c = g.camS, s = (window.__next?.vista?.sens ?? 1) * (!coche && lt > .4 ? .5 : 1); c.yaw = Math.atan2(Math.sin(c.yaw - rx * 2.9 * s * dt), Math.cos(c.yaw - rx * 2.9 * s * dt)); c.pitch = Math.max(-.15, Math.min(1.1, c.pitch + ry * 1.9 * s * dt)); c.lastLook = performance.now(); }
        if (nuevo(9)) pausa(true);
      }
      for (let i = 0; i < B.length; i++) antes[i] = B[i];
    },
  };
  requestAnimationFrame(bucle); return yo;
}
