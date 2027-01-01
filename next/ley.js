// La ley y la fama. Un delito solo existe si alguien lo ve o lo oye: un vecino tarda unos segundos en llamar, y el aviso lleva a los guardias
// al sitio, no a ti. Cada zona del pueblo recuerda lo que ha pasado y pone más o menos patrullas. Lo que haces delante de la gente
// te da buena o mala fama, y se queda. Todo en S.nx.ley.
const R = Math.random, lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** [clave, nombre, x, z, radio]. Fuera de todas, es monte: allí nadie llama por un tiro. */
export const ZONAS = [
  ['centro', 'el centro', -50, 125, 270], ['castillo', 'el Castillo', -250, -60, 230], ['toros', 'la Plaza de Toros', -430, 190, 230], ['estacion', 'la Estación', 100, -300, 260], ['deportes', 'el Polideportivo', -270, -390, 210], ['olivar', 'El Barrio', 150, 330, 230],
  ['rosario', 'el Rosario', 520, -100, 240], ['carrefour', 'el Carrefour', 560, 400, 260], ['garnacha', 'La Garnacha', 480, -425, 160], ['ies', 'el instituto', -570, -10, 230], ['poligono', 'el polígono', -860, 330, 270], ['cubil', 'las naves', -1170, 450, 170], ['tours', 'San Martín de Tours', -600, -480, 200], ['pelayos', 'Pelayos', 5330, 290, 600], ['muro', 'el pantano', 6640, -780, 260], ['costa', 'Costa de Madrid', 811, -4158, 320],
];
export function zonaDe(x, z) { let b = null, m = 1; for (const q of ZONAS) { const d = Math.hypot(x - q[2], z - q[3]) / q[4]; if (d < m) { m = d; b = q; } } return b; }
/** Hasta dónde llega: un golpe se ve de cerca; un tiro se oye, y más de noche; una explosión se oye en media villa. */
export const alcance = (tiro, n, noche) => n >= 3 ? 420 : tiro ? (noche ? 190 : 130) : n >= 2 ? 60 : 24;
/** Lo que se dice de ti según tu fama, de −100 a 100. */
export const fama = (a) => a <= -60 ? 'Te temen' : a <= -20 ? 'Mala fama' : a < 20 ? 'Uno más' : a < 60 ? 'Buena gente' : 'Te quieren';
/** Lo que aguantan buscándote sin verte, en segundos por estrella. */
export const aguanta = (w) => [0, 14, 22, 30, 38, 46][w] ?? 14;
/** Patrullas en coche detrás de ti. */
export const unidades = (w, movil) => (movil ? [0, 1, 2, 3, 4, 4] : [0, 1, 2, 4, 5, 6])[w] ?? 0;
/** Patrullas a pie que tocan en una zona: más si está caliente o es de noche; el centro siempre tiene alguna. */
export const ronda = (calor, zona, noche) => !zona ? 0 : Math.min(3, (zona === 'centro' || noche && /toros|castillo/.test(zona) ? 1 : 0) + (calor > 15 ? 1 : 0) + (calor > 50 ? 1 : 0));
const BIEN = { 'rincón a salvo': 2, ampliación: 2, 'barrio defendido': 5, 'zona limpia': 6, 'vecinos a salvo': 6, reparto: 2, reconstruir: 4, quedada: 1, 'coche recuperado': 1 }, MAL = { golpe: -5, saqueo: -4, desguace: -1 };
export const TRATO = { reparto: 2, paquete: 2, taxi: 2, verbena: 3, fugitivo: 5, persecucion: 5, rescate: 4, deuda: -4, encargo: -4, banda: -5, cebo: -4 };
export function sana(q) { const r = { a: lim(+q?.a || 0, -100, 100), ant: Math.max(0, Math.floor(+q?.ant || 0)), z: {}, L: [] }; for (const [k] of ZONAS) { const v = +q?.z?.[k]; if (v > 0) r.z[k] = Math.min(100, v); } if (Array.isArray(q?.L)) for (const o of q.L.slice(-8)) if (typeof o?.q === 'string' && typeof o.s === 'string') r.L.push({ q: o.q.slice(0, 40), s: o.s.slice(0, 40), d: +o.d || 0 }); return r; }

