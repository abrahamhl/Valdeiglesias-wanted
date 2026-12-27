// Pase de Batalla (Temporada Ismajaki.com, 20 niveles), Rango competitivo (Elo) y Peñas/Clanes de San Martín.
// Todo se guarda en S.nx (pase, comp, clan) y da motivos de sobra para seguir jugando tanto con 2-3 amigos como en solitario.
import { dado } from './dado.js';
const D = globalThis.document, euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €';

export const TEMPORADA = 'Temporada 1 · ISMAJAKI.COM';
export const XP_NIVEL = 250;
export const MAX_NIVEL = 20;

/** Recompensas de los 20 niveles del Pase de Batalla. */
export const RECOMPENSAS_PASE = [
  { nv: 1, tipo: 'pack', titulo: 'Arranque Ismajaki', desc: '2.500 € y 30 fichas de sala', euros: 2500, fichas: 30 },
  { nv: 2, tipo: 'funda', id: 'ismajaki', titulo: 'Funda Ismajaki.com Oro', desc: 'Funda exclusiva para tu móvil' },
  { nv: 3, tipo: 'pack', titulo: 'Bote de la plaza', desc: '4.000 € y 40 fichas de sala', euros: 4000, fichas: 40 },
  { nv: 4, tipo: 'skin', id: 'Male_Adult_02', titulo: 'Skin Ismajaki.com Street', desc: 'Edición callejera oficial' },
  { nv: 5, tipo: 'vinilo', id: 7, titulo: 'Vinilo Ismajaki.com Pro', desc: 'Vinilado racing para tus coches' },
  { nv: 6, tipo: 'pack', titulo: 'Caja de la peña', desc: '6.000 € y 50 fichas de sala', euros: 6000, fichas: 50 },
  { nv: 7, tipo: 'fondo', id: 'ismajaki', titulo: 'Fondo Ismajaki.com Neón', desc: 'Pantalla exclusiva de temporada' },
  { nv: 8, tipo: 'skin', id: 'Male_Adult_05', titulo: 'Skin Ismajaki.com Club', desc: 'Estilo noche y cabina' },
  { nv: 9, tipo: 'pack', titulo: 'Bolsa del pantano', desc: '8.000 € y 60 fichas de sala', euros: 8000, fichas: 60 },
  { nv: 10, tipo: 'deco', id: 'cabina_jaki', titulo: 'Cabina Ismajaki.com', desc: 'Decoración VIP interactiva para casas y solares' },
  { nv: 11, tipo: 'pack', titulo: 'Recaudación VIP', desc: '10.000 € y 70 fichas de sala', euros: 10000, fichas: 70 },
  { nv: 12, tipo: 'skin', id: 'Male_Adult_07', titulo: 'Skin Ismajaki.com VIP', desc: 'Pase de camerino garantizado' },
  { nv: 13, tipo: 'pack', titulo: 'Bote del castillo', desc: '12.000 € y 80 fichas de sala', euros: 12000, fichas: 80 },
  { nv: 14, tipo: 'vinilo', id: 8, titulo: 'Vinilo Ismajaki.com Oro', desc: 'Livery dorado y negro de lujo' },
  { nv: 15, tipo: 'reforma', id: 'marca', titulo: 'Neón gigante ISMAJAKI.COM', desc: 'Letrero en la azotea de tu mansión' },
  { nv: 16, tipo: 'pack', titulo: 'Reserva de la banda', desc: '15.000 € y 90 fichas de sala', euros: 15000, fichas: 90 },
  { nv: 17, tipo: 'skin', id: 'Male_Adult_09', titulo: 'Skin Ismajaki.com Boss', desc: 'Mandando en todo San Martín' },
  { nv: 18, tipo: 'pack', titulo: 'Tesoro de Valdeiglesias', desc: '20.000 € y 120 fichas de sala', euros: 20000, fichas: 120 },
  { nv: 19, tipo: 'deco', id: 'monolito_jaki', titulo: 'Monolito Ismajaki.com', desc: 'Monumento VIP de oro y obsidiana' },
  { nv: 20, tipo: 'leyenda', id: 'Male_Adult_13', titulo: 'ISMAJAKI.COM ORO', desc: 'Skin legendaria + 50.000 € + 200 fichas', euros: 50000, fichas: 200 },
];

