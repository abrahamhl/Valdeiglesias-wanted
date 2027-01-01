// Vuelves donde lo dejaste: se apunta dónde estás y, al abrir el juego, apareces ahí (y no siempre en la mansión).
// Se guarda en la partida (S.nx.sitio), así que también vale al pasar del ordenador al móvil.
/** ¿Sirve este sitio guardado? Números de verdad, dentro del mapa y fuera de los interiores, que están muy lejos. */
export const vale = (q) => !!q && [q.x, q.z, q.yaw].every(Number.isFinite) && q.x > -1690 && q.x < 8750 && q.z > -6350 && q.z < 2500;

/** La mansión se mudó cerca del pueblo en la 0.21: lo guardado junto a la vieja (490, 1690) se muda con ella. */
export const muda = (q) => q && Math.hypot(q.x - 490, q.z - 1690) < 170 ? { ...q, x: q.x - 230, z: q.z - 1210 } : q;

export function creaUltimo(g, { prog, comarca }) {
  const S = g.S, p = g.player; let t = 0, tg = 0, gx = 0, gz = 0;
  const enAgua = (x, z) => !!(comarca.on && comarca.enLago(x, z));
  /** Dónde está ahora, o null si no es sitio para volver: volando, en el agua, en plena misión, muerto… Dentro de un local, su puerta. */
  function ahora() {
    if (S.over > 0 || g.cine || S.mission || p.ocupado) return null;
    if (S.inside) return S.ret && vale({ ...S.ret, yaw: 0 }) ? { x: S.ret.x, z: S.ret.z, yaw: p.yaw || 0 } : null;
    const c = p.car; if (c?.aire || c?.agua || c?.tren || p.air || p.nada || enAgua(p.x, p.z)) return null;
    const q = c ? { x: c.x + Math.cos(c.yaw) * 1.9, z: c.z - Math.sin(c.yaw) * 1.9, yaw: c.yaw } : { x: p.x, z: p.z, yaw: p.yaw || 0 }; if (p.y > g.hgt(p.x, p.z) + 1.5) q.alto = 1; // en un tejado o un piso alto: al volver, a la calle de al lado
    return vale(q) ? q : null;
  }
  const r2 = (v) => Math.round(v * 100) / 100;
  function apunta() { const q = ahora(); if (q) prog.nx().sitio = { x: r2(q.x), z: r2(q.z), yaw: r2(q.yaw), ...(q.alto && { alto: 1 }) }; return !!q; }
  addEventListener('pagehide', () => { if (document.getElementById('start')?.style.display !== 'none') return; apunta(); g.save(); });
  return {
    apunta,
    /** Coloca al jugador donde lo dejó. false si no hay sitio guardado o ya no vale. */
    vuelve() {
      const q = muda(S.nx?.sitio); if (!vale(q) || enAgua(q.x, q.z)) return false; const s = q.alto ? g.roadPointNear(q) ?? q : q, o = { x: s.x, z: s.z, vx: 0, vz: 0 }; g.collideCircle(o, .45, 0); if (!vale({ ...o, yaw: q.yaw })) return false;
      Object.assign(p, { x: o.x, z: o.z, y: g.hgt(o.x, o.z), vx: 0, vz: 0, vy: 0, yaw: q.yaw }); p.g.position.set(p.x, p.y, p.z); const C = g.camS; C.yaw = q.yaw; C.x = p.x - Math.sin(q.yaw) * 4; C.z = p.z - Math.cos(q.yaw) * 4; C.y = p.y + 2.5; gx = p.x; gz = p.z; setTimeout(() => g.hint('Sigues donde lo dejaste. La mansión está en el mapa (M)', 3.5), 4500); return true;
    },
    antes(dt) { if (!(dt > 0)) return; if ((t -= dt) <= 0) { t = 2; apunta(); } if ((tg -= dt) <= 0) { tg = 20; if (Math.hypot(p.x - gx, p.z - gz) > 12) { gx = p.x; gz = p.z; g.save(); } } },
  };
}
