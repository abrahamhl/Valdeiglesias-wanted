// Quién quieres ser: Ismajaki o cualquiera de la lista, ellas y ellos. Hay skins gratis, por fichas/dinero y edición premium ismajaki.com del Pase.
import { nivelPase } from './pase.js';
const D = globalThis.document, euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €';
export const GENTE = [
  ['Male_Adult_06', 'Ismajaki', 'El de siempre. DJ y dueño de medio pueblo.'],
  ['Female_Adult_01', 'Nayara', 'Conduce mejor que tú y lo sabe.'],
  ['Female_Adult_02', 'La Jenni', 'Pincha los jueves. Pega los viernes.'],
  ['Female_Adult_05', 'Carmen', 'Dejó la notaría por esto. Sin arrepentimientos.'],
  ['Female_Adult_08', 'Aroa', 'Cinturón negro y poca paciencia.'],
  ['Female_Adult_11', 'Sheila', 'Le debe dinero a todo el mundo y cae bien.'],
  ['Female_Adult_13', 'Noa', 'Escala, bucea y no paga el parking.'],
  ['Female_Adult_14', 'Vero', 'Mecánica. Te oye el motor desde Pelayos.'],
  ['Business_Female_02', 'La Jefa', 'Traje, tacones y tres pisos en alquiler.'],
  ['Business_Male_01', 'El Abogado', 'Te saca de la cárcel y te mete en un lío.'],
  ['Construction_Male_05', 'El Obras', 'Lleva casco hasta en la ducha.'],
  ['Male_Adult_01', 'El Kiko', 'Siempre tiene plan, aunque no tenga gasolina.', { fichas: 40, euros: 3500 }],
  ['Female_Adult_17', 'La Lola', 'Reina de las fiestas y del karaoke del pueblo.', { fichas: 75, euros: 6000 }],
  ['Male_Adult_08', 'El Chispas', 'Arregla un cuadro eléctrico con un clip y dos rezos.', { fichas: 110, euros: 9000 }],
  ['Male_Adult_12', 'El Míster', 'Chándal impecable desde las ocho de la mañana.', { fichas: 150, euros: 12000 }],
  ['Police_Male_03', 'El Cabo', 'De paisano nunca. Multa hasta en el bar.', { fichas: 200, euros: 18000 }],
  ['Male_Adult_14', 'El Feriante', 'Te monta los coches de choque en diez minutos.', { fichas: 260, euros: 24000 }],
  ['Police_Male_04', 'El Sargento', 'Conoce cada atajo desde Pelayos hasta el pantano.', { fichas: 340, euros: 32000 }],
  ['Male_Adult_18', 'Leyenda del Pueblo', 'El único al que fían en todos los bares a la vez.', { fichas: 450, euros: 45000 }],
  ['Male_Adult_02', 'Ismajaki.com Street', 'Edición oficial callejera de ismajaki.com.', { pase: 4, fichas: 160, euros: 14000, marca: 'ISMAJAKI.COM' }],
  ['Male_Adult_05', 'Ismajaki.com Club', 'Noche, cabina y neón con firma ismajaki.com.', { pase: 8, fichas: 240, euros: 22000, marca: 'ISMAJAKI.COM' }],
  ['Male_Adult_07', 'Ismajaki.com VIP', 'Pase de camerino en toda la comarca.', { pase: 12, fichas: 320, euros: 30000, marca: 'ISMAJAKI.COM' }],
  ['Male_Adult_09', 'Ismajaki.com Boss', 'Traje de gala y mando en San Martín.', { pase: 17, fichas: 420, euros: 42000, marca: 'ISMAJAKI.COM' }],
  ['Male_Adult_13', 'ISMAJAKI.COM ORO', 'Recompensa legendaria nivel 20 del Pase.', { pase: 20, fichas: 550, euros: 60000, marca: 'ISMAJAKI.COM ORO' }],
];
/** ¿Tiene el jugador desbloqueada esta skin (gratis, por Pase, por fichas de sala o comprada)? */
export const desbloqueado = (q, nx) => !q?.[3] || (q[3].pase && nivelPase(nx?.pase?.xp ?? 0) >= q[3].pase) || (nx?.coop?.pts ?? 0) >= q[3].fichas || !!nx?.coop?.skins?.includes(q[0]);
/** Próxima skin bloqueada más cercana por fichas, o null si ya están todas. */
export const siguienteSkin = (nx) => GENTE.find((q) => !desbloqueado(q, nx)) ?? null;