/** Divisiones del modo competitivo. */
export const RANGOS = [
  { id: 'bronce', n: 'Bronce', min: 0, col: '#b87333' },
  { id: 'plata', n: 'Plata', min: 1150, col: '#c8d0d8' },
  { id: 'oro', n: 'Oro', min: 1350, col: '#ffd23f' },
  { id: 'platino', n: 'Platino', min: 1600, col: '#48e5d8' },
  { id: 'diamante', n: 'Diamante', min: 1900, col: '#7c9bff' },
  { id: 'leyenda', n: 'Leyenda de San Martín', min: 2250, col: '#ff42b3' },
];

/** Peñas/Clanes predefinidos listos para unirse con un toque. */
export const PENAS_BASE = [
  { tag: 'JAKI', nombre: 'Peña Ismajaki.com', color: '#ffd23f', lema: 'Los reyes de la cabina y la plaza.' },
  { tag: 'SMV', nombre: 'Reyes del Pantano', color: '#24d6ff', lema: 'Gas a fondo de Pelayos al pantano.' },
  { tag: 'TORO', nombre: 'La Peña del Ruedo', color: '#ff3d2e', lema: 'Ni un paso atrás en el ruedo.' },
  { tag: 'CAST', nombre: 'Los del Castillo', color: '#a864ff', lema: 'Vigilando el pueblo desde arriba.' },
];

/** Misiones semanales de temporada: dan un empujón grande al Pase de Batalla. */
export const MISIONES_SEMANA = [
  ['partidas', 'Termina 3 juegos de grupo o duelos', 3, 450],
  ['victorias', 'Gana 2 partidas o sube al podio', 2, 550],
  ['trabajos', 'Haz 3 trabajillos, misiones o carreras', 3, 400],
  ['fichas', 'Consigue 100 fichas de sala', 100, 500],
];

export const nivelPase = (xp = 0) => Math.min(MAX_NIVEL, 1 + Math.floor(Math.max(0, +xp || 0) / XP_NIVEL));
export const rangoDe = (elo = 1000) => {
  const v = Math.max(0, +elo || 1000);
  let r = RANGOS[0];
  for (const x of RANGOS) if (v >= x.min) r = x;
  return r;
};
/** Cambio de Elo competitivo tras acabar una partida o duelo. */
export function calculaElo(elo = 1000, { gano = false, puesto = 0, cuantos = 1, conAmigos = false, expr = false } = {}) {
  const base = +elo || 1000;
  let d = gano ? (conAmigos ? 44 : 26) : cuantos > 1 ? (puesto === 1 ? 18 : -12) : 12;
  if (expr && d > 0) d = Math.round(d * 1.35);
  return Math.max(800, base + d);
}
export const semanaActual = (f = new Date()) => Math.floor(Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / (864e5 * 7));
export const limpiaTag = (t) => String(t ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
export const limpiaNombreClan = (t) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, 26);
export const nivelClan = (xp = 0) => Math.min(10, 1 + Math.floor(Math.sqrt(Math.max(0, +xp || 0) / 180)));

/** Garantiza que S.nx tenga pase, comp y clan sanos. */
export function sanaPase(nx) {
  const p = nx.pase && typeof nx.pase === 'object' ? nx.pase : (nx.pase = {});
  p.xp = Math.max(0, Math.floor(+p.xp || 0));
  if (!Array.isArray(p.cobrados)) p.cobrados = [];
  const sem = semanaActual();
  if (!p.sem || p.sem.id !== sem) {
    const a = dado(sem * 3571 + 17);
    const ord = [...MISIONES_SEMANA].sort(() => a() - .5);
    p.sem = { id: sem, h: Object.fromEntries(ord.map((q) => [q[0], 0])) };
  }
  const c = nx.comp && typeof nx.comp === 'object' ? nx.comp : (nx.comp = {});
  c.elo = Math.max(800, Math.floor(+c.elo || 1000));
  c.jugadas = Math.max(0, Math.floor(+c.jugadas || 0));
  c.victorias = Math.max(0, Math.floor(+c.victorias || 0));
  c.mejorElo = Math.max(c.elo, Math.floor(+c.mejorElo || 1000));
  if (nx.clan && typeof nx.clan === 'object') {
    nx.clan.tag = limpiaTag(nx.clan.tag) || 'JAKI';
    nx.clan.nombre = limpiaNombreClan(nx.clan.nombre) || 'Peña Ismajaki.com';
    nx.clan.color = /^#[0-9a-f]{6}$/i.test(nx.clan.color ?? '') ? nx.clan.color : '#ffd23f';
    nx.clan.xp = Math.max(0, Math.floor(+nx.clan.xp || 0));
    nx.clan.fondos = Math.max(0, Math.floor(+nx.clan.fondos || 0));
  }
  return { p, c, clan: nx.clan ?? null };
}