export function creaLey(g, op, { prog }) {
  const S = g.S, p = g.player, movil = op.recorta, rondas = []; let ref = null, E = sana(), cd = 0, llama = null, tR = 2, tC = 0, balas = S.ammo, tTiro = -9, reloj = 0, monte = 0, dia = null, fam = null, sube = -99;
  const est = () => { const n = prog.nx(); if (n.ley !== ref || !ref) ref = E = n.ley = sana(n.ley); return E; }, noche = () => g.hora > 21.5 || g.hora < 7, cerca = (o, r) => Math.hypot(o.x - p.x, o.z - p.z) < r;
  const apunta = (que, z) => { est().L.push({ q: que, s: z?.[1] ?? 'el monte', d: S.dayN || 0 }); if (E.L.length > 8) E.L.shift(); };
  function mueve(n) { const a = fama(est().a); E.a = lim(E.a + n, -100, 100); const b = fama(E.a); if (a !== b && fam !== b) { fam = b; g.hint(`En el pueblo ya se comenta: ${{ 'Te temen': 'te tienen miedo', 'Mala fama': 'tienes mala fama', 'Uno más': 'vuelves a ser uno más', 'Buena gente': 'eres buena gente', 'Te quieren': 'te quieren' }[b]}`, 3.4); } }
  const ve = () => { for (const c of g.cars) if (c.police && !c.burnt && c !== p.car && c.mode !== 'parked' && cerca(c, 60)) return true; for (const b of g.brawlers) if (b.cop && b.st !== 'down' && !b.room && cerca(b, 45)) return true; return false; };
  function estrellas(n, severo) { if (!severo && (S.chap || 0) < 6 && (S.mission?.steps?.[S.step]?.gang || S.mission?.steps?.[S.step]?.wanted)) return; /* las primeras peleas y huidas de la historia son contra ellos, no contra medio pueblo */ const t = reloj; if (S.wanted > 0) { if (t - sube < 9) return; n = 1; } const tope = S.wanted >= 3 && !severo ? 3 : S.wanted >= 4 ? 5 : 4, w = Math.min(tope, S.wanted + n); if (w > S.wanted) { sube = t; g.setWanted(w); } }
  /** Alguien que lo haya visto y pueda llamar. */
  function testigo(r) { let b = null, m = r; for (const o of g.peds) { if (o.st === 'down' || o.llama) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d > 3 && d < m && d > (b ? 0 : 2)) { m = d; b = o; } } return b; }
  /** Todo delito del juego pasa por aquí. */
  function delito(n, severo) {
    if (S.inside || !(n > 0)) return; est(); const tiro = reloj - tTiro < .5, z = zonaDe(p.x, p.z), nn = noche(), que = n >= 3 ? 'explosiones' : tiro ? 'tiros' : p.car ? 'un atropello' : 'una pelea';
    if (severo || ve()) { if (z) E.z[z[0]] = Math.min(100, (E.z[z[0]] || 0) + 6 * n); if (S.wanted === 0) { mueve(-2 * n); apunta(que, z); } return estrellas(n, severo); }
    if (llama || cd > 0) return; const q = testigo(alcance(tiro, n, nn)), casa = !q && z && (tiro || n >= 3) && !!g.nearSeg(p.x, p.z, 45, (s) => s.drive && !!s.name);
    if (!q && !casa) { if (!z && tiro && reloj - monte > 240) { monte = reloj; g.hint('Aquí en el monte no te oye nadie', 2.4); } return; }
    llama = { t: q ? 6 + R() * 5 : 10 + R() * 6, x: p.x, z: p.z, n, q, zona: z, que }; if (q) { q.llama = true; q.miedo = 0; q.mira = 16; q.g.userData.accion = { n: 'Telefono', bucle: true, t: 0, v: 1, mira: 1 }; } g.hint(q ? 'Un vecino está llamando a la Guardia Civil' : 'Alguien ha llamado desde una ventana. Muévete', 2.8);
  }
  function aviso() { // ha llamado: van al sitio, no a ti
    const l = llama; llama = null; cd = 14; if (l.q) { l.q.llama = false; l.q.mira = 0; if (l.q.st === 'down') return g.hint('No ha llegado a terminar la llamada', 2.2); } const d = Math.hypot(l.x - p.x, l.z - p.z); apunta(l.que, l.zona); mueve(-2 * l.n); if (l.zona) E.z[l.zona[0]] = Math.min(100, (E.z[l.zona[0]] || 0) + 10 * l.n); g.save();
    if (S.inside || d > 95) return g.hint(`Aviso en ${l.zona?.[1] ?? 'el monte'}. Tú ya no estabas allí`, 3); estrellas(Math.min(2, l.n)); g.uiSnd('notif');
  }
  /** Patrullas a pie: de dos en dos, por la zona en la que estás. */
  function patrulla() {
    for (let i = rondas.length - 1; i >= 0; i--) { const b = rondas[i]; if (!g.brawlers.includes(b) || !cerca(b, 190) && b.st !== 'fight') { const j = g.brawlers.indexOf(b); if (j >= 0) g.brawlers.splice(j, 1); g.scene.remove(b.g); rondas.splice(i, 1); } else if (S.wanted === 0 && b.st === 'fight') b.st = 'patrol'; }
    if (S.inside || S.mission || window.__next?.batalla?.on) return; const z = zonaDe(p.x, p.z), n = Math.min(movil ? 1 : 2, ronda(z ? E.z[z[0]] || 0 : 0, z?.[0], noche())); if (rondas.length >= n * 2) return;
    for (let i = 0; i < 12; i++) { const a = R() * 6.283, d = 60 + R() * 60, q = g.nearSeg(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d, 30, (s) => !!s.name); if (!q || q.s.type === 'trunk') continue; const s = q.s, o = s.w / 2 + .6, x = s.ax + s.dx * q.t - s.dz * o, zz = s.az + s.dz * q.t + s.dx * o; if (cerca({ x, z: zz }, 45) || zonaDe(x, zz)?.[0] !== z[0] || g.blds?.some((b) => Math.abs(b.x - x) < b.hw + b.hd && Math.abs(b.z - zz) < b.hw + b.hd && Math.hypot(b.x - x, b.z - zz) < Math.min(b.hw, b.hd) + .5)) continue;
      for (const k of [0, 1]) { const b = g.newCop(x + s.dx * k * 1.3, zz + s.dz * k * 1.3, R() < .5); b.st = 'patrol'; b.evt = true; b.ronda = 1; rondas.push(b); } return; }
  }
  return {
    delito, mueve, zonaDe, aguanta, get est() { return est(); }, get rondas() { return rondas; }, get llamada() { return llama; }, get reloj() { return reloj; },
    unidades: (w) => unidades(w, movil), /** Coches patrulla dando vueltas cuando no buscan a nadie. */ get pasean() { const z = zonaDe(p.x, p.z), c = z ? est().z[z[0]] || 0 : 0; return z ? (c > 30 ? 1 : 0) + (E.a < -50 ? 1 : 0) : 0; },
    /** Un motivo de experiencia también cuenta para la fama. */ hace(por) { const n = BIEN[por] ?? MAL[por]; if (n) mueve(n); }, trato(k) { if (TRATO[k]) mueve(TRATO[k]); },
    detenido() { est().ant++; E.a = lim(E.a + 4, -100, 100); const z = zonaDe(p.x, p.z); if (z) E.z[z[0]] = (E.z[z[0]] || 0) * .4; g.save(); },
    /** Lo último que ha pasado, para que la gente lo comente. */ rumor() { const L = est().L, o = L[L.length - 1 - (R() * Math.min(3, L.length) | 0)]; if (!o) return ''; const h = (S.dayN || 0) - o.d; return `${h < 1 ? 'Hoy' : h < 2 ? 'Ayer' : 'El otro día'} hubo ${o.q} por ${o.s}.`; },
    resumen() { est(); return { fama: fama(E.a), a: E.a, ant: E.ant, zonas: ZONAS.filter(([k]) => E.z[k] > 5).map(([k, n]) => [n, E.z[k]]).sort((a, b) => b[1] - a[1]), L: [...E.L].reverse() }; },
    antes(dt) {
      if (!(dt > 0) || g.running === false) return; reloj += dt; cd -= dt; if (S.ammo < balas) tTiro = reloj; balas = S.ammo;
      if (llama) { const q = llama.q; if (q && (q.st === 'down' || !g.peds.includes(q))) { q.llama = false; llama = null; cd = 4; g.hint('La llamada se ha cortado', 2); } else if ((llama.t -= dt) <= 0) aviso(); else if (q) q.mira = Math.max(q.mira, 1); }
      if ((tR -= dt) <= 0) { tR = 2.5; patrulla(); }
      if ((tC -= dt) <= 0) { tC = 5; est(); for (const k in E.z) if ((E.z[k] -= .12) <= 0) delete E.z[k]; if (dia !== S.dayN) { if (dia !== null) { for (const k in E.z) E.z[k] *= .6; if (E.a < 0) E.a = Math.min(0, E.a + 1); } dia = S.dayN; } }
    },
  };
}
