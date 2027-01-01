// Las bases en una sala de amigos. Cada uno publica las suyas; los demás las ven, las asaltan o, si son de la misma peña, las comparten.
// Nadie escribe en lo de otro: quien ataca deja apuntado lo que ha roto y lo que se lleva, y es el juego del dueño el que lo aplica, con
// topes. Así un mensaje falso no puede vaciar una base ni crear material de la nada. Reglas en nube/database.rules.json (nodos b y g).
import { MATS, botin, desempaqueta, empaqueta, hueco, leeAlmacen, leeDanos, mete, pegaDanos, suma, vidaDe } from './fortin.js';
const T10 = 600000, VEN = 48 * 3600000, lista = (a) => MATS.map((k) => Math.round(a[k] || 0)).join();
const TAG = /^[A-Z0-9Ñ]{2,4}$/;
/** Lo que ha hecho uno contra otro desde que se publicó la versión v: { v, d: daños, s: robado, i: peña que invita }. */
export const nuevos = (antes, D) => { const R = new Map(); for (const [i, n] of D) { const q = n - (antes.get(i) || 0); if (q > 0) R.set(i, q); } return R; };
/** Número de versión de lo publicado: los golpes y robos se apuntan contra una versión concreta, con la vida y el material que tenía. */
export const huella = (k) => [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 1e9;
/** Copia del orden de bases y piezas al publicar: si luego cambian, un golpe que venía de camino sigue dando en la pieza que era. */
export const indice = (B) => B.map((b) => ({ b, L: [...b.L] }));
export function pieza(I, i) { for (const { b, L } of I) { if (i < L.length) return [b, L[i]]; i -= L.length; } return null; }
/** El índice de algo publicado en otra sesión, buscando cada pieza por su sitio. */
export function casa(d, B) { return desempaqueta(d).map((q) => { const b = B.find((o) => Math.hypot(o.x - q.x, o.z - q.z) < 1), H = new Map((b?.L ?? []).map((z) => [hueco(z), z])); return { b: b ?? null, L: q.L.map((z) => H.get(hueco(z)) ?? null) }; }); }

export function creaClanes(g, op, { salas, guerrilla: G, pase }) {
  const est = () => G.est(), O = new Map(), A = new Map(), visto = {}, pub = new Map(), cola = []; let t = 0, tP = 0, sub = '', err = false, inv = null, sucio = true; const S = g.S;
  const tag = () => pase?.clan?.tag ?? '', dentro = () => salas.estado === 'dentro', nombre = (id) => salas.gente.find((q) => q.id === id)?.n ?? O.get(id)?.n ?? 'Alguien';
  G.alCambiar(() => { sucio = true; });
  async function publica() {
    if (err || !sucio && sub) return; const B = G.mias, d = empaqueta(B); if (d.length > 6900) return; const k = d + B.map((b) => lista(b.al)).join('/') + tag() + (est().trai || 0); sucio = false; if (k === sub) return; const h = huella(k), y = salas.bases?.[salas.yo];
    if (!sub && y?.v && !pub.has(y.v) && typeof y.d === 'string') { pub.set(y.v, casa(y.d, B)); recibe(); if (sucio) return; } // lo que me hicieron mientras no estaba
    sub = k; pub.delete(h); pub.set(h, indice(B)); if (pub.size > 5) pub.delete(pub.keys().next().value);
    try { await salas.senal('/b/' + salas.yo, 'PUT', { n: g.nube.user, d, s: B.map((b) => lista(b.al)).join('/'), c: tag(), v: h, x: est().trai || 0, t: { '.sv': 'timestamp' } }); } catch (e) { sub = ''; if (e.status === 401 || e.status === 403) err = true; else sucio = true; }
  }
  // ---------- lo de los demás ----------
  function lee() {
    const D = salas.bases ?? {}; let hay = false; for (const id in D) { const q = D[id]; if (id === salas.yo || !q || typeof q.d !== 'string') continue; const f = q.d + q.s + q.c; if (O.get(id)?.f === f) continue; hay = true; const v = O.get(id), Al = String(q.s ?? '').split('/'), B = desempaqueta(q.d), n = String(q.n ?? 'Alguien').slice(0, 20), c = TAG.test(q.c ?? '') ? q.c : ''; O.set(id, { f, n, c, x: +q.x || 0, v: q.v, B: B.map((b, i) => ({ b, al: leeAlmacen(Al[i]) })), vistos: v?.vistos ?? new Set() }); }
    for (const id of [...O.keys()]) if (!D[id]) { O.delete(id); hay = true; } const mia = tag(); if (!hay && mia === lee.tag) return; lee.tag = mia; for (const b of G.ajenas) G.desmonta(b); const L = [];
    for (const [id, o] of O) { const am = !!mia && o.c === mia; let base = 0, a = A.get(id); const mio = salas.golpes?.[id]?.[salas.yo]; // lo que ya le hice y su juego aún no ha recogido
      if (!a && mio?.v === o.v) A.set(id, a = { v: o.v, d: leeDanos(mio.d), s: String(mio.s || '').split('/').map(leeAlmacen), t: mio.t || 0, o: mio.o }); const vale = a?.v === o.v ? a : null; o.B.forEach(({ b, al }, i) => { const k = `${Math.round(b.x)},${Math.round(b.z)}`, q = G.nueva({ ...b, al, uid: id, de: am ? 'mia' : id, n: am ? o.n : 'Base de ' + o.n, visto: am || o.vistos.has(k) || venganza(id), idx: i }); const b0 = base; base += b.L.length; const orden = [...b.L]; q.pega = (z, n) => { const j = orden.indexOf(z); if (j >= 0) apunta(id, (a) => a.d.set(b0 + j, (a.d.get(b0 + j) || 0) + n)); }; q.roba = (m) => apunta(id, (a) => { const w = a.s[i] ??= {}; for (const x of MATS) w[x] = (w[x] || 0) + (m[x] || 0); }); q.socio = () => socio(q); q.marca = () => o.vistos.add(k); if (vale) { const w = vale.s[i]; if (w) for (const x of MATS) q.al[x] = Math.max(0, (q.al[x] || 0) - (w[x] || 0)); orden.forEach((z, j) => { z.v -= (vale.d.get(b0 + j) || 0) / vidaDe(z); }); q.L = q.L.filter((z) => z.v > 0); } L.push(q); }); }
    G.ajenas = L; L.forEach(G.monta);
  }
  const venganza = (id) => (est().ven[id] || 0) > salas.ahora() - VEN;
  function apunta(id, f) { const v = O.get(id)?.v; let a = A.get(id); if (a?.sucio && a.v !== v) cola.push([id, a]); if (!a || a.v !== v) A.set(id, a = { v, d: new Map(), s: [], t: 0 }); f(a); a.sucio = true; }
  const ult = {};
  async function envia() { const van = new Set(); for (const [id, a] of [...cola, ...A]) { if (!a.sucio || van.has(id) || salas.ahora() - (ult[id] ?? 0) < 1300) continue; van.add(id); a.sucio = false; const c = cola.findIndex((q) => q[1] === a); if (c >= 0) cola.splice(c, 1); ult[id] = salas.ahora(); try { await salas.senal(`/g/${id}/${salas.yo}`, 'PUT', { v: a.v, d: pegaDanos(a.d), s: Array.from(a.s, (q) => lista(q ?? {})).join('/'), i: a.i ?? '', o: a.o ? 1 : 0, t: { '.sv': 'timestamp' } }); } catch { a.sucio = true; if (c >= 0) cola.unshift([id, a]); } } }
  // ---------- lo que me hacen a mí ----------
  function recibe() {
    const D = salas.golpes?.[salas.yo]; if (!D) return; for (const id in D) {
      const q = D[id]; if (!q?.t || q.t === visto[id]?.t || q.t <= (est().leido?.[id]?.t ?? 0)) continue; const n = nombre(id), ya = est().leido?.[id], w = visto[id] ??= ya ? { v: ya.v, d: leeDanos(ya.d), s: String(ya.s).split('/').map(leeAlmacen) } : {}; w.t = q.t; (est().leido ??= {})[id] = { t: q.t, v: q.v, d: q.d, s: q.s }; if (typeof q.i === 'string' && TAG.test(q.i) && q.i !== tag() && q.i !== w.i) { w.i = q.i; inv = { id, n, tag: q.i }; pregunta(); }
      const I = pub.get(q.v); if (!I) continue; if (w.v !== q.v) { w.v = q.v; w.d = new Map(); w.s = []; } const socio_ = !!tag() && O.get(id)?.c === tag(), N = nuevos(w.d, leeDanos(q.d)); w.d = leeDanos(q.d); const antesN = G.mias.length, golpes = []; for (const [i, k] of N) { const o = pieza(I, i); if (o?.[1] && o[0].L.includes(o[1])) golpes.push([...o, k]); }
      const copiadas = new Set(); let robo = 0; if (!socio_) for (const [b, z, k] of golpes) { if (!copiadas.has(b)) { copiadas.add(b); if (!w.copia || salas.ahora() - w.copia > T10) { w.copia = salas.ahora(); G.copia(b); } } z.v -= k / vidaDe(z); b.sucio = true; }
      String(q.s ?? '').split('/').slice(0, 4).forEach((x, i) => { const b = I[i]?.b; if (!b) return; const a = leeAlmacen(x), y = w.s[i] ?? {}; w.s[i] = a; const kb = 'b' + Math.round(b.x) + ',' + Math.round(b.z), lim = w[kb] && salas.ahora() - w[kb].t < T10 ? w[kb].o : (w[kb] = { t: salas.ahora(), o: botin(b.al, true) }).o; for (const m of MATS) { const v = Math.min(a[m] - (y[m] || 0), lim[m] || 0, b.al[m] || 0); if (v > 0) { b.al[m] -= v; lim[m] -= v; robo += v; } } });
      for (const [b, z] of golpes) if (!socio_ && z.v <= 0 && b.L.includes(z)) G.rompe(b, [z], 'ellos'); if (robo || golpes.length && !socio_) { est().ven[id] = salas.ahora(); const no = G.mias.length < antesN; g.uiSnd('notif'); if (robo || no || salas.ahora() - (w.av ?? 0) > 20000) { w.av = salas.ahora(); g.banner(q.o ? 'TE HAN TRAICIONADO' : robo ? 'TE HAN SAQUEADO' : no ? 'HAN ARRASADO TU BASE' : 'ESTÁN ATACANDO TU BASE', `${n}${robo ? ` se lleva ${robo} de material` : ''}. Ya sabes dónde está la suya: tienes 48 horas para vengarte`, 5.5); } G.guarda(); lee.tag = null; }
    }
  }
  // ---------- peña: reclutar y traicionar ----------
  function pregunta() { const a = inv; if (!a || S.mission || g.uiOpen()) return; g.openDialog({ name: 'Peña ' + a.tag, text: `${a.n} te quiere en la peña ${a.tag}. Veréis las bases del otro y compartiréis almacén.${tag() ? ` Dejarías la ${tag()}.` : ''}`, opts: [['Me uno', () => { g.closeDlg(); une(); }], ['Paso', () => { inv = null; g.closeDlg(); }]] }); }
  function une() { const a = inv; if (!a) return false; inv = null; pase.uneClan({ tag: a.tag, nombre: 'Peña ' + a.tag, color: '#ffd23f' }); sucio = true; lee.tag = null; g.banner('SOIS PEÑA', `${a.n} y tú, en la ${a.tag}`, 3); g.save(); return true; }
  function recluta(id) { if (!tag()) { g.hint('Crea antes una peña en el móvil: Peña', 2.6); return false; } apunta(id, (a) => { a.i = tag(); }); g.hint('Invitación enviada', 2); return true; }
  function socio(b) { g.openDialog({ name: 'Almacén de ' + b.n, text: `Dentro: ${G.texto(b.al)}. Sois de la misma peña.`, opts: [['Coger una parte (hasta 40)', () => { g.closeDlg(); const r = {}; let q = 40; for (const k of MATS) { const n = Math.min(q, b.al[k] || 0); if (n) { r[k] = n; q -= n; } } const s = G.coge(r, 'De la peña'), c = {}; for (const k of MATS) { c[k] = (r[k] || 0) - (s[k] || 0); b.al[k] -= c[k]; } if (suma(c)) b.roba(c); }], ['Traicionarles: llevártelo', () => { g.closeDlg(); traiciona(b); }], ['Cerrar', () => g.closeDlg()]] }); }
  /** Te llevas tres cuartos, sales de la peña y todos lo ven durante dos días. */
  function traiciona(b) { const l = botin(b.al, true), s = {}; if (!suma(l)) return g.hint('No hay nada que merezca una traición', 2.4); window.__next?.logros?.apunta('judas'); mete(s, l, 9999); const r = G.coge(l, 'Traición'), c = {}; for (const k of MATS) c[k] = (l[k] || 0) - (r[k] || 0); apunta(b.uid, (a) => { a.o = 1; const w = a.s[b.idx] ??= {}; for (const k of MATS) w[k] = (w[k] || 0) + c[k]; }); pase.salClan(); est().trai = salas.ahora(); sucio = true; lee.tag = null; g.banner('HAS TRAICIONADO A LOS TUYOS', `Te llevas ${G.texto(c)}. ${nombre(b.uid)} ya sabe dónde vives`, 5); g.uiSnd('fail'); G.guarda(); return true; }
  const traidor = (id) => (O.get(id)?.x ?? 0) > salas.ahora() - VEN;
  return {
    une, recluta, traiciona, traidor, venganza, get inv() { return inv; }, get error() { return err; }, lista: () => [...O].map(([id, o]) => ({ id, n: o.n, c: o.c, traidor: traidor(id), venganza: venganza(id), amiga: !!tag() && o.c === tag(), bases: G.ajenas.filter((b) => b.uid === id) })), get tag() { return tag(); },
    antes(dt) {
      if (!(dt > 0) || (t -= dt) > 0) return; t = .4; if (!dentro()) { if (O.size || G.ajenas.length) { G.ajenas.forEach(G.desmonta); G.ajenas = []; O.clear(); A.clear(); } sub = ''; tP = 3; err = false; sucio = true; pub.clear(); return; }
      if ((tP -= .4) <= 0) { tP = 4; publica(); } for (const b of G.ajenas) if (b.visto) b.marca?.(); lee(); recibe(); envia();
    },
  };
}
