// Fijar blancos desde el aire. El rombo busca solo lo que tienes delante, se cierra encima y, cuando se pone rojo y pita, el misil sale
// detrás de él. Sin blanco fijado se tira con el cañón, que también perdona un poco: lo que está casi en el centro, está en el centro.
const D = globalThis.document, T = globalThis.window?.THREE, lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Lo que lleva cada aparato: cono (rad), alcance del fijado (m), segundos para fijar, misiles, segundos en recargar todos y cadencia y alcance del cañón. */
export const ARMAS = {
  heli: { cono: .42, lejos: 320, fija: 1.1, misiles: 4, carga: 14, cd: 1, tiro: .075, bala: 300, v: 120, bocas: [1.28, -.42, 1.35] },
  guerra: { cono: .5, lejos: 420, fija: .8, misiles: 14, carga: 9, cd: .22, tiro: .065, bala: 340, v: 150, bocas: [1.18, .36, 1.7] },
  caza: { cono: .34, lejos: 950, fija: .7, misiles: 8, carga: 16, cd: .7, tiro: .055, bala: 620, v: 230, bocas: [.9, .2, 4.2] },
};
/** Nota de un blanco (menos es mejor): manda el centro, luego quién te persigue y luego la distancia. null si no vale. */
export function nota(ang, dist, A, malo) { if (dist > A.lejos || dist < 12 || ang > A.cono) return null; return ang / A.cono + dist / A.lejos * .35 - (malo ? .55 : 0); }
/** Gira la velocidad de un misil hacia su blanco, como mucho w radianes por segundo. v y hacia: [x, y, z]; hacia, sin normalizar. */
export function persigue(v, hacia, w, dt) {
  const n = Math.hypot(...v) || 1, m = Math.hypot(...hacia) || 1, a = v.map((q) => q / n), b = hacia.map((q) => q / m), c = lim(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1), an = Math.acos(c); if (an < 1e-4) return v; const k = Math.min(1, w * dt / an), s = Math.sin(an); if (s < 1e-4) return v; const p = Math.sin((1 - k) * an) / s, q = Math.sin(k * an) / s; return a.map((x, i) => (x * p + b[i] * q) * n);
}
export function creaFijador(g, op, arsenal) {
  const F = new T.Vector3(), W = new T.Vector3(), O = new T.Vector3(), el = D.createElement('div'), st = D.createElement('style'); el.id = 'nxFj'; el.innerHTML = '<i></i><b></b>';
  st.textContent = '#nxFj{position:fixed;left:0;top:0;z-index:6;pointer-events:none;display:none;will-change:transform}#nxFj i{position:absolute;left:-23px;top:-23px;width:46px;height:46px;border:2px solid #ffd23f;transform:rotate(45deg) scale(var(--e,1.6));opacity:.9;box-shadow:0 0 3px #000}#nxFj b{position:absolute;left:34px;top:-10px;font:700 16px/1.1 "Barlow Condensed","Arial Narrow",sans-serif;color:#ffd23f;white-space:pre;text-shadow:0 1px 3px #000}#nxFj.ya i{border-color:#ff4030;border-width:3px;box-shadow:0 0 12px #ff4030}#nxFj.ya b{color:#ff6a55}'; D.head.append(st); D.body.append(el);
  let b = null, k = 0, tB = 0, tP = 0, visto = false;
  const alto = (q) => q.mesh ? q.mesh.position.y + .8 : (q.y0 ?? g.hgt(q.x, q.z)) + 1, vive = (q) => q.mesh ? g.cars.includes(q) && !q.burnt && !q.hidden && q.hp > 0 && !q.roto : q.st !== 'down' && !q.room;
  const malo = (q) => !!(q.pol || q.police || q.foe || q.gang || q.noSteal || q.enem), vale = (q) => q.mesh ? !q.keep && (q.driver || q.ia || q.tanque || malo(q)) : q.st === 'fight';
  const mide = (c, q, A) => { W.set(q.x - c.x, alto(q) - c.y, q.z - c.z); const d = W.length(); return nota(Math.acos(lim(W.dot(F) / (d || 1), -1, 1)), d, A, malo(q)); };
  /** Hacia dónde apunta el morro. El helicóptero tira un poco hacia abajo, que es donde está la gente. */
  const morro = (c) => F.set(0, c.tipo === 'caza' ? -.02 : -.13, 1).applyEuler(c.mesh.rotation).normalize();
  function elige(c, A) { let m = null, mn = 9; if (b && vive(b)) { const n = mide(c, b, A); if (n !== null) { m = b; mn = n - .3; } } for (const q of g.cars) if (q !== c && q !== m && vive(q) && vale(q)) { const n = mide(c, q, A); if (n !== null && n < mn) { mn = n; m = q; } } for (const q of g.brawlers) if (q !== m && vale(q) && !q.room) { const n = mide(c, q, A); if (n !== null && n < mn) { mn = n; m = q; } } return m; }
  const boca = (c, A, lado) => O.set(A.bocas[0] * lado, A.bocas[1], A.bocas[2]).applyEuler(c.mesh.rotation).add(c.mesh.position);
  const api = {
    get blanco() { return b; }, get listo() { return k >= 1; }, armada: (c) => !!ARMAS[c?.tipo],
    /** Botón de disparar: con blanco fijado, misil; sin él, cañón. */
    dispara(c) {
      const A = ARMAS[c?.tipo], p = g.player; if (!A) return false; morro(c); c.misiles ??= A.misiles; c.lado = -(c.lado ?? 1); const s = boca(c, A, c.lado), o = { x: s.x, y: s.y, z: s.z };
      if (k >= 1 && b && c.misiles > 0 && !(c.cdM > 0)) { c.misiles--; c.recarga = 0; c.cdM = A.cd; p.punchCd = .12; arsenal.misil(o, { x: F.x * A.v + c.vx, y: F.y * A.v + c.vy * .5 - 3, z: F.z * A.v + c.vz }, b, alto); g.sacude(.15); return true; }
      p.punchCd = A.tiro; const f = { x: F.x, y: F.y, z: F.z }; let ap = null, an = .11; const mira = (q) => { W.set(q.x - o.x, alto(q) - o.y, q.z - o.z); const d = W.length(); if (d > A.bala) return; const a = Math.acos(lim(W.dot(F) / d, -1, 1)); if (a < an + 2 / d) { an = a; ap = [W.x / d, W.y / d, W.z / d]; } }; if (b) mira(b); if (!ap) { for (const q of g.cars) if (q !== c && vive(q) && vale(q)) mira(q); for (const q of g.brawlers) if (vive(q) && vale(q)) mira(q); } if (ap) [f.x, f.y, f.z] = ap; arsenal.rafaga(c, o, f, A.bala); return true;
    },
    antes(dt, cam) {
      const c = g.player.car, A = c?.aire && !g.uiOpen() && !g.cine && g.S.over <= 0 ? ARMAS[c.tipo] : null; if (!A) { if (visto) { visto = false; el.style.display = 'none'; } b = null; k = 0; return; }
      c.misiles ??= A.misiles; if (c.cdM > 0) c.cdM -= dt; if (c.misiles < A.misiles && (c.recarga = (c.recarga ?? 0) + dt) > (c.alto ? A.carga : 2.5)) { c.misiles = A.misiles; c.recarga = 0; g.hint('Misiles cargados', 1.4); g.uiSnd('pickup'); }
      if ((tB -= dt) <= 0) { tB = .1; morro(c); const n = c.alto || c.y - g.hgt(c.x, c.z) > 4 ? elige(c, A) : null; if (n !== b) { b = n; k = 0; } }
      if (!b || !vive(b)) { b = null; k = 0; if (visto) { visto = false; el.style.display = 'none'; } return; }
      const an = k; k = Math.min(1, k + dt / A.fija); if ((tP -= dt) <= 0) { tP = k >= 1 ? .5 : .32 - k * .2; if (g.S.snd) g.beep?.(k >= 1 ? 1180 : 760, k >= 1 ? .09 : .04, 'sine', .035); } if (k >= 1 && an < 1) { tP = .5; if (g.S.snd) g.beep?.(1180, .22, 'sine', .05); }
      W.set(b.x, alto(b), b.z).project(cam); if (W.z > 1) { el.style.display = 'none'; visto = false; return; } if (!visto) { visto = true; el.style.display = 'block'; } el.style.transform = `translate(${((W.x + 1) * .5 * innerWidth).toFixed(1)}px,${((1 - W.y) * .5 * innerHeight).toFixed(1)}px)`; el.style.setProperty('--e', (1.7 - k).toFixed(2)); el.classList.toggle('ya', k >= 1);
      const tx = `${k >= 1 ? c.misiles > 0 ? 'FIJADO' : 'SIN MISILES' : 'FIJANDO'}\n${Math.round(Math.hypot(b.x - c.x, b.z - c.z))} m · ${c.misiles} mis.`; if (el.lastChild.textContent !== tx) el.lastChild.textContent = tx;
    },
  };
  return api;
}