export function creaPersonaje(g, op, { gente, prog, retratos }) {
  const C = D.createElement('div'), st = D.createElement('style'); C.id = 'nxPj'; C.className = 'gta ver'; C.setAttribute('role', 'dialog'); C.setAttribute('aria-label', 'Elige personaje'); D.body.append(C); let on = false, t = 0;
  st.textContent = '#nxPj{background:#000d;z-index:46}#nxPj .cu{position:absolute;inset:calc(max(12px,env(safe-area-inset-top)) + clamp(54px,7vw,74px)) max(16px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;align-content:start;grid-auto-rows:200px}#nxPj header h2{flex:1}#nxPj header .fi{font:700 17px/1 "Barlow Condensed",sans-serif;color:var(--oro);margin-right:10px;white-space:nowrap}#nxPj .cu button{all:unset;cursor:pointer;position:relative;overflow:hidden;background:#2a2622;outline:3px solid #000}#nxPj .cu button:is(:hover,:focus-visible){outline-color:#fff}#nxPj .cu button.es{outline-color:var(--oro)}#nxPj .cu button.prem{outline-color:#ff2bd0}#nxPj .cu button.bloq img{filter:grayscale(.75) brightness(.65)}#nxPj .cu button .tag{position:absolute;top:7px;left:7px;right:7px;padding:3px 7px;background:rgba(9,11,15,.88);border:1px solid #ffd23f88;color:#ffd23f;font:700 13px/1.15 "Barlow Condensed",sans-serif;text-align:center}#nxPj .cu button .mk{position:absolute;top:7px;left:7px;padding:2px 7px;background:linear-gradient(90deg,#ff2bd0,#ffd23f);color:#140d18;font:700 12px/1.2 "Barlow Condensed",sans-serif;letter-spacing:.04em}#nxPj .cu button.bloq .mk{top:34px}#nxPj img{width:100%;height:100%;object-position:50% 20%;object-fit:cover;display:block}#nxPj span{position:absolute;left:0;right:0;bottom:0;padding:26px 10px 8px;background:linear-gradient(#0000,#000 55%);font:600 15px/1.15 "Barlow Condensed",sans-serif}#nxPj b{display:block;font:italic 400 22px/1.1 Anton,Impact,sans-serif;color:#fff}#nxPj .es b{color:var(--oro)}'; D.head.append(st);
  const mio = () => { const nx = prog.nx(), q = GENTE.find((x) => x[0] === nx.prota); return q && desbloqueado(q, nx) ? q[0] : GENTE[0][0]; };
  function pon(id) { const q = GENTE.find((x) => x[0] === id); if (!q || !gente.hay(id) || !desbloqueado(q, prog.nx())) return false; prog.nx().prota = id; gente.prota = id; g.save(); return true; }
  function cierra() { on = false; C.classList.remove('on'); }
  function pinta() {
    const nx = prog.nx(), pts = nx.coop.pts, nvP = nivelPase(nx.pase?.xp ?? 0);
    C.innerHTML = '<header><h2>¿Quién eres?</h2><div class="fi"></div><button class="x" aria-label="Cerrar">✕</button></header><div class="cu"></div>';
    C.querySelector('.fi').textContent = `Pase Nv ${nvP} · ${pts} fichas · ${euros(g.S.money)}`;
    C.querySelector('.x').onclick = cierra;
    const u = C.querySelector('.cu');
    for (const q of GENTE) {
      const [id, n, d, req] = q; if (!gente.hay(id)) continue;
      const libre = desbloqueado(q, nx), b = D.createElement('button');
      b.dataset.id = id; b.innerHTML = '<img alt=""><span><b></b><i style="font-style:normal"></i></span>';
      b.querySelector('b').textContent = n; b.querySelector('i').textContent = d;
      b.classList.toggle('es', id === mio()); b.classList.toggle('bloq', !libre); b.classList.toggle('prem', !!req?.marca);
      if (req?.marca) { const mk = D.createElement('div'); mk.className = 'mk'; mk.textContent = req.marca; b.append(mk); }
      if (!libre && req) { const tag = D.createElement('div'); tag.className = 'tag'; tag.textContent = req.pase ? `Pase Nv ${req.pase} · ${euros(req.euros)}` : `${req.fichas} fichas o ${euros(req.euros)}`; b.append(tag); }
      b.onclick = () => {
        if (libre) { if (pon(id)) { g.uiSnd('success'); cierra(); g.banner(n.toUpperCase(), d, 2.6); } return; }
        if (g.S.money >= req.euros) {
          g.S.money -= req.euros; g.updMoney(); nx.coop.skins.push(id); pon(id); g.uiSnd('success'); cierra(); g.banner('SKIN DESBLOQUEADA', `${n} · ${d}`, 3.2);
        } else {
          const faltF = Math.max(0, req.fichas - pts), faltE = Math.max(0, req.euros - g.S.money);
          g.hint(`${req.pase ? `Pase Nv ${req.pase}, ` : ''}${faltF} fichas o ${euros(faltE)} más para ${n}`, 3.4);
        }
      };
      u.append(b);
    }
    t = 0;
  }
  function abre() {
    if (g.cine || g.S.over > 0) return; if (g.S.mission) return g.hint('Termina antes la misión', 2); D.exitPointerLock?.(); on = true; pinta(); C.classList.add('on');
  }
  addEventListener('keydown', (e) => { if (on && e.code === 'Escape') { e.stopImmediatePropagation(); cierra(); } }, true);
  return { abre, cierra, pon, get on() { return on; }, get mio() { return mio(); }, /** En la ficha online, una letra dice quién eres. */ get letra() { const i = GENTE.findIndex((q) => q[0] === mio()); return i > 0 ? i.toString(36) : ''; }, deLetra: (c) => /^[0-9a-z]$/.test(c ?? '') ? GENTE[parseInt(c, 36)]?.[0] : undefined, antes(dt) { const m = mio(); if (gente.prota !== m && gente.hay(m)) gente.prota = m; if (!on || (t -= Math.max(dt, .016)) > 0) return; t = .1; for (const b of C.querySelectorAll('.cu button')) { const i = b.querySelector('img'); if (!i.src) { const u = retratos.pinta(b.dataset.id, ['#d8451f', '#1f6f7c', '#c8962a', '#6a2f73'][GENTE.findIndex((q) => q[0] === b.dataset.id) % 4]); if (u) { i.src = u; break; } } } } };
}

