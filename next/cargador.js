// Cargadores: cada arma lleva sus balas dentro, se recarga y pierde fuerza y tino con la distancia y el movimiento. Las balas totales
// siguen siendo las del juego (S.ammo): aquí solo se cuenta cuántas de ellas están metidas en el arma.
/** Tiros por cargador, segundos que tarda en recargar, abertura del tiro (radianes) quieto y apuntando, y desde qué parte del alcance pierde fuerza. */
export const CARGA = {
  pistola: { n: 12, s: 1.3, a: .009, f: .4 }, revolver: { n: 6, s: 2.1, a: .008, f: .45 }, subfusil: { n: 30, s: 1.8, a: .016, f: .35 },
  escopeta: { n: 6, s: 2.4, a: .02, f: .2 }, fusil: { n: 30, s: 2.1, a: .01, f: .55 }, precision: { n: 5, s: 2.7, a: .0008, f: .85 },
};
/** Cuánto se abre el tiro: quieto y apuntando, casi nada; corriendo, saltando o a ráfaga, bastante. bloom: calor de la ráfaga (0 a 18). */
export const abertura = (k, { v = 0, aire = false, apunta = false, bloom = 0 } = {}) => { const c = CARGA[k]; if (!c) return 0; return (c.a * (1 + v * .28 + (aire ? 2.5 : 0)) + bloom * .0011) * (apunta ? .38 : 1); };
/** Parte del daño que queda a d metros con alcance R: entero de cerca y baja hasta la mitad. */
export const fuerza = (k, d, R) => { const c = CARGA[k]; if (!c || !(R > 0)) return 1; const t = (d / R - c.f) / Math.max(.01, 1 - c.f); return 1 - .5 * Math.max(0, Math.min(1, t)); };
/** Balas que se ven dentro y fuera del arma, con `total` balas y `necesita` por tiro. */
export const reparte = (dentro, total, necesita = 1) => { const tiros = Math.floor(total / necesita), d = Math.min(dentro, tiros); return [d, tiros - d]; };

export function creaCargador(g) {
  const p = g.player, S = g.S, W = g.WEAP, D = document, tac = D.body.classList.contains('touch'), mete = {}; let rec = null, visto = '', ult = '', total = 0;
  const st = D.createElement('style'); st.textContent = `#nxCar{position:fixed;left:50%;top:calc(50% + 46px);width:92px;margin-left:-46px;height:5px;border-radius:3px;background:#0009;display:none;z-index:6;pointer-events:none;overflow:hidden}#nxCar i{display:block;height:100%;width:100%;background:#ffd23f;transform-origin:0 50%;transform:scaleX(0)}#nxRec{display:none}
body.touch.nxh.nxGun:not(.incar) #nxRec{display:flex;align-items:center;justify-content:center;position:absolute;width:46px;height:46px;right:calc(max(14px,env(safe-area-inset-right)) + 217px);bottom:calc(max(14px,env(safe-area-inset-bottom)) + 70px);font-size:10px;letter-spacing:0}#nxRec.falta{background:#c62828;color:#fff}`; D.head.append(st);
  const barra = D.createElement('div'); barra.id = 'nxCar'; barra.innerHTML = '<i></i>'; D.body.append(barra); const lleno = barra.firstChild;
  let b = null; if (tac) { b = D.createElement('button'); b.id = 'nxRec'; b.className = 'cb'; b.textContent = 'CARGAR'; b.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); api.recarga(); }; (D.getElementById('btns') ?? D.body).append(b); }
  const nec = (k) => W[k]?.ammo || 1, cabe = (k) => CARGA[k]?.n ?? 0;
  const dentro = (k) => reparte(mete[k] ??= cabe(k), S.ammo, nec(k))[0];
  const para = () => { if (rec) { rec = null; barra.style.display = 'none'; } };
  const api = {
    dentro, get recargando() { return !!rec; },
    /** Lo pregunta el juego antes de cada tiro: false si no se puede (recargando o vacío). Si se puede, gasta una del cargador. */
    tira(k) { if (!CARGA[k] || S.ammo < nec(k)) return true; if (rec) return false; if (dentro(k) <= 0) { window.__next?.sonido?.arma?.('seco', .5); p.punchCd = .25; api.recarga(); return false; } mete[k] = dentro(k) - 1; return true; },
    recarga() { const k = S.eq, c = CARGA[k]; if (!c || rec || S.over > 0 || g.uiOpen() || g.cine) return false; const d = dentro(k), libres = Math.floor(S.ammo / nec(k)) - d; if (d >= c.n || libres <= 0) return false; rec = { k, t: 0, s: c.s, son: 0 }; barra.style.display = 'block'; window.__next?.sonido?.arma?.('saca', .6); return true; },
    lejos: (k, d) => fuerza(k, d, (W[k]?.range ?? 40) * 1.25),
    abre: (k, bloom) => abertura(k, { v: Math.hypot(p.vx || 0, p.vz || 0), aire: !!p.air, apunta: !!g.AIM49?.on, bloom }),
    antes(dt) {
      if (!(dt > 0)) return; const k = S.eq, gun = !!CARGA[k]; if (k !== ult) { ult = k; para(); D.body.classList.toggle('nxGun', gun); }
      if (rec) { if (S.over > 0 || S.eq !== rec.k) para(); else { rec.t += dt; if (!rec.son && rec.t > rec.s * .62) { rec.son = 1; window.__next?.sonido?.arma?.(rec.k === 'precision' || rec.k === 'fusil' ? 'cerrojo' : 'corredera', .6); } lleno.style.transform = `scaleX(${Math.min(1, rec.t / rec.s).toFixed(2)})`; if (rec.t >= rec.s) { mete[rec.k] = Math.min(cabe(rec.k), Math.floor(S.ammo / nec(rec.k))); para(); } } }
      else if (gun && dentro(k) <= 0 && S.ammo >= nec(k) && !p.ocupado && p.punchCd <= 0) api.recarga(); // vacío: se recarga solo
      if (gun && (S.ammo !== total || visto !== k + mete[k])) { total = S.ammo; visto = k + mete[k]; const e = D.querySelector('#weap small'), [d, f] = reparte(mete[k] ?? cabe(k), S.ammo, nec(k)); if (e) e.textContent = d + ' / ' + f; b?.classList.toggle('falta', d <= cabe(k) * .25 && f > 0); }
    },
    /** El juego ha vuelto a escribir el recuadro del arma. */
    pinta() { visto = ''; },
  };
  return api;
}