export function creaPase(g, op, { prog }) {
  const C = D.createElement('div'), st = D.createElement('style');
  C.id = 'nxPase'; C.className = 'gta ver'; C.setAttribute('role', 'dialog'); C.setAttribute('aria-label', 'Pase de Batalla Ismajaki.com');
  D.body.append(C);
  st.textContent = `#nxPase{background:rgba(8,10,16,.95);z-index:47;color:#fff;font-family:"Barlow Condensed","Arial Narrow",sans-serif}
#nxPase .in{position:absolute;inset:calc(max(12px,env(safe-area-inset-top)) + clamp(54px,7vw,74px)) max(16px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));overflow-y:auto;display:flex;flex-direction:column;gap:14px}
#nxPase .top{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
#nxPase .box{background:#161923;border:1px solid #ffffff1c;border-radius:10px;padding:12px 14px}
#nxPase .box h3{margin:0 0 6px;font:400 22px/1 Anton,Impact,sans-serif;color:#ffd23f;letter-spacing:.03em}
#nxPase .box p{margin:0;color:#cfd4dc;font-size:16px}
#nxPase .bar{height:9px;border-radius:5px;background:#090b10;overflow:hidden;margin:8px 0 4px}
#nxPase .bar u{display:block;height:100%;background:linear-gradient(90deg,#ff2bd0,#ffd23f);transform-origin:0 0}
#nxPase .track{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 10px;scrollbar-width:thin;scrollbar-color:#ffd23f66 transparent}
#nxPase .card{flex:0 0 164px;background:#181c28;border:2px solid #ffffff22;border-radius:10px;padding:10px;display:flex;flex-direction:column;justify-content:space-between;gap:6px}
#nxPase .card.ok{border-color:#ffd23f;background:linear-gradient(180deg,#262038,#161924)}
#nxPase .card.ya{border-color:#26a866;opacity:.82}
#nxPase .card small{color:#ffd23f;font-weight:700;font-size:14px;text-transform:uppercase}
#nxPase .card b{font:400 20px/1.08 Anton,Impact,sans-serif;color:#fff}
#nxPase .card span{font-size:14px;color:#c2c7d1;line-height:1.2}
#nxPase .card button,#nxPase .btn{min-height:38px;border:0;border-radius:7px;background:#ffd23f;color:#171307;font:700 16px/1 "Barlow Condensed",sans-serif;padding:0 12px;cursor:pointer}
#nxPase .card button:disabled{background:#2d323d;color:#9aa1ad;cursor:default}
#nxPase .mis{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px}
#nxPase .mi{background:#151822;border:1px solid #ffffff16;border-radius:8px;padding:8px 11px;display:flex;justify-content:space-between;align-items:center;gap:8px}
#nxPase .mi b{display:block;font-size:16px}#nxPase .mi small{color:#9fe0b4;font-size:14px}`;
  D.head.append(st);

  let on = false;
  const est = () => sanaPase(prog.nx());

  function sumaXp(cuanto, motivo = '') {
    const { p, clan } = est();
    const nvAntes = nivelPase(p.xp);
    const multClan = clan ? 1 + nivelClan(clan.xp) * .04 : 1;
    const real = Math.max(1, Math.round(cuanto * multClan));
    p.xp += real;
    if (clan) {
      const ncAntes = nivelClan(clan.xp);
      clan.xp += Math.round(real * .6);
      const ncDesp = nivelClan(clan.xp);
      if (ncDesp > ncAntes) {
        const div = ncDesp * 1500;
        clan.fondos += div;
        g.S.money += div;
        g.updMoney();
        g.banner(`PEÑA [${clan.tag}] NIVEL ${ncDesp}`, `Dividendo de peña: +${euros(div)}`, 4);
      }
    }
    const nvDesp = nivelPase(p.xp);
    if (nvDesp > nvAntes) {
      const rec = RECOMPENSAS_PASE[nvDesp - 1];
      g.uiSnd('success');
      g.banner(`PASE NIVEL ${nvDesp}`, `${rec?.titulo ?? 'Recompensa'} lista para reclamar en el móvil`, 4.2);
    }
    g.save();
    return { real, nv: nvDesp, motivo };
  }

  function apunta(clave, cantidad = 1) {
    const { p } = est();
    const m = MISIONES_SEMANA.find((q) => q[0] === clave);
    if (!m) return;
    const antes = p.sem.h[clave] ?? 0;
    if (antes >= m[2]) return;
    p.sem.h[clave] = Math.min(m[2], antes + cantidad);
    if (p.sem.h[clave] >= m[2]) {
      g.hint(`Misión semanal completada: ${m[1]} (+${m[3]} XP Pase)`, 4);
      sumaXp(m[3], 'misión semanal');
    }
  }

  function registraPartida({ gano = false, puesto = 0, cuantos = 1, conAmigos = false, fichas = 0, expr = false } = {}) {
    const { c } = est();
    const rAntes = rangoDe(c.elo);
    c.elo = calculaElo(c.elo, { gano, puesto, cuantos, conAmigos, expr });
    c.jugadas++;
    if (gano) c.victorias++;
    if (c.elo > c.mejorElo) c.mejorElo = c.elo;
    const rDesp = rangoDe(c.elo);
    if (rDesp.id !== rAntes.id && c.elo > rAntes.min) {
      g.banner(`¡SUBES A ${rDesp.n.toUpperCase()}!`, `Elo competitivo: ${c.elo}`, 4.2);
      g.uiSnd('success');
    }
    apunta('partidas', 1);
    if (gano || (cuantos > 1 && puesto <= 1)) apunta('victorias', 1);
    if (fichas > 0) apunta('fichas', fichas);
    sumaXp((gano ? 95 : 55) + (conAmigos ? 45 : 0) + (expr ? 25 : 0), 'partida');
    return { elo: c.elo, rango: rDesp };
  }

  function cobra(nv) {
    const nx = prog.nx(), { p } = est();
    if (nv < 1 || nv > MAX_NIVEL || nv > nivelPase(p.xp) || p.cobrados.includes(nv)) return false;
    const r = RECOMPENSAS_PASE[nv - 1];
    p.cobrados.push(nv);
    if (r.euros) { g.S.money += r.euros; g.updMoney(); }
    if (r.fichas) nx.coop.pts += r.fichas;
    if (r.tipo === 'skin' || r.tipo === 'leyenda') { if (!nx.coop.skins.includes(r.id)) nx.coop.skins.push(r.id); }
    if (r.tipo === 'funda') nx.movil.funda = r.id;
    if (r.tipo === 'fondo') nx.movil.fondo = r.id;
    if (r.tipo === 'reforma') { const ca = nx.casa ??= { estilo: 'neon', ref: {} }; (ca.ref ??= {})[r.id] = 1; }
    g.save();
    g.uiSnd('success');
    g.banner('RECOMPENSA RECLAMADA', r.titulo, 3);
    window.__next?.movil?.viste?.();
    return true;
  }

  function cobraTodo() {
    const { p } = est(), nv = nivelPase(p.xp);
    let n = 0;
    for (let i = 1; i <= nv; i++) if (cobra(i)) n++;
    if (n && on) pinta();
    return n;
  }

  function uneClan({ tag, nombre, color }) {
    const nx = prog.nx(), t = limpiaTag(tag);
    if (t.length < 2) return false;
    const nom = limpiaNombreClan(nombre) || `Peña ${t}`;
    const col = /^#[0-9a-f]{6}$/i.test(color ?? '') ? color : '#ffd23f';
    nx.clan = { tag: t, nombre: nom, color: col, xp: nx.clan?.tag === t ? nx.clan.xp : 0, fondos: nx.clan?.tag === t ? nx.clan.fondos : 0 };
    g.save();
    g.uiSnd('success');
    g.banner(`PEÑA [${t}]`, nom, 3);
    return true;
  }

  function salClan() {
    delete prog.nx().clan;
    g.save();
    g.hint('Has salido de la peña', 2.4);
  }

  const pendientes = () => {
    const { p } = est(), nv = nivelPase(p.xp);
    let k = 0;
    for (let i = 1; i <= nv; i++) if (!p.cobrados.includes(i)) k++;
    return k;
  };

  function cierra() { on = false; C.classList.remove('on'); }
  function pinta() {
    const { p, c, clan } = est(), nv = nivelPase(p.xp), r = rangoDe(c.elo), pend = pendientes();
    const frac = nv >= MAX_NIVEL ? 1 : (p.xp % XP_NIVEL) / XP_NIVEL;
    const falta = nv >= MAX_NIVEL ? 0 : XP_NIVEL - (p.xp % XP_NIVEL);
    C.innerHTML = `<header><h2>${TEMPORADA}</h2><button class="x" aria-label="Cerrar">✕</button></header><div class="in"></div>`;
    C.querySelector('.x').onclick = cierra;
    const inc = C.querySelector('.in');
    const top = D.createElement('div'); top.className = 'top';
    const b1 = D.createElement('div'); b1.className = 'box';
    b1.innerHTML = '<h3></h3><div class="bar"><u></u></div><p></p>';
    b1.querySelector('h3').textContent = `Nivel ${nv} / ${MAX_NIVEL}`;
    b1.querySelector('u').style.transform = `scaleX(${frac})`;
    b1.querySelector('p').textContent = nv >= MAX_NIVEL ? '¡Pase completado al 100 %!' : `Faltan ${falta} XP para el nivel ${nv + 1}`;
    if (pend > 0) {
      const bt = D.createElement('button'); bt.className = 'btn'; bt.style.marginTop = '8px';
      bt.textContent = `Reclamar todo (${pend})`;
      bt.onclick = () => cobraTodo();
      b1.append(bt);
    }
    const b2 = D.createElement('div'); b2.className = 'box';
    b2.innerHTML = '<h3></h3><p></p>';
    b2.querySelector('h3').textContent = `Rango: ${r.n}`;
    b2.querySelector('h3').style.color = r.col;
    b2.querySelector('p').textContent = `Elo ${c.elo} · ${c.victorias} victorias en ${c.jugadas} partidas${clan ? ` · Peña [${clan.tag}] Nv ${nivelClan(clan.xp)}` : ''}`;
    top.append(b1, b2);
    inc.append(top);

    const hMis = D.createElement('h3'); hMis.style.margin = '0'; hMis.style.color = '#ffd23f'; hMis.textContent = 'Misiones semanales (valen solo o con amigos)';
    const mis = D.createElement('div'); mis.className = 'mis';
    for (const [k, txt, meta, xp] of MISIONES_SEMANA) {
      const h = Math.min(meta, p.sem.h[k] ?? 0), d = D.createElement('div'); d.className = 'mi';
      d.innerHTML = '<div><b></b><small></small></div>';
      d.querySelector('b').textContent = txt;
      d.querySelector('small').textContent = h >= meta ? '¡Completada!' : `${h} / ${meta} · +${xp} XP`;
      mis.append(d);
    }
    inc.append(hMis, mis);

    const track = D.createElement('div'); track.className = 'track';
    for (const rec of RECOMPENSAS_PASE) {
      const ya = p.cobrados.includes(rec.nv), listo = rec.nv <= nv;
      const card = D.createElement('div');
      card.className = `card${ya ? ' ya' : listo ? ' ok' : ''}`;
      card.innerHTML = '<small></small><b></b><span></span><button type="button"></button>';
      card.querySelector('small').textContent = `Nivel ${rec.nv}`;
      card.querySelector('b').textContent = rec.titulo;
      card.querySelector('span').textContent = rec.desc;
      const bt = card.querySelector('button');
      bt.textContent = ya ? 'Reclamada' : listo ? 'Reclamar' : `Nivel ${rec.nv}`;
      bt.disabled = ya || !listo;
      bt.onclick = () => { if (cobra(rec.nv)) pinta(); };
      track.append(card);
    }
    inc.append(track);
  }
  function abre() {
    if (g.cine || g.S.over > 0) return;
    D.exitPointerLock?.();
    on = true;
    pinta();
    C.classList.add('on');
  }
  addEventListener('keydown', (e) => { if (on && e.code === 'Escape') { e.stopImmediatePropagation(); cierra(); } }, true);

  return {
    abre, cierra, sumaXp, apunta, registraPartida, cobra, cobraTodo, uneClan, salClan, pendientes, est,
    get on() { return on; },
    get nivel() { return nivelPase(est().p.xp); },
    get rango() { return rangoDe(est().c.elo); },
    get clan() { return est().clan; },
    get tag() { const cl = est().clan; return cl ? `[${cl.tag}] ` : ''; },
    tieneRecompensa: (tipo, id) => {
      const { p } = est(), nv = nivelPase(p.xp);
      return RECOMPENSAS_PASE.some((r) => r.tipo === tipo && r.id === id && r.nv <= nv);
    },
  };
}
