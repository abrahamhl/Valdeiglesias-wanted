// El botón de «aquí se puede hacer algo»: sale encima de la puerta, la persona o el coche, dice qué es y se toca (o se pulsa E).
// Y el minimapa que se agranda al tocarlo: un toque, grande; otro, el mapa entero.
import { icono } from './hud.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Dónde va el botón: sobre el sitio si se ve, y si no abajo en el centro. n: posición en la cámara (-1 a 1, z > 1 es detrás). Nunca pisa el minimapa ni los pulgares. */
export function lugar(n, W, H, w, h, tactil) {
  const izq = tactil ? 170 : 24, der = tactil ? 300 : 24, bajo = tactil ? .74 : .86; if (!n || n.z > 1) return [W / 2, H * .68];
  const x0 = izq + w / 2, x1 = W - der - w / 2; return [x1 > x0 ? lim((n.x + 1) / 2 * W, x0, x1) : W / 2, lim((1 - n.y) / 2 * H, H * .3 + h / 2, H * bajo - h / 2)];
}

export function creaActua(g) {
  const D = document, tactil = D.body.classList.contains('touch'), b = D.createElement('button'), st = D.createElement('style'), v = new window.THREE.Vector3(), $ = (id) => D.getElementById(id); let t = 0, it = null, w = 0, h = 0, pone = false, txt = '';
  b.id = 'nxAc'; b.type = 'button'; b.innerHTML = '<i></i><span></span>'; st.textContent = `#prompt{display:none!important}
#nxAc{position:fixed;left:0;top:0;z-index:7;display:flex;align-items:center;gap:9px;min-height:48px;max-width:min(360px,60vw);padding:5px 16px 5px 6px;border:0;border-radius:26px;background:#ffd23f;color:#14110a;font:700 19px/1.1 "Barlow Condensed","Arial Narrow",sans-serif;text-align:left;text-shadow:none;box-shadow:0 3px 14px #0009,0 0 0 2px #0006;opacity:0;visibility:hidden;transition:opacity .15s;touch-action:none;-webkit-tap-highlight-color:transparent}
#nxAc.on{opacity:1;visibility:visible}#nxAc:active,#nxAc.pulsa{background:#fff}#nxAc i{flex:none;width:38px;height:38px;border-radius:50%;background:#14110a;color:#ffd23f;display:grid;place-items:center;font:400 20px/1 Anton,"Arial Narrow",sans-serif}#nxAc i svg{width:21px;height:21px}
body:not(.touch) #nxAc{pointer-events:none;min-height:42px}body:not(.touch) #nxAc i{border-radius:9px;width:32px;height:32px}
body:has(.gta.on) #nxAc,body:has(.ov.on) #nxAc,body.cine #nxAc,body.phoneon #nxAc,body.menuopen #nxAc{visibility:hidden}body.nxh.touch:not(.incar) #bAct{display:none!important}
#radar{pointer-events:auto}body.nxh.touch #radar{width:150px!important;height:92px!important}body.nxh.touch #nxV{width:150px!important}
body.nxRG #radarw{z-index:9}body.nxRG #radar,body.nxh.touch.nxRG #radar{width:min(66vw,540px)!important;height:min(62vh,330px)!important;opacity:1!important;box-shadow:0 0 0 2px #ffd23f,0 8px 30px #000b!important}
@media (orientation:portrait){body.nxh.touch.nxRG #radar{width:calc(100vw - 88px)!important;height:46vh!important}}
body.nxRG :is(#nxAc,#mis,#nxGu,#nxOf,#nxQue){visibility:hidden}#nxRt{position:absolute;display:none;left:8px;top:8px;padding:5px 10px;border-radius:8px;background:#000b;color:#fff;font:600 15px/1.2 "Barlow Condensed","Arial Narrow",sans-serif;text-shadow:none}body.nxRG #nxRt{display:block}`;
  D.head.append(st); D.body.append(b); const rad = $('radar'), wrap = $('radarw'), nota = D.createElement('div'); nota.id = 'nxRt'; nota.textContent = 'Toca otra vez: mapa entero'; wrap?.append(nota);
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (!it) return; b.classList.add('pulsa'); g.actua(); setTimeout(() => b.classList.remove('pulsa'), 160); });
  // minimapa: primer toque, grande; segundo, el mapa; un toque fuera o doce segundos, vuelve a su sitio
  let cierra = 0; const W0 = rad.width, H0 = rad.height, grande = (on) => { if (D.body.classList.contains('nxRG') === on) return; D.body.classList.toggle('nxRG', on); if (on) { const r = rad.getBoundingClientRect(), k = Math.min(2, 720 / Math.max(r.width, r.height)); rad.width = Math.round(r.width * k); rad.height = Math.round(r.height * k); cierra = 12; } else { rad.width = W0; rad.height = H0; } };
  rad.addEventListener('click', (e) => { if (g.uiOpen()) return; if (!D.body.classList.contains('nxRG')) { e.stopImmediatePropagation(); grande(true); } else grande(false); }, true);
  D.addEventListener('pointerdown', (e) => { if (e.target !== rad && D.body.classList.contains('nxRG')) grande(false); }, true);
  return {
    get que() { return it; }, grande,
    antes(dt) {
      if (cierra > 0 && (cierra -= dt) <= 0) grande(false);
      if ((t -= dt) < 0) { t = .1; const p = g.player; it = g.uiOpen() || g.S.over > 0 || p.ocupado ? null : g.interac(); if (!it && !p.car && !p.ocupado && !g.S.inside && !g.uiOpen()) { const c = g.cocheCerca(); if (c) it = { label: c.driver ? 'Sacar al conductor y subir' : 'Subir al coche', short: 'COCHE', x: c.x, z: c.z, alto: 1.1 }; }
        if (!!it !== pone) { pone = !!it; b.classList.toggle('on', pone); }
        if (it && it.label !== txt) { txt = it.label; b.lastChild.textContent = txt; b.firstChild.innerHTML = tactil ? icono(it.short || 'USAR') : 'E'; w = b.offsetWidth; h = b.offsetHeight; }
      }
    },
    /** Con la cámara ya puesta. */
    pinta(cam) { if (!it) return; let n = null; if (it.x !== undefined) n = v.set(it.x, (it.y ?? g.hgt(it.x, it.z)) + (it.alto ?? 1.5), it.z).project(cam); const [x, y] = lugar(n, innerWidth, innerHeight, w, h, tactil); b.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`; },
  };
}
