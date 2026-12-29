// Las fincas de la sala: cada uno enseña la suya, los demás pueden ir a verla, colarse y sabotearla. El dueño pone seguridad; si tiene
// cámaras le salta el aviso con el juego abierto y elige: ir a defenderla o mandar gente. La partida de cada uno no la toca nadie más
// que él: el intruso solo deja un aviso en la sala, y es el juego del dueño el que apunta los daños.
import { CASAS, COSAS, CULTIVOS, PARCELAS, limpia, valor } from './obra.js';
export const SEGURIDAD = [['Sin seguridad', 0], ['Cámaras con aviso al móvil', 900], ['Cámaras y dos guardas', 2600], ['Cámaras, alarma y cuatro guardas', 6000]], SICARIOS = 800, ROMPE = 5, MAXROTOS = 3;
const orden = Object.keys(COSAS), cult = Object.keys(CULTIVOS), dec = (v) => Math.round(v * 10);
/** La finca en un texto corto: casa.suelo|cosa,x,z,giro,cultivo,crecido;… (x y z en decímetros). */
export const empaqueta = (f, hora = 0) => `${f.casa}.${f.suelo}|` + f.cosas.slice(0, 160).map((c) => [orden.indexOf(c.t), dec(c.x), dec(c.z), c.r || 0, ...(c.p ? [cult.indexOf(c.p), Math.max(0, Math.round(hora - c.h))] : [])].join()).join(';');
/** Al revés. Lo que llega de fuera no es de fiar: pasa por la misma limpieza que una partida guardada. */
export function desempaqueta(t, hora = 0) {
  if (typeof t !== 'string' || t.length > 6000 || !/^\d\.\d\|[\d,;-]*$/.test(t)) return null; const [a, b] = t.split('|'), [casa, suelo] = a.split('.');
  return limpia({ casa, suelo, cosas: b ? b.split(';').map((q) => { const [i, x, z, r, p, h] = q.split(',').map(Number); return { t: orden[i], x: x / 10, z: z / 10, r, ...(p >= 0 && cult[p] ? { p: cult[p], h: Math.max(0, hora - (h || 0)) } : {}) }; }) : [] });
}
/** Lo que protege falta según lo que hay dentro: una plantación pide más que una casita. */
export const recomienda = (f) => f.cosas.some((c) => c.p === 'maria') ? 3 : f.casa >= 3 || f.cosas.length > 25 ? 2 : f.casa || f.cosas.length > 4 ? 1 : 0;
/** Lo que paga el dueño por arreglar un destrozo y lo que se lleva el que lo hace. */
export const destrozo = (t) => { const n = COSAS[t]?.[1] ?? 0; return { arreglo: Math.min(900, Math.round(n * .25 / 10) * 10), botin: Math.min(500, Math.round(n * .12 / 10) * 10) }; };

export function creaVecinos(g, op, { finca, salas, prog, arsenal }) {
  const S = g.S, p = g.player, euros = (n) => Math.round(n).toLocaleString('es-ES') + ' €', dentroSala = () => salas.estado === 'dentro', hora = () => (S.dayN || 0) * 24 + g.hora, nx = () => prog.nx().vecinos ??= { s: 0, visto: 0 };
  let sub = '', tSub = 0, t = 0, V = null, obj = null, faena = 0, aviso = null, guardas = [], sicarios = [], err = false; const vistos = {}, danos = {};
  /** La que se enseña: la que más vale. */
  function mia() { const F = prog.nx().fincas; let b = null, m = -1; for (const q of PARCELAS) { const f = F[q.id]; if (f && valor(q, f) > m) { m = valor(q, f); b = q; } } return b && { p: b, f: F[b.id] }; }
  async function publica() { const m = mia(); if (!m || err) return; const d = empaqueta(m.f, hora()), k = m.p.id + d + nx().s; if (k === sub || d.length > 6000) return; sub = k; try { await salas.senal('/f/' + salas.yo, 'PUT', { i: m.p.id, d, s: nx().s, t: { '.sv': 'timestamp' } }); } catch (e) { sub = ''; if (e.status === 401 || e.status === 403) err = true; } }
  const lista = () => { const F = salas.fincas ?? {}; return salas.gente.filter((q) => !q.yo && F[q.id]).map((q) => { const v = F[q.id], P = PARCELAS.find((o) => o.id === v.i), f = P && desempaqueta(v.d, hora()); return f ? { id: q.id, n: q.n, p: P, f, s: Math.max(0, Math.min(3, v.s | 0)) } : null; }).filter(Boolean); };
  function visita(id) { const q = lista().find((o) => o.id === id); if (!q) return false; sal(); V = { ...q, rotos: 0, entro: false, prisa: 0 }; finca.presta(q.p.id, q.f, q.n); finca.ve(q.p); g.banner(`FINCA DE ${q.n.toUpperCase()}`, `${CASAS[q.f.casa].n} · ${q.f.cosas.length} cosas. Marcada en el mapa`, 3.2); return true; }
  function sal() { if (!V) return; if (V.entro) manda('f', 0); finca.presta(V.p.id, null); g.clearEvtFoes(guardas); g.clearEvtFoes(sicarios); V = null; obj = null; faena = 0; }
  const manda = (k, n) => salas.senal(`/r/${V.id}/${salas.yo}`, 'PUT', { k, n, t: { '.sv': 'timestamp' } }).catch(() => { });
  // ---------- colarse ----------
  function mira() { obj = null; if (!V?.entro || V.rotos >= MAXROTOS || p.car) return; let m = 3.2; V.f.cosas.forEach((c, i) => { if (V.hecho?.[i] || !destrozo(c.t).botin && !c.p) return; const [x, z] = finca.alMundo(V.p, c.x, c.z), d = Math.hypot(x - p.x, z - p.z); if (d < m) { m = d; obj = { i, c, x, z }; } }); }
  function rompe() { if (!obj || faena) return; faena = ROMPE; V.obj = obj; p.g.userData.accion = { n: 'Agachado', bucle: true, v: .8 }; g.hint(`Saboteando ${COSAS[obj.c.t][0].toLowerCase()}… no te muevas`, ROMPE); }
  function roto() { const { i, c } = V.obj, b = destrozo(c.t).botin; (V.hecho ??= {})[i] = 1; V.rotos++; manda('r', i); S.money += b; g.updMoney(); g.uiSnd('crash'); g.banner('SABOTAJE', `${COSAS[c.t][0]}${b ? ` · te llevas ${euros(b)}` : ''} · ${V.rotos} de ${MAXROTOS}`, 2.6); V.f.cosas[i].t === 'bancal' ? delete V.f.cosas[i].p : V.f.cosas.splice(i, 1, { ...c, t: 'cajasrotas' }); V.f.cosas = V.f.cosas.filter((q) => COSAS[q.t]); V.hecho = null; finca.pueblaCosas(V.p.id); if (V.s === 3) g.setWanted(Math.max(S.wanted, 2)); g.save(); }
  g.DOORS.push({ get x() { return obj && !faena ? obj.x : 1e6; }, get z() { return obj ? obj.z : 1e6; }, r: 2.4, get label() { return `Sabotear: ${obj ? COSAS[obj.c.t][0].toLowerCase() : ''}`; }, short: 'SABOTEAR', act: rompe });
  function entra() { V.entro = true; manda('e', 0); const n = [0, 0, 2, 4][V.s]; if (V.s) g.banner('TE HAN GRABADO', `${V.n} tiene cámaras`, 2.6); else g.hint('No hay cámaras. Nadie se ha enterado', 2.6); if (n) { const [x, z] = finca.alMundo(V.p, 0, 2); guardas = g.spawnFoes(x, z, n, 'Guarda de ' + V.n, null, 4); if (V.s === 3) arsenal.arma(guardas.slice(0, 1), .3); } }
  // ---------- el dueño ----------
  function alarma(id, q) {
    const n = salas.gente.find((o) => o.id === id)?.n ?? 'Alguien', m = mia(); if (!m) return; const cam = nx().s > 0;
    if (q.k === 'e' && cam) { aviso = { id, n, p: m.p }; g.uiSnd('notif'); g.banner('CÁMARA: HAY ALGUIEN EN TU FINCA', `${n} se ha colado en ${m.p.n}. Móvil → Amigos`, 5); salas.gente.length && g.openDialog && !S.mission && !p.car && !S.inside && pregunta(); }
    if (q.k === 'r') { const w = danos[id] ??= { n: 0, t: 0 }, ya = salas.ahora(); if (ya - w.t > 9e5) { w.n = 0; w.t = ya; } if (++w.n > MAXROTOS) return; /* más de eso no lo hace el juego: sería trampa */ const c = m.f.cosas[q.n | 0]; if (!c) return; const d = destrozo(c.t), v = Math.min(d.arreglo, S.money); S.money -= v; if (c.p) { delete c.p; delete c.h; finca.pueblaCosas(m.p.id); } g.updMoney(); g.save(); g.banner('TE HAN SABOTEADO', `${n}: ${COSAS[c.t][0].toLowerCase()}${v ? ` · arreglarlo, ${euros(v)}` : ''}${cam ? '' : ' · con cámaras te habrías enterado antes'}`, 4.5); }
    if (q.k === 'f' && aviso?.id === id) { aviso = null; g.hint(`${n} se ha ido de tu finca`, 2.6); }
  }
  function pregunta() { const a = aviso; if (!a) return; g.openDialog({ name: 'Cámara de ' + a.p.n, text: `${a.n} está dentro de tu finca.`, opts: [['Ir a defenderla', () => { g.closeDlg(); finca.ve(a.p); }], [`Mandar a los tuyos · ${euros(SICARIOS)}`, () => { g.closeDlg(); envia(); }], ['Que mire lo que quiera', () => g.closeDlg()]] }); }
  async function envia() { const a = aviso; if (!a) return false; if (S.money < SICARIOS) { g.hint(`Hacen falta ${euros(SICARIOS)}`, 2.2); return false; } try { await salas.senal(`/d/${salas.yo}/${a.id}`, 'PUT', { t: { '.sv': 'timestamp' } }); } catch { g.hint('No ha llegado el aviso. Prueba otra vez', 2.2); return false; } S.money -= SICARIOS; g.updMoney(); g.hint('Van para allá', 2.2); g.save(); return true; }
  function protege(s) { const q = SEGURIDAD[s], a = SEGURIDAD[nx().s]; if (!q || s <= nx().s) return false; const n = q[1] - a[1]; if (S.money < n) { g.hint(`Hacen falta ${euros(n)}`, 2.2); return false; } S.money -= n; nx().s = s; g.updMoney(); g.uiSnd('success'); g.save(); return true; }

  return {
    lista, visita, sal, protege, pregunta, envia, mia, recomienda, SEGURIDAD, get nivel() { return nx().s; }, get aviso() { return aviso; }, get en() { return V; }, get guardas() { return guardas.length + sicarios.length; }, rompe, get obj() { return obj; }, get error() { return err; },
    antes(dt) {
      if (!(dt > 0)) return; if (faena) { if (!V || Math.hypot(p.vx || 0, p.vz || 0) > .6 || S.over > 0 || p.car) { faena = 0; if (p.g.userData.accion?.n === 'Agachado') p.g.userData.accion = null; g.hint('Sabotaje a medias', 1.6); } else if ((faena -= dt) <= 0) { faena = 0; p.g.userData.accion = null; roto(); } }
      if ((t -= dt) > 0) return; t = .4; if (!dentroSala()) { if (V) sal(); aviso = null; sub = ''; err = false; return; } if ((tSub -= .4) <= 0) { tSub = 8; publica(); }
      const a = salas.ahora(), R = salas.robos?.[salas.yo]; if (R) for (const id in R) { const q = R[id]; if (!q?.t || q.t <= Math.max(vistos[id] ?? 0, nx().visto || 0)) continue; vistos[id] = q.t; if (a - q.t < 864e5) alarma(id, q); } for (const id in vistos) if (vistos[id] > (nx().visto || 0) && a - vistos[id] > 5000) nx().visto = vistos[id];
      if (!V) return; const [x, z] = finca.aLocal(V.p, p.x, p.z), en = Math.abs(x) < V.p.w / 2 && Math.abs(z) < V.p.d / 2; if (en && !V.entro && !p.car?.aire) entra(); if (V.entro && Math.hypot(x, z) > 170 || S.over > 0 && V.entro) { g.hint('Te has ido de la finca', 2); return sal(); } mira();
      const d = salas.defensas?.[V.id]?.[salas.yo]; if (d?.t && d.t !== V.def && a - d.t < 60000 && V.entro) { V.def = d.t; g.banner('VIENEN A POR TI', `${V.n} ha mandado a los suyos`, 3); const n = g.spawnFoes(p.x + 12, p.z + 9, 4, 'Gente de ' + V.n, null, 3); arsenal.arma(n.slice(0, 1), .3); sicarios.push(...n); }
    },
  };
}
